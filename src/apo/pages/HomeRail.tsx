/* Home right rail: attention, briefing and to-dos. The centre column stays
   chat only (CLAUDE.md lock). */
import { useApo } from "../store";
import { attention, briefing, taskDone, staffName, position } from "../selectors";
import { openInModule, go, openRecord } from "../nav";
import { relDay, fmtQty } from "../format";
import { Chip } from "../ui";

export default function HomeRail() {
  const s = useApo(); const at = attention(s); const br = briefing(s);
  const p01 = position(s, "P01");
  const mine = s.tasks.filter(t => !taskDone(s, t)).sort((a, b) => a.due - b.due).slice(0, 4);
  const card: React.CSSProperties = { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--card-r,18px)", padding: "14px 16px" };
  return <>
    <div style={card}>
      <div className="apo-spread"><span className="apo-label">Needs attention</span><span className="apo-faint" style={{ fontSize: 11.5 }}>{at.length} open</span></div>
      <div className="apo-list" style={{ marginTop: 4 }}>
        {at.length ? at.map(a => <button key={a.id} className="apo-link" style={{ color: "inherit", display: "block", width: "100%" }} onClick={() => openInModule(a.ref)}>
          <div className="apo-row" style={{ gap: 8 }}><Chip tone={a.tone}>{a.title.split(" · ")[1]}</Chip><span className="apo-strong" style={{ fontSize: 13 }}>{a.title.split(" · ")[0]}</span></div>
          <div className="apo-desc" style={{ fontSize: 12.5 }}>{a.detail}</div>
        </button>) : <div className="apo-dim" style={{ fontSize: 13 }}>Nothing waiting. Delivery notes, postings and shortages are clear.</div>}
      </div>
    </div>
    <div style={card}>
      <div className="apo-spread"><span className="apo-label">Briefing</span><button className="apo-link" style={{ fontSize: 12 }} onClick={() => go("Agents")}>Agent</button></div>
      <div style={{ fontSize: 13, lineHeight: 1.6, color: "var(--body)", marginTop: 6 }}>{br.join(" ")}</div>
      <button className="apo-link" style={{ fontSize: 12.5, marginTop: 8 }} onClick={() => openRecord({ type: "product", id: "P01" })}>P01 now: {fmtQty(p01.onHand)} on hand · {p01.reserved} reserved · {p01.available} free</button>
    </div>
    <div style={card}>
      <div className="apo-spread"><span className="apo-label">To do</span><button className="apo-link" style={{ fontSize: 12 }} onClick={() => go("Work")}>All tasks</button></div>
      <div className="apo-list" style={{ marginTop: 4 }}>{mine.length ? mine.map(t => <button key={t.id} className="apo-link" style={{ color: "inherit", display: "block", width: "100%" }} onClick={() => openInModule(t.related)}>
        <div style={{ fontSize: 13 }}>{t.title}</div><div className="apo-desc">{staffName(s, t.owner)} · {relDay(t.due)}{t.due < Date.now() - 864e5 / 2 ? " · overdue" : ""}</div></button>)
        : <div className="apo-dim" style={{ fontSize: 13 }}>All tasks done.</div>}</div>
    </div>
  </>;
}
