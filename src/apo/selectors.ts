/* Derived figures. Nothing on screen copies a number; it asks these. */
import type { ApoState, Product, Order, OrderLine, DeliveryNote, Task, Ref, StaffId, TrackerRow } from "./types";
import { fmtDate, fmtQty } from "./format";

export const byId = <T extends { id: string }>(list: T[], id?: string) => list.find(x => x.id === id);
export const product = (s: ApoState, id?: string) => byId(s.products, id);
export const customer = (s: ApoState, id?: string) => byId(s.customers, id);
export const supplier = (s: ApoState, id?: string) => byId(s.suppliers, id);
export const staff = (s: ApoState, id?: string) => byId(s.staff, id);
export const order = (s: ApoState, id?: string) => byId(s.orders, id);
export const note = (s: ApoState, id?: string) => byId(s.notes, id);
export const staffName = (s: ApoState, id?: string) => {
  if (!id) return "";
  if (id.startsWith("agent:")) return AGENT_NAMES[id] || id;
  if (id === "system:sage") return "Sage (simulated)";
  return staff(s, id)?.name || id;
};
export const AGENT_NAMES: Record<string, string> = {
  "agent:briefing": "Briefing", "agent:ops": "Ops Watchdog", "agent:reader": "Delivery Note Reader",
  "agent:matcher": "Stock Matcher", "agent:updates": "Customer Update Assistant",
};

/* ── Stock ─────────────────────────────────────────────────────────── */
export interface Position {
  productId: string; verified: boolean; onHand: number | null; reserved: number; held: number;
  available: number | null; importedRef?: number; pendingIn: number; lastVerifiedAt?: number; lastMoveAt?: number;
}

export function position(s: ApoState, pid: string): Position {
  const p = product(s, pid)!;
  const mv = s.movements.filter(m => m.productId === pid && !m.includedInOpeningBaseline);
  const base = mv.find(m => m.type === "opening" || m.type === "count");
  const verified = !!base;
  const onHand = verified ? mv.reduce((a, m) => a + m.qty, 0) : null;
  const reserved = s.reservations.filter(r => r.active && r.productId === pid).reduce((a, r) => a + r.qty, 0);
  const held = s.holds.filter(h => h.productId === pid).reduce((a, h) => a + h.qty, 0);
  const available = onHand === null ? null : onHand - reserved - held;
  // Physically received, waiting for Sage acknowledgement: visible, never promiseable.
  let pendingIn = 0;
  s.notes.forEach(n => {
    if (n.posted || n.held || n.historical) return;
    const job = n.jobId ? s.jobs.find(j => j.id === n.jobId) : undefined;
    const confirmed = n.receipt?.confirmed;
    if (!confirmed && !job) return;
    n.lines.forEach(l => { if (l.productId === pid && l.receivedQty) pendingIn += l.receivedQty; });
  });
  const last = mv.reduce((a, m) => Math.max(a, m.at), 0);
  return { productId: pid, verified, onHand, reserved, held, available, importedRef: p.importedRef, pendingIn,
    lastVerifiedAt: base?.at, lastMoveAt: last || undefined };
}

export const positions = (s: ApoState) => s.products.map(p => position(s, p.id));

export function stockSummary(s: ApoState) {
  const ps = positions(s);
  return {
    items: s.products.length,
    verified: ps.filter(p => p.verified).length,
    reservedLines: ps.filter(p => p.reserved > 0).length,
    heldLines: ps.filter(p => p.held > 0).length,
    unverified: ps.filter(p => !p.verified).map(p => p.productId),
    pendingInLines: ps.filter(p => p.pendingIn > 0).length,
  };
}

/* ── Orders ────────────────────────────────────────────────────────── */
export interface LineMath {
  line: OrderLine; ordered: number; dispatched: number; pendingDispatch: number; remaining: number;
  reserved: number; unallocated: number; free: number | null; shortage: number; lastDispatch?: { id: string; at: number; noteRef: string };
}

export function lineMath(s: ApoState, o: Order, line: OrderLine): LineMath {
  let dispatched = 0, pendingDispatch = 0; let lastDispatch: LineMath["lastDispatch"];
  s.dispatches.filter(d => d.orderId === o.id).forEach(d => d.lines.forEach(dl => {
    if (dl.lineId !== line.id) return;
    if (d.state === "acknowledged") {
      dispatched += dl.qty;
      if (!lastDispatch || d.at > lastDispatch.at) lastDispatch = { id: d.id, at: d.at, noteRef: d.noteRef };
    } else pendingDispatch += dl.qty;
  }));
  const remaining = line.ordered - dispatched;
  const reserved = s.reservations.filter(r => r.active && r.lineId === line.id).reduce((a, r) => a + r.qty, 0);
  const unallocated = Math.max(0, remaining - reserved);
  const pos = position(s, line.productId);
  const free = pos.available;
  const shortage = free === null ? unallocated : Math.max(0, unallocated - Math.max(0, free));
  return { line, ordered: line.ordered, dispatched, pendingDispatch, remaining, reserved, unallocated, free, shortage, lastDispatch };
}

export type Tone = "ok" | "warn" | "bad" | "info" | "neutral";
export function orderStatus(s: ApoState, o: Order): { label: string; tone: Tone; next: string } {
  if (o.kind === "enquiry") {
    if (o.stage === "converted") return { label: "Converted to " + o.convertedTo, tone: "neutral", next: "Open " + o.convertedTo };
    const m = lineMath(s, o, o.lines[0]);
    const free = m.free ?? 0;
    return free >= m.ordered
      ? { label: "Enquiry · can supply", tone: "ok", next: "Reserve " + m.ordered + " for " + (customer(s, o.customerId)?.name || "") }
      : { label: "Enquiry · short " + (m.ordered - Math.max(0, free)), tone: "warn", next: "Find incoming stock" };
  }
  const ms = o.lines.map(l => lineMath(s, o, l));
  if (ms.every(m => m.remaining <= 0)) return { label: "Dispatched", tone: "ok", next: "Included in tracker" };
  const anyDispatched = ms.some(m => m.dispatched > 0);
  const anyPending = ms.some(m => m.pendingDispatch > 0);
  const short = ms.reduce((a, m) => a + m.shortage, 0);
  const unalloc = ms.reduce((a, m) => a + m.unallocated, 0);
  const picks = s.picks.filter(p => p.orderId === o.id && p.state !== "dispatched" && p.state !== "cancelled");
  if (anyPending) return { label: "Dispatch awaiting Sage", tone: "info", next: "Waiting for acknowledgement" };
  if (short > 0) return { label: (anyDispatched ? "Part dispatched · " : "") + "Short " + short, tone: "warn", next: unalloc > short ? "Allocate available stock" : "Await stock" };
  if (unalloc > 0) return { label: "Unallocated " + unalloc, tone: "warn", next: "Allocate stock" };
  if (picks.some(p => p.state === "picked")) return { label: "Picked", tone: "info", next: "Dispatch" };
  if (picks.length) return { label: anyDispatched ? "Part dispatched · picking" : "Ready to pick", tone: "info", next: "Pick and dispatch" };
  return { label: anyDispatched ? "Part dispatched" : "Confirmed · reserved", tone: "neutral", next: "Release to picking" };
}

export const confirmedOrders = (s: ApoState) => s.orders.filter(o => o.kind === "order");
export const openEnquiries = (s: ApoState) => s.orders.filter(o => o.kind === "enquiry" && o.stage === "enquiry");
export function shortOrders(s: ApoState) {
  return confirmedOrders(s).filter(o => o.lines.some(l => lineMath(s, o, l).shortage > 0));
}

/* ── Delivery notes ────────────────────────────────────────────────── */
export type NoteKey = "new" | "check" | "receipt-check" | "unit-review" | "confirm" | "ready" | "submitting" | "pending"
  | "failed" | "posted" | "historical" | "duplicate" | "manual";
export interface NoteStatus { key: NoteKey; label: string; tone: Tone; next: string; decision: boolean; process: boolean; }

export function noteStatus(s: ApoState, n: DeliveryNote): NoteStatus {
  const job = n.jobId ? s.jobs.find(j => j.id === n.jobId) : undefined;
  const st = (key: NoteKey, label: string, tone: Tone, next: string, decision = false): NoteStatus =>
    ({ key, label, tone, next, decision, process: !["posted", "historical", "duplicate"].includes(key) });
  if (n.held || n.duplicateOf) return st("duplicate", "Duplicate held", "neutral", "Original " + (n.duplicateOf || ""));
  if (n.historical) return st("historical", "Posted · in opening baseline", "ok", "No action");
  if (n.posted) return st("posted", "Posted", "ok", "View movements");
  if (job?.state === "submitting" || job?.state === "validating") return st("submitting", "Submitting to Sage", "info", "Wait for acknowledgement");
  if (job?.state === "pending") return st("pending", "Confirmation pending", "warn", "Check posting status", true);
  if (job?.state === "failed") return st("failed", "Failed · nothing posted", "bad", "Retry posting", true);
  if (!n.extracted) return st("new", n.file.kind === "upload" && !n.lines.length ? "New upload" : "New · not read", "neutral", n.file.kind === "upload" ? "Enter lines" : "Read document");
  if (!n.lines.length) return st("manual", "Needs manual entry", "warn", "Enter lines");
  if (n.lines.some(l => l.conversion && !l.conversion.approved)) return st("unit-review", "Unit review required", "warn", "Approve conversion", true);
  if (n.lines.some(l => l.countedQty !== undefined && l.countedQty !== l.docQty && !l.discrepancyApproved))
    return st("receipt-check", "Receipt check required", "warn", n.lines.some(l => l.discrepancyReason) ? "Manager approval" : "Record discrepancy", true);
  if (n.lines.some(l => !l.matchConfirmed || !l.productId)) return st("check", "Check items", "warn", "Confirm matches");
  if (!n.receipt?.confirmed) return st("confirm", "Confirm arrival", "info", "Confirm received quantities");
  return st("ready", "Ready to post", "info", "Post receipt to Sage");
}

export function goodsInSummary(s: ApoState) {
  const sts = s.notes.map(n => ({ n, st: noteStatus(s, n) }));
  return {
    toProcess: sts.filter(x => x.st.process).length,
    decisions: sts.filter(x => x.st.decision).length,
    historical: sts.filter(x => x.st.key === "historical").length,
    posted: sts.filter(x => x.st.key === "posted" || x.st.key === "historical").length,
    duplicates: sts.filter(x => x.st.key === "duplicate").length,
    exceptions: sts.filter(x => ["receipt-check", "unit-review", "pending", "failed", "duplicate", "check", "manual"].includes(x.st.key)).length,
  };
}

/* ── Tasks & approvals ────────────────────────────────────────────── */
export function taskDone(s: ApoState, t: Task): boolean {
  if (t.kind === "admin") return !!t.done;
  if (t.done) return true;
  const r = t.related;
  if (r.type === "note") { const n = note(s, r.id); return !!n && (n.posted || !!n.held); }
  if (r.type === "product") return position(s, r.id).verified;
  if (r.type === "order") {
    const o = order(s, r.id); if (!o) return false;
    if (t.title.startsWith("Pick")) return o.lines.every(l => lineMath(s, o, l).remaining <= 0) || s.picks.filter(p => p.orderId === o.id).every(p => p.state === "dispatched");
    if (t.title.startsWith("Follow up")) return o.lines.every(l => lineMath(s, o, l).remaining <= 0);
    // A shortage is "resolved" here once every free unit is allocated; the rest waits for stock.
    return o.lines.every(l => { const m = lineMath(s, o, l); return m.shortage === 0 || (m.reserved > 0 && (m.free ?? 0) <= 0); });
  }
  return !!t.done;
}

export interface Approval { id: string; kind: string; title: string; detail: string; ref: Ref; who: StaffId | "barry"; at: number; }
export function approvals(s: ApoState): Approval[] {
  const out: Approval[] = [];
  s.aliases.filter(a => a.state === "proposed").forEach(a => out.push({
    id: "ap-" + a.id, kind: "Product mapping", title: supplier(s, a.supplierId)?.name + " wording → " + product(s, a.productId)?.code,
    detail: "“" + a.text + "”. " + a.source + ".", ref: { type: "supplier", id: a.supplierId }, who: "ciara", at: a.at }));
  s.notes.forEach(n => n.lines.forEach(l => {
    if (l.conversion && !l.conversion.approved && !n.posted)
      out.push({ id: "ap-cv-" + l.id, kind: "Unit conversion", title: n.id + ": " + l.docQty + " lengths × " + l.conversion.perLength + " m = " + l.docQty * l.conversion.perLength + " m",
        detail: l.conversion.evidence, ref: { type: "note", id: n.id }, who: "ciara", at: n.date });
    if (l.countedQty !== undefined && l.countedQty !== l.docQty && !l.discrepancyApproved && !n.posted)
      out.push({ id: "ap-dc-" + l.id, kind: "Receipt discrepancy", title: n.id + ": paper " + l.docQty + ", counted " + l.countedQty,
        detail: l.discrepancyReason ? "Receiver recorded: " + l.discrepancyReason + ". Approve to post " + l.countedQty + " only." : "Waiting for the receiver to record a reason first.",
        ref: { type: "note", id: n.id }, who: "barry", at: n.date });
  }));
  s.counts.filter(c => c.state === "entered").forEach(c => {
    const p = product(s, c.productId)!;
    out.push({ id: "ap-ct-" + c.productId, kind: "Count adjustment", title: p.code + ": counted " + fmtQty(c.countedQty, p.unit) + " (imported " + fmtQty(p.importedRef, p.unit) + ")",
      detail: "Approving sets a verified opening position of " + fmtQty(c.countedQty, p.unit) + ". The imported figure is not added or subtracted.", ref: { type: "product", id: c.productId }, who: "barry", at: c.countedAt });
  });
  s.drafts.filter(d => d.state === "draft").forEach(d => out.push({
    id: "ap-dr-" + d.id, kind: "Customer update draft", title: (customer(s, d.customerId)?.name || "") + " update · " + d.trackerId,
    detail: "Approving records approval only. Nothing is sent from the demo.", ref: { type: "draft", id: d.id }, who: "barry", at: d.at }));
  return out;
}

/* ── Customer trackers ─────────────────────────────────────────────── */
export const TEMPLATES: Record<string, { name: string; cols: string[] }> = {
  oneill: { name: "O’Neill layout", cols: ["Customer PO", "Our order", "Item", "Unit", "Ordered", "Dispatched", "Outstanding", "Status", "Latest dispatch note", "Update date"] },
  winthrop: { name: "Winthrop layout", cols: ["Customer PO", "Item code", "Description", "Quantity", "Unit", "Dispatched to date", "Balance", "Next action"] },
};

function lineStatus(s: ApoState, o: Order, m: LineMath): string {
  if (m.remaining <= 0) return "Dispatched";
  if (m.pendingDispatch > 0) return "Dispatch awaiting confirmation";
  const pick = s.picks.find(p => p.lineId === m.line.id && p.state !== "dispatched" && p.state !== "cancelled");
  const part = m.dispatched > 0 ? "Part dispatched, " : "";
  if (m.shortage > 0) return part + (m.reserved > 0 ? "partly allocated, awaiting stock" : "awaiting stock");
  if (pick?.state === "picked") return part + "picked";
  if (pick) return part + "ready to pick";
  if (m.reserved > 0) return part + "reserved";
  return part + "confirmed";
}

export function trackerRows(s: ApoState, customerId: string, now = Date.now()): TrackerRow[] {
  const c = customer(s, customerId); if (!c) return [];
  const tpl = c.templateId;
  const rows: TrackerRow[] = [];
  confirmedOrders(s).filter(o => o.customerId === customerId).forEach(o => o.lines.forEach(l => {
    const p = product(s, l.productId)!; const m = lineMath(s, o, l);
    const status = lineStatus(s, o, m);
    const unit = p.unit === "metre" ? "m" : "each";
    const cells = tpl === "winthrop"
      ? [o.po, p.code, p.desc, String(m.ordered), unit, String(m.dispatched), String(m.remaining),
         m.remaining <= 0 ? "None, complete" : m.shortage > 0 ? "Awaiting stock" : status.includes("pick") ? "Dispatch when picked" : "Pick remaining balance"]
      : [o.po, o.id, p.code + " " + p.desc, unit, String(m.ordered), String(m.dispatched), String(m.remaining), cap(status),
         m.lastDispatch ? m.lastDispatch.noteRef : "No dispatch yet", fmtDate(now)];
    rows.push({ cells, orderId: o.id, lineId: l.id });
  }));
  return rows;
}
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
export const rowsSignature = (rows: TrackerRow[]) =>
  JSON.stringify(rows.map(r => r.cells.slice(0, r.cells.length - (r.cells.length === 10 ? 1 : 0))));

export function trackerFreshness(s: ApoState, trackerId: string): "current" | "stale" {
  const t = s.trackers.find(x => x.id === trackerId); if (!t) return "stale";
  return rowsSignature(trackerRows(s, t.customerId)) === t.signature ? "current" : "stale";
}

/* ── Briefing & attention ─────────────────────────────────────────── */
export function attention(s: ApoState) {
  const items: { id: string; title: string; detail: string; tone: Tone; ref: Ref; action: string }[] = [];
  s.notes.forEach(n => {
    const st = noteStatus(s, n);
    if (!st.decision) return;
    const l = n.lines[0];
    const detail = st.key === "receipt-check" ? "Paper says " + l.docQty + ", warehouse counted " + l.countedQty + "."
      : st.key === "unit-review" ? l.docQty + " lengths × " + l.conversion!.perLength + " m. Approve before posting."
      : st.key === "pending" ? "Write sent, acknowledgement interrupted. Check before any retry."
      : st.key === "failed" ? "Sage reports nothing posted. Retry uses the same key." : st.next;
    items.push({ id: n.id, title: n.id + " · " + st.label, detail, tone: st.tone, ref: { type: "note", id: n.id }, action: st.next });
  });
  shortOrders(s).forEach(o => o.lines.forEach(l => {
    const m = lineMath(s, o, l); if (m.shortage <= 0) return;
    items.push({ id: o.id, title: o.id + " · short " + m.shortage, detail: m.remaining + " required · " + m.reserved + " allocated · " + Math.max(0, m.free ?? 0) + " free",
      tone: "warn", ref: { type: "order", id: o.id }, action: m.unallocated > m.shortage ? "Allocate available" : "Await stock" });
  }));
  return items;
}

export function briefing(s: ApoState): string[] {
  const out: string[] = [];
  const enq = order(s, "ENQ-4101");
  const p01 = position(s, "P01");
  const dn1 = note(s, "DN-001");
  if (enq && enq.stage === "enquiry") {
    const free = p01.available ?? 0;
    if (free >= 50) out.push("O’Neill is asking for 50 of the SCH40 six-inch elbows. We have " + free + " free to allocate, so we can supply it now.");
    else out.push("O’Neill is asking for 50 of the SCH40 six-inch elbows. We have " + free + " free to allocate, so the enquiry is short by " + (50 - free) + "."
      + (dn1 && !dn1.posted ? " The sample incoming note lists another 26." : ""));
  } else if (enq?.convertedTo) {
    const so = order(s, enq.convertedTo)!;
    const m = lineMath(s, so, so.lines[0]);
    out.push(m.remaining <= 0
      ? "O’Neill’s 50 elbows on " + so.id + " are dispatched. P01 is " + p01.onHand + " on hand, " + p01.reserved + " reserved, " + p01.available + " free."
      : so.id + " has " + m.reserved + " allocated for O’Neill and " + p01.available + " P01 elbows are free." + (m.pendingDispatch ? " Dispatch is awaiting Sage." : ""));
  }
  const dec = s.notes.filter(n => noteStatus(s, n).decision);
  if (dec.length) {
    const parts: string[] = [];
    const rank: Record<string, number> = { "receipt-check": 0, pending: 1, failed: 1, "unit-review": 2 };
    dec.slice().sort((a, b) => (rank[noteStatus(s, a).key] ?? 9) - (rank[noteStatus(s, b).key] ?? 9)).forEach(n => { const k = noteStatus(s, n).key;
      if (k === "receipt-check") parts.push("a " + n.lines[0].docQty + "-versus-" + n.lines[0].countedQty + " receipt check");
      if (k === "pending") parts.push("a posting awaiting confirmation");
      if (k === "failed") parts.push("a posting that failed with nothing written");
      if (k === "unit-review") parts.push("a lengths-to-metres conversion"); });
    out.push((dec.length === 1 ? "One delivery note needs" : numWord(dec.length) + " delivery notes need") + " a decision" + (parts.length ? ", including " + listJoin(parts.slice(0, 2)) : "") + ".");
  } else out.push("No delivery notes are waiting on a decision.");
  const so6 = order(s, "SO-4106");
  if (so6) { const m = lineMath(s, so6, so6.lines[0]);
    if (m.shortage > 0) out.push("Mercury’s reducer order is short by " + m.shortage + (m.reserved ? ", with " + m.reserved + " allocated." : "."));
    else if (m.remaining > 0) out.push("Mercury’s reducer order is fully allocated."); }
  const un = stockSummary(s).unverified.length;
  out.push(un ? (un === 1 ? "One sample item still needs a count." : numWord(un) + " sample items still need a count.") : "Every sample item has a verified count.");
  return out;
}
const numWord = (n: number) => ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven"][n] || String(n);
const listJoin = (a: string[]) => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];

export const productLabel = (p?: Product) => p ? p.code.replace("DEMO-", "") : "";
