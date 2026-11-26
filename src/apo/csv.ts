/* CSV that Excel opens: quoted cells, escaped quotes, CRLF, BOM, and
   formula-leading cells neutralised. */
export function toCsv(rows: string[][]): string {
  const cell = (v: string) => {
    let s = String(v ?? "");
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  };
  return "﻿" + rows.map(r => r.map(cell).join(",")).join("\r\n") + "\r\n";
}
export function download(name: string, content: string, type = "text/csv;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export const stamp = () => new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
