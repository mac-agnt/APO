import { useApo, resetDemo, setPrefs, setFailureScenario, storageBlocked } from "../store";
import { useUi, setUi, go } from "../nav";
import { stockSummary } from "../selectors";
import { fmtDateTime } from "../format";
import { BRAND } from "../brand";
import { Chip, Btn, EnvLabel } from "../ui";

export default function ApoSettings({ appearance }: { appearance?: React.ReactNode }) {
  const s = useApo(); const ui = useUi(); const t = ui.settingsTab;
  return <div className="apo">
    {t === "organisation" && <>
      <div className="apo-spread"><div><h2>Organisation</h2><div className="apo-sub">Working details from the discovery call. Branding is provisional until verified.</div></div><Chip tone="warn">Brand: {BRAND.brandVerification}</Chip></div>
      <div className="apo-card apo-scroll"><table className="apo-table"><tbody>
        {[["Display name", BRAND.displayName + " (working name, transcription not independently verified)"], ["Product", BRAND.productDescriptor], ["Management contact", BRAND.contactName],
          ["Legal name", "Not set (unverified)"], ["Domain", "Not set (unverified)"], ["Address", "Not set (unverified)"], ["Logo", "Text mark only; no logo supplied"],
          ["Business", "Supplies pipe and fittings to data-centre projects internationally (from the call)"],
          ["Reported headcount", "About " + BRAND.reportedHeadcountLocal + " local, about " + BRAND.reportedHeadcountGroup + " including a parent company (structure unconfirmed)"],
          ["Reported source catalogue", BRAND.reportedCatalogue.toLocaleString("en-IE") + " descriptions, to validate during setup. Not the same as clean active stock codes."],
          ["Demo catalogue", s.products.length + " representative demo items"], ["Accent palette", "Proposed steel blue (#245D83) on slate (#243748); a design proposal, not client colours"]].map(([k, v]) =>
          <tr key={k}><td className="apo-dim" style={{ width: 220 }}>{k}</td><td>{v}</td></tr>)}
      </tbody></table></div>
    </>}
    {t === "team" && <>
      <div><h2>Team & access</h2><div className="apo-sub">Role views are a simulation of what each person would see first. They do not enforce access or change authentication.</div></div>
      <div className="apo-row">{([["management", "Management"], ["sales", "Sales"], ["warehouse", "Warehouse"], ["stock", "Stock control"], ["admin", "Administration"]] as const).map(([k, l]) =>
        <button key={k} className={"apo-tab" + (ui.roleView === k ? " on" : "")} onClick={() => setUi({ roleView: k })}>{l}</button>)}</div>
      <div className="apo-note">{{ management: "Home briefing, approvals, dashboard.", sales: "Stock availability, enquiries, orders and trackers.", warehouse: "Goods In review on mobile, picking and dispatch.", stock: "Verification, exceptions, mappings and reconciliation.", admin: "Customer trackers and update drafts." }[ui.roleView]}
        {" "}<button className="apo-link" onClick={() => go(({ management: "Home", sales: "Orders", warehouse: "Goods In", stock: "Stock", admin: "Orders" } as const)[ui.roleView], ui.roleView === "stock" ? { stockTab: "verification" } : ui.roleView === "admin" ? { ordersTab: "trackers" } : {})}>Open that view</button></div>
      <div className="apo-card apo-scroll"><table className="apo-table collapse"><thead><tr><th>Name</th><th>Role</th><th>Team</th><th>Email</th><th>Source</th></tr></thead><tbody>
        {s.staff.map(p => <tr key={p.id}><td className="span apo-strong">{p.name}</td><td data-l="Role">{p.role}</td><td data-l="Team" className="apo-dim">{p.team}</td><td data-l="Email" className="apo-dim">{p.email || "Not set"}</td><td>{p.fictional ? <Chip tone="neutral">Fictional demo colleague</Chip> : <Chip tone="info">Named in the call</Chip>}</td></tr>)}
      </tbody></table></div>
    </>}
    {t === "systems" && <>
      <div className="apo-spread"><div><h2>Systems</h2><div className="apo-sub">Sage product, edition, version, hosting and posting method are unknown. The demo uses a narrow adapter (submit receipt, check posting, submit dispatch, read snapshot) that is not a documented Sage API.</div></div><EnvLabel /></div>
      <div className="apo-card apo-scroll"><table className="apo-table collapse"><thead><tr><th>System</th><th>State</th><th>What it does here</th></tr></thead><tbody>
        <tr><td className="span apo-strong">Sage</td><td><Chip tone="warn">Simulated</Chip></td><td>Receipt, dispatch and count postings with idempotency keys. Last confirmed acknowledgement: {(() => { const a = s.jobs.filter(j => j.lastAckAt).sort((x, y) => (y.lastAckAt || 0) - (x.lastAckAt || 0))[0]; return a ? fmtDateTime(a.lastAckAt!) + " (" + a.sageRef + ")" : "none"; })()}</td></tr>
        <tr><td className="span apo-strong">Excel</td><td><Chip tone="neutral">Local export</Chip></td><td>Excel-compatible CSV downloads. No connected Office account; no spreadsheet is updated in place.</td></tr>
        <tr><td className="span apo-strong">Scanned paperwork</td><td><Chip tone="neutral">Local demo input</Chip></td><td>Sample notes and local file preview. No upload to any external service.</td></tr>
      </tbody></table></div>
      <div className="apo-card apo-scroll"><div className="apo-pad" style={{ paddingBottom: 0 }}><h3>Posting jobs</h3></div><table className="apo-table collapse"><thead><tr><th>Source</th><th>Kind</th><th>Key</th><th>State</th><th>Ref</th><th>Last attempt</th></tr></thead><tbody>
        {s.jobs.slice().reverse().map(j => <tr key={j.id}><td className="span">{j.sourceId}</td><td data-l="Kind">{j.kind}</td><td data-l="Key" className="apo-mono" style={{ fontSize: 12 }}>{j.idemKey}</td>
          <td><Chip tone={j.state === "acknowledged" ? "ok" : j.state === "failed" ? "bad" : "warn"}>{j.state === "pending" ? "confirmation pending" : j.state === "failed" ? "definitive failure" : j.state}</Chip></td>
          <td data-l="Ref" className="apo-mono apo-dim" style={{ fontSize: 12 }}>{j.sageRef || "–"}</td><td data-l="Last" className="apo-dim" style={{ fontSize: 12.5 }}>{j.attempts[j.attempts.length - 1]?.result || "–"}</td></tr>)}
      </tbody></table></div>
    </>}
    {t === "ai" && <>
      <div><h2>AI controls</h2><div className="apo-sub">Assistants read, extract, suggest and prepare. Stock posting, mapping, counts and customer updates need a person.</div></div>
      <div className="apo-card apo-pad" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <label className="apo-spread"><span><b>Reviewer required for flagged matches</b><div className="apo-desc">Compressed or ambiguous wording is never auto-confirmed.</div></span><input type="checkbox" checked={s.prefs.reviewerRequired} onChange={e => setPrefs({ reviewerRequired: e.target.checked })} /></label>
        <div className="apo-spread"><span><b>Autonomous stock posting</b><div className="apo-desc">Off by default and locked off in this demo.</div></span><Chip tone="neutral">Off</Chip></div>
        <div className="apo-spread"><span><b>Product-match rule</b><div className="apo-desc">Type, size, material, schedule and unit must all agree. Similar products are never treated as interchangeable.</div></span><Chip tone="ok">Enforced</Chip></div>
        <div className="apo-spread"><span><b>Approved aliases</b><div className="apo-desc">{s.aliases.filter(a => a.state === "approved").length} approved, {s.aliases.filter(a => a.state === "proposed").length} proposed. Approving wording never approves a future quantity.</div></span><Btn sm onClick={() => go("Agents")}>Review in Approvals</Btn></div>
        <div className="apo-spread"><span><b>Confidence labels</b><div className="apo-desc">Shown as “Matched” or “Check specification” with the reasons. No model accuracy figures are claimed.</div></span><Chip tone="neutral">Explained</Chip></div>
        <div className="apo-spread"><span><b>Generated reports</b><div className="apo-desc">Drafts need approval and are never sent by the demo.</div></span><Chip tone="ok">Approval required</Chip></div>
      </div>
    </>}
    {t === "pilot" && <>
      <div className="apo-spread"><div><h2>Pilot & demo</h2><div className="apo-sub">Reset the sample data, choose a scenario, and see the proposed trial shape. Nothing here is a commitment.</div></div><EnvLabel /></div>
      <div className="apo-grid2">
        <div className="apo-card apo-pad" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <h3>Demo controls</h3>
          {!ui.confirmReset ? <Btn kind="danger" onClick={() => setUi({ confirmReset: true })}>Reset demo…</Btn> : <div className="apo-note warn">Reset restores the opening dataset, cancels pending simulated work, clears later events, drafts and exports, and drops uploaded previews. <div className="apo-row" style={{ marginTop: 8 }}><Btn kind="primary" onClick={() => { resetDemo(); setUi({ confirmReset: false }); }}>Reset now</Btn><Btn kind="ghost" onClick={() => setUi({ confirmReset: false })}>Cancel</Btn></div></div>}
          <label className="apo-spread"><span><b>DN-004 scenario</b><div className="apo-desc">Off: the write reached Sage and only the acknowledgement was lost. On: definitive failure, nothing posted, controlled retry.</div></span><input type="checkbox" checked={s.prefs.failureScenario} onChange={e => setFailureScenario(e.target.checked)} /></label>
          <div className="apo-row"><Btn onClick={() => go("Goods In", { goodsTab: "review", reviewNote: "DN-001" })}>Open sample DN-001</Btn><Btn kind="ghost" onClick={() => go("Goods In", { goodsTab: "review", reviewNote: "DN-002" })}>DN-002</Btn><Btn kind="ghost" onClick={() => go("Goods In", { goodsTab: "review", reviewNote: "DN-003" })}>DN-003</Btn></div>
          {storageBlocked && <div className="apo-note warn">Browser storage is blocked, so this session runs in memory and resets on reload.</div>}
          <div className="apo-faint" style={{ fontSize: 11.5 }}>Seeded {fmtDateTime(s.seededAt)} · {stockSummary(s).verified}/{s.products.length} verified · {s.events.length} events</div>
        </div>
        <div className="apo-card apo-pad"><h3>Proposed 2–3 week pilot</h3>
          <div className="apo-sub" style={{ marginTop: 4 }}>A proposal to discuss. No start date, price or contractual promise.</div>
          <ol style={{ margin: "10px 0 0", paddingLeft: 18, lineHeight: 1.7, fontSize: 13.5 }}>
            <li>Verify opening counts for an agreed set of fittings.</li>
            <li>Run real supplier delivery-note samples from the two main suppliers.</li>
            <li>Confirm the Sage product, edition and supported posting route.</li>
            <li>Reconcile receipts and dispatches against Sage daily.</li>
            <li>Measure manual touches and errors per note, before and during.</li>
          </ol>
          <div className="apo-note" style={{ marginTop: 10 }}>Open question for Barry: which supplier documents and which Sage edition should the pilot use?</div>
        </div>
      </div>
    </>}
    {t === "appearance" && <>
      <div><h2>Appearance</h2><div className="apo-sub">Theme and background for this browser. Motion follows your system’s reduced-motion setting.</div></div>
      {appearance}
    </>}
  </div>;
}
