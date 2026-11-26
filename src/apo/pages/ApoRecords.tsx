/* Client tabs in Records: plain entity tables over the shared store. Every
   row opens the same record drawer the operational modules use. */
import { useApo } from "../store";
import { openRecord } from "../nav";
import { position, product, customer, supplier, noteStatus, orderStatus, staffName, trackerRows } from "../selectors";
import { fmtQty, fmtDateTime, relDay } from "../format";
import { Chip, Empty } from "../ui";
import type { RefType } from "../types";



export default function ApoRecords({ section }: { section: string }) {
  const s = useApo();
  const T = ({ cols, rows }: { cols: string[]; rows: { key: string; ref: { type: RefType; id: string }; cells: React.ReactNode[] }[] }) =>
    <div className="apo-card apo-scroll">{rows.length ? <table className="apo-table collapse"><thead><tr>{cols.map(c => <th key={c}>{c}</th>)}</tr></thead>
      <tbody>{rows.map(r => <tr key={r.key} className="apo-tr" tabIndex={0} onClick={() => openRecord(r.ref)} onKeyDown={e => { if (e.key === "Enter") openRecord(r.ref); }}>
        {r.cells.map((c, i) => <td key={i} className={i === 0 ? "span" : ""} data-l={i ? cols[i] : undefined}>{c}</td>)}</tr>)}</tbody></table> : <Empty>No records.</Empty>}</div>;
  const head = (t: string, sub: string) => <div><h2>{t}</h2><div className="apo-sub">{sub}</div></div>;
  let body: React.ReactNode = null;
  if (section === "products") body = <>{head("Products", s.products.length + " representative demo items with fictional DEMO codes.")}<T cols={["Product", "Type", "Unit", "Bin", "Available", "Verification"]}
    rows={s.products.map(p => { const x = position(s, p.id); return { key: p.id, ref: { type: "product", id: p.id }, cells: [<><b>{p.id} · {p.code}</b><div className="apo-desc">{p.desc}</div></>, p.type, p.unit, p.bin,
      x.available === null ? "Unknown" : fmtQty(x.available, p.unit), x.verified ? <Chip tone="ok">Verified</Chip> : <Chip tone="warn">Needs count</Chip>] }; })} /></>;
  if (section === "customers") body = <>{head("Customers", "Illustrative account labels from the call. Spelling and identities to confirm.")}<T cols={["Customer", "Orders", "Tracker lines", "Layout"]}
    rows={s.customers.map(c => ({ key: c.id, ref: { type: "customer", id: c.id }, cells: [<b>{c.name}</b>, s.orders.filter(o => o.customerId === c.id).map(o => o.id).join(", "), trackerRows(s, c.id).length, c.templateId === "winthrop" ? "Winthrop layout" : "O’Neill layout"] }))} /></>;
  if (section === "suppliers") body = <>{head("Suppliers", "Eight lightweight supplier records. Identities are not guessed; mapping aliases live here, not in a separate module.")}<T cols={["Supplier", "Notes", "Aliases", "About"]}
    rows={s.suppliers.map(sp => ({ key: sp.id, ref: { type: "supplier", id: sp.id }, cells: [<b>{sp.name}</b>, s.notes.filter(n => n.supplierId === sp.id).length, s.aliases.filter(a => a.supplierId === sp.id).length, <span className="apo-dim">{sp.note}</span>] }))} /></>;
  if (section === "staff") body = <>{head("Staff", "Barry Carolan is the client contact from the call. The other five are fictional demo colleagues.")}<T cols={["Name", "Role", "Team", "Open tasks"]}
    rows={s.staff.map(p => ({ key: p.id, ref: { type: "staff", id: p.id }, cells: [<b>{p.name}</b>, p.role, p.team, s.tasks.filter(t => t.owner === p.id).length] }))} /></>;
  if (section === "notes") body = <>{head("Delivery notes", "Every scan with its supplier, reference and review state.")}<T cols={["Note", "Supplier", "Reference", "Received", "State"]}
    rows={s.notes.map(n => ({ key: n.id, ref: { type: "note", id: n.id }, cells: [<b>{n.id}</b>, supplier(s, n.supplierId)?.name, n.ref, relDay(n.date), <Chip tone={noteStatus(s, n).tone}>{noteStatus(s, n).label}</Chip>] }))} /></>;
  if (section === "receipts") body = <>{head("Receipts", "Confirmed physical receipts, separate from what the paper said and from Sage acknowledgement.")}<T cols={["Note", "Received by", "Confirmed quantities", "Sage"]}
    rows={s.notes.filter(n => n.receipt?.confirmed).map(n => ({ key: n.id, ref: { type: "note", id: n.id }, cells: [<b>{n.id}</b>, staffName(s, n.receipt!.receiver) + " · " + fmtDateTime(n.receipt!.at),
      n.lines.map(l => { const p = product(s, l.productId); return p ? fmtQty(l.receivedQty, p.unit) + " " + p.id : ""; }).join(", "), n.posted ? <Chip tone="ok">Acknowledged</Chip> : <Chip tone="warn">Not acknowledged</Chip>] }))} /></>;
  if (section === "orders") body = <>{head("Orders", "Enquiries and confirmed orders.")}<T cols={["Record", "Customer", "PO (fictional)", "Status"]}
    rows={s.orders.map(o => ({ key: o.id, ref: { type: "order", id: o.id }, cells: [<b>{o.id}</b>, customer(s, o.customerId)?.name, o.po, <Chip tone={orderStatus(s, o).tone}>{orderStatus(s, o).label}</Chip>] }))} /></>;
  if (section === "dispatches") body = <>{head("Dispatches", "Outbound movements against orders, including the historical SO-4104 dispatch inside the opening baseline.")}<T cols={["Dispatch", "Order", "Lines", "State"]}
    rows={s.dispatches.map(d => ({ key: d.id, ref: { type: "dispatch", id: d.id }, cells: [<b>{d.id}</b>, d.orderId, d.lines.map(l => fmtQty(l.qty, product(s, l.productId)!.unit) + " " + l.productId).join(", "),
      d.includedInOpeningBaseline ? <Chip tone="neutral">In opening baseline</Chip> : <Chip tone={d.state === "acknowledged" ? "ok" : "info"}>{d.state}</Chip>] }))} /></>;
  if (section === "locations") body = <>{head("Locations", "Fictional site locations, not verified addresses.")}<T cols={["Location", "Name", "Item lines"]}
    rows={s.locations.map(l => ({ key: l.id, ref: { type: "location", id: l.id }, cells: [<b>{l.id}</b>, l.name, l.id === "Q-01" ? s.holds.length : s.products.filter(p => p.bin === l.id).length] }))} /></>;
  return <div className="apo" style={{ padding: "4px 0 40px" }}>{body}</div>;
}
