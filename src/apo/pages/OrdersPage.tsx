import { useState } from "react";
import { getState, useApo, reserveEnquiry, allocate, releaseToPicking, confirmPick, dispatchPicks, generateTracker, createDraft, approveDraft, setPrefs, toast } from "../store";
import { useUi, setUi, openRecord } from "../nav";
import { lineMath, orderStatus, product, customer, trackerRows, trackerFreshness, TEMPLATES, confirmedOrders, openEnquiries, shortOrders, staffName } from "../selectors";
import { fmtQty, fmtDateTime, relDay } from "../format";
import { Chip, Btn, Metric, RefLink, Empty, EnvLabel } from "../ui";
import { toCsv, download, stamp } from "../csv";
import type { ApoState, Order } from "../types";

export default function OrdersPage() {
  const ui = useUi();
  return <div className="apo">
    {ui.ordersTab === "overview" && <Overview />}
    {ui.ordersTab === "picking" && <Picking />}
    {ui.ordersTab === "trackers" && <Trackers />}
    {ui.ordersTab === "drafts" && <Drafts />}
  </div>;
}

export function OrderActions({ o, s }: { o: Order; s: ApoState }) {
  const [qty, setQty] = useState("");
  if (o.kind === "enquiry") {
    if (o.stage !== "enquiry") return <Btn sm onClick={() => openRecord({ type: "order", id: o.convertedTo! })}>Open {o.convertedTo}</Btn>;
    const m = lineMath(s, o, o.lines[0]); const ok = (m.free ?? 0) >= m.ordered;
    return <Btn sm kind={ok ? "primary" : undefined} disabled={!ok} title={ok ? "" : "Only " + Math.max(0, m.free ?? 0) + " free"} onClick={() => reserveEnquiry(o.id)}>Reserve {m.ordered} for {customer(s, o.customerId)?.name}</Btn>;
  }
  const ms = o.lines.map(l => lineMath(s, o, l));
  const alloc = ms.find(m => m.unallocated > 0 && (m.free ?? 0) > 0);
  if (alloc) { const can = Math.min(alloc.unallocated, alloc.free ?? 0);
    return <div className="apo-row" style={{ gap: 6, flexWrap: "nowrap" }} onClick={e => e.stopPropagation()}>
      <input className="apo-input num" style={{ width: 64, height: 28 }} aria-label="Quantity to allocate" placeholder={String(can)} value={qty} onChange={e => setQty(e.target.value)} />
      <Btn sm kind="primary" onClick={() => { if (allocate(o.id, alloc.line.id, Number(qty || can)).ok) setQty(""); }}>Allocate</Btn></div>; }
  const picks = s.picks.filter(p => p.orderId === o.id && (p.state === "open" || p.state === "picked"));
  if (picks.length) return <Btn sm onClick={() => setUi({ ordersTab: "picking" })}>Open picking</Btn>;
  if (ms.some(m => m.reserved > 0 && m.remaining > 0) && !s.picks.some(p => p.orderId === o.id && p.state === "dispatching")) return <Btn sm onClick={() => releaseToPicking(o.id)}>Release to picking</Btn>;
  return null;
}

function Overview() {
  const s = useApo();
  const enq = s.orders.filter(o => o.kind === "enquiry"); const ords = confirmedOrders(s);
  const short = shortOrders(s); const part = ords.filter(o => o.lines.some(l => { const m = lineMath(s, o, l); return m.dispatched > 0 && m.remaining > 0; }));
  const row = (o: Order) => { const c = customer(s, o.customerId)!; const st = orderStatus(s, o);
    return <tr key={o.id} className="apo-tr" tabIndex={0} onClick={() => openRecord({ type: "order", id: o.id })} onKeyDown={e => { if (e.key === "Enter") openRecord({ type: "order", id: o.id }); }}>
      <td className="span"><span className="apo-strong">{o.id}</span> <span className="apo-dim">· {c.name}</span><div className="apo-desc">PO {o.po}{o.fromEnquiry ? " · from " + o.fromEnquiry : ""}</div></td>
      <td data-l="Lines">{o.lines.map(l => { const p = product(s, l.productId)!; const m = lineMath(s, o, l);
        return <div key={l.id} style={{ fontSize: 12.5 }}><span className="apo-strong">{p.id}</span> <span className="apo-dim">{p.code.replace("DEMO-", "")}</span> · {m.remaining} of {fmtQty(m.ordered, p.unit)} open{m.reserved ? ", " + m.reserved + " reserved" : ""}{m.shortage ? ", short " + m.shortage : ""}</div>; })}</td>
      <td><Chip tone={st.tone}>{st.label}</Chip></td>
      <td data-l="Next" onClick={e => e.stopPropagation()}><OrderActions o={o} s={s} /></td>
    </tr>; };
  return <>
    <div className="apo-spread"><div><h2>Orders</h2><div className="apo-sub">One enquiry and the confirmed orders it competes with for stock. Reservations never exceed what is free; held, unverified and unacknowledged stock is never allocated.</div></div><EnvLabel /></div>
    <div className="apo-metrics">
      <Metric label="Confirmed orders" value={ords.length} sub={ords.filter(o => orderStatus(s, o).label === "Dispatched").length + " fully dispatched"} />
      <Metric label="Open enquiries" value={openEnquiries(s).length} sub="Not counted as demand" />
      <Metric label="Orders with a shortage" value={short.length} sub={short.map(o => o.id).join(", ") || "None"} />
      <Metric label="Part dispatched" value={part.length} sub={part.map(o => o.id).join(", ") || "None"} />
    </div>
    <div className="apo-card apo-scroll"><table className="apo-table collapse">
      <thead><tr><th>Record</th><th>Lines</th><th>Status</th><th>Next action</th></tr></thead>
      <tbody>
        <tr><td colSpan={4} className="apo-label" style={{ height: 32 }}>Enquiries</td></tr>
        {enq.map(row)}
        <tr><td colSpan={4} className="apo-label" style={{ height: 32 }}>Confirmed orders</td></tr>
        {ords.slice().sort((a, b) => a.id.localeCompare(b.id)).map(row)}
      </tbody></table></div>
  </>;
}

function Picking() {
  const s = useApo();
  const [qty, setQty] = useState<Record<string, string>>({});
  const active = s.picks.filter(p => p.state !== "cancelled" && p.state !== "dispatched");
  const byOrder = [...new Set(active.map(p => p.orderId))];
  const done = s.dispatches.filter(d => !d.includedInOpeningBaseline).sort((a, b) => b.at - a.at);
  const printNote = (id: string) => {
    const d = s.dispatches.find(x => x.id === id)!; const o = s.orders.find(x => x.id === d.orderId)!;
    const w = window.open("", "_blank", "width=720,height=900"); if (!w) { toast("Allow pop-ups to print the sample dispatch note.", "warn"); return; }
    w.document.write("<!doctype html><title>" + d.noteRef + " sample dispatch note</title><body style='font:14px system-ui;padding:40px;color:#17212B'><div style='border:2px solid #8A4B08;color:#8A4B08;display:inline-block;padding:3px 8px;border-radius:4px'>Sample dispatch note · demo</div><h1>API Sales · dispatch note " + d.noteRef + "</h1><p>Order " + o.id + " · customer PO " + o.po + " · " + (customer(s, o.customerId)?.name || "") + "<br>Dispatched " + fmtDateTime(d.at) + " by " + staffName(s, d.by) + "</p><table border=1 cellpadding=8 style='border-collapse:collapse;width:100%'><tr><th align=left>Item</th><th align=left>Description</th><th align=right>Qty</th></tr>"
      + d.lines.map(l => { const p = product(s, l.productId)!; return "<tr><td>" + p.code + "</td><td>" + p.desc + "</td><td align=right>" + fmtQty(l.qty, p.unit) + "</td></tr>"; }).join("") + "</table><p style='color:#666'>Fictional demo document. Not a real consignment.</p><script>print()</" + "script>");
    w.document.close();
  };
  return <>
    <div className="apo-spread"><div><h2>Picking & dispatch</h2><div className="apo-sub">Dara’s pick lists with exact specification and bin. Confirm the picked quantity, then dispatch against the order’s own reservation.</div></div><EnvLabel /></div>
    {byOrder.length ? byOrder.map(oid => { const o = s.orders.find(x => x.id === oid)!; const ps = active.filter(p => p.orderId === oid);
      const anyPicked = ps.some(p => p.state === "picked"); const sending = ps.some(p => p.state === "dispatching");
      return <div key={oid} className="apo-card apo-pad">
        <div className="apo-spread"><div className="apo-row"><h3>{oid}</h3><span className="apo-dim">{customer(s, o.customerId)?.name} · PO {o.po}</span><Chip tone={orderStatus(s, o).tone}>{orderStatus(s, o).label}</Chip></div>
          <Btn kind="primary" disabled={!anyPicked || sending} onClick={() => dispatchPicks(oid)}>{sending ? "Awaiting Sage…" : "Dispatch picked items"}</Btn></div>
        <table className="apo-table collapse" style={{ marginTop: 8 }}><thead><tr><th>Item</th><th>Bin</th><th className="apo-num">To pick</th><th className="apo-num">Reserved</th><th>Assignee</th><th>Picked</th></tr></thead>
          <tbody>{ps.map(p => { const pr = product(s, p.productId)!; const m = lineMath(s, o, o.lines.find(l => l.id === p.lineId)!);
            return <tr key={p.id}><td className="span"><RefLink r={{ type: "product", id: pr.id }}>{pr.id} · {pr.code.replace("DEMO-", "")}</RefLink><div className="apo-desc">{pr.desc}</div></td>
              <td data-l="Bin" className="apo-strong">{p.bin}</td><td data-l="To pick" className="apo-num apo-strong">{fmtQty(p.qty, pr.unit)}</td><td data-l="Reserved" className="apo-num">{fmtQty(m.reserved, pr.unit)}</td>
              <td data-l="Assignee" className="apo-dim">{staffName(s, p.assignee)}</td>
              <td>{p.state === "open" ? <div className="apo-row" style={{ gap: 6, flexWrap: "nowrap" }}><input className="apo-input num" style={{ width: 70, height: 30 }} aria-label={"Picked quantity " + pr.id} inputMode="decimal" value={qty[p.id] ?? String(p.qty)} onChange={e => setQty({ ...qty, [p.id]: e.target.value })} />
                <Btn sm onClick={() => confirmPick(p.id, Number(qty[p.id] ?? p.qty))}>Confirm picked</Btn></div>
                : <Chip tone={p.state === "picked" ? "ok" : "info"}>{p.state === "picked" ? "Picked " + fmtQty(p.pickedQty, pr.unit) : "Dispatching"}</Chip>}</td></tr>; })}</tbody></table>
        {ps.some(p => p.state === "picked" && (p.pickedQty || 0) < p.qty) && <div className="apo-note warn" style={{ marginTop: 8 }}>Partial pick: dispatch sends what was picked; the balance stays reserved and a follow-up task is created.</div>}
      </div>; }) : <div className="apo-card"><Empty>No open picks. Reserve stock on an order or release a reserved order to picking.</Empty></div>}
    <div className="apo-card apo-pad"><h3>Recent dispatches</h3>
      {done.length ? <div className="apo-list" style={{ marginTop: 6 }}>{done.map(d => <div key={d.id} className="apo-spread" style={{ fontSize: 13 }}>
        <span><RefLink r={{ type: "dispatch", id: d.id }} /> · {d.orderId} · {d.lines.map(l => { const p = product(s, l.productId)!; return fmtQty(l.qty, p.unit) + " " + p.id; }).join(", ")} · <span className="apo-dim">{relDay(d.at)} {d.state === "acknowledged" ? "" : "· awaiting Sage"}</span></span>
        {d.state === "acknowledged" && <Btn sm onClick={() => printNote(d.id)}>Print sample note</Btn>}</div>)}</div> : <div className="apo-dim" style={{ fontSize: 13, marginTop: 6 }}>No dispatches in this session yet.</div>}
    </div>
  </>;
}

function Trackers() {
  const s = useApo(); const ui = useUi(); const cid = ui.trackerCustomer; const c = customer(s, cid)!;
  const tpl = TEMPLATES[c.templateId]; const live = trackerRows(s, cid);
  const versions = s.trackers.filter(t => t.customerId === cid).sort((a, b) => b.at - a.at);
  const [view, setView] = useState<string>("live");
  const shown = view === "live" ? null : s.trackers.find(t => t.id === view);
  const rows = shown ? shown.rows : live;
  const dl = (rowsIn: typeof live, vid: string) => download("API-demo-" + c.name.replace(/[^a-z]/gi, "") + "-tracker-" + vid + "-" + stamp() + ".csv",
    toCsv([["Demo tracker (fictional data) · " + c.name + " · " + vid + " · as of " + fmtDateTime(shown?.at || Date.now())], tpl.cols, ...rowsIn.map(r => r.cells)]));
  return <>
    <div className="apo-spread"><div><h2>Customer trackers</h2><div className="apo-sub">Built from the same order and dispatch records. Each customer keeps its own column layout. Receipt of stock is not dispatch of an order.</div></div>
      <div className="apo-row">{s.customers.map(x => <button key={x.id} className={"apo-tab" + (x.id === cid ? " on" : "")} onClick={() => { setUi({ trackerCustomer: x.id }); setView("live"); }}>{x.name}</button>)}</div></div>
    <div className="apo-card apo-pad">
      <div className="apo-spread">
        <div className="apo-row"><h3>{c.name}</h3><Chip tone="neutral" plain>{tpl.name}</Chip>
          {shown ? <Chip tone={trackerFreshness(s, shown.id) === "current" ? "ok" : "warn"}>{shown.id} snapshot · {trackerFreshness(s, shown.id) === "current" ? "current" : "stale, data changed"}</Chip> : <Chip tone="info">Live preview · as of {fmtDateTime(Date.now())}</Chip>}</div>
        <div className="apo-row">
          <select className="apo-input" aria-label="Tracker version" value={view} onChange={e => setView(e.target.value)} style={{ height: 32 }}><option value="live">Live preview</option>{versions.map(v => <option key={v.id} value={v.id}>{v.id} · {fmtDateTime(v.at)}</option>)}</select>
          <Btn onClick={() => { const id = generateTracker(cid); setView(id); }}>Generate version</Btn>
          <Btn kind="primary" disabled={!rows.length} onClick={() => { if (shown) dl(rows, shown.id); else { const id = generateTracker(cid); const t = getState().trackers.find(x => x.id === id)!; setView(id); dl(t.rows, id); } }}>Download CSV</Btn>
        </div>
      </div>
      <div className="apo-scroll" style={{ marginTop: 10 }}>{rows.length ? <table className="apo-table">
        <thead><tr>{tpl.cols.map(h => <th key={h} className={/Ordered|Dispatched|Outstanding|Quantity|Balance/.test(h) ? "apo-num" : ""}>{h}</th>)}</tr></thead>
        <tbody>{rows.map(r => <tr key={r.lineId} className="apo-tr" onClick={() => openRecord({ type: "order", id: r.orderId })}>{r.cells.map((v, i) =>
          <td key={i} className={/Ordered|Dispatched|Outstanding|Quantity|Balance/.test(tpl.cols[i]) ? "apo-num apo-strong" : ""} style={{ maxWidth: i === 2 ? 360 : undefined, minWidth: i === 2 ? 240 : undefined, whiteSpace: i === 2 ? "normal" : "nowrap", fontSize: 12.5 }}>{v}</td>)}</tr>)}</tbody></table>
        : <Empty>No confirmed order lines for {c.name}. Enquiries are not tracked.</Empty>}</div>
      <div className="apo-faint" style={{ fontSize: 11.5, marginTop: 8 }}>Excel-compatible CSV (UTF-8, quoted cells). Downloading does not update any existing spreadsheet. Rows link to their order.</div>
    </div>
  </>;
}

function Drafts() {
  const s = useApo();
  const [copied, setCopied] = useState("");
  const ds = s.drafts.slice().sort((a, b) => b.at - a.at);
  return <>
    <div className="apo-spread"><div><h2>Update drafts</h2><div className="apo-sub">Covering notes generated from a tracker version with exact current quantities. Approval records a decision; nothing is sent from the demo.</div></div>
      <div className="apo-row"><select className="apo-input" aria-label="Customer" id="draft-cust" defaultValue="c-oneill" style={{ height: 34 }}>{s.customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <Btn kind="primary" onClick={() => createDraft((document.getElementById("draft-cust") as HTMLSelectElement).value)}>Prepare update</Btn></div></div>
    <div className="apo-card apo-pad"><div className="apo-spread"><div><h3>Reporting preference</h3><div className="apo-sub">Proposed and simulated. The frontend does not run scheduled jobs.</div></div>
      <div className="apo-row">{["Friday", "Monday"].map(d => <label key={d} className="apo-row" style={{ gap: 6, fontSize: 13 }}><input type="checkbox" checked={s.prefs.reportDays.includes(d)} onChange={e => setPrefs({ reportDays: e.target.checked ? [...s.prefs.reportDays, d] : s.prefs.reportDays.filter(x => x !== d) })} />{d}</label>)}</div></div></div>
    {ds.length ? ds.map(d => { const c = customer(s, d.customerId)!; const fresh = trackerFreshness(s, d.trackerId);
      return <div key={d.id} className="apo-card apo-pad">
        <div className="apo-spread"><div className="apo-row"><h3>{d.id} · {c.name}</h3><Chip tone={d.state === "approved" ? "ok" : "info"}>{d.state === "approved" ? "Approved for sending" : "Draft ready"}</Chip>
          <Chip tone={fresh === "current" ? "neutral" : "warn"}>{d.trackerId} · {fresh === "current" ? "matches current data" : "stale, regenerate"}</Chip></div>
          <span className="apo-dim" style={{ fontSize: 12 }}>Recipients: not configured (demo)</span></div>
        <pre className="apo-note" style={{ whiteSpace: "pre-wrap", fontFamily: "inherit", margin: "10px 0 0" }}>{d.text}</pre>
        <div className="apo-row" style={{ marginTop: 10 }}>
          <Btn onClick={async () => { try { await navigator.clipboard.writeText(d.text); setCopied(d.id); setTimeout(() => setCopied(""), 1800); } catch { toast("Clipboard blocked. Select the text and copy it manually.", "warn"); } }}>{copied === d.id ? "Copied" : "Copy text"}</Btn>
          <Btn onClick={() => download("API-demo-" + d.id + "-update.txt", "DEMO DRAFT (fictional data, not sent)\n\n" + d.text, "text/plain;charset=utf-8")}>Download report</Btn>
          {d.state === "draft" && <Btn kind="primary" onClick={() => approveDraft(d.id)}>Approve draft</Btn>}
          {d.state === "approved" && <span className="apo-dim" style={{ fontSize: 12.5 }}>Approved by {staffName(s, d.approvedBy)} {d.approvedAt ? fmtDateTime(d.approvedAt) : ""}. Not sent: send from your own email.</span>}
          {fresh === "stale" && <Btn kind="ghost" onClick={() => createDraft(d.customerId)}>Regenerate from current data</Btn>}
        </div>
      </div>; }) : <div className="apo-card"><Empty>No drafts yet. Prepare one for O’Neill to see the tracker and covering note side by side.</Empty></div>}
  </>;
}

