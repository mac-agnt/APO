/* One shared store for the demo. Actions validate against current state
   immediately before committing; async Sage simulations are bound to the
   epoch they started in, so a reset can never be mutated by a late reply. */
import { useSyncExternalStore } from "react";
import type { ApoState, ApoEvent, EventType, ActorId, Ref, StaffId, BinId, DeliveryNote, PostingJob, Movement } from "./types";
import { makeSeed, SCHEMA } from "./seed";
import { position, lineMath, order, product, noteStatus, trackerRows, rowsSignature, customer, briefing, attention, goodsInSummary, stockSummary, TEMPLATES } from "./selectors";
import { fmtQty } from "./format";

const KEY = "apo-sales-demo:v" + SCHEMA;
const SIM_MS = 650;

let state: ApoState = load();
let epoch = 0;
const listeners = new Set<() => void>();
export let storageBlocked = false;
/** Upload bytes stay in memory only (object URLs); revoked on reset. */
export const fileUrls = new Map<string, string>();

function load(): ApoState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const s = JSON.parse(raw) as ApoState; if (s.schema === SCHEMA) return s; }
  } catch { storageBlocked = true; }
  return makeSeed();
}
let saveTimer: ReturnType<typeof setTimeout> | undefined;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); storageBlocked = false; } catch { storageBlocked = true; }
  }, 120);
}

export const getState = () => state;
export function subscribe(fn: () => void) { listeners.add(fn); return () => { listeners.delete(fn); }; }
function emit() { listeners.forEach(l => l()); }
export function useApo(): ApoState { return useSyncExternalStore(subscribe, getState, getState); }

/* Draft-based updates: clone, mutate, swap. The dataset is small. */
function update(fn: (d: ApoState) => void) {
  const d: ApoState = structuredClone(state);
  fn(d);
  state = d; save(); emit();
}
const nextId = (d: ApoState, prefix: string) => prefix + "-" + (++d.seq);
function log(d: ApoState, type: EventType, actor: ActorId, text: string, refs: Ref[] = [], simulated = false) {
  const e: ApoEvent = { id: nextId(d, "EV"), at: Date.now(), type, actor, text, refs, simulated };
  d.events.push(e);
}
function later(fn: () => void, ms = SIM_MS) {
  const my = epoch;
  setTimeout(() => { if (my === epoch) fn(); }, ms);
}

/* ── Toasts (useful outputs, never the only effect) ────────────────── */
export interface Toast { id: number; text: string; tone: "ok" | "warn" | "bad" | "info"; }
let toasts: Toast[] = []; const toastListeners = new Set<() => void>(); let tid = 0;
export function toast(text: string, tone: Toast["tone"] = "info") {
  const t = { id: ++tid, text, tone }; toasts = [...toasts, t]; toastListeners.forEach(l => l());
  setTimeout(() => { toasts = toasts.filter(x => x.id !== t.id); toastListeners.forEach(l => l()); }, 4200);
}
export function useToasts() {
  return useSyncExternalStore(fn => { toastListeners.add(fn); return () => { toastListeners.delete(fn); }; }, () => toasts, () => toasts);
}
type Result = { ok: true; msg?: string } | { ok: false; msg: string };
const fail = (msg: string): Result => { toast(msg, "bad"); return { ok: false, msg }; };

/* ── Simulated Sage adapter (demo abstraction, not a Sage API) ───────── */
export const sage = {
  submit(d: ApoState, job: PostingJob) {
    const hit = d.sage[job.idemKey];
    if (hit) return hit.ref; // same key, same transaction: never a second write
    const ref = "SIM-SAGE-" + (77400 + d.seq++);
    d.sage[job.idemKey] = { ref, at: Date.now(), kind: job.kind };
    return ref;
  },
  check(d: ApoState, idemKey: string) { return d.sage[idemKey]; },
};

/* ── Goods in ────────────────────────────────────────────────────── */
export function openSample(): string {
  const n = state.notes.find(x => x.id === "DN-001")!;
  if (n.posted) {
    update(d => log(d, "Duplicate blocked", "agent:ops", "Sample DN-001 scanned again. Already posted as " + (d.jobs.find(j => j.id === n.jobId)?.sageRef || "") + "; no new receipt created.", [{ type: "note", id: "DN-001" }]));
    toast("DN-001 is already posted. Duplicate blocked, stock unchanged.", "warn");
  }
  return "DN-001";
}

export function extractNote(id: string) {
  const n = state.notes.find(x => x.id === id);
  if (!n || n.extracted || n.file.kind !== "sample") return;
  update(d => {
    const nn = d.notes.find(x => x.id === id)!; nn.extracted = true;
    log(d, "Extracted", "agent:reader", "Read " + nn.lines.length + " lines from sample " + nn.id + ": " + nn.lines.map(l => l.docQty + " " + l.docUnit).join(", "), [{ type: "note", id }]);
    const flagged = nn.lines.filter(l => l.matchState !== "matched").length;
    log(d, "Reviewed", "agent:matcher", "Matched " + (nn.lines.length - flagged) + " of " + nn.lines.length + " lines" + (flagged ? "; " + flagged + " flagged to check specification" : ""), [{ type: "note", id }]);
  });
}

export function confirmMatch(noteId: string, lineId: string, productId: string, saveAlias: boolean) {
  update(d => {
    const n = d.notes.find(x => x.id === noteId)!; const l = n.lines.find(x => x.id === lineId)!;
    l.productId = productId; l.matchConfirmed = true; l.matchState = "matched";
    const p = d.products.find(x => x.id === productId)!;
    log(d, "Reviewed", "liam", noteId + " line “" + l.raw + "” confirmed as " + p.code, [{ type: "note", id: noteId }, { type: "product", id: productId }]);
    if (saveAlias && !d.aliases.some(a => a.supplierId === n.supplierId && a.text === l.raw)) {
      d.aliases.push({ id: nextId(d, "AL"), supplierId: n.supplierId, text: l.raw, productId, state: "approved", approvedBy: "liam", at: Date.now(), source: "Saved from reviewed line on " + noteId });
      log(d, "Alias approved", "liam", "Saved supplier wording “" + l.raw + "” for " + p.code + " (quantities still reviewed per receipt)", [{ type: "product", id: productId }]);
    }
  });
}

export function setLineReceived(noteId: string, lineId: string, qty: number) {
  update(d => { const l = d.notes.find(x => x.id === noteId)!.lines.find(x => x.id === lineId)!; l.receivedQty = qty; });
}

export function confirmArrival(noteId: string, receiver: StaffId, bin: BinId, qtys: Record<string, number>): Result {
  const n = state.notes.find(x => x.id === noteId)!;
  if (n.lines.some(l => !l.matchConfirmed || !l.productId)) return fail("Resolve flagged matches before confirming arrival.");
  if (n.lines.some(l => l.conversion && !l.conversion.approved)) return fail("Approve the unit conversion first.");
  for (const l of n.lines) {
    const q = qtys[l.id]; const p = product(state, l.productId)!;
    if (!(q >= 0) || (p.unit === "each" && !Number.isInteger(q))) return fail("Enter a whole received quantity for " + p.code + ".");
    const expected = l.conversion ? l.docQty * l.conversion.perLength : l.docQty;
    if (q !== expected && !l.discrepancyReason) return fail(p.code + ": received " + q + " differs from paper " + expected + ". Record the discrepancy reason.");
  }
  update(d => {
    const nn = d.notes.find(x => x.id === noteId)!;
    nn.lines.forEach(l => { l.receivedQty = qtys[l.id]; });
    nn.receipt = { receiver, bin, at: Date.now(), confirmed: true };
    log(d, "Physically confirmed", receiver, noteId + " arrival confirmed: " + nn.lines.map(l => { const p = d.products.find(x => x.id === l.productId)!; return fmtQty(l.receivedQty, p.unit) + " " + p.code; }).join(", "),
      [{ type: "note", id: noteId }, ...nn.lines.map(l => ({ type: "product" as const, id: l.productId! }))]);
  });
  return { ok: true };
}

export function recordDiscrepancy(noteId: string, lineId: string, counted: number, reason: string): Result {
  if (!reason.trim()) return fail("Record a reason for the difference.");
  update(d => {
    const nn = d.notes.find(x => x.id === noteId)!; const l = nn.lines.find(x => x.id === lineId)!;
    l.countedQty = counted; l.receivedQty = counted; l.discrepancyReason = reason.trim();
    nn.receipt = { receiver: "liam", bin: nn.receipt?.bin || "A-02", at: Date.now(), confirmed: true };
    log(d, "Discrepancy recorded", "liam", noteId + ": paper " + l.docQty + ", counted " + counted + ". Reason: " + reason.trim(), [{ type: "note", id: noteId }]);
  });
  return { ok: true };
}

export function approveDiscrepancy(noteId: string, lineId: string): Result {
  const l = state.notes.find(x => x.id === noteId)?.lines.find(x => x.id === lineId);
  if (!l?.discrepancyReason) return fail("The receiver must record a reason before approval.");
  update(d => {
    const ll = d.notes.find(x => x.id === noteId)!.lines.find(x => x.id === lineId)!;
    ll.discrepancyApproved = true; ll.discrepancyApprovedBy = "barry";
    log(d, "Reviewed", "barry", noteId + " discrepancy approved: post " + ll.countedQty + " (not " + ll.docQty + ")", [{ type: "note", id: noteId }]);
    if (!d.tasks.some(t => t.title.startsWith("Follow up " + noteId))) d.tasks.push({ id: nextId(d, "T"), title: "Follow up " + noteId + " shortfall: " + (ll.docQty - (ll.countedQty || 0)) + " missing",
      owner: "ciara", due: Date.now() + 2 * 864e5, priority: "Medium", team: "Stock control", related: { type: "note", id: noteId }, kind: "admin", createdAt: Date.now() });
  });
  return { ok: true };
}

export function approveConversion(noteId: string, lineId: string) {
  update(d => {
    const l = d.notes.find(x => x.id === noteId)!.lines.find(x => x.id === lineId)!;
    if (!l.conversion || l.conversion.approved) return;
    l.conversion.approved = true; l.conversion.approvedBy = "ciara"; l.receivedQty = l.docQty * l.conversion.perLength;
    log(d, "Conversion approved", "ciara", noteId + ": " + l.docQty + " lengths × " + l.conversion.perLength + " m = " + l.receivedQty + " m approved for this document only", [{ type: "note", id: noteId }, { type: "product", id: l.productId! }]);
  });
}

function applyReceipt(d: ApoState, noteId: string, ref: string) {
  const n = d.notes.find(x => x.id === noteId)!;
  if (n.posted || d.movements.some(m => m.sourceId === noteId && m.type === "receipt")) return false; // idempotent
  const tx = "TX-" + noteId;
  n.lines.forEach(l => d.movements.push({ id: nextId(d, "MV"), productId: l.productId!, qty: l.receivedQty || 0, type: "receipt", sourceType: "note",
    sourceId: noteId, actor: "system:sage", at: Date.now(), sageRef: ref, txGroup: tx, includedInOpeningBaseline: false } as Movement));
  n.posted = true; n.postedAt = Date.now();
  log(d, "Acknowledged", "system:sage", "Receipt " + noteId + " acknowledged as " + ref + ": " + n.lines.map(l => { const p = d.products.find(x => x.id === l.productId)!; return "+" + fmtQty(l.receivedQty, p.unit) + " " + p.code; }).join(", "),
    [{ type: "note", id: noteId }, ...n.lines.map(l => ({ type: "product" as const, id: l.productId! }))], true);
  return true;
}

export function postNote(noteId: string): Result {
  const n = state.notes.find(x => x.id === noteId)!;
  const st = noteStatus(state, n);
  if (n.posted) { update(d => log(d, "Duplicate blocked", "agent:ops", noteId + " already posted; second post blocked.", [{ type: "note", id: noteId }])); return fail(noteId + " is already posted. Nothing changed."); }
  if (n.jobId) return fail("A posting for " + noteId + " already exists. Check its status instead of posting again.");
  if (st.key !== "ready") return fail("Not ready to post: " + st.next + ".");
  update(d => {
    const job: PostingJob = { id: nextId(d, "JOB"), idemKey: "rcpt-" + noteId, kind: "receipt", sourceId: noteId, state: "submitting", attempts: [] };
    d.jobs.push(job); d.notes.find(x => x.id === noteId)!.jobId = job.id;
    log(d, "Submitted", "liam", noteId + " submitted to Sage (simulated) with key " + job.idemKey, [{ type: "note", id: noteId }], true);
  });
  later(() => update(d => {
    const n2 = d.notes.find(x => x.id === noteId)!; const job = d.jobs.find(j => j.id === n2.jobId)!;
    const ref = sage.submit(d, job);
    job.state = "acknowledged"; job.sageRef = ref; job.lastAckAt = Date.now(); job.attempts.push({ at: Date.now(), result: "Acknowledged " + ref });
    applyReceipt(d, noteId, ref);
  }));
  return { ok: true };
}

export function checkPosting(noteId: string) {
  const n = state.notes.find(x => x.id === noteId)!;
  const job = state.jobs.find(j => j.id === n.jobId);
  if (!job) return;
  if (job.state === "acknowledged") { update(d => { d.jobs.find(j => j.id === job.id)!.attempts.push({ at: Date.now(), result: "Status check: already acknowledged, no change" }); }); toast("Already acknowledged. No quantity changed.", "info"); return; }
  update(d => { d.jobs.find(j => j.id === job.id)!.state = "validating"; });
  later(() => update(d => {
    const j = d.jobs.find(x => x.id === job.id)!;
    const hit = sage.check(d, j.idemKey);
    if (hit) {
      j.state = "acknowledged"; j.sageRef = hit.ref; j.lastAckAt = Date.now(); j.attempts.push({ at: Date.now(), result: "Status check: found " + hit.ref + " in Sage; applied once" });
      applyReceipt(d, noteId, hit.ref);
    } else {
      j.state = "failed"; j.attempts.push({ at: Date.now(), result: "Status check: definitive failure, nothing posted" });
      log(d, "Posting failed", "system:sage", noteId + ": Sage has no transaction for " + j.idemKey + ". Nothing posted; retry is safe.", [{ type: "note", id: noteId }], true);
    }
  }));
}

export function retryPosting(noteId: string) {
  const n = state.notes.find(x => x.id === noteId)!; const job = state.jobs.find(j => j.id === n.jobId);
  if (!job || job.state !== "failed") return;
  update(d => { const j = d.jobs.find(x => x.id === job.id)!; j.state = "submitting"; j.attempts.push({ at: Date.now(), result: "Retry submitted with the same key " + j.idemKey });
    log(d, "Submitted", "ciara", noteId + " retried with the same key " + j.idemKey, [{ type: "note", id: noteId }], true); });
  later(() => update(d => {
    const j = d.jobs.find(x => x.id === job.id)!; const ref = sage.submit(d, j);
    j.state = "acknowledged"; j.sageRef = ref; j.lastAckAt = Date.now(); j.attempts.push({ at: Date.now(), result: "Acknowledged " + ref });
    applyReceipt(d, noteId, ref);
  }));
}

export function setFailureScenario(on: boolean) {
  update(d => {
    d.prefs.failureScenario = on;
    const job = d.jobs.find(j => j.id === "JOB-DN004");
    if (job && job.state !== "acknowledged") {
      if (on) delete d.sage["rcpt-DN-004"]; else d.sage["rcpt-DN-004"] = { ref: "SIM-SAGE-77390", at: Date.now() - 27 * 36e5, kind: "receipt" };
      if (job.state === "failed" && !on) job.state = "pending";
    }
  });
}

async function hashFile(f: File): Promise<string | undefined> {
  try { const buf = await f.arrayBuffer(); const h = await crypto.subtle.digest("SHA-256", buf); return Array.from(new Uint8Array(h)).map(b => b.toString(16).padStart(2, "0")).join(""); }
  catch { return undefined; }
}
export const MAX_UPLOAD = 15 * 1024 * 1024;
export async function uploadNote(f: File): Promise<string | undefined> {
  if (!/^(image\/(png|jpe?g|webp|heic)|application\/pdf)$/.test(f.type)) { fail("Use a JPG, PNG, WebP or PDF scan."); return; }
  if (f.size > MAX_UPLOAD) { fail("That file is over 15 MB. Use a smaller scan."); return; }
  const my = epoch;
  const hash = await hashFile(f);
  if (my !== epoch) return; // reset while hashing
  let id = "";
  update(d => {
    id = "DN-U" + (++d.seq);
    const dup = hash ? d.notes.find(n => n.file.hash === hash) : undefined;
    const note: DeliveryNote = { id, supplierId: "sA", ref: "Unread", date: Date.now(), owner: "liam", extracted: false, lines: [],
      file: { kind: "upload", name: f.name, size: f.size, type: f.type, hash }, duplicateOf: dup?.id, held: !!dup };
    d.notes.push(note);
    log(d, dup ? "Duplicate blocked" : "Uploaded", dup ? "agent:ops" : "liam", dup ? f.name + " has the same content as " + dup.id + " (" + dup.file.name + "). Held; no lines read." : "Uploaded " + f.name + " for manual entry (local preview only)", [{ type: "note", id }]);
  });
  fileUrls.set(id, URL.createObjectURL(f));
  return id;
}

export function addManualLine(noteId: string, productId: string, qty: number, raw: string): Result {
  const p = product(state, productId); if (!p) return fail("Choose a product.");
  if (!(qty > 0) || (p.unit === "each" && !Number.isInteger(qty))) return fail("Enter a valid quantity in " + (p.unit === "each" ? "whole pieces" : "metres") + ".");
  update(d => {
    const n = d.notes.find(x => x.id === noteId)!; n.extracted = true;
    n.lines.push({ id: noteId + "-" + (n.lines.length + 1), raw: raw.trim() || "Manual entry", docQty: qty, docUnit: p.unit === "each" ? "PCS" : "M", productId,
      matchState: "matched", matchConfirmed: true, explanation: "Entered manually by the reviewer.", region: [0, 0] });
    log(d, "Reviewed", "liam", noteId + ": manual line " + fmtQty(qty, p.unit) + " " + p.code, [{ type: "note", id: noteId }]);
  });
  return { ok: true };
}

/* ── Orders, reservations, picking, dispatch ─────────────────────── */
export function reserveEnquiry(enqId: string): Result {
  const enq = order(state, enqId);
  if (!enq || enq.kind !== "enquiry" || enq.stage !== "enquiry") return fail("That enquiry is already converted.");
  const l = enq.lines[0]; const pos = position(state, l.productId);
  if (!pos.verified || pos.available === null) return fail("Stock for this item is unverified. Count it before promising.");
  if (pos.available < l.ordered) return fail("Only " + pos.available + " free to allocate. Cannot reserve " + l.ordered + ".");
  let soId = "";
  update(d => {
    soId = "SO-" + enqId.split("-")[1];
    const e = d.orders.find(o => o.id === enqId)!; e.stage = "converted"; e.convertedTo = soId;
    d.orders.push({ id: soId, kind: "order", customerId: e.customerId, po: e.po, stage: "ready", owner: "saoirse", createdAt: Date.now(), fromEnquiry: enqId,
      lines: [{ id: soId + "-1", productId: l.productId, ordered: l.ordered }] });
    d.reservations.push({ id: nextId(d, "RS"), productId: l.productId, orderId: soId, lineId: soId + "-1", qty: l.ordered, original: l.ordered, at: Date.now(), by: "saoirse", active: true });
    const p = d.products.find(x => x.id === l.productId)!;
    d.picks.push({ id: nextId(d, "PK"), orderId: soId, lineId: soId + "-1", productId: l.productId, qty: l.ordered, bin: p.bin, assignee: "dara", state: "open", at: Date.now() });
    d.tasks.push({ id: nextId(d, "T"), title: "Pick " + l.ordered + " × " + p.code + " for " + soId, owner: "dara", due: Date.now(), priority: "High", team: "Warehouse", related: { type: "order", id: soId }, kind: "workflow", createdAt: Date.now() });
    log(d, "Reserved", "saoirse", enqId + " converted to " + soId + "; reserved " + l.ordered + " × " + p.code + " and created a picking task for Dara", [{ type: "order", id: soId }, { type: "order", id: enqId }, { type: "product", id: l.productId }]);
  });
  toast(soId + " created. " + l.ordered + " reserved, picking task sent to Dara.", "ok");
  return { ok: true };
}

export function allocate(orderId: string, lineId: string, qty: number): Result {
  const o = order(state, orderId)!; const l = o.lines.find(x => x.id === lineId)!; const m = lineMath(state, o, l);
  const free = m.free;
  if (free === null) return fail("Unverified stock cannot be allocated.");
  if (!(qty > 0) || !Number.isFinite(qty)) return fail("Enter a quantity above zero.");
  if (qty > free) return fail("Only " + free + " free to allocate.");
  if (qty > m.unallocated) return fail("Only " + m.unallocated + " of this line is unallocated.");
  update(d => {
    const ex = d.reservations.find(r => r.active && r.lineId === lineId);
    if (ex) { ex.qty += qty; ex.original += qty; } else d.reservations.push({ id: nextId(d, "RS"), productId: l.productId, orderId, lineId, qty, original: qty, at: Date.now(), by: "saoirse", active: true });
    const p = d.products.find(x => x.id === l.productId)!;
    log(d, "Reserved", "saoirse", "Allocated " + fmtQty(qty, p.unit) + " " + p.code + " to " + orderId + (m.unallocated - qty > 0 ? "; " + (m.unallocated - qty) + " still unallocated" : ""), [{ type: "order", id: orderId }, { type: "product", id: l.productId }]);
  });
  return { ok: true };
}

export function releaseReservation(resId: string) {
  const r = state.reservations.find(x => x.id === resId);
  if (!r || !r.active) return;
  if (state.picks.some(p => p.lineId === r.lineId && (p.state === "picked" || p.state === "dispatching"))) { fail("Picked or dispatching stock cannot be released."); return; }
  update(d => {
    const rr = d.reservations.find(x => x.id === resId)!; rr.active = false;
    d.picks.filter(p => p.lineId === rr.lineId && p.state === "open").forEach(p => { p.state = "cancelled"; });
    log(d, "Released", "saoirse", "Released " + rr.qty + " reserved for " + rr.orderId, [{ type: "order", id: rr.orderId }, { type: "product", id: rr.productId }]);
  });
}

export function releaseToPicking(orderId: string) {
  update(d => {
    const o = d.orders.find(x => x.id === orderId)!;
    o.lines.forEach(l => {
      const m = lineMath(d, o, l);
      const pickable = Math.min(m.reserved, m.remaining) - d.picks.filter(p => p.lineId === l.id && (p.state === "open" || p.state === "picked")).reduce((a, p) => a + p.qty, 0);
      if (pickable <= 0) return;
      const p = d.products.find(x => x.id === l.productId)!;
      d.picks.push({ id: nextId(d, "PK"), orderId, lineId: l.id, productId: l.productId, qty: pickable, bin: p.bin, assignee: "dara", state: "open", at: Date.now() });
    });
    o.stage = "ready";
    log(d, "Reviewed", "saoirse", orderId + " released to picking for Dara", [{ type: "order", id: orderId }]);
  });
}

export function confirmPick(pickId: string, qty: number): Result {
  const pk = state.picks.find(p => p.id === pickId);
  if (!pk || pk.state !== "open") return fail("This pick is no longer open.");
  const p = product(state, pk.productId)!;
  if (!(qty > 0) || qty > pk.qty || (p.unit === "each" && !Number.isInteger(qty))) return fail("Picked quantity must be between 1 and " + pk.qty + ".");
  update(d => { const x = d.picks.find(k => k.id === pickId)!; x.state = "picked"; x.pickedQty = qty;
    log(d, "Picked", "dara", "Picked " + fmtQty(qty, p.unit) + " " + p.code + " from " + x.bin + " for " + x.orderId, [{ type: "order", id: x.orderId }, { type: "product", id: x.productId }]); });
  return { ok: true };
}

export function dispatchPicks(orderId: string): Result {
  const picks = state.picks.filter(p => p.orderId === orderId && p.state === "picked");
  if (!picks.length) {
    if (state.picks.some(p => p.orderId === orderId && p.state === "dispatching")) return fail("Dispatch already submitted. Waiting for acknowledgement.");
    return fail("Confirm picked quantities before dispatch.");
  }
  const o = order(state, orderId)!;
  for (const pk of picks) {
    const l = o.lines.find(x => x.id === pk.lineId)!; const m = lineMath(state, o, l); const pos = position(state, pk.productId);
    const q = pk.pickedQty || 0;
    if (q > m.remaining) return fail("Cannot dispatch more than the " + m.remaining + " outstanding on " + l.id + ".");
    if (q > m.reserved) return fail("Dispatch exceeds this order’s reservation (" + m.reserved + ").");
    if (pos.onHand === null || q > pos.onHand - pos.held) return fail("Not enough physical unheld stock.");
  }
  let dspId = "";
  update(d => {
    dspId = "DSP-" + (4000 + (++d.seq));
    const job: PostingJob = { id: nextId(d, "JOB"), idemKey: "dsp-" + dspId, kind: "dispatch", sourceId: dspId, state: "submitting", attempts: [] };
    d.jobs.push(job);
    d.dispatches.push({ id: dspId, orderId, state: "pending", at: Date.now(), by: "dara", jobId: job.id, includedInOpeningBaseline: false, noteRef: "DN-OUT-" + dspId.slice(4),
      lines: picks.map(pk => ({ lineId: pk.lineId, productId: pk.productId, qty: pk.pickedQty || 0 })) });
    picks.forEach(pk => { const x = d.picks.find(k => k.id === pk.id)!; x.state = "dispatching"; x.dispatchId = dspId; });
    log(d, "Submitted", "dara", "Dispatch " + dspId + " for " + orderId + " submitted to Sage (simulated)", [{ type: "order", id: orderId }, { type: "dispatch", id: dspId }], true);
  });
  later(() => update(d => {
    const ds = d.dispatches.find(x => x.id === dspId)!; if (ds.state === "acknowledged") return;
    const job = d.jobs.find(j => j.id === ds.jobId)!; const ref = sage.submit(d, job);
    job.state = "acknowledged"; job.sageRef = ref; job.lastAckAt = Date.now(); job.attempts.push({ at: Date.now(), result: "Acknowledged " + ref });
    ds.state = "acknowledged"; ds.at = Date.now();
    ds.lines.forEach(dl => {
      d.movements.push({ id: nextId(d, "MV"), productId: dl.productId, qty: -dl.qty, type: "dispatch", sourceType: "dispatch", sourceId: dspId, actor: "system:sage", at: Date.now(), sageRef: ref, txGroup: "TX-" + dspId, includedInOpeningBaseline: false });
      let left = dl.qty;
      d.reservations.filter(r => r.active && r.lineId === dl.lineId).forEach(r => { const take = Math.min(left, r.qty); r.qty -= take; left -= take; if (r.qty <= 0) r.active = false; });
    });
    d.picks.filter(p => p.dispatchId === dspId).forEach(p => { p.state = "dispatched"; });
    const oo = d.orders.find(x => x.id === orderId)!;
    const done = oo.lines.every(l => lineMath(d, oo, l).remaining <= 0);
    if (done) oo.stage = "dispatched";
    else oo.lines.forEach(l => { const m = lineMath(d, oo, l);
      if (m.remaining > 0 && m.dispatched > 0 && !d.tasks.some(t => t.title.startsWith("Follow up " + oo.id)))
        d.tasks.push({ id: nextId(d, "T"), title: "Follow up " + oo.id + " balance: " + m.remaining + " outstanding", owner: "saoirse", due: Date.now() + 2 * 864e5, priority: "Medium", team: "Sales", related: { type: "order", id: oo.id }, kind: "workflow", createdAt: Date.now() }); });
    log(d, "Dispatched", "system:sage", dspId + " acknowledged as " + ref + ": " + ds.lines.map(dl => { const p = d.products.find(x => x.id === dl.productId)!; return "−" + fmtQty(dl.qty, p.unit) + " " + p.code; }).join(", ") + " for " + orderId,
      [{ type: "dispatch", id: dspId }, { type: "order", id: orderId }, ...ds.lines.map(dl => ({ type: "product" as const, id: dl.productId }))], true);
  }));
  return { ok: true };
}

/* ── Counts & aliases ───────────────────────────────────────────── */
export function enterCount(pid: string, qty: number): Result {
  const p = product(state, pid)!;
  if (!(qty >= 0) || (p.unit === "each" && !Number.isInteger(qty))) return fail("Enter a valid counted quantity.");
  if (position(state, pid).verified) return fail(p.code + " already has a verified position.");
  update(d => {
    d.counts = d.counts.filter(c => c.productId !== pid);
    d.counts.push({ productId: pid, countedQty: qty, countedBy: "ciara", countedAt: Date.now(), state: "entered" });
    log(d, "Count entered", "ciara", p.code + " counted " + fmtQty(qty, p.unit) + " against imported reference " + fmtQty(p.importedRef, p.unit) + " (variance " + (qty - (p.importedRef || 0)) + ")", [{ type: "product", id: pid }]);
  });
  return { ok: true };
}

export function approveCount(pid: string) {
  const c = state.counts.find(x => x.productId === pid && x.state === "entered"); if (!c) return;
  update(d => { const cc = d.counts.find(x => x.productId === pid)!; cc.state = "approved"; cc.approvedBy = "barry";
    log(d, "Count approved", "barry", "Approved count for " + d.products.find(x => x.id === pid)!.code + "; submitting verified opening position", [{ type: "product", id: pid }]); });
  later(() => update(d => {
    const cc = d.counts.find(x => x.productId === pid); if (!cc || cc.state === "acknowledged") return;
    if (d.movements.some(m => m.productId === pid && (m.type === "count" || m.type === "opening"))) return;
    const job: PostingJob = { id: nextId(d, "JOB"), idemKey: "count-" + pid, kind: "count", sourceId: pid, state: "acknowledged", attempts: [] };
    const ref = sage.submit(d, job); job.sageRef = ref; job.lastAckAt = Date.now(); job.attempts.push({ at: Date.now(), result: "Acknowledged " + ref });
    d.jobs.push(job); cc.state = "acknowledged"; cc.jobId = job.id;
    d.movements.push({ id: nextId(d, "MV"), productId: pid, qty: cc.countedQty, type: "count", sourceType: "count", sourceId: "CNT-" + pid, actor: "system:sage", at: Date.now(), sageRef: ref, includedInOpeningBaseline: false, note: "Verified opening position from approved count" });
    const p = d.products.find(x => x.id === pid)!;
    log(d, "Acknowledged", "system:sage", p.code + " verified opening position " + fmtQty(cc.countedQty, p.unit) + " acknowledged as " + ref, [{ type: "product", id: pid }], true);
  }));
}

export function approveAlias(id: string, approve: boolean) {
  update(d => {
    const a = d.aliases.find(x => x.id === id)!;
    if (approve) { a.state = "approved"; a.approvedBy = "ciara"; a.at = Date.now();
      log(d, "Alias approved", "ciara", "“" + a.text + "” approved for " + d.products.find(p => p.id === a.productId)!.code + ". Future receipt quantities are still reviewed.", [{ type: "supplier", id: a.supplierId }, { type: "product", id: a.productId }]); }
    else { d.aliases = d.aliases.filter(x => x.id !== id); log(d, "Reviewed", "ciara", "Rejected proposed wording “" + a.text + "”", [{ type: "supplier", id: a.supplierId }]); }
  });
}

/* ── Trackers & drafts ──────────────────────────────────────────── */
export function generateTracker(customerId: string): string {
  let id = "";
  update(d => {
    const rows = trackerRows(d, customerId); const c = d.customers.find(x => x.id === customerId)!;
    id = "TRK-" + (++d.seq);
    d.trackers.push({ id, customerId, templateId: c.templateId, at: Date.now(), rows, signature: rowsSignature(rows) });
    log(d, "Report generated", "agent:updates", c.name + " tracker " + id + " generated (" + rows.length + " lines, " + TEMPLATES[c.templateId].name + ")", [{ type: "customer", id: customerId }, { type: "tracker", id }]);
  });
  return id;
}

export function draftText(s: ApoState, customerId: string, trackerId: string): string {
  const c = customer(s, customerId)!; const t = s.trackers.find(x => x.id === trackerId)!;
  const lines = t.rows.map(r => {
    const o = order(s, r.orderId)!; const l = o.lines.find(x => x.id === r.lineId)!; const p = product(s, l.productId)!; const m = lineMath(s, o, l);
    return "- " + o.po + " / " + o.id + ": " + p.code + ", ordered " + fmtQty(m.ordered, p.unit) + ", dispatched " + fmtQty(m.dispatched, p.unit) + ", outstanding " + fmtQty(m.remaining, p.unit)
      + (m.lastDispatch ? " (dispatch note " + m.lastDispatch.noteRef + ")" : "");
  });
  return "Hi " + c.name + " team,\n\nPlease find your current order tracker attached (" + trackerId + ").\n\n" + lines.join("\n")
    + "\n\nOutstanding lines will be dispatched as stock is picked. We will confirm dispatch notes as they go out.\n\nRegards,\nAPO Sales";
}

export function createDraft(customerId: string): string {
  const tid = generateTracker(customerId);
  let id = "";
  update(d => {
    id = "DRF-" + (++d.seq);
    d.drafts.push({ id, customerId, trackerId: tid, text: draftText(d, customerId, tid), state: "draft", at: Date.now() });
    log(d, "Report generated", "agent:updates", "Draft update " + id + " prepared for " + d.customers.find(x => x.id === customerId)!.name + " from " + tid + ". Not sent.", [{ type: "draft", id }, { type: "tracker", id: tid }, { type: "customer", id: customerId }]);
  });
  return id;
}

export function approveDraft(id: string) {
  update(d => { const dr = d.drafts.find(x => x.id === id)!; if (dr.state === "approved") return; dr.state = "approved"; dr.approvedAt = Date.now(); dr.approvedBy = "barry";
    log(d, "Draft approved", "barry", id + " approved for sending. Not sent: the demo has no email connection.", [{ type: "draft", id }]); });
}

export function setPrefs(p: Partial<ApoState["prefs"]>) { update(d => { Object.assign(d.prefs, p); }); }

export function completeTask(id: string) {
  update(d => { const t = d.tasks.find(x => x.id === id)!; if (t.kind !== "admin") return; t.done = !t.done; t.doneAt = Date.now();
    if (t.done) log(d, "Task completed", t.owner, t.title, [{ type: "task", id }]); });
}

/* ── Agents ─────────────────────────────────────────────────────── */
export function runAgent(agentId: string) {
  update(d => {
    const id = nextId(d, "RUN"); let title = ""; let lines: string[] = []; const refs: Ref[] = [];
    if (agentId === "briefing") { title = "Briefing"; lines = briefing(d); }
    else if (agentId === "ops") { const a = attention(d); title = "Exceptions check"; lines = a.length ? a.map(x => x.title + ": " + x.detail) : ["No open exceptions."];
      a.forEach(x => refs.push(x.ref)); const un = stockSummary(d).unverified; if (un.length) lines.push(un.join(", ") + " unverified: not promiseable until counted."); }
    else if (agentId === "reader") { const pend = d.notes.filter(n => !n.extracted && n.file.kind === "sample");
      title = "Read sample documents"; lines = pend.length ? pend.map(n => n.id + ": " + n.lines.length + " lines ready to read (open Review to extract)") : ["No unread sample documents. Uploaded scans need manual entry in this demo."]; pend.forEach(n => refs.push({ type: "note", id: n.id })); }
    else if (agentId === "matcher") { const prop = d.aliases.filter(a => a.state === "proposed"); const flag = d.notes.flatMap(n => n.lines.filter(l => n.extracted && !l.matchConfirmed && !n.posted).map(l => n.id + ": “" + l.raw + "” needs a reviewer"));
      title = "Match check"; lines = [...flag, ...prop.map(a => "Proposed wording “" + a.text + "” → " + d.products.find(p => p.id === a.productId)!.code + " awaits approval")]; if (!lines.length) lines = ["All extracted lines have confirmed matches."]; }
    else if (agentId === "updates") { const gs = goodsInSummary(d); void gs; title = "Customer update preview";
      lines = d.customers.map(c => { const rows = trackerRows(d, c.id); return c.name + ": " + rows.length + " lines, " + rows.filter(r => r.cells.some(x => x === "Dispatched" || x === "None, complete")).length + " complete"; }); }
    d.runs.push({ id, agentId, at: Date.now(), title, lines, refs });
    log(d, "Agent run", ("agent:" + agentId) as ActorId, title + ": " + (lines[0] || ""), refs);
  });
}

/* ── Reset ──────────────────────────────────────────────────────── */
export function resetDemo() {
  epoch++;
  fileUrls.forEach(u => URL.revokeObjectURL(u)); fileUrls.clear();
  state = makeSeed(); save(); emit();
  toast("Demo reset to the opening dataset.", "ok");
}

/** Posted history is never edited; a correction starts as a linked proposal. */
export function proposeCorrection(noteId: string, text: string): Result {
  if (!text.trim()) return fail("Describe the correction.");
  update(d => {
    d.tasks.push({ id: nextId(d, "T"), title: "Correction proposal for " + noteId + ": " + text.trim(), owner: "ciara", due: Date.now() + 864e5, priority: "Medium", team: "Stock control",
      related: { type: "note", id: noteId }, kind: "admin", createdAt: Date.now() });
    log(d, "Reviewed", "ciara", "Correction proposed for posted " + noteId + " (adjustment to be reviewed; original history unchanged): " + text.trim(), [{ type: "note", id: noteId }]);
  });
  toast("Correction proposal logged as a task. Posted history is unchanged.", "ok");
  return { ok: true };
}
