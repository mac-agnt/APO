import { useEffect, useRef, type ReactNode } from "react";
import type { Tone } from "./selectors";
import type { Ref } from "./types";
import { openRecord } from "./nav";
import { useToasts } from "./store";

export const Chip = ({ tone = "neutral", children, plain }: { tone?: Tone; children: ReactNode; plain?: boolean }) =>
  <span className={"apo-chip " + tone + (plain ? " plain" : "")}>{children}</span>;

export function Btn({ children, onClick, kind, sm, disabled, title, type }: {
  children: ReactNode; onClick?: () => void; kind?: "primary" | "ghost" | "danger"; sm?: boolean; disabled?: boolean; title?: string; type?: "button" | "submit";
}) {
  return <button type={type || "button"} className={"apo-btn" + (kind ? " " + kind : "") + (sm ? " sm" : "")} onClick={onClick} disabled={disabled} title={title}>{children}</button>;
}

export const RefLink = ({ r, children }: { r: Ref; children?: ReactNode }) =>
  <button type="button" className="apo-link" onClick={e => { e.stopPropagation(); openRecord(r); }}>{children ?? r.label ?? r.id}</button>;

export function Metric({ label, value, sub, onClick }: { label: string; value: ReactNode; sub?: string; onClick?: () => void }) {
  const inner = <><span>{label}</span><b>{value}</b>{sub && <span>{sub}</span>}</>;
  return onClick ? <button type="button" className="apo-metric" onClick={onClick}>{inner}</button> : <div className="apo-metric">{inner}</div>;
}

export function Tabs<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: [T, string][] }) {
  return <div className="apo-tabs" role="tablist">{items.map(([k, l]) =>
    <button key={k} role="tab" aria-selected={value === k} className={"apo-tab" + (value === k ? " on" : "")} onClick={() => onChange(k)}>{l}</button>)}</div>;
}

export function Drawer({ title, sub, onClose, children, head }: { title: ReactNode; sub?: ReactNode; onClose: () => void; children: ReactNode; head?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } };
    window.addEventListener("keydown", k, true);
    return () => { window.removeEventListener("keydown", k, true); prev?.focus?.(); };
  }, [onClose]);
  return <>
    <div className="apo-scrim" onClick={onClose} />
    <div className="apo-drawer" role="dialog" aria-modal="true" tabIndex={-1} ref={ref}>
      <div className="apo-drawer-head">
        <div className="apo-spread" style={{ alignItems: "flex-start" }}>
          <div style={{ minWidth: 0 }}><h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, letterSpacing: "-.3px" }}>{title}</h2>{sub && <div className="apo-sub" style={{ marginTop: 4 }}>{sub}</div>}</div>
          <Btn kind="ghost" sm onClick={onClose} title="Close (Esc)">Close</Btn>
        </div>
        {head}
      </div>
      <div className="apo-drawer-body">{children}</div>
    </div>
  </>;
}

export function Modal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  return <Drawer title={title} onClose={onClose}>{children}</Drawer>;
}

export function Toasts() {
  const ts = useToasts();
  return <div className="apo-toasts" aria-live="polite">{ts.map(t => <div key={t.id} className={"apo-toast " + t.tone}>{t.text}</div>)}</div>;
}

export const Empty = ({ children }: { children: ReactNode }) => <div className="apo-empty">{children}</div>;
export const EnvLabel = () => <span className="apo-env" title="Frontend demo. No live Sage connection and no messages are sent.">Demo data · Sage simulation</span>;
