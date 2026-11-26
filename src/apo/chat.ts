/* Deterministic, local intent handler for the Home chat. Every answer reads
   the current shared state; nothing is invented beyond the demo dataset. */
import { getState, reserveEnquiry, createDraft } from "./store";
import { position, product, order, lineMath, noteStatus, customer, trackerRows, briefing, stockSummary, staffName, TEMPLATES } from "./selectors";
import { matchProducts, searchProducts } from "./match";
import { fmtQty, fmtDateTime, dayKey } from "./format";
import { go, openRecord } from "./nav";
import type { Product } from "./types";

export interface ChatAction { label: string; primary?: boolean; run: () => ChatReply | void; }
export interface ChatReply { text: string; tool: string; effect?: "read" | "write"; cols?: string[]; tableCols?: string; rows?: string[][]; actions?: ChatAction[]; }

export const PROMPTS = [
  "Can we supply the 50 six-inch elbows for O’Neill?",
  "Show delivery notes that need checking.",
  "What changed in stock today?",
  "Prepare the O’Neill customer update.",
];

const posRow = (p: Product) => {
  const s = getState(); const x = position(s, p.id);
  return [p.id + " · " + p.code.replace("DEMO-", ""), x.verified ? fmtQty(x.onHand, p.unit) : "Unverified", fmtQty(x.reserved, p.unit), x.available === null ? "Unknown" : fmtQty(x.available, p.unit)];
};
const STOCK_COLS = ["Item", "On hand", "Reserved", "Available"];

function provenance(p: Product): string {
  const s = getState(); const x = position(s, p.id);
  if (!x.verified) return " Imported reference " + fmtQty(p.importedRef, p.unit) + " is unverified, so availability is unknown until a count is approved.";
  return " Last verified baseline " + fmtDateTime(x.lastVerifiedAt!) + (x.lastMoveAt && x.lastMoveAt !== x.lastVerifiedAt ? "; last acknowledged movement " + fmtDateTime(x.lastMoveAt) : "") + ".";
}

function productAnswer(p: Product): ChatReply {
  const s = getState(); const x = position(s, p.id);
  const avail = x.available === null ? "availability unknown" : fmtQty(x.available, p.unit) + " available";
  return {
    tool: "stock.position", effect: "read",
    text: p.code + ": " + p.desc + ". " + (x.verified ? fmtQty(x.onHand, p.unit) + " on hand, " + fmtQty(x.reserved, p.unit) + " reserved, " + fmtQty(x.held, p.unit) + " held, " + avail + "." : avail + ".")
      + (x.pendingIn ? " " + fmtQty(x.pendingIn, p.unit) + " physically received but not yet acknowledged by Sage, so not promiseable." : "") + provenance(p),
    cols: STOCK_COLS, rows: [posRow(p)],
    actions: [{ label: "Open " + p.id, primary: true, run: () => { openRecord({ type: "product", id: p.id }); } },
      { label: "View in Stock", run: () => { go("Stock", { stockTab: "availability", stockQuery: p.code.replace("DEMO-", "") }); } }],
  };
}

function oneillAnswer(): ChatReply {
  const s = getState(); const enq = order(s, "ENQ-4101")!; const p = product(s, "P01")!; const x = position(s, "P01");
  const dn1 = s.notes.find(n => n.id === "DN-001")!;
  if (enq.stage === "converted") {
    const so = order(s, enq.convertedTo)!; const m = lineMath(s, so, so.lines[0]);
    return { tool: "orders.line", effect: "read",
      text: m.remaining <= 0 ? "Done. " + so.id + " dispatched all 50 × " + p.code + " (" + (m.lastDispatch?.noteRef || "") + "). P01 now shows " + x.onHand + " on hand, " + x.reserved + " reserved, " + x.available + " free."
        : "Yes, and it is already allocated. " + so.id + " holds " + m.reserved + " × " + p.code + " for O’Neill" + (m.pendingDispatch ? "; dispatch is awaiting Sage acknowledgement." : ", with a picking task for Dara.") + " P01 shows " + x.available + " free after that reservation.",
      cols: STOCK_COLS, rows: [posRow(p)],
      actions: [{ label: "Open " + so.id, primary: true, run: () => { openRecord({ type: "order", id: so.id }); } },
        { label: m.remaining <= 0 ? "Open O’Neill tracker" : "Open picking", run: () => { go("Orders", { ordersTab: m.remaining <= 0 ? "trackers" : "picking", trackerCustomer: "c-oneill" }); } }] };
  }
  const free = x.available ?? 0;
  const others = "P06 (SCH80) and P11 (316L stainless) are also six-inch elbows but different products, so they are not counted.";
  if (free >= 50) return {
    tool: "stock.position", effect: "read",
    text: "Yes. ENQ-4101 asks for 50 × " + p.code + " (6-inch 90° LR, carbon steel A234 WPB, SCH40). P01 now shows " + x.onHand + " on hand, " + x.reserved + " reserved, " + free + " free to allocate." + (dn1.posted ? " The DN-001 receipt is acknowledged." : "") + " " + others,
    cols: STOCK_COLS, rows: [posRow(p)],
    actions: [{ label: "Reserve 50 for O’Neill", primary: true, run: () => {
      const r = reserveEnquiry("ENQ-4101");
      if (!r.ok) return { tool: "orders.reserve", effect: "write", text: "Not reserved: " + r.msg };
      const st = getState(); const so = order(st, "ENQ-4101")!.convertedTo!; const y = position(st, "P01");
      return { tool: "orders.reserve", effect: "write", text: "Reserved. ENQ-4101 is now " + so + " with 50 allocated and a picking task for Dara. P01: " + y.onHand + " on hand, " + y.reserved + " reserved, " + y.available + " free.",
        cols: STOCK_COLS, rows: [posRow(p)], actions: [{ label: "Open picking", primary: true, run: () => { go("Orders", { ordersTab: "picking" }); } }] };
    } }, { label: "Open P01", run: () => { openRecord({ type: "product", id: "P01" }); } }],
  };
  const dnSt = noteStatus(s, dn1);
  return {
    tool: "stock.position", effect: "read",
    text: "Not yet. ENQ-4101 asks for 50 × " + p.code + " (6-inch 90° LR, carbon steel A234 WPB, SCH40). P01 shows " + x.onHand + " on hand, with " + x.reserved + " reserved for Mercury on SO-4102, so " + free + " are free and the enquiry is short by " + (50 - free) + ". "
      + (dn1.posted ? "" : "Sample delivery note DN-001 from Supplier A lists another 26; it is " + dnSt.label.toLowerCase() + " and does not count until received and acknowledged. ") + others,
    cols: STOCK_COLS, rows: [posRow(p), ...(dn1.posted ? [] : [["DN-001 incoming (paper)", "26 on paper", "–", "Not counted"]])],
    actions: [{ label: "Process DN-001", primary: true, run: () => { go("Goods In", { goodsTab: "review", reviewNote: "DN-001" }); } },
      { label: "Open P01", run: () => { openRecord({ type: "product", id: "P01" }); } }],
  };
}

function notesAnswer(): ChatReply {
  const s = getState();
  const rows = s.notes.map(n => ({ n, st: noteStatus(s, n) })).filter(x => x.st.process);
  if (!rows.length) return { tool: "goodsin.queue", effect: "read", text: "Nothing to check. Every delivery note is posted or held as a duplicate.", actions: [{ label: "Open Posted", run: () => { go("Goods In", { goodsTab: "posted" }); } }] };
  return {
    tool: "goodsin.queue", effect: "read",
    text: rows.length + " delivery notes need attention" + (rows.filter(x => x.st.decision).length ? ", " + rows.filter(x => x.st.decision).length + " of them waiting on a decision." : "."),
    cols: ["Note", "Supplier", "State", "Next"], tableCols: ".7fr 1.2fr 1.2fr 1.2fr",
    rows: rows.map(({ n, st }) => [n.id, (s.suppliers.find(x => x.id === n.supplierId)?.name || "").replace(" — demo", ""), st.label, st.next]),
    actions: rows.slice(0, 3).map((x, i) => ({ label: "Open " + x.n.id, primary: i === 0, run: () => { go("Goods In", { goodsTab: "review", reviewNote: x.n.id }); } })),
  };
}

function changesAnswer(): ChatReply {
  const s = getState(); const today = dayKey(Date.now());
  const mv = s.movements.filter(m => !m.includedInOpeningBaseline && m.type !== "opening" && dayKey(m.at) === today).sort((a, b) => b.at - a.at);
  if (!mv.length) return { tool: "stock.movements", effect: "read",
    text: "No acknowledged stock movements yet today. Opening balances stand. DN-004 (10 × P05) was submitted yesterday and is still awaiting Sage confirmation, so it is not counted.",
    actions: [{ label: "Open Movements", primary: true, run: () => { go("Stock", { stockTab: "movements" }); } }] };
  return { tool: "stock.movements", effect: "read", text: mv.length + " acknowledged movements today.",
    cols: ["Movement", "Item", "Qty", "Source"], tableCols: "1fr 1.2fr .7fr 1fr",
    rows: mv.slice(0, 8).map(m => { const p = product(s, m.productId)!; return [m.type.charAt(0).toUpperCase() + m.type.slice(1) + " · " + fmtDateTime(m.at).split(", ").pop(), p.id + " · " + p.code.replace("DEMO-", ""), (m.qty > 0 ? "+" : "−") + fmtQty(Math.abs(m.qty), p.unit), m.sourceId + (m.sageRef ? " · " + m.sageRef : "")]; }),
    actions: [{ label: "Open Movements", primary: true, run: () => { go("Stock", { stockTab: "movements" }); } }] };
}

function updateAnswer(customerId: string): ChatReply {
  const s = getState(); const c = customer(s, customerId)!;
  const id = createDraft(customerId);
  const s2 = getState(); const dr = s2.drafts.find(d => d.id === id)!; const t = s2.trackers.find(x => x.id === dr.trackerId)!;
  const cols = TEMPLATES[c.templateId].cols;
  const pick = c.templateId === "winthrop" ? [0, 1, 5, 6] : [1, 2, 5, 6];
  return { tool: "reports.tracker", effect: "write",
    text: "Prepared " + c.name + "’s tracker " + t.id + " (" + t.rows.length + " lines) and a covering draft " + id + " from current order and dispatch records. Nothing is sent: approve it in Update drafts, then send from your own email.",
    cols: pick.map(i => cols[i]), tableCols: "1fr 1.6fr .7fr .8fr", rows: t.rows.map(r => pick.map(i => r.cells[i])),
    actions: [{ label: "Open draft", primary: true, run: () => { go("Orders", { ordersTab: "drafts" }); } },
      { label: "Open tracker", run: () => { go("Orders", { ordersTab: "trackers", trackerCustomer: customerId }); } }] };
}

function shortageAnswer(): ChatReply {
  const s = getState(); const o = order(s, "SO-4106")!; const m = lineMath(s, o, o.lines[0]); const p = product(s, "P03")!;
  return { tool: "orders.line", effect: "read",
    text: "SO-4106 (Mercury) needs " + m.remaining + " × " + p.code + ". " + m.reserved + " allocated, " + Math.max(0, m.free ?? 0) + " free, short " + m.shortage + ". P02 (12 × 10) is a different reducer and is not offered as a substitute.",
    cols: STOCK_COLS, rows: [posRow(p)],
    actions: [{ label: "Open SO-4106", primary: true, run: () => { openRecord({ type: "order", id: "SO-4106" }); } }] };
}

function countAnswer(): ChatReply {
  const s = getState(); const sum = stockSummary(s);
  return { tool: "stock.verification", effect: "read",
    text: sum.verified + " of " + sum.items + " demo items have a verified count. " + (sum.unverified.length ? sum.unverified.join(" and ") + " still need one; their imported figures are not promiseable." : "None outstanding."),
    actions: [{ label: "Open Verification", primary: true, run: () => { go("Stock", { stockTab: "verification" }); } }] };
}

export function answer(q: string): ChatReply {
  const t = q.toLowerCase();
  const s = getState();
  if (/(o.?neill|o’neill)/.test(t) && /(update|tracker|report|friday)/.test(t)) return updateAnswer("c-oneill");
  const cust = s.customers.find(c => t.includes(c.name.toLowerCase().replace("’", "")) || t.includes(c.name.toLowerCase()));
  if (cust && /(update|tracker|report)/.test(t)) return updateAnswer(cust.id);
  if (/(o.?neill|o’neill)/.test(t) && /(elbow|50|supply|enquiry)/.test(t)) return oneillAnswer();
  if (/(delivery note|notes?|goods in|receipts?).*(check|need|review|pending)|need(s)? checking|what.*goods in/.test(t)) return notesAnswer();
  if (/(changed|movement|moved).*(today|stock)|what changed/.test(t)) return changesAnswer();
  if (/(short|shortage|mercury|so-4106)/.test(t)) return shortageAnswer();
  if (/(count|verif|unverified|accura)/.test(t)) return countAnswer();
  if (/(brief|attention|needs me|need my|today\??$|what.*decision)/.test(t))
    return { tool: "briefing", effect: "read", text: briefing(s).join(" "), actions: [{ label: "Open Goods In", primary: true, run: () => { go("Goods In", { goodsTab: "exceptions" }); } }] };
  const direct = s.products.find(p => t.includes(p.id.toLowerCase()) || t.includes(p.code.toLowerCase().replace("demo-", "")));
  if (direct) return productAnswer(direct);
  const hits = matchProducts(s, q);
  const any = hits.length ? hits.map(h => h.product) : searchProducts(s, q).slice(0, 6);
  if (any.length === 1) return productAnswer(any[0]);
  if (any.length > 1 && /(elbow|reducer|flange|pipe|tee|cap|inch|stock|have|available)/.test(t)) return {
    tool: "stock.search", effect: "read",
    text: any.length + " different products match. Which specification do you mean? They are not interchangeable.",
    cols: STOCK_COLS, rows: any.map(posRow),
    actions: any.slice(0, 4).map((p, i) => ({ label: p.id + " · " + p.schedule + (p.family === "SS" ? " 316L" : ""), primary: i === 0, run: () => productAnswer(p) })),
  };
  return { tool: "scope", effect: "read",
    text: "This demo covers stock, delivery notes, orders and customer trackers for the sample dataset, so I can’t answer that. Try one of these.",
    actions: PROMPTS.slice(0, 3).map((p, i) => ({ label: p, primary: i === 0, run: () => answer(p) })) };
}

export const who = (id: string) => staffName(getState(), id);
