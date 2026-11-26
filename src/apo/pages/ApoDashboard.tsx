import { useApo } from "../store";
import { useUi, go, openRecord } from "../nav";
import { goodsInSummary, stockSummary, positions, product, confirmedOrders, openEnquiries, shortOrders, lineMath, orderStatus, customer, noteStatus } from "../selectors";
import { fmtQty, fmtDate, dayKey } from "../format";
import { Metric, Chip, RefLink, EnvLabel, Btn } from "../ui";

export default function ApoDashboard() {
  const ui = useUi();
  return <div className="apo">{ui.dashTab === "stock" ? <StockHealth /> : <OrderProgress />}</div>;
}

function StockHealth() {
  const s = useApo(); const gi = goodsInSummary(s); const ss = stockSummary(s);
  const committed = positions(s).filter(p => p.reserved > 0 || p.held > 0 || !p.verified || p.pendingIn > 0);
  // Acknowledged movements per day (seeded and session events only, nothing invented).
  const days: Record<string, { at: number; in: number; out: number }> = {};
  s.movements.filter(m => m.type !== "opening").forEach(m => { const k = dayKey(m.at); days[k] = days[k] || { at: m.at, in: 0, out: 0 }; if (m.qty > 0) days[k].in++; else days[k].out++; });
  const dl = Object.values(days).sort((a, b) => a.at - b.at); const max = Math.max(1, ...dl.map(d => d.in + d.out));
  return <>
    <div className="apo-spread"><div><h2>Stock health</h2><div className="apo-sub">Counts derived from the sample data. No values, prices or trends are inferred.</div></div><EnvLabel /></div>
    <div className="apo-metrics">
      <Metric label="Notes to process" value={gi.toProcess} sub={gi.decisions + " need a decision"} onClick={() => go("Goods In", { goodsTab: "inbox" })} />
      <Metric label="Receipt decisions" value={gi.decisions} sub="Check, conversion or posting" onClick={() => go("Goods In", { goodsTab: "exceptions" })} />
      <Metric label="Sample items verified" value={ss.verified + " / " + ss.items} sub="Count coverage, not accuracy" onClick={() => go("Stock", { stockTab: "verification" })} />
      <Metric label="Product lines reserved" value={ss.reservedLines} sub={ss.heldLines + " with held units"} onClick={() => go("Stock", { stockTab: "availability" })} />
    </div>
    <div className="apo-grid2">
      <div className="apo-card apo-scroll"><div className="apo-pad" style={{ paddingBottom: 0 }}><h3>Committed, held or uncertain stock</h3></div>
        <table className="apo-table collapse"><thead><tr><th>Item</th><th className="apo-num">On hand</th><th className="apo-num">Reserved</th><th className="apo-num">Held</th><th className="apo-num">Available</th><th>Note</th></tr></thead>
          <tbody>{committed.map(x => { const p = product(s, x.productId)!; return <tr key={p.id} className="apo-tr" onClick={() => openRecord({ type: "product", id: p.id })}>
            <td className="span"><span className="apo-strong">{p.id}</span> <span className="apo-dim">{p.code.replace("DEMO-", "")}</span></td>
            <td data-l="On hand" className="apo-num">{x.verified ? fmtQty(x.onHand, p.unit) : "–"}</td><td data-l="Reserved" className="apo-num">{fmtQty(x.reserved, p.unit)}</td>
            <td data-l="Held" className="apo-num">{fmtQty(x.held, p.unit)}</td><td data-l="Available" className="apo-num apo-strong">{x.available === null ? "Unknown" : fmtQty(x.available, p.unit)}</td>
            <td>{!x.verified ? <Chip tone="warn">Needs count</Chip> : x.pendingIn ? <Chip tone="info">{fmtQty(x.pendingIn, p.unit)} pending Sage</Chip> : x.held ? <Chip tone="neutral">Held units</Chip> : <Chip tone="neutral">Reserved</Chip>}</td></tr>; })}</tbody></table></div>
      <div className="apo-card apo-pad"><h3>Acknowledged movements by day</h3><div className="apo-sub" style={{ marginTop: 4 }}>Number of receipt (in) and dispatch or count (out/other) movements, from the demo ledger.</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>{dl.map(d => <div key={dayKey(d.at)} className="apo-row" style={{ gap: 10, flexWrap: "nowrap", fontSize: 12.5 }}>
          <span className="apo-dim" style={{ width: 56 }}>{fmtDate(d.at)}</span>
          <span style={{ flex: 1, display: "flex", gap: 3 }}><span className="apo-bar" style={{ width: (d.in / max * 100) + "%" }} title={d.in + " in"} /><span className="apo-bar" style={{ width: (d.out / max * 100) + "%", background: "var(--warn)" }} title={d.out + " out"} /></span>
          <span style={{ width: 70, textAlign: "right" }}>{d.in} in · {d.out} out</span></div>)}</div></div>
    </div>
  </>;
}

function OrderProgress() {
  const s = useApo(); const ords = confirmedOrders(s); const short = shortOrders(s);
  const part = ords.filter(o => o.lines.some(l => { const m = lineMath(s, o, l); return m.dispatched > 0 && m.remaining > 0; }));
  const byProduct: Record<string, { ordered: number; dispatched: number; remaining: number }> = {};
  ords.forEach(o => o.lines.forEach(l => { const m = lineMath(s, o, l); const b = byProduct[l.productId] = byProduct[l.productId] || { ordered: 0, dispatched: 0, remaining: 0 }; b.ordered += m.ordered; b.dispatched += m.dispatched; b.remaining += m.remaining; }));
  return <>
    <div className="apo-spread"><div><h2>Order progress</h2><div className="apo-sub">Orders are counted, not summed across pieces and metres. No revenue, savings or on-time percentages.</div></div><EnvLabel /></div>
    <div className="apo-metrics">
      <Metric label="Confirmed orders" value={ords.length} sub={openEnquiries(s).length + " open enquiry"} onClick={() => go("Orders", { ordersTab: "overview" })} />
      <Metric label="With a stock shortage" value={short.length} sub={short.map(o => o.id).join(", ") || "None"} />
      <Metric label="Part dispatched" value={part.length} sub={part.map(o => o.id).join(", ") || "None"} />
      <Metric label="Update drafts" value={s.drafts.filter(d => d.state === "draft").length} sub={s.drafts.filter(d => d.state === "approved").length + " approved, none sent"} onClick={() => go("Orders", { ordersTab: "drafts" })} />
    </div>
    <div className="apo-grid2">
      <div className="apo-card apo-scroll"><div className="apo-pad" style={{ paddingBottom: 0 }}><h3>Quantities by product</h3></div>
        <table className="apo-table collapse"><thead><tr><th>Item</th><th>Unit</th><th className="apo-num">Ordered</th><th className="apo-num">Dispatched</th><th className="apo-num">Outstanding</th></tr></thead>
          <tbody>{Object.entries(byProduct).map(([pid, b]) => { const p = product(s, pid)!; return <tr key={pid}><td className="span"><RefLink r={{ type: "product", id: pid }}>{pid} · {p.code.replace("DEMO-", "")}</RefLink></td><td data-l="Unit">{p.unit}</td>
            <td data-l="Ordered" className="apo-num">{fmtQty(b.ordered, p.unit)}</td><td data-l="Dispatched" className="apo-num">{fmtQty(b.dispatched, p.unit)}</td><td data-l="Outstanding" className="apo-num apo-strong">{fmtQty(b.remaining, p.unit)}</td></tr>; })}</tbody></table></div>
      <div className="apo-card apo-pad"><h3>Next actions</h3>
        <div className="apo-list" style={{ marginTop: 4 }}>
          {[...openEnquiries(s), ...ords].map(o => { const st = orderStatus(s, o); if (st.label === "Dispatched") return null;
            return <div key={o.id} className="apo-spread" style={{ fontSize: 13 }}><span><RefLink r={{ type: "order", id: o.id }} /> <span className="apo-dim">· {customer(s, o.customerId)?.name}</span></span><Chip tone={st.tone}>{st.next}</Chip></div>; })}
          {s.notes.filter(n => noteStatus(s, n).key === "ready").map(n => <div key={n.id} className="apo-spread" style={{ fontSize: 13 }}><RefLink r={{ type: "note", id: n.id }} /><Btn sm onClick={() => go("Goods In", { goodsTab: "review", reviewNote: n.id })}>Post receipt</Btn></div>)}
        </div></div>
    </div>
  </>;
}
