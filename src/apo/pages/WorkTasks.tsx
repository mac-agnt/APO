import { useState } from "react";
import { useApo, completeTask, approveAlias, approveConversion, approveDiscrepancy, approveCount, approveDraft } from "../store";
import { taskDone, staffName, approvals } from "../selectors";
import { openInModule } from "../nav";
import { relDay, fmtDateTime } from "../format";
import { Chip, Btn, Empty } from "../ui";

export function WorkTasks() {
  const s = useApo(); const [f, setF] = useState<"open" | "mine" | "done" | "all">("open");
  const list = s.tasks.map(t => ({ t, done: taskDone(s, t) })).filter(({ t, done }) =>
    f === "all" || (f === "done" && done) || (f === "open" && !done) || (f === "mine" && !done && t.owner === "barry"))
    .sort((a, b) => Number(a.done) - Number(b.done) || a.t.due - b.t.due);
  const open = s.tasks.filter(t => !taskDone(s, t)).length;
  return <div className="apo" style={{ padding: 0 }}>
    <div className="apo-spread"><div><h2>Tasks</h2><div className="apo-sub">Linked to the operating records. Workflow tasks close when their receipt, count, posting or order is actually resolved; ticking a box cannot fake the result.</div></div>
      <div className="apo-row">{([["open", "Open · " + open], ["done", "Done"], ["all", "All"]] as const).map(([k, l]) => <button key={k} className={"apo-tab" + (f === k ? " on" : "")} onClick={() => setF(k)}>{l}</button>)}</div></div>
    <div className="apo-card apo-scroll">{list.length ? <table className="apo-table collapse">
      <thead><tr><th>Task</th><th>Owner</th><th>Team</th><th>Due</th><th>Priority</th><th>Status</th><th></th></tr></thead>
      <tbody>{list.map(({ t, done }) => <tr key={t.id} className="apo-tr" onClick={() => openInModule(t.related)}>
        <td className="span"><span className={done ? "apo-dim" : "apo-strong"} style={{ textDecoration: done ? "line-through" : undefined }}>{t.title}</span><div className="apo-desc">{t.related.type} {t.related.id}{t.kind === "admin" ? " · admin" : ""}</div></td>
        <td data-l="Owner">{staffName(s, t.owner)}</td><td data-l="Team" className="apo-dim">{t.team}</td>
        <td data-l="Due" style={{ color: !done && t.due < Date.now() - 432e5 ? "var(--warn)" : undefined }}>{relDay(t.due)}{!done && t.due < Date.now() - 432e5 ? " · overdue" : ""}</td>
        <td data-l="Priority"><Chip tone={t.priority === "High" ? "warn" : "neutral"} plain>{t.priority}</Chip></td>
        <td><Chip tone={done ? "ok" : "info"}>{done ? "Done" : "Open"}</Chip></td>
        <td onClick={e => e.stopPropagation()}>{t.kind === "admin" ? <Btn sm onClick={() => completeTask(t.id)}>{done ? "Reopen" : "Mark done"}</Btn> : !done && <Btn sm kind="primary" onClick={() => openInModule(t.related)}>Open workflow</Btn>}</td>
      </tr>)}</tbody></table> : <Empty>{f === "open" ? "Everything is done. New tasks appear as deliveries, orders and counts need attention." : "No tasks in this view."}</Empty>}</div>
  </div>;
}

export function ApoApprovals() {
  const s = useApo(); const list = approvals(s);
  const act = (id: string) => {
    if (id.startsWith("ap-AL")) return approveAlias(id.slice(3), true);
    if (id.startsWith("ap-cv-")) { const lid = id.slice(6); const n = s.notes.find(n => n.lines.some(l => l.id === lid))!; return approveConversion(n.id, lid); }
    if (id.startsWith("ap-dc-")) { const lid = id.slice(6); const n = s.notes.find(n => n.lines.some(l => l.id === lid))!; return approveDiscrepancy(n.id, lid); }
    if (id.startsWith("ap-ct-")) return approveCount(id.slice(6));
    if (id.startsWith("ap-dr-")) return approveDraft(id.slice(6));
  };
  return <div className="apo">
    <div><h2>Approvals</h2><div className="apo-sub">Mappings, receipt discrepancies, unit conversions, count adjustments and report drafts. Agents prepare; people decide.</div></div>
    <div className="apo-card">{list.length ? <div className="apo-list" style={{ padding: "4px 18px" }}>{list.map(a => {
      const blocked = a.id.startsWith("ap-dc-") && a.detail.startsWith("Waiting");
      return <div key={a.id} className="apo-spread">
        <div style={{ minWidth: 0, flex: 1 }}><div className="apo-row"><Chip tone="info" plain>{a.kind}</Chip><span className="apo-strong" style={{ fontSize: 13.5 }}>{a.title}</span></div>
          <div className="apo-desc" style={{ fontSize: 12.5, marginTop: 4 }}>{a.detail}</div><div className="apo-faint" style={{ fontSize: 11.5, marginTop: 2 }}>Approver: {staffName(s, a.who)} · raised {fmtDateTime(a.at)}</div></div>
        <div className="apo-row">
          <Btn sm kind="ghost" onClick={() => openInModule(a.ref)}>Open</Btn>
          {a.id.startsWith("ap-AL") && <Btn sm kind="ghost" onClick={() => approveAlias(a.id.slice(3), false)}>Reject</Btn>}
          <Btn sm kind="primary" disabled={blocked} title={blocked ? "Receiver records the reason first" : ""} onClick={() => act(a.id)}>Approve</Btn>
        </div></div>; })}</div> : <Empty>No approvals waiting.</Empty>}</div>
  </div>;
}
