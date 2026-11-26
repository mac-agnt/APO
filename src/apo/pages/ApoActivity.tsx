import { useState } from "react";
import { useApo } from "../store";
import { useUi } from "../nav";
import { staffName } from "../selectors";
import { fmtDateTime } from "../format";
import { Chip, RefLink, Empty, EnvLabel } from "../ui";
import type { EventType } from "../types";

export default function ApoActivity() {
  const s = useApo(); const ui = useUi();
  const [type, setType] = useState(""); const [pid, setPid] = useState(""); const [oid, setOid] = useState(""); const [actor, setActor] = useState("");
  const kind = (a: string) => a.startsWith("agent:") ? "assistant" : a.startsWith("system:") ? "system" : "staff";
  const list = s.events.filter(e => (ui.actTab === "all" || kind(e.actor) === ui.actTab) && (!type || e.type === type)
    && (!pid || e.refs.some(r => r.type === "product" && r.id === pid)) && (!oid || e.refs.some(r => r.type === "order" && r.id === oid)) && (!actor || e.actor === actor))
    .sort((a, b) => b.at - a.at);
  const types = [...new Set(s.events.map(e => e.type))].sort() as EventType[];
  const actors = [...new Set(s.events.map(e => e.actor))];
  return <div className="apo">
    <div className="apo-spread"><div><h2>Activity</h2><div className="apo-sub">Staff, assistant and simulated-system actions with links to the records they touched. Kept in this browser for the demo; not a tamper-proof audit log.</div></div><EnvLabel /></div>
    <div className="apo-row">
      <select className="apo-input" style={{ height: 32 }} aria-label="Event type" value={type} onChange={e => setType(e.target.value)}><option value="">All event types</option>{types.map(t => <option key={t}>{t}</option>)}</select>
      <select className="apo-input" style={{ height: 32 }} aria-label="Product" value={pid} onChange={e => setPid(e.target.value)}><option value="">All products</option>{s.products.map(p => <option key={p.id} value={p.id}>{p.id} · {p.code.replace("DEMO-", "")}</option>)}</select>
      <select className="apo-input" style={{ height: 32 }} aria-label="Order" value={oid} onChange={e => setOid(e.target.value)}><option value="">All orders</option>{s.orders.map(o => <option key={o.id}>{o.id}</option>)}</select>
      <select className="apo-input" style={{ height: 32 }} aria-label="Actor" value={actor} onChange={e => setActor(e.target.value)}><option value="">Anyone</option>{actors.map(a => <option key={a} value={a}>{staffName(s, a)}</option>)}</select>
      <span className="apo-dim" style={{ fontSize: 12.5 }}>{list.length} events</span>
    </div>
    <div className="apo-card">{list.length ? <div className="apo-list" style={{ padding: "2px 18px" }}>{list.map(e => <div key={e.id} className="apo-rise">
      <div className="apo-spread"><div className="apo-row" style={{ gap: 8 }}><Chip tone={e.type === "Duplicate blocked" || e.type === "Posting failed" ? "warn" : e.type === "Acknowledged" || e.type === "Dispatched" ? "ok" : "info"} plain>{e.type}</Chip>
        <span className="apo-strong" style={{ fontSize: 13 }}>{staffName(s, e.actor)}</span>{e.simulated && <span className="apo-faint" style={{ fontSize: 11.5 }}>simulated</span>}</div>
        <span className="apo-dim" style={{ fontSize: 12 }}>{fmtDateTime(e.at)}</span></div>
      <div style={{ fontSize: 13, marginTop: 4, lineHeight: 1.5 }}>{e.text}</div>
      {e.refs.length > 0 && <div className="apo-row" style={{ gap: 10, marginTop: 4, fontSize: 12.5 }}>{e.refs.map((r, i) => <RefLink key={i} r={r} />)}</div>}
    </div>)}</div> : <Empty>No events match these filters.</Empty>}</div>
  </div>;
}
