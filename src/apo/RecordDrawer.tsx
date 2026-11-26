/* One drawer for every record type, opened from tables, chat, Activity,
   Records and the Ontology. */
import { useApo, releaseReservation } from "./store";
import { useUi, setUi, closeRecord, openInModule, go } from "./nav";
import { position, product, customer, supplier, lineMath, orderStatus, noteStatus, staffName, trackerRows, TEMPLATES, confirmedOrders } from "./selectors";
import { fmtQty, fmtDateTime } from "./format";
import { Drawer, Tabs, Chip, Btn, RefLink, Empty } from "./ui";
import { OrderActions } from "./pages/OrdersPage";
import type { ApoState, Ref } from "./types";

export default function RecordDrawer() {
  const s = useApo(); const ui = useUi(); const r = ui.drawer;
  if (!r) return null;
  const tab = ui.drawerTab; const setTab = (t: string) => setUi({ drawerTab: t });
  if (r.type === "product") return <ProductDrawer s={s} id={r.id} tab={tab} setTab={setTab} />;
  if (r.type === "order") return <OrderDrawer s={s} id={r.id} />;
  if (r.type === "note") return <NoteDrawer s={s} id={r.id} />;
  if (r.type === "dispatch") return <DispatchDrawer s={s} id={r.id} />;
  return <SimpleDrawer s={s} r={r} />;
}

const Events = ({ s, match }: { s: ApoState; match: (r: Ref) => boolean }) => {
  const ev = s.events.filter(e => e.refs.some(match)).sort((a, b) => b.at - a.at);
  return ev.length ? <div className="apo-list">{ev.map(e => <div key={e.id} style={{ fontSize: 12.5 }}>
    <div className="apo-row" style={{ gap: 8 }}><Chip tone="neutral" plain>{e.type}</Chip><span className="apo-dim">{fmtDateTime(e.at)} · {staffName(s, e.actor)}{e.simulated ? " · simulated" : ""}</span></div>
    <div style={{ marginTop: 4 }}>{e.text}</div></div>)}</div> : <div className="apo-dim" style={{ fontSize: 13 }}>No activity yet.</div>;
};

function ProductDrawer({ s, id, tab, setTab }: { s: ApoState; id: string; tab: string; setTab: (t: string) => void }) {
  const p = product(s, id); if (!p) return null; const x = position(s, id);
  const mv = s.movements.filter(m => m.productId === id).sort((a, b) => b.at - a.at);
  const res = s.reservations.filter(r => r.productId === id && (r.active || r.original !== r.qty));
  const notes = s.notes.filter(n => n.lines.some(l => l.productId === id));
  const aliases = s.aliases.filter(a => a.productId === id);
  const enq = s.orders.filter(o => o.kind === "enquiry" && o.stage === "enquiry" && o.lines.some(l => l.productId === id));
  const holds = s.holds.filter(h => h.productId === id);
  return <Drawer title={p.id + " · " + p.code} sub={p.desc} onClose={closeRecord}
    head={<Tabs value={(["overview", "movements", "reservations", "documents"].includes(tab) ? tab : "overview") as string} onChange={setTab} items={[["overview", "Overview"], ["movements", "Movements"], ["reservations", "Reservations"], ["documents", "Source documents"]]} />}>
    {(tab === "overview" || !["movements", "reservations", "documents"].includes(tab)) && <>
      <div className="apo-kv">
        <div><span>On hand</span><b>{x.verified ? fmtQty(x.onHand, p.unit) : "Unverified"}</b></div>
        <div><span>Reserved</span><b>{fmtQty(x.reserved, p.unit)}</b></div>
        <div><span>Held (Q-01)</span><b>{fmtQty(x.held, p.unit)}</b></div>
        <div><span>Available</span><b style={{ color: "var(--accent)" }}>{x.available === null ? "Unknown" : fmtQty(x.available, p.unit)}</b></div>
      </div>
      {!x.verified && <div className="apo-note warn">Imported reference {fmtQty(p.importedRef, p.unit)} is not verified. Nothing can be promised or allocated until a count is approved. <button className="apo-link" onClick={() => go("Stock", { stockTab: "verification" })}>Request count</button></div>}
      {x.pendingIn > 0 && <div className="apo-note">{fmtQty(x.pendingIn, p.unit)} physically received and waiting for Sage acknowledgement. Not included in available.</div>}
      <div className="apo-note">Available = on hand {x.verified ? fmtQty(x.onHand, p.unit) : "?"} − reserved {fmtQty(x.reserved, p.unit)} − held {fmtQty(x.held, p.unit)}. {x.lastVerifiedAt ? "Baseline verified " + fmtDateTime(x.lastVerifiedAt) + "." : ""}</div>
      <table className="apo-table"><tbody>
        {[["Type", p.type], ["Size", p.size + "-inch"], ["Material", p.material], ["Schedule", p.schedule], ...(p.rating ? [["Rating", p.rating]] : []), ["Stock unit", p.unit], ["Primary bin", p.bin + " · " + s.locations.find(l => l.id === p.bin)?.name]].map(([k, v]) =>
          <tr key={k}><td className="apo-dim" style={{ width: 140 }}>{k}</td><td>{v}</td></tr>)}
        {holds.map((h, i) => <tr key={i}><td className="apo-dim">Held</td><td>{fmtQty(h.qty, p.unit)} in {h.bin}: {h.reason}</td></tr>)}
      </tbody></table>
      {aliases.length > 0 && <div><div className="apo-label" style={{ marginBottom: 6 }}>Supplier wording</div>{aliases.map(a => <div key={a.id} className="apo-spread" style={{ fontSize: 12.5, padding: "4px 0" }}><span className="apo-mono">{a.text}</span><Chip tone={a.state === "approved" ? "ok" : "warn"}>{supplier(s, a.supplierId)?.name.replace(" — demo", "")} · {a.state}</Chip></div>)}</div>}
      <div className="apo-row">
        {enq.map(o => <OrderActions key={o.id} o={o} s={s} />)}
        <Btn onClick={() => go("Orders", { ordersTab: "picking" })}>Open picking</Btn>
        {notes[0] && <Btn kind="ghost" onClick={() => openInModule({ type: "note", id: notes[0].id })}>View source note</Btn>}
      </div>
      <div className="apo-faint" style={{ fontSize: 11.5 }}>Reservations are made against an enquiry or order, never as a free-standing hold. Material and specification values are demo identifiers, not engineering recommendations.</div>
    </>}
    {tab === "movements" && (mv.length ? <table className="apo-table"><thead><tr><th>When</th><th>Type</th><th className="apo-num">Qty</th><th>Source</th></tr></thead><tbody>
      {mv.map(m => <tr key={m.id}><td className="apo-dim">{fmtDateTime(m.at)}</td><td>{m.type}{m.includedInOpeningBaseline && <div className="apo-desc">Included in opening baseline</div>}</td>
        <td className="apo-num apo-strong">{m.qty > 0 ? "+" : "−"}{fmtQty(Math.abs(m.qty), p.unit)}</td>
        <td>{m.sourceType === "note" ? <RefLink r={{ type: "note", id: m.sourceId }} /> : m.sourceType === "dispatch" ? <RefLink r={{ type: "dispatch", id: m.sourceId }} /> : m.sourceId}{m.sageRef && <div className="apo-desc apo-mono">{m.sageRef}</div>}</td></tr>)}
    </tbody></table> : <Empty>No movements.</Empty>)}
    {tab === "reservations" && (res.length ? <table className="apo-table"><thead><tr><th>Order</th><th>Customer</th><th className="apo-num">Reserved</th><th></th></tr></thead><tbody>
      {res.map(r => { const o = s.orders.find(x => x.id === r.orderId)!; return <tr key={r.id}><td><RefLink r={{ type: "order", id: r.orderId }} /></td><td>{customer(s, o.customerId)?.name}</td>
        <td className="apo-num">{r.active ? fmtQty(r.qty, p.unit) : <span className="apo-dim">Consumed by dispatch</span>}</td>
        <td>{r.active && <Btn sm kind="ghost" onClick={() => releaseReservation(r.id)}>Release</Btn>}</td></tr>; })}
    </tbody></table> : <Empty>No reservations.</Empty>)}
    {tab === "documents" && (notes.length ? <div className="apo-list">{notes.map(n => { const l = n.lines.find(k => k.productId === id)!;
      return <div key={n.id} className="apo-spread"><div><RefLink r={{ type: "note", id: n.id }} /> <span className="apo-dim">· {supplier(s, n.supplierId)?.name}</span><div className="apo-desc apo-mono">{l.raw}</div></div><Chip tone={noteStatus(s, n).tone}>{noteStatus(s, n).label}</Chip></div>; })}</div>
      : <Empty>No delivery notes reference this item.</Empty>)}
  </Drawer>;
}

function OrderDrawer({ s, id }: { s: ApoState; id: string }) {
  const o = s.orders.find(x => x.id === id); if (!o) return null; const c = customer(s, o.customerId)!; const st = orderStatus(s, o);
  return <Drawer title={o.id + " · " + c.name} sub={(o.kind === "enquiry" ? "Enquiry" : "Confirmed order") + " · customer PO " + o.po + " (fictional) · owner " + staffName(s, o.owner)} onClose={closeRecord}>
    <div className="apo-row"><Chip tone={st.tone}>{st.label}</Chip>{o.fromEnquiry && <span className="apo-dim" style={{ fontSize: 12.5 }}>Converted from <RefLink r={{ type: "order", id: o.fromEnquiry }} /></span>}{o.convertedTo && <span className="apo-dim" style={{ fontSize: 12.5 }}>Now <RefLink r={{ type: "order", id: o.convertedTo }} /></span>}</div>
    {o.note && <div className="apo-note">{o.note}</div>}
    <table className="apo-table"><thead><tr><th>Item</th><th className="apo-num">Ordered</th><th className="apo-num">Dispatched</th><th className="apo-num">Reserved</th><th className="apo-num">Short</th></tr></thead><tbody>
      {o.lines.map(l => { const p = product(s, l.productId)!; const m = lineMath(s, o, l); return <tr key={l.id}>
        <td><RefLink r={{ type: "product", id: p.id }}>{p.id} · {p.code.replace("DEMO-", "")}</RefLink></td>
        <td className="apo-num">{fmtQty(m.ordered, p.unit)}</td><td className="apo-num">{fmtQty(m.dispatched, p.unit)}</td><td className="apo-num">{fmtQty(m.reserved, p.unit)}</td>
        <td className="apo-num">{o.stage === "converted" ? <span className="apo-faint">see {o.convertedTo}</span> : m.shortage ? <span style={{ color: "var(--warn)" }}>{fmtQty(m.shortage, p.unit)}</span> : "0"}</td></tr>; })}
    </tbody></table>
    {o.lines.map(l => { const m = lineMath(s, o, l); const p = product(s, l.productId)!;
      return o.kind === "order" && m.remaining > 0 ? <div key={l.id} className="apo-note">{p.id}: {m.remaining} still to dispatch, {m.reserved} reserved for this line, {Math.max(0, m.free ?? 0)} free elsewhere{m.shortage ? ", short " + m.shortage : ""}.</div>
        : o.kind === "enquiry" && o.stage === "enquiry" ? <div key={l.id} className="apo-note">{p.code}: {m.ordered} requested, {Math.max(0, m.free ?? 0)} free to allocate. {(m.free ?? 0) >= m.ordered ? "Can supply now." : "Short " + (m.ordered - Math.max(0, m.free ?? 0)) + "."}</div> : null; })}
    <div className="apo-row"><OrderActions o={o} s={s} /><Btn kind="ghost" onClick={() => go("Orders", { ordersTab: "trackers", trackerCustomer: o.customerId })}>Customer tracker</Btn></div>
    <div><div className="apo-label" style={{ marginBottom: 6 }}>Dispatches</div>{s.dispatches.filter(d => d.orderId === o.id).map(d => <div key={d.id} style={{ fontSize: 13, padding: "3px 0" }}><RefLink r={{ type: "dispatch", id: d.id }} /> · {d.lines.map(l => fmtQty(l.qty, product(s, l.productId)!.unit) + " " + l.productId).join(", ")} · {fmtDateTime(d.at)}{d.includedInOpeningBaseline ? " · in opening baseline" : ""}{d.state !== "acknowledged" ? " · awaiting Sage" : ""}</div>)}
      {!s.dispatches.some(d => d.orderId === o.id) && <div className="apo-dim" style={{ fontSize: 13 }}>No dispatch yet.</div>}</div>
    <div><div className="apo-label" style={{ marginBottom: 6 }}>Activity</div><Events s={s} match={r => r.type === "order" && (r.id === o.id || r.id === o.fromEnquiry || r.id === o.convertedTo)} /></div>
  </Drawer>;
}

function NoteDrawer({ s, id }: { s: ApoState; id: string }) {
  const n = s.notes.find(x => x.id === id); if (!n) return null; const st = noteStatus(s, n); const job = s.jobs.find(j => j.id === n.jobId) || s.jobs.find(j => j.sourceId === n.id);
  return <Drawer title={n.id + " · delivery note"} sub={supplier(s, n.supplierId)?.name + " · ref " + n.ref + " · " + fmtDateTime(n.date)} onClose={closeRecord}>
    <div className="apo-row"><Chip tone={st.tone}>{st.label}</Chip><Btn kind="primary" sm onClick={() => openInModule({ type: "note", id })}>Open in Goods In</Btn></div>
    <table className="apo-table"><thead><tr><th>Supplier wording</th><th className="apo-num">Paper</th><th>Product</th><th className="apo-num">Received</th></tr></thead><tbody>
      {n.lines.map(l => { const p = product(s, l.productId); return <tr key={l.id}><td className="apo-mono" style={{ fontSize: 12 }}>{l.raw}</td><td className="apo-num">{l.docQty} {l.docUnit}</td>
        <td>{p ? <RefLink r={{ type: "product", id: p.id }}>{p.id}</RefLink> : "–"}</td><td className="apo-num">{l.receivedQty !== undefined && p ? fmtQty(l.receivedQty, p.unit) : "–"}</td></tr>; })}
    </tbody></table>
    {n.duplicateOf && <div className="apo-note">Duplicate of <RefLink r={{ type: "note", id: n.duplicateOf }} />. Held; no movement of its own.</div>}
    {job && <div className="apo-card apo-pad"><div className="apo-label">Posting (simulated)</div><div style={{ fontSize: 13, marginTop: 6 }}>Key <span className="apo-mono">{job.idemKey}</span> · ref <span className="apo-mono">{job.sageRef || "unknown"}</span> · state {job.state}</div>
      <div className="apo-list" style={{ fontSize: 12.5 }}>{job.attempts.map((a, i) => <div key={i}><span className="apo-dim">{fmtDateTime(a.at)}</span> · {a.result}</div>)}</div></div>}
    <div><div className="apo-label" style={{ marginBottom: 6 }}>Activity</div><Events s={s} match={r => r.type === "note" && r.id === id} /></div>
  </Drawer>;
}

function DispatchDrawer({ s, id }: { s: ApoState; id: string }) {
  const d = s.dispatches.find(x => x.id === id); if (!d) return null; const job = s.jobs.find(j => j.sourceId === id);
  return <Drawer title={d.id + " · dispatch"} sub={"Order " + d.orderId + " · note " + d.noteRef + " · by " + staffName(s, d.by)} onClose={closeRecord}>
    <div className="apo-row"><Chip tone={d.state === "acknowledged" ? "ok" : "info"}>{d.state === "acknowledged" ? "Acknowledged" : "Awaiting Sage"}</Chip>{d.includedInOpeningBaseline && <Chip tone="neutral">Included in opening baseline</Chip>}<RefLink r={{ type: "order", id: d.orderId }} /></div>
    <table className="apo-table"><tbody>{d.lines.map(l => { const p = product(s, l.productId)!; return <tr key={l.lineId}><td><RefLink r={{ type: "product", id: p.id }}>{p.id} · {p.code}</RefLink></td><td className="apo-num apo-strong">{fmtQty(l.qty, p.unit)}</td></tr>; })}</tbody></table>
    {job && <div className="apo-note">Key <span className="apo-mono">{job.idemKey}</span> · ref <span className="apo-mono">{job.sageRef || "pending"}</span>. A repeat dispatch of the same picks is blocked.</div>}
    <Events s={s} match={r => r.type === "dispatch" && r.id === id} />
  </Drawer>;
}

function SimpleDrawer({ s, r }: { s: ApoState; r: Ref }) {
  if (r.type === "customer") { const c = customer(s, r.id)!; const os = s.orders.filter(o => o.customerId === r.id);
    return <Drawer title={c.name} sub={c.note} onClose={closeRecord}>
      <div className="apo-note">Illustrative account label. No contact details, logos or real project commitments are held in the demo. Tracker layout: {TEMPLATES[c.templateId].name}.</div>
      <div className="apo-list">{os.map(o => <div key={o.id} className="apo-spread"><RefLink r={{ type: "order", id: o.id }} /><Chip tone={orderStatus(s, o).tone}>{orderStatus(s, o).label}</Chip></div>)}</div>
      <Btn kind="primary" onClick={() => go("Orders", { ordersTab: "trackers", trackerCustomer: r.id })}>Open tracker ({trackerRows(s, r.id).length} lines)</Btn>
    </Drawer>; }
  if (r.type === "supplier") { const sp = supplier(s, r.id)!; const ns = s.notes.filter(n => n.supplierId === r.id); const al = s.aliases.filter(a => a.supplierId === r.id);
    return <Drawer title={sp.name} sub={sp.note} onClose={closeRecord}>
      <div><div className="apo-label" style={{ marginBottom: 6 }}>Delivery notes</div>{ns.length ? ns.map(n => <div key={n.id} className="apo-spread" style={{ padding: "4px 0" }}><RefLink r={{ type: "note", id: n.id }} /><Chip tone={noteStatus(s, n).tone}>{noteStatus(s, n).label}</Chip></div>) : <div className="apo-dim" style={{ fontSize: 13 }}>None in the demo.</div>}</div>
      <div><div className="apo-label" style={{ marginBottom: 6 }}>Mapping aliases</div>{al.length ? al.map(a => <div key={a.id} style={{ fontSize: 12.5, padding: "4px 0" }}><span className="apo-mono">{a.text}</span> → <RefLink r={{ type: "product", id: a.productId }} /> <Chip tone={a.state === "approved" ? "ok" : "warn"}>{a.state}</Chip><div className="apo-desc">{a.source}</div></div>) : <div className="apo-dim" style={{ fontSize: 13 }}>No aliases.</div>}</div>
    </Drawer>; }
  if (r.type === "location") { const l = s.locations.find(x => x.id === r.id)!;
    const items = r.id === "Q-01" ? s.holds.map(h => h.productId) : s.products.filter(p => p.bin === r.id).map(p => p.id);
    return <Drawer title={l.id + " · " + l.name} sub="Fictional site location" onClose={closeRecord}>
      <div className="apo-list">{items.map(pid => { const p = product(s, pid)!; const x = position(s, pid); const q = r.id === "Q-01" ? x.held : x.verified ? (x.onHand || 0) - x.held : null;
        return <div key={pid} className="apo-spread"><RefLink r={{ type: "product", id: pid }}>{pid} · {p.code.replace("DEMO-", "")}</RefLink><span className="apo-strong">{q === null ? "Unverified" : fmtQty(q, p.unit)}</span></div>; })}</div>
    </Drawer>; }
  if (r.type === "staff") { const st = s.staff.find(x => x.id === r.id)!;
    return <Drawer title={st.name} sub={st.role + (st.fictional ? " · fictional demo colleague" : " · client contact from the call")} onClose={closeRecord}>
      {st.email && <div className="apo-note">Demo address: {st.email}</div>}
      <div><div className="apo-label" style={{ marginBottom: 6 }}>Tasks</div>{s.tasks.filter(t => t.owner === r.id).map(t => <div key={t.id} style={{ fontSize: 13, padding: "3px 0" }}>{t.title}</div>)}</div>
      <div><div className="apo-label" style={{ marginBottom: 6 }}>Recent actions</div>{s.events.filter(e => e.actor === r.id).sort((a, b) => b.at - a.at).slice(0, 8).map(e => <div key={e.id} style={{ fontSize: 12.5, padding: "3px 0" }}><span className="apo-dim">{fmtDateTime(e.at)}</span> · {e.text}</div>)}</div>
    </Drawer>; }
  if (r.type === "tracker") { const t = s.trackers.find(x => x.id === r.id); if (!t) return null;
    return <Drawer title={t.id + " · tracker"} sub={customer(s, t.customerId)?.name + " · " + fmtDateTime(t.at)} onClose={closeRecord}>
      <Btn kind="primary" onClick={() => go("Orders", { ordersTab: "trackers", trackerCustomer: t.customerId })}>Open in Customer trackers</Btn>
      <div className="apo-dim" style={{ fontSize: 13 }}>{t.rows.length} lines from {confirmedOrders(s).filter(o => o.customerId === t.customerId).map(o => o.id).join(", ")}.</div>
    </Drawer>; }
  if (r.type === "draft") { const d = s.drafts.find(x => x.id === r.id); if (!d) return null;
    return <Drawer title={d.id + " · update draft"} sub={customer(s, d.customerId)?.name + " · " + (d.state === "approved" ? "Approved for sending" : "Draft ready")} onClose={closeRecord}>
      <pre className="apo-note" style={{ whiteSpace: "pre-wrap", fontFamily: "inherit" }}>{d.text}</pre>
      <Btn kind="primary" onClick={() => go("Orders", { ordersTab: "drafts" })}>Open Update drafts</Btn>
    </Drawer>; }
  if (r.type === "task") { const t = s.tasks.find(x => x.id === r.id); if (!t) return null;
    return <Drawer title={t.title} sub={staffName(s, t.owner) + " · " + t.team} onClose={closeRecord}><RefLink r={t.related}>Open related {t.related.type} {t.related.id}</RefLink></Drawer>; }
  return null;
}
