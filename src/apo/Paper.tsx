/* Local sample delivery note, rendered in HTML. Marked as a demo; it is not
   a copy of any real supplier document. */
import type { ApoState, DeliveryNote } from "./types";
import { fileUrls } from "./store";
import { fmtDate } from "./format";

export default function Paper({ s, n, sel, onPick }: { s: ApoState; n: DeliveryNote; sel?: string; onPick?: (lineId: string) => void }) {
  if (n.file.kind === "upload") {
    const url = fileUrls.get(n.id);
    if (!url) return <div className="apo-card apo-pad apo-dim" style={{ fontSize: 13 }}>Preview of {n.file.name} is not kept after a reload. Uploaded bytes stay in this browser tab only.</div>;
    return n.file.type === "application/pdf"
      ? <object data={url} type="application/pdf" aria-label={n.file.name} style={{ width: "100%", aspectRatio: "1/1.32", borderRadius: 10, background: "#fff" }}><a href={url}>Open {n.file.name}</a></object>
      : <img src={url} alt={"Uploaded scan " + n.file.name} style={{ width: "100%", borderRadius: 10, display: "block" }} />;
  }
  const sup = s.suppliers.find(x => x.id === n.supplierId)?.name || "";
  return <div className="apo-paper" aria-label={"Sample delivery note " + n.id}>
    <div className="wm">Sample delivery note · demo</div>
    <div style={{ fontWeight: 700, fontSize: "1.35em", letterSpacing: ".02em" }}>{sup.replace(" — demo", "").toUpperCase()}</div>
    <div style={{ color: "#5b6168" }}>Pipe, fittings & flanges · demo document</div>
    <div style={{ marginTop: "1.6em", display: "grid", gridTemplateColumns: "1fr 1fr", gap: ".4em 1em" }}>
      <div><b>DELIVERY NOTE</b></div><div style={{ textAlign: "right" }}>No. {n.ref}</div>
      <div>Deliver to: APO Sales, goods in</div><div style={{ textAlign: "right" }}>Date {fmtDate(n.date)}</div>
      <div>Carrier: own vehicle</div><div style={{ textAlign: "right" }}>Page 1 of 1</div>
    </div>
    <table>
      <thead><tr><th style={{ width: "9%" }}>Ln</th><th style={{ width: "12%" }}>Qty</th><th style={{ width: "14%" }}>Unit</th><th>Description</th></tr></thead>
      <tbody>{n.lines.map((l, i) => <tr key={l.id} onClick={() => onPick?.(l.id)}
        style={{ cursor: onPick ? "pointer" : undefined, background: sel === l.id ? "rgba(36,93,131,.14)" : undefined, outline: sel === l.id ? "2px solid rgba(36,93,131,.6)" : undefined }}>
        <td>{i + 1}</td><td>{l.docQty}</td><td>{l.docUnit}</td><td>{l.raw}</td></tr>)}
        {Array.from({ length: Math.max(0, 5 - n.lines.length) }).map((_, i) => <tr key={"e" + i}><td>&nbsp;</td><td /><td /><td /></tr>)}
      </tbody>
    </table>
    <div style={{ marginTop: "2.2em", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1em" }}>
      <div>Received by: ______________</div><div>Checked: ______________</div>
    </div>
    <div style={{ position: "absolute", left: "7.5%", right: "7.5%", bottom: "5%", color: "#7b8188", fontSize: ".85em" }}>
      Check goods against this note on arrival. Demo wording only.
    </div>
  </div>;
}
