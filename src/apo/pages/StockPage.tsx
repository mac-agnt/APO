import { useMemo, useState } from "react";
import { useApo, enterCount, approveCount } from "../store";
import { useUi, setUi, openRecord } from "../nav";
import { position, stockSummary, product, staffName } from "../selectors";
import { searchProducts } from "../match";
import { fmtQty, fmtDateTime, unitShort } from "../format";
import { Chip, Btn, Metric, RefLink, Empty, EnvLabel } from "../ui";
import { toCsv, download, stamp } from "../csv";
import type { ApoState, Product } from "../types";

export default function StockPage() {
  const ui = useUi();
  return <div className="apo">
    {ui.stockTab === "availability" && <Availability />}
    {ui.stockTab === "movements" && <Movements />}
    {ui.stockTab === "locations" && <Locations />}
    {ui.stockTab === "verification" && <Verification />}
  </div>;
}

function Availability() {
  const s = useApo(); const ui = useUi();
  const [type, setType] = useState(""); const [mat, setMat] = useState(""); const [bin, setBin] = useState("");
  const [ver, setVer] = useState(""); const [av, setAv] = useState("");
  const sum = stockSummary(s);
  const list = useMemo(() => searchProducts(s, ui.stockQuery).filter(p => {
    const x = position(s, p.id);
    if (type && p.type !== type) return false;
    if (mat && p.family !== mat) return false;
    if (bin && p.bin !== bin && !(bin === "Q-01" && x.held > 0)) return false;
    if (ver === "verified" && !x.verified) return false;
    if (ver === "unverified" && x.verified) return false;
    if (av === "free" && !((x.available ?? 0) > 0)) return false;
    if (av === "none" && (x.available === null || x.available > 0)) return false;
    if (av === "held" && !x.held) return false;
    return true;
  }), [s, ui.stockQuery, type, mat, bin, ver, av]);
  const filtered = !!(ui.stockQuery || type || mat || bin || ver || av);
  return <>
    <div className="apo-spread">
      <div><h2>Availability</h2><div className="apo-sub">Available is stock free to allocate: on hand, less reservations and held units. Unverified items show no available figure.</div></div>
      <EnvLabel />
    </div>
    <div className="apo-search">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden><path d="m21 21-4.3-4.3 M17 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0" /></svg>
      <input aria-label="Search stock" autoFocus value={ui.stockQuery} onChange={e => setUi({ stockQuery: e.target.value })}
        placeholder="Search code, size, type, material, schedule or supplier wording, e.g. 6 inch elbows" />
      {ui.stockQuery && <Btn kind="ghost" sm onClick={() => setUi({ stockQuery: "" })}>Clear</Btn>}
    </div>
    <div className="apo-row">
      <Sel label="Type" v={type} set={setType} opts={["Elbow", "Reducer", "Flange", "Pipe", "Tee", "Cap"]} />
      <Sel label="Material" v={mat} set={setMat} opts={[["CS", "Carbon steel"], ["SS", "Stainless 316L"]]} />
      <Sel label="Bin" v={bin} set={setBin} opts={["A-01", "A-02", "P-01", "Q-01"]} />
      <Sel label="Verification" v={ver} set={setVer} opts={[["verified", "Verified"], ["unverified", "Needs count"]]} />
      <Sel label="Availability" v={av} set={setAv} opts={[["free", "Free to allocate"], ["none", "None free / unknown"], ["held", "Has held units"]]} />
      <span style={{ flex: 1 }} />
      <span className="apo-dim" style={{ fontSize: 12.5 }}>{filtered ? list.length + " of " : ""}{s.products.length} demo items · {sum.verified} verified</span>
    </div>
    <div className="apo-card apo-scroll">
      {list.length ? <StockTable s={s} list={list} /> : <Empty>No demo items match. <button className="apo-link" onClick={() => { setUi({ stockQuery: "" }); setType(""); setMat(""); setBin(""); setVer(""); setAv(""); }}>Clear search and filters</button></Empty>}
    </div>
  </>;
}

function Sel({ label, v, set, opts }: { label: string; v: string; set: (x: string) => void; opts: (string | [string, string])[] }) {
  return <select aria-label={label} className="apo-input" value={v} onChange={e => set(e.target.value)} style={{ height: 32, fontSize: 12.5 }}>
    <option value="">{label}: all</option>
    {opts.map(o => { const [k, l] = Array.isArray(o) ? o : [o, o]; return <option key={k} value={k}>{l}</option>; })}
  </select>;
}

export function StockTable({ s, list }: { s: ApoState; list: Product[] }) {
  return <table className="apo-table collapse">
    <thead><tr><th>Product</th><th className="apo-desktop-only">Key specification</th><th>Unit</th><th className="apo-num">On hand</th><th className="apo-num">Reserved</th><th className="apo-num">Held</th><th className="apo-num">Available</th><th>Bin</th><th>State</th></tr></thead>
    <tbody>{list.map(p => {
      const x = position(s, p.id);
      return <tr key={p.id} className="apo-tr" tabIndex={0} onClick={() => openRecord({ type: "product", id: p.id })} onKeyDown={e => { if (e.key === "Enter") openRecord({ type: "product", id: p.id }); }}>
        <td className="span"><div className="apo-strong">{p.id} · {p.code.replace("DEMO-", "")}</div><div className="apo-desc">{p.desc}</div></td>
        <td className="apo-desktop-only apo-dim" style={{ fontSize: 12.5 }}>{p.type} · {p.size}″ · {p.family === "CS" ? "CS " : "SS "}{p.grade} · {p.schedule}{p.rating ? " · " + p.rating : ""}</td>
        <td data-l="Unit">{p.unit}</td>
        <td data-l="On hand" className="apo-num">{x.verified ? fmtQty(x.onHand, p.unit) : <span className="apo-faint" title="Imported, unverified">{fmtQty(p.importedRef, p.unit)}*</span>}</td>
        <td data-l="Reserved" className="apo-num">{fmtQty(x.reserved, p.unit)}</td>
        <td data-l="Held" className="apo-num">{x.held ? fmtQty(x.held, p.unit) : <span className="apo-faint">0</span>}</td>
        <td data-l="Available" className="apo-num apo-strong">{x.available === null ? <span className="apo-faint">Unknown</span> : fmtQty(x.available, p.unit)}</td>
        <td data-l="Bin" style={{ whiteSpace: "nowrap" }}>{p.bin}{x.held ? <span className="apo-faint"> + Q-01</span> : ""}</td>
        <td>{!x.verified ? <Chip tone="warn">Needs count</Chip> : x.pendingIn ? <Chip tone="info">{fmtQty(x.pendingIn, p.unit)} pending Sage</Chip> : <Chip tone="ok">Verified</Chip>}</td>
      </tr>;
    })}</tbody>
  </table>;
}

function Movements() {
  const s = useApo();
  const [pid, setPid] = useState(""); const [type, setType] = useState(""); const [src, setSrc] = useState("");
  const rows = useMemo(() => {
    const out = s.movements.filter(m => (!pid || m.productId === pid) && (!type || m.type === type) && (!src || m.sourceId.toLowerCase().includes(src.toLowerCase())))
      .sort((a, b) => b.at - a.at);
    // running balance per product, oldest first, counted movements only
    const bal: Record<string, number> = {}; const res: Record<string, number | null> = {};
    s.movements.slice().sort((a, b) => a.at - b.at).forEach(m => { if (m.includedInOpeningBaseline) { res[m.id] = null; return; } bal[m.productId] = (bal[m.productId] || 0) + m.qty; res[m.id] = bal[m.productId]; });
    return out.map(m => ({ m, bal: res[m.id] }));
  }, [s, pid, type, src]);
  const exportCsv = () => download("APO-demo-movements-" + stamp() + ".csv", toCsv([["Demo export: fictional movements"], ["Movement", "Date", "Product", "Type", "Qty", "Unit", "Source", "Actor", "Sage ref (simulated)", "Balance effect", "Resulting balance"],
    ...rows.map(({ m, bal }) => { const p = product(s, m.productId)!; return [m.id, fmtDateTime(m.at), p.code, m.type, String(m.qty), p.unit, m.sourceId, staffName(s, m.actor), m.sageRef || "", m.includedInOpeningBaseline ? "Included in opening baseline" : "Applied", bal === null ? "" : String(bal)]; })]));
  return <>
    <div className="apo-spread"><div><h2>Movements</h2><div className="apo-sub">Signed movements in each product’s stock unit. Historical documents already inside the opening count are shown but not applied again.</div></div>
      <Btn onClick={exportCsv}>Export filtered CSV</Btn></div>
    <div className="apo-row">
      <select className="apo-input" aria-label="Product" value={pid} onChange={e => setPid(e.target.value)} style={{ height: 32 }}><option value="">All products</option>{s.products.map(p => <option key={p.id} value={p.id}>{p.id} · {p.code.replace("DEMO-", "")}</option>)}</select>
      <select className="apo-input" aria-label="Type" value={type} onChange={e => setType(e.target.value)} style={{ height: 32 }}><option value="">All types</option>{["opening", "receipt", "dispatch", "count", "adjustment"].map(t => <option key={t}>{t}</option>)}</select>
      <input className="apo-input" aria-label="Source record" placeholder="Source record, e.g. DN-001" value={src} onChange={e => setSrc(e.target.value)} style={{ height: 32 }} />
      <span className="apo-dim" style={{ fontSize: 12.5 }}>{rows.length} movements</span>
    </div>
    <div className="apo-card apo-scroll">{rows.length ? <table className="apo-table collapse">
      <thead><tr><th>When</th><th>Product</th><th>Type</th><th className="apo-num">Qty</th><th>Source</th><th>By</th><th>Sage ref</th><th className="apo-num">Balance</th></tr></thead>
      <tbody>{rows.map(({ m, bal }) => { const p = product(s, m.productId)!; return <tr key={m.id}>
        <td data-l="When" className="apo-dim">{fmtDateTime(m.at)}</td>
        <td className="span"><RefLink r={{ type: "product", id: p.id }}>{p.id} · {p.code.replace("DEMO-", "")}</RefLink></td>
        <td data-l="Type">{m.type}{m.includedInOpeningBaseline && <> <Chip tone="neutral">Included in opening baseline</Chip></>}</td>
        <td data-l="Qty" className="apo-num apo-strong">{m.qty > 0 ? "+" : "−"}{fmtQty(Math.abs(m.qty), p.unit)}</td>
        <td data-l="Source">{m.sourceType === "note" ? <RefLink r={{ type: "note", id: m.sourceId }} /> : m.sourceType === "dispatch" ? <RefLink r={{ type: "dispatch", id: m.sourceId }} /> : m.sourceId}</td>
        <td data-l="By" className="apo-dim">{staffName(s, m.actor)}</td>
        <td data-l="Ref" className="apo-dim apo-mono" style={{ fontSize: 12 }}>{m.sageRef || "–"}</td>
        <td data-l="Balance" className="apo-num">{bal === null ? <span className="apo-faint">no effect</span> : fmtQty(bal, p.unit)}</td>
      </tr>; })}</tbody></table> : <Empty>No movements match these filters.</Empty>}</div>
  </>;
}

function Locations() {
  const s = useApo();
  return <>
    <div><h2>Locations</h2><div className="apo-sub">Four fictional site locations. Quantities stay in their own units; pieces and metres are never added together. Held units sit in Q-01 and are part of on hand but not available.</div></div>
    <div className="apo-grid2" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))" }}>
      {s.locations.map(l => {
        const items = l.id === "Q-01"
          ? s.holds.map(h => ({ p: product(s, h.productId)!, q: h.qty, note: h.reason }))
          : s.products.filter(p => p.bin === l.id).map(p => { const x = position(s, p.id); return { p, q: x.verified ? (x.onHand || 0) - x.held : null, note: x.verified ? "" : "Unverified (imported " + fmtQty(p.importedRef, p.unit) + ")" }; });
        const each = items.filter(i => i.p.unit === "each" && i.q !== null).reduce((a, i) => a + (i.q || 0), 0);
        const metres = items.filter(i => i.p.unit === "metre" && i.q !== null).reduce((a, i) => a + (i.q || 0), 0);
        return <div key={l.id} className="apo-card apo-pad">
          <div className="apo-spread"><h3>{l.id} · {l.name}</h3><span className="apo-dim" style={{ fontSize: 12 }}>{items.length} item lines{each ? " · " + each + " ea" : ""}{metres ? " · " + metres + " m" : ""}</span></div>
          <div className="apo-list" style={{ marginTop: 8 }}>{items.length ? items.map(i => <div key={i.p.id} className="apo-spread" style={{ fontSize: 13 }}>
            <div style={{ minWidth: 0 }}><RefLink r={{ type: "product", id: i.p.id }}>{i.p.id} · {i.p.code.replace("DEMO-", "")}</RefLink>{i.note && <div className="apo-desc">{i.note}</div>}</div>
            <span className="apo-strong apo-num">{i.q === null ? "–" : fmtQty(i.q, i.p.unit)} {i.p.unit === "each" ? unitShort(i.p.unit) : ""}</span>
          </div>) : <div className="apo-dim">Empty</div>}</div>
        </div>;
      })}
    </div>
  </>;
}

function Verification() {
  const s = useApo(); const sum = stockSummary(s);
  const [qty, setQty] = useState<Record<string, string>>({ P17: "7" });
  return <>
    <div className="apo-spread"><div><h2>Verification</h2><div className="apo-sub">Count coverage of the 18-item sample, not a stock accuracy score. An approved count sets a verified opening position; the imported figure is a reference only.</div></div></div>
    <div className="apo-metrics">
      <Metric label="Sample items verified" value={sum.verified + " / " + sum.items} />
      <Metric label="Need a count" value={sum.unverified.length} sub={sum.unverified.join(", ") || "None"} />
      <Metric label="Counts awaiting approval" value={s.counts.filter(c => c.state === "entered").length} />
    </div>
    <div className="apo-card apo-scroll"><table className="apo-table collapse">
      <thead><tr><th>Product</th><th className="apo-num">Imported ref</th><th className="apo-num">Counted</th><th className="apo-num">Variance</th><th>Counted by</th><th>Approval</th><th></th></tr></thead>
      <tbody>{s.products.filter(p => p.importedRef !== undefined).map(p => {
        const x = position(s, p.id); const c = s.counts.find(k => k.productId === p.id);
        return <tr key={p.id}>
          <td className="span"><RefLink r={{ type: "product", id: p.id }}>{p.id} · {p.code.replace("DEMO-", "")}</RefLink><div className="apo-desc">{p.desc}</div></td>
          <td data-l="Imported" className="apo-num">{fmtQty(p.importedRef, p.unit)}</td>
          <td data-l="Counted" className="apo-num">{c ? fmtQty(c.countedQty, p.unit) : <input className="apo-input num" aria-label={"Count for " + p.id} inputMode="decimal" value={qty[p.id] ?? ""} onChange={e => setQty({ ...qty, [p.id]: e.target.value })} placeholder={p.unit === "metre" ? "m" : "pcs"} />}</td>
          <td data-l="Variance" className="apo-num">{c ? (c.countedQty - (p.importedRef || 0) > 0 ? "+" : "") + (c.countedQty - (p.importedRef || 0)) : "–"}</td>
          <td data-l="By" className="apo-dim">{c ? staffName(s, c.countedBy) + " · " + fmtDateTime(c.countedAt) : "–"}</td>
          <td data-l="State">{x.verified ? <Chip tone="ok">Verified · {staffName(s, c?.approvedBy || "barry")}</Chip> : c?.state === "approved" ? <Chip tone="info">Approved · awaiting Sage</Chip> : c ? <Chip tone="warn">Awaiting manager approval</Chip> : <Chip tone="warn">Needs count</Chip>}</td>
          <td>{!c && <Btn sm onClick={() => enterCount(p.id, Number(qty[p.id]))} disabled={!qty[p.id]}>Record count</Btn>}
            {c?.state === "entered" && <Btn sm kind="primary" onClick={() => approveCount(p.id)}>Approve as Barry</Btn>}</td>
        </tr>;
      })}</tbody></table></div>
    <div className="apo-note">Verified items P01–P16 use a fictional opening baseline dated {fmtDateTime(s.movements.find(m => m.type === "opening")!.at)}. This is a proposed workflow for the pilot, not a claim that real inventory was counted.</div>
  </>;
}
