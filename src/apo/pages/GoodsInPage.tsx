import { useEffect, useRef, useState } from "react";
import { useApo, openSample, extractNote, confirmMatch, confirmArrival, recordDiscrepancy, approveDiscrepancy, approveConversion,
  postNote, checkPosting, retryPosting, uploadNote, addManualLine, proposeCorrection, setFailureScenario } from "../store";
import { useUi, setUi, go, openRecord } from "../nav";
import { noteStatus, goodsInSummary, position, product, supplier, staffName } from "../selectors";
import { matchProducts } from "../match";
import { fmtQty, fmtDateTime, relDay } from "../format";
import { Chip, Btn, Metric, RefLink, Empty, EnvLabel } from "../ui";
import Paper from "../Paper";
import type { ApoState, DeliveryNote, NoteLine, StaffId, BinId } from "../types";

export default function GoodsInPage() {
  const ui = useUi();
  return <div className="apo">
    {ui.goodsTab === "inbox" && <Inbox />}
    {ui.goodsTab === "review" && <Review id={ui.reviewNote} />}
    {ui.goodsTab === "exceptions" && <Exceptions />}
    {ui.goodsTab === "posted" && <Posted />}
  </div>;
}

const supName = (s: ApoState, id: string) => (supplier(s, id)?.name || "").replace(" — demo", "");
const openReview = (id: string) => setUi({ goodsTab: "review", reviewNote: id });

export function ScanButton() {
  const file = useRef<HTMLInputElement>(null); const [open, setOpen] = useState(false);
  return <div style={{ position: "relative" }}>
    <Btn kind="primary" onClick={() => setOpen(!open)}>Scan delivery note</Btn>
    {open && <div className="apo-card apo-rise" role="menu" style={{ position: "absolute", right: 0, top: 40, zIndex: 20, width: 280, padding: 8, background: "var(--overlay)" }}>
      <button role="menuitem" className="apo-btn ghost" style={{ width: "100%", justifyContent: "flex-start" }} onClick={() => { setOpen(false); const id = openSample(); openReview(id); }}>Use sample delivery (DN-001)</button>
      <button role="menuitem" className="apo-btn ghost" style={{ width: "100%", justifyContent: "flex-start" }} onClick={() => file.current?.click()}>Upload or photograph a scan…</button>
      <div className="apo-faint" style={{ fontSize: 11.5, padding: "6px 10px" }}>JPG, PNG, WebP or PDF up to 15 MB. Files stay in this browser; uploads need manual entry.</div>
    </div>}
    <input ref={file} type="file" accept="image/*,application/pdf" capture="environment" hidden onChange={async e => {
      const f = e.target.files?.[0]; e.target.value = ""; setOpen(false); if (!f) return;
      const id = await uploadNote(f); if (id) openReview(id);
    }} />
  </div>;
}

function Inbox() {
  const s = useApo(); const sum = goodsInSummary(s);
  const [f, setF] = useState<"process" | "decision" | "posted" | "dup" | "all">("process");
  const list = s.notes.map(n => ({ n, st: noteStatus(s, n) })).filter(({ st }) =>
    f === "all" || (f === "process" && st.process) || (f === "decision" && st.decision) || (f === "posted" && (st.key === "posted" || st.key === "historical")) || (f === "dup" && st.key === "duplicate"))
    .sort((a, b) => b.n.date - a.n.date);
  return <>
    <div className="apo-spread">
      <div><h2>Inbox</h2><div className="apo-sub">Paper delivery notes arrive with the consignment. Read the scan, check the items, confirm what physically arrived, then post one receipt to Sage.</div></div>
      <div className="apo-row"><EnvLabel /><ScanButton /></div>
    </div>
    <div className="apo-metrics">
      <Metric label="To process" value={sum.toProcess} sub="Not posted, not held" onClick={() => setF("process")} />
      <Metric label="Need a decision" value={sum.decisions} sub="Subset of to process" onClick={() => setF("decision")} />
      <Metric label="Posted" value={sum.posted} sub={sum.historical + " in opening baseline"} onClick={() => setF("posted")} />
      <Metric label="Duplicates held" value={sum.duplicates} sub="No stock movement" onClick={() => setF("dup")} />
    </div>
    <div className="apo-row">{([["process", "To process"], ["decision", "Need a decision"], ["posted", "Posted"], ["dup", "Duplicates"], ["all", "All notes"]] as const).map(([k, l]) =>
      <button key={k} className={"apo-tab" + (f === k ? " on" : "")} onClick={() => setF(k)}>{l}</button>)}</div>
    <div className="apo-card apo-scroll">{list.length ? <table className="apo-table collapse">
      <thead><tr><th>Note</th><th>Supplier · reference</th><th>Received</th><th className="apo-num">Lines</th><th>State</th><th>Owner</th><th>Next</th></tr></thead>
      <tbody>{list.map(({ n, st }) => <tr key={n.id} className="apo-tr" tabIndex={0} onClick={() => openReview(n.id)} onKeyDown={e => { if (e.key === "Enter") openReview(n.id); }}>
        <td className="span"><div className="apo-row" style={{ gap: 10, flexWrap: "nowrap" }}><Thumb /><span className="apo-strong">{n.id}</span></div></td>
        <td data-l="Supplier">{supName(s, n.supplierId)} <span className="apo-dim">· {n.ref}</span>{n.file.kind === "upload" && <div className="apo-desc">{n.file.name}</div>}</td>
        <td data-l="Received" className="apo-dim">{relDay(n.date)}</td>
        <td data-l="Lines" className="apo-num">{n.extracted ? n.lines.length : "–"}</td>
        <td><Chip tone={st.tone}>{st.label}</Chip></td>
        <td data-l="Owner" className="apo-dim">{staffName(s, n.owner)}</td>
        <td data-l="Next">{st.next}</td>
      </tr>)}</tbody></table>
      : <Empty>{f === "process" ? "Every delivery note is posted or held. Scan the next consignment’s paperwork to continue." : "Nothing in this view."}</Empty>}</div>
  </>;
}
const Thumb = () => <span aria-hidden style={{ width: 22, height: 28, borderRadius: 4, background: "#eceae4", boxShadow: "inset 0 -6px 0 #d9d5cc, 0 1px 2px rgba(0,0,0,.3)", flex: "none" }} />;

function Steps({ n, s }: { n: DeliveryNote; s: ApoState }) {
  const st = noteStatus(s, n);
  const idx = st.key === "new" || st.key === "manual" ? 0 : ["check", "unit-review", "receipt-check"].includes(st.key) ? 1 : st.key === "confirm" ? 2 : ["ready", "submitting", "pending", "failed"].includes(st.key) ? 3 : 4;
  return <div className="apo-steps">{["Read document", "Check items", "Confirm arrival", "Post to Sage"].map((l, i) =>
    <span key={l} className={"apo-step" + (i < idx ? " done" : i === idx ? " now" : "")}>{i < idx ? "✓ " : (i + 1) + ". "}{l}</span>)}</div>;
}

function Review({ id }: { id: string }) {
  const s = useApo(); const n = s.notes.find(x => x.id === id);
  const [sel, setSel] = useState<string | undefined>(n?.lines[0]?.id);
  useEffect(() => { setSel(n?.lines[0]?.id); }, [id, n?.lines.length]);
  if (!n) return <Empty>Choose a delivery note from the <button className="apo-link" onClick={() => setUi({ goodsTab: "inbox" })}>Inbox</button>.</Empty>;
  const st = noteStatus(s, n);
  const others = s.notes.filter(x => noteStatus(s, x).process && x.id !== n.id);
  return <>
    <div className="apo-spread">
      <div className="apo-row"><h2>{n.id}</h2><Chip tone={st.tone}>{st.label}</Chip><span className="apo-dim" style={{ fontSize: 13 }}>{supName(s, n.supplierId)} · {n.ref} · {relDay(n.date)}</span></div>
      <div className="apo-row">
        <select className="apo-input" aria-label="Switch delivery note" value={n.id} onChange={e => setUi({ reviewNote: e.target.value })} style={{ height: 32 }}>
          {[n, ...others].map(x => <option key={x.id} value={x.id}>{x.id} · {noteStatus(s, x).label}</option>)}
          {s.notes.filter(x => x.id !== n.id && !others.includes(x)).map(x => <option key={x.id} value={x.id}>{x.id} · {noteStatus(s, x).label}</option>)}
        </select>
        <ScanButton />
      </div>
    </div>
    <Steps n={n} s={s} />
    <div className="apo-review">
      <div style={{ position: "sticky", top: 0 }}><Paper s={s} n={n} sel={sel} onPick={setSel} />
        <div className="apo-faint" style={{ fontSize: 11.5, marginTop: 8 }}>Select a line on either side to highlight it. Extraction on samples is a fixed demo fixture, not live OCR.</div></div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, minWidth: 0 }}>
        <ReviewBody n={n} s={s} sel={sel} setSel={setSel} />
      </div>
    </div>
  </>;
}

function ReviewBody({ n, s, sel, setSel }: { n: DeliveryNote; s: ApoState; sel?: string; setSel: (x: string) => void }) {
  const st = noteStatus(s, n);
  if (st.key === "duplicate") return <div className="apo-note">This scan matches <RefLink r={{ type: "note", id: n.duplicateOf! }} /> ({n.file.kind === "upload" ? "identical file content" : "same supplier, reference, date and lines"}). It stays held with the original linked and creates no stock movement. Dismissing it never posts it.</div>;
  if (st.key === "new" && n.file.kind === "sample") return <div className="apo-card apo-pad">
    <h3>Read document</h3><div className="apo-sub" style={{ marginTop: 6 }}>The Delivery Note Reader turns the sample scan into structured lines. Each line keeps the supplier’s original wording.</div>
    <div className="apo-row" style={{ marginTop: 12 }}><Btn kind="primary" onClick={() => extractNote(n.id)}>Read sample document</Btn></div></div>;
  if (n.file.kind === "upload" && (st.key === "new" || st.key === "manual" || !n.posted && !n.lines.length)) return <ManualEntry n={n} />;
  return <>
    {n.lines.map(l => <LineCard key={l.id} n={n} l={l} s={s} sel={sel === l.id} onSel={() => setSel(l.id)} />)}
    {n.file.kind === "upload" && !n.receipt?.confirmed && <ManualEntry n={n} compact />}
    <Arrival n={n} s={s} />
    <Posting n={n} s={s} />
  </>;
}

function ManualEntry({ n, compact }: { n: DeliveryNote; compact?: boolean }) {
  const s = useApo(); const [pid, setPid] = useState(""); const [q, setQ] = useState(""); const [raw, setRaw] = useState("");
  return <div className="apo-card apo-pad">
    {!compact && <><h3>Manual entry</h3><div className="apo-sub" style={{ marginTop: 6 }}>Live extraction from arbitrary scans is outside this frontend demo. Type each line from the paper; the reviewer’s entry is recorded as such.</div></>}
    <div className="apo-row" style={{ marginTop: 12, alignItems: "flex-end" }}>
      <label className="apo-field" style={{ flex: "2 1 220px" }}>Supplier wording<input className="apo-input" value={raw} onChange={e => setRaw(e.target.value)} placeholder="As printed on the note" /></label>
      <label className="apo-field" style={{ flex: "2 1 220px" }}>Product<select className="apo-input" value={pid} onChange={e => setPid(e.target.value)}><option value="">Choose…</option>{s.products.map(p => <option key={p.id} value={p.id}>{p.id} · {p.code.replace("DEMO-", "")}</option>)}</select></label>
      <label className="apo-field">Quantity<input className="apo-input num" inputMode="decimal" value={q} onChange={e => setQ(e.target.value)} /></label>
      <Btn onClick={() => { if (addManualLine(n.id, pid, Number(q), raw).ok) { setQ(""); setRaw(""); } }}>Add line</Btn>
    </div>
  </div>;
}

function LineCard({ n, l, s, sel, onSel }: { n: DeliveryNote; l: NoteLine; s: ApoState; sel: boolean; onSel: () => void }) {
  const p = product(s, l.productId);
  const [alias, setAlias] = useState(false);
  const alts = l.matchState === "check" ? s.products.filter(x => x.type === p?.type && x.id !== p?.id && x.sizes[0] === p?.sizes[0] && x.family === p?.family) : [];
  const cands = matchProducts(s, l.raw).map(m => m.product);
  const locked = n.posted || !!n.jobId;
  return <div className={"apo-line" + (sel ? " sel" : "")} onClick={onSel}>
    <div className="apo-spread">
      <div style={{ minWidth: 0 }}><div className="apo-label">Supplier wording</div><div className="apo-mono" style={{ fontSize: 13, marginTop: 3 }}>{l.raw}</div></div>
      <div style={{ textAlign: "right" }}><div className="apo-label">On paper</div><div className="apo-strong" style={{ fontSize: 16 }}>{l.docQty} {l.docUnit}</div></div>
    </div>
    <div className="apo-spread" style={{ alignItems: "flex-start" }}>
      <div style={{ minWidth: 0 }}>
        <div className="apo-row" style={{ gap: 8 }}>{p ? <RefLink r={{ type: "product", id: p.id }}>{p.id} · {p.code}</RefLink> : <span className="apo-dim">No match</span>}
          {l.matchConfirmed ? <Chip tone="ok">Matched</Chip> : <Chip tone="warn">Check specification</Chip>}</div>
        {p && <div className="apo-desc">{p.desc} · stock unit {p.unit}</div>}
        <div className="apo-desc" style={{ marginTop: 6 }}>{l.explanation}</div>
      </div>
    </div>
    {!l.matchConfirmed && p && !locked && <div onClick={e => e.stopPropagation()}>
      <div className="apo-compare">
        <div className="pick"><div className="apo-label">Suggested</div><b>{p.id} · {p.size}″</b><div className="apo-desc">{p.desc}</div></div>
        {alts.map(a => <div key={a.id}><div className="apo-label">Not this</div><b>{a.id} · {a.size}″</b><div className="apo-desc">{a.desc}</div></div>)}
      </div>
      <div className="apo-desc" style={{ marginTop: 8 }}>Paper reads sizes {l.raw.match(/\d+\s*X\s*\d+/i)?.[0] || "–"}; matcher candidates: {cands.map(c => c.id).join(", ") || "none"}. The 12 and 10 are dimensions, not quantity; quantity is {l.docQty}.</div>
      <div className="apo-row" style={{ marginTop: 10 }}>
        <Btn kind="primary" sm onClick={() => confirmMatch(n.id, l.id, p.id, alias)}>Confirm {p.id}</Btn>
        <label className="apo-row" style={{ gap: 6, fontSize: 12.5, color: "var(--dim)" }}><input type="checkbox" checked={alias} onChange={e => setAlias(e.target.checked)} /> Save this wording as an approved alias</label>
      </div>
    </div>}
    {l.conversion && <div className={"apo-note " + (l.conversion.approved ? "ok" : "warn")} onClick={e => e.stopPropagation()}>
      <b>Unit conversion.</b> {l.docQty} lengths × {l.conversion.perLength} m per length = <b>{l.docQty * l.conversion.perLength} m</b>. Evidence: {l.conversion.evidence} Applies to this document only.
      {!l.conversion.approved && !locked ? <div className="apo-row" style={{ marginTop: 8 }}><Btn kind="primary" sm onClick={() => approveConversion(n.id, l.id)}>Approve conversion (Ciara)</Btn></div>
        : l.conversion.approved && <div className="apo-desc">Approved by {staffName(s, l.conversion.approvedBy)}.</div>}
    </div>}
    {l.countedQty !== undefined && l.countedQty !== l.docQty && <Discrepancy n={n} l={l} s={s} />}
  </div>;
}

function Discrepancy({ n, l, s }: { n: DeliveryNote; l: NoteLine; s: ApoState }) {
  const [reason, setReason] = useState(l.discrepancyReason || ""); const [count, setCount] = useState(String(l.countedQty ?? ""));
  const locked = n.posted || !!n.jobId;
  return <div className={"apo-note " + (l.discrepancyApproved ? "ok" : "warn")} onClick={e => e.stopPropagation()}>
    <b>Receipt check.</b> Paper says {l.docQty}; the warehouse counted {l.countedQty}. Only the confirmed count can be posted.
    {!l.discrepancyReason && !locked && <div className="apo-row" style={{ marginTop: 8, alignItems: "flex-end" }}>
      <label className="apo-field">Counted<input className="apo-input num" value={count} onChange={e => setCount(e.target.value)} inputMode="numeric" /></label>
      <label className="apo-field" style={{ flex: 1 }}>Reason (receiver)<input className="apo-input" value={reason} onChange={e => setReason(e.target.value)} placeholder={(l.docQty - (l.countedQty || 0)) + " missing"} /></label>
      <Btn sm onClick={() => recordDiscrepancy(n.id, l.id, Number(count), reason || (l.docQty - Number(count)) + " missing")}>Record as Liam</Btn>
    </div>}
    {l.discrepancyReason && <div className="apo-desc">Recorded: “{l.discrepancyReason}”.{l.discrepancyApproved ? " Approved by " + staffName(s, l.discrepancyApprovedBy) + "." : ""}</div>}
    {l.discrepancyReason && !l.discrepancyApproved && !locked && <div className="apo-row" style={{ marginTop: 8 }}><Btn kind="primary" sm onClick={() => approveDiscrepancy(n.id, l.id)}>Approve {l.countedQty} as Barry</Btn></div>}
  </div>;
}

function Arrival({ n, s }: { n: DeliveryNote; s: ApoState }) {
  const expected = (l: NoteLine) => l.receivedQty ?? (l.conversion ? (l.conversion.approved ? l.docQty * l.conversion.perLength : undefined) : l.docQty);
  const [q, setQ] = useState<Record<string, string>>(() => Object.fromEntries(n.lines.map(l => [l.id, expected(l) === undefined ? "" : String(expected(l))])));
  const [who, setWho] = useState<StaffId>("liam"); const [bin, setBin] = useState<BinId>(product(s, n.lines[0]?.productId)?.bin || "A-01");
  const [diffReason, setDiffReason] = useState<Record<string, string>>({});
  useEffect(() => { setQ(Object.fromEntries(n.lines.map(l => [l.id, expected(l) === undefined ? "" : String(expected(l))]))); }, [n.id, n.lines.map(l => l.receivedQty + ":" + l.conversion?.approved).join()]);
  if (n.receipt?.confirmed) return <div className="apo-note ok">Arrival confirmed by {staffName(s, n.receipt.receiver)} into {n.receipt.bin} at {fmtDateTime(n.receipt.at)}: {n.lines.map(l => { const p = product(s, l.productId)!; return fmtQty(l.receivedQty, p.unit) + " " + p.id; }).join(", ")}.</div>;
  const blocked = n.lines.some(l => !l.matchConfirmed || (l.conversion && !l.conversion.approved));
  const diffs = n.lines.filter(l => { const e = l.conversion ? l.docQty * l.conversion.perLength : l.docQty; return q[l.id] !== "" && Number(q[l.id]) !== e; });
  const submit = () => {
    for (const l of diffs) { const r = recordDiscrepancy(n.id, l.id, Number(q[l.id]), diffReason[l.id] || ""); if (!r.ok) return; }
    if (diffs.length) return; // discrepancies go to manager approval first
    confirmArrival(n.id, who, bin, Object.fromEntries(n.lines.map(l => [l.id, Number(q[l.id])])));
  };
  return <div className="apo-card apo-pad">
    <h3>Confirm arrival</h3>
    <div className="apo-sub" style={{ marginTop: 4 }}>Extraction is what the supplier wrote. Confirm what physically arrived; edit any quantity that differs.</div>
    {blocked && <div className="apo-note warn" style={{ marginTop: 10 }}>Resolve the flagged line{n.lines.filter(l => !l.matchConfirmed).length > 1 ? "s" : ""} above first.</div>}
    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>{n.lines.map(l => { const p = product(s, l.productId);
      const d = diffs.includes(l);
      return <div key={l.id} className="apo-spread" style={{ gap: 10 }}>
        <span style={{ minWidth: 0, flex: 1 }}>{p ? p.id + " · " + p.code.replace("DEMO-", "") : l.raw}</span>
        {d && <input className="apo-input" style={{ flex: 1 }} aria-label="Reason for difference" placeholder="Reason for difference" value={diffReason[l.id] || ""} onChange={e => setDiffReason({ ...diffReason, [l.id]: e.target.value })} />}
        <input className="apo-input num" aria-label={"Received " + (p?.id || "")} inputMode="decimal" value={q[l.id] ?? ""} onChange={e => setQ({ ...q, [l.id]: e.target.value })} />
        <span className="apo-dim" style={{ width: 42 }}>{p?.unit === "metre" ? "m" : "each"}</span>
      </div>; })}</div>
    <div className="apo-row" style={{ marginTop: 12, alignItems: "flex-end" }}>
      <label className="apo-field">Received by<select className="apo-input" value={who} onChange={e => setWho(e.target.value as StaffId)}>{s.staff.filter(x => x.id !== "barry").map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
      <label className="apo-field">Location<select className="apo-input" value={bin} onChange={e => setBin(e.target.value as BinId)}>{s.locations.filter(l => l.id !== "Q-01").map(l => <option key={l.id} value={l.id}>{l.id} · {l.name}</option>)}</select></label>
      <span style={{ flex: 1 }} />
      <Btn kind="primary" disabled={blocked} onClick={submit}>{diffs.length ? "Record discrepancy for approval" : "Confirm received quantities and approve matched lines"}</Btn>
    </div>
  </div>;
}

function Posting({ n, s }: { n: DeliveryNote; s: ApoState }) {
  const st = noteStatus(s, n); const job = s.jobs.find(j => j.id === n.jobId);
  const [confirm, setConfirm] = useState(false);
  const hasP01 = n.lines.some(l => l.productId === "P01") && s.orders.find(o => o.id === "ENQ-4101")?.stage === "enquiry";
  if (n.posted) return <div className="apo-card apo-pad">
    <div className="apo-row"><h3>Posted</h3><Chip tone="ok">Acknowledged{job?.sageRef ? " · " + job.sageRef : ""}</Chip></div>
    <div className="apo-sub" style={{ marginTop: 6 }}>{n.historical ? "Historical receipt, already inside the opening baseline. No additional balance effect." : "Acknowledged " + (job?.lastAckAt ? fmtDateTime(job.lastAckAt) : "") + " (simulated). Resulting stock:"}</div>
    {!n.historical && <table className="apo-table" style={{ marginTop: 8 }}><thead><tr><th>Product</th><th className="apo-num">Added</th><th className="apo-num">On hand</th><th className="apo-num">Reserved</th><th className="apo-num">Available</th></tr></thead>
      <tbody>{n.lines.map(l => { const p = product(s, l.productId)!; const x = position(s, p.id); return <tr key={l.id}><td><RefLink r={{ type: "product", id: p.id }}>{p.id} · {p.code.replace("DEMO-", "")}</RefLink></td>
        <td className="apo-num">+{fmtQty(l.receivedQty, p.unit)}</td><td className="apo-num">{fmtQty(x.onHand, p.unit)}</td><td className="apo-num">{fmtQty(x.reserved, p.unit)}</td><td className="apo-num apo-strong">{fmtQty(x.available, p.unit)}</td></tr>; })}</tbody></table>}
    <div className="apo-row" style={{ marginTop: 12 }}>
      <Btn onClick={() => go("Stock", { stockTab: "movements" })}>View movements</Btn>
      {n.lines.some(l => l.productId === "P01") && <Btn kind="primary" onClick={() => openRecord({ type: "order", id: s.orders.find(o => o.id === "ENQ-4101")?.convertedTo || "ENQ-4101" })}>Back to O’Neill enquiry</Btn>}
      <Btn kind="ghost" onClick={() => { const r = prompt("Describe the correction (creates a proposal; posted history is not edited)"); if (r) proposeCorrection(n.id, r); }}>Propose correction</Btn>
    </div>
  </div>;
  if (job) return <div className="apo-card apo-pad">
    <div className="apo-row"><h3>Sage posting</h3><Chip tone={st.tone}>{st.label}</Chip></div>
    <div className="apo-kv" style={{ marginTop: 10 }}>
      <div><span>Idempotency key</span><b className="apo-mono" style={{ fontSize: 13 }}>{job.idemKey}</b></div>
      <div><span>Transaction ref</span><b className="apo-mono" style={{ fontSize: 13 }}>{job.sageRef || "Not yet known"}</b></div>
      <div><span>Last acknowledgement</span><b style={{ fontSize: 13 }}>{job.lastAckAt ? fmtDateTime(job.lastAckAt) : "None"}</b></div>
    </div>
    <div className="apo-list" style={{ marginTop: 8, fontSize: 12.5 }}>{job.attempts.map((a, i) => <div key={i}><span className="apo-dim">{fmtDateTime(a.at)}</span> · {a.result}</div>)}</div>
    {st.key === "pending" && <div className="apo-note warn" style={{ marginTop: 8 }}>Not posted locally. A timeout never triggers a blind second write: check the status first. The same key is reused on any retry.</div>}
    {st.key === "failed" && <div className="apo-note bad" style={{ marginTop: 8 }}>Definitive failure: Sage confirms nothing was written. A controlled retry reuses {job.idemKey}.</div>}
    <div className="apo-row" style={{ marginTop: 10 }}>
      {(st.key === "pending" || st.key === "submitting") && <Btn kind="primary" disabled={st.key === "submitting" || job.state === "validating"} onClick={() => checkPosting(n.id)}>{job.state === "validating" ? "Checking…" : "Check posting status"}</Btn>}
      {st.key === "failed" && <Btn kind="primary" onClick={() => retryPosting(n.id)}>Retry with same key</Btn>}
      {n.id === "DN-004" && st.key !== "submitting" && <label className="apo-row" style={{ gap: 6, fontSize: 12.5, color: "var(--dim)" }}><input type="checkbox" checked={s.prefs.failureScenario} onChange={e => setFailureScenario(e.target.checked)} /> Demo scenario: definitive failure, nothing posted</label>}
    </div>
  </div>;
  if (st.key !== "ready") return null;
  return <div className="apo-card apo-pad">
    <h3>Post to Sage</h3>
    {!confirm ? <><div className="apo-sub" style={{ marginTop: 4 }}>All lines are matched, units known and arrival confirmed. The whole document posts as one transaction.</div>
      <div className="apo-row" style={{ marginTop: 10 }}><Btn kind="primary" onClick={() => setConfirm(true)}>Post receipt to Sage</Btn></div></>
      : <div className="apo-rise">
        <div className="apo-note" style={{ marginTop: 8 }}>Simulated posting. This will add, once:
          <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>{n.lines.map(l => { const p = product(s, l.productId)!; const x = position(s, p.id);
            return <li key={l.id}><b>+{fmtQty(l.receivedQty, p.unit)}</b> {p.code} ({fmtQty(x.onHand, p.unit)} → {fmtQty((x.onHand || 0) + (l.receivedQty || 0), p.unit)} on hand)</li>; })}</ul>
          No real Sage write happens in this demo.</div>
        <div className="apo-row" style={{ marginTop: 10 }}>
          <Btn kind="primary" onClick={() => { postNote(n.id); setConfirm(false); }}>Confirm and post</Btn><Btn kind="ghost" onClick={() => setConfirm(false)}>Cancel</Btn>
          {hasP01 && <span className="apo-faint" style={{ fontSize: 12 }}>Then reserve O’Neill’s 50 from the enquiry.</span>}
        </div></div>}
  </div>;
}

function Exceptions() {
  const s = useApo();
  const rows = s.notes.map(n => ({ n, st: noteStatus(s, n) })).filter(x => ["receipt-check", "unit-review", "pending", "failed", "duplicate", "check", "manual"].includes(x.st.key));
  const why: Record<string, (n: DeliveryNote) => string> = {
    "receipt-check": n => "Short receipt: paper " + n.lines[0].docQty + ", counted " + n.lines[0].countedQty + ". Post the confirmed count only.",
    "unit-review": n => "Unit conversion: supplier counts lengths, stock unit is metres.",
    pending: () => "Uncertain posting: the write may have reached Sage. Check before any retry.",
    failed: () => "Posting failed with nothing written. Retry with the same key.",
    duplicate: n => "Duplicate of " + n.duplicateOf + ". Held with the original linked; never posted.",
    check: () => "Specification to confirm before arrival can be recorded.",
    manual: () => "Uploaded scan needs manual line entry.",
  };
  return <>
    <div><h2>Exceptions</h2><div className="apo-sub">Mismatches, unknown units, short receipts, duplicates and uncertain postings, each with its specific fix.</div></div>
    <div className="apo-card">{rows.length ? <div className="apo-list" style={{ padding: "4px 18px" }}>{rows.map(({ n, st }) =>
      <div key={n.id} className="apo-spread">
        <div style={{ minWidth: 0, flex: 1 }}><div className="apo-row"><span className="apo-strong">{n.id}</span><Chip tone={st.tone}>{st.label}</Chip><span className="apo-dim" style={{ fontSize: 12.5 }}>{supName(s, n.supplierId)}</span></div>
          <div className="apo-desc" style={{ marginTop: 4, fontSize: 13 }}>{why[st.key]?.(n)}</div></div>
        {st.key === "duplicate" ? <Btn sm onClick={() => openRecord({ type: "note", id: n.duplicateOf! })}>Open original</Btn>
          : st.key === "pending" ? <Btn sm kind="primary" onClick={() => checkPosting(n.id)}>Check posting status</Btn>
          : st.key === "failed" ? <Btn sm kind="primary" onClick={() => retryPosting(n.id)}>Retry with same key</Btn>
          : <Btn sm kind="primary" onClick={() => openReview(n.id)}>{st.next}</Btn>}
      </div>)}</div> : <Empty>No exceptions. All discrepancies, conversions and postings are resolved.</Empty>}</div>
  </>;
}

function Posted() {
  const s = useApo();
  const rows = s.notes.filter(n => n.posted).sort((a, b) => (b.postedAt || 0) - (a.postedAt || 0));
  return <>
    <div><h2>Posted</h2><div className="apo-sub">Read-only receipt history. Corrections are proposed as new linked adjustments; posted quantities are never edited or deleted.</div></div>
    <div className="apo-card apo-scroll"><table className="apo-table collapse">
      <thead><tr><th>Note</th><th>Supplier</th><th>Confirmed quantities</th><th>Approver</th><th>Sage ref (simulated)</th><th>Posted</th></tr></thead>
      <tbody>{rows.map(n => { const job = s.jobs.find(j => j.id === n.jobId) || s.jobs.find(j => j.sourceId === n.id);
        const approver = n.lines.find(l => l.discrepancyApprovedBy)?.discrepancyApprovedBy || n.lines.find(l => l.conversion?.approvedBy)?.conversion?.approvedBy || n.receipt?.receiver;
        return <tr key={n.id} className="apo-tr" onClick={() => openReview(n.id)}>
          <td className="span"><span className="apo-strong">{n.id}</span> {n.historical && <Chip tone="neutral">In opening baseline</Chip>}</td>
          <td data-l="Supplier">{supName(s, n.supplierId)} · {n.ref}</td>
          <td data-l="Qty">{n.lines.map(l => { const p = product(s, l.productId)!; return "+" + fmtQty(l.receivedQty, p.unit) + " " + p.id; }).join(", ")}</td>
          <td data-l="Approver" className="apo-dim">{staffName(s, approver)}</td>
          <td data-l="Ref" className="apo-mono apo-dim" style={{ fontSize: 12 }}>{job?.sageRef || "–"}</td>
          <td data-l="Posted" className="apo-dim">{n.postedAt ? fmtDateTime(n.postedAt) : "–"}</td>
        </tr>; })}</tbody></table></div>
  </>;
}
