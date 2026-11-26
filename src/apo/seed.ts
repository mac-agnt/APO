/* Opening dataset for the demo. All products, orders, documents and
   transactions are fictional fixtures. Dates are relative to the session
   clock so "today" and overdue badges always mean something. */
import type { ApoState, Product, Movement, NoteLine } from "./types";

export const SCHEMA = 3;
const H = 3600_000, D = 24 * H;

const P = (id: string, code: string, desc: string, type: Product["type"], size: string, sizes: number[],
  family: "CS" | "SS", grade: string, schedule: string, unit: Product["unit"], bin: Product["bin"],
  extra: Partial<Product> = {}): Product => ({
  id, code: "DEMO-" + code, desc, type, size, sizes, family, grade, schedule, unit, bin,
  material: family === "CS" ? "Carbon steel " + grade : "Stainless steel " + grade, ...extra,
});

export const PRODUCTS: Product[] = [
  P("P01", "ELB-006-CS40", "6-inch 90° long-radius butt-weld elbow, carbon steel A234 WPB, SCH40", "Elbow", "6", [6], "CS", "A234 WPB", "SCH40", "each", "A-01"),
  P("P02", "RED-012-010-CS40", "12 × 10-inch concentric butt-weld reducer, carbon steel A234 WPB, SCH40", "Reducer", "12 × 10", [12, 10], "CS", "A234 WPB", "SCH40", "each", "A-02"),
  P("P03", "RED-012-008-CS40", "12 × 8-inch concentric butt-weld reducer, carbon steel A234 WPB, SCH40", "Reducer", "12 × 8", [12, 8], "CS", "A234 WPB", "SCH40", "each", "A-02"),
  P("P04", "ELB-016-CS40", "16-inch 90° long-radius butt-weld elbow, carbon steel A234 WPB, SCH40", "Elbow", "16", [16], "CS", "A234 WPB", "SCH40", "each", "A-02"),
  P("P05", "FLG-008-CS150", "8-inch weld-neck flange, carbon steel A105, class 150, SCH40 bore", "Flange", "8", [8], "CS", "A105", "SCH40", "each", "A-01", { rating: "Class 150" }),
  P("P06", "ELB-006-CS80", "6-inch 90° long-radius butt-weld elbow, carbon steel A234 WPB, SCH80", "Elbow", "6", [6], "CS", "A234 WPB", "SCH80", "each", "A-01"),
  P("P07", "PIPE-004-CS40", "4-inch pipe, carbon steel A106 Grade B, SCH40", "Pipe", "4", [4], "CS", "A106 Gr B", "SCH40", "metre", "P-01"),
  P("P08", "PIPE-006-CS40", "6-inch pipe, carbon steel A106 Grade B, SCH40", "Pipe", "6", [6], "CS", "A106 Gr B", "SCH40", "metre", "P-01"),
  P("P09", "TEE-004-CS40", "4-inch equal butt-weld tee, carbon steel A234 WPB, SCH40", "Tee", "4", [4], "CS", "A234 WPB", "SCH40", "each", "A-01"),
  P("P10", "TEE-006-CS40", "6-inch equal butt-weld tee, carbon steel A234 WPB, SCH40", "Tee", "6", [6], "CS", "A234 WPB", "SCH40", "each", "A-01"),
  P("P11", "ELB-006-SS10S", "6-inch 90° long-radius butt-weld elbow, stainless steel 316L, SCH10S", "Elbow", "6", [6], "SS", "316L", "SCH10S", "each", "A-01"),
  P("P12", "ELB-004-SS10S", "4-inch 90° long-radius butt-weld elbow, stainless steel 316L, SCH10S", "Elbow", "4", [4], "SS", "316L", "SCH10S", "each", "A-01"),
  P("P13", "CAP-004-CS40", "4-inch butt-weld cap, carbon steel A234 WPB, SCH40", "Cap", "4", [4], "CS", "A234 WPB", "SCH40", "each", "A-01"),
  P("P14", "CAP-006-CS40", "6-inch butt-weld cap, carbon steel A234 WPB, SCH40", "Cap", "6", [6], "CS", "A234 WPB", "SCH40", "each", "A-01"),
  P("P15", "RED-008-006-CS40", "8 × 6-inch concentric butt-weld reducer, carbon steel A234 WPB, SCH40", "Reducer", "8 × 6", [8, 6], "CS", "A234 WPB", "SCH40", "each", "A-02"),
  P("P16", "FLG-004-CS150", "4-inch weld-neck flange, carbon steel A105, class 150, SCH40 bore", "Flange", "4", [4], "CS", "A105", "SCH40", "each", "A-01", { rating: "Class 150" }),
  P("P17", "TEE-012-CS40", "12-inch equal butt-weld tee, carbon steel A234 WPB, SCH40", "Tee", "12", [12], "CS", "A234 WPB", "SCH40", "each", "A-02", { importedRef: 8 }),
  P("P18", "PIPE-008-CS40", "8-inch pipe, carbon steel A106 Grade B, SCH40", "Pipe", "8", [8], "CS", "A106 Gr B", "SCH40", "metre", "P-01", { importedRef: 100 }),
];

const OPENING: Record<string, number> = {
  P01: 42, P02: 8, P03: 10, P04: 10, P05: 100, P06: 20, P07: 120, P08: 90,
  P09: 24, P10: 36, P11: 15, P12: 28, P13: 40, P14: 22, P15: 18, P16: 60,
};

/* Sample paper lines. Regions are bands on the rendered sample (top %, height %). */
const L = (id: string, raw: string, docQty: number, docUnit: string, productId: string | undefined,
  matchState: NoteLine["matchState"], explanation: string, region: [number, number], extra: Partial<NoteLine> = {}): NoteLine =>
  ({ id, raw, docQty, docUnit, productId, matchState, matchConfirmed: matchState === "matched", explanation, region, ...extra });

export function makeSeed(now = Date.now()): ApoState {
  const t0 = now;
  const opening = t0 - 3 * D;
  const movements: Movement[] = [];
  Object.entries(OPENING).forEach(([pid, q]) => movements.push({
    id: "MV-OB-" + pid, productId: pid, qty: q, type: "opening", sourceType: "baseline", sourceId: "OB-" + pid,
    actor: "ciara", at: opening, includedInOpeningBaseline: false, note: "Verified opening count (demo baseline)",
  }));
  // Historical document-linked movements, already inside the opening baseline.
  movements.push(
    { id: "MV-H-DN005", productId: "P13", qty: 10, type: "receipt", sourceType: "note", sourceId: "DN-005", actor: "liam", at: t0 - 6 * D, sageRef: "SIM-SAGE-77102", includedInOpeningBaseline: true },
    { id: "MV-H-DN006", productId: "P14", qty: 6, type: "receipt", sourceType: "note", sourceId: "DN-006", actor: "liam", at: t0 - 5 * D, sageRef: "SIM-SAGE-77131", includedInOpeningBaseline: true },
    { id: "MV-H-DSP3988", productId: "P07", qty: -40, type: "dispatch", sourceType: "dispatch", sourceId: "DSP-3988", actor: "dara", at: t0 - 8 * D, sageRef: "SIM-SAGE-76955", includedInOpeningBaseline: true },
  );

  return {
    schema: SCHEMA, seededAt: t0, seq: 100,
    products: PRODUCTS.map(p => ({ ...p })),
    locations: [
      { id: "A-01", name: "Fittings rack" }, { id: "A-02", name: "Large-bore fittings" },
      { id: "P-01", name: "Pipe yard" }, { id: "Q-01", name: "Quarantine" },
    ],
    staff: [
      { id: "barry", name: "Barry Carolan", role: "Management", team: "Management", initials: "BC", fictional: false },
      { id: "saoirse", name: "Saoirse Byrne", role: "Sales and customer orders", team: "Sales", email: "saoirse@api-sales.example.com", initials: "SB", fictional: true },
      { id: "liam", name: "Liam Walsh", role: "Goods in", team: "Warehouse", email: "liam@api-sales.example.com", initials: "LW", fictional: true },
      { id: "ciara", name: "Ciara Kelly", role: "Stock control", team: "Stock control", email: "ciara@api-sales.example.com", initials: "CK", fictional: true },
      { id: "dara", name: "Dara Murphy", role: "Picking and dispatch", team: "Warehouse", email: "dara@api-sales.example.com", initials: "DM", fictional: true },
      { id: "niamh", name: "Niamh Ryan", role: "Customer reporting and administration", team: "Administration", email: "niamh@api-sales.example.com", initials: "NR", fictional: true },
    ],
    customers: [
      { id: "c-oneill", name: "O’Neill", note: "Illustrative account label from the call; spelling to confirm.", templateId: "oneill" },
      { id: "c-jones", name: "Jones", note: "Illustrative account label from the call; spelling to confirm.", templateId: "oneill" },
      { id: "c-mercury", name: "Mercury", note: "Illustrative account label from the call; spelling to confirm.", templateId: "oneill" },
      { id: "c-winthrop", name: "Winthrop", note: "Transcribed as “Wintrop”; spelling to confirm.", templateId: "winthrop" },
    ],
    suppliers: [
      { id: "sA", name: "Supplier A — demo", note: "One of the two main fittings suppliers (identity not recorded)." },
      { id: "sB", name: "Supplier B — demo", note: "One of the two main fittings suppliers (identity not recorded)." },
      { id: "sC", name: "Van Leeuwen — mentioned in call", note: "Name-only reference from the call. No documents in the demo." },
      { id: "sD", name: "Supplier D — demo", note: "Pipe-supplier fixture used for the length-to-metre example." },
      { id: "sE", name: "Supplier E — demo", note: "Placeholder supplier record." },
      { id: "sF", name: "Supplier F — demo", note: "Placeholder supplier record." },
      { id: "sG", name: "Supplier G — demo", note: "Placeholder supplier record." },
      { id: "sH", name: "Supplier H — demo", note: "Placeholder supplier record." },
    ],
    aliases: [
      { id: "AL-1", supplierId: "sA", text: "ELB 90 LR 6IN BW CS A234 WPB SCH40", productId: "P01", state: "approved", approvedBy: "ciara", at: t0 - 20 * D, source: "Reviewed on an earlier Supplier A note (demo)" },
      { id: "AL-2", supplierId: "sB", text: "LR 90 ELL 6\" BW WPB S/40", productId: "P01", state: "proposed", at: t0 - 2 * H, source: "Proposed by Stock Matcher from Supplier B wording" },
      { id: "AL-3", supplierId: "sB", text: "LR 90 ELL 16\" BW WPB S/40", productId: "P04", state: "approved", approvedBy: "ciara", at: t0 - 30 * D, source: "Reviewed on an earlier Supplier B note (demo)" },
    ],
    movements,
    holds: [
      { productId: "P05", qty: 5, bin: "Q-01", reason: "Face damage on arrival, awaiting supplier decision (demo)" },
      { productId: "P16", qty: 2, bin: "Q-01", reason: "Bevel damage, held for inspection (demo)" },
    ],
    reservations: [
      { id: "RS-01", productId: "P01", orderId: "SO-4102", lineId: "SO-4102-1", qty: 12, original: 12, at: t0 - 4 * D, by: "saoirse", active: true },
      { id: "RS-02", productId: "P02", orderId: "SO-4103", lineId: "SO-4103-1", qty: 2, original: 2, at: t0 - 4 * D, by: "saoirse", active: true },
      { id: "RS-03", productId: "P05", orderId: "SO-4103", lineId: "SO-4103-2", qty: 20, original: 20, at: t0 - 4 * D, by: "saoirse", active: true },
      { id: "RS-04", productId: "P07", orderId: "SO-4104", lineId: "SO-4104-1", qty: 60, original: 60, at: t0 - 8 * D, by: "saoirse", active: true },
      { id: "RS-05", productId: "P10", orderId: "SO-4105", lineId: "SO-4105-1", qty: 8, original: 8, at: t0 - 2 * D, by: "saoirse", active: true },
    ],
    orders: [
      { id: "ENQ-4101", kind: "enquiry", customerId: "c-oneill", po: "DEMO-ON-117", stage: "enquiry", owner: "saoirse", createdAt: t0 - 3 * H,
        lines: [{ id: "ENQ-4101-1", productId: "P01", ordered: 50 }], note: "Asked for 50 of the SCH40 six-inch elbows." },
      { id: "SO-4102", kind: "order", customerId: "c-mercury", po: "DEMO-MC-341", stage: "confirmed", owner: "saoirse", createdAt: t0 - 4 * D,
        lines: [{ id: "SO-4102-1", productId: "P01", ordered: 12 }] },
      { id: "SO-4103", kind: "order", customerId: "c-jones", po: "DEMO-JN-058", stage: "ready", owner: "saoirse", createdAt: t0 - 4 * D,
        lines: [{ id: "SO-4103-1", productId: "P02", ordered: 2 }, { id: "SO-4103-2", productId: "P05", ordered: 20 }] },
      { id: "SO-4104", kind: "order", customerId: "c-winthrop", po: "DEMO-WT-204", stage: "confirmed", owner: "saoirse", createdAt: t0 - 12 * D,
        lines: [{ id: "SO-4104-1", productId: "P07", ordered: 100 }] },
      { id: "SO-4105", kind: "order", customerId: "c-oneill", po: "DEMO-ON-112", stage: "ready", owner: "saoirse", createdAt: t0 - 2 * D,
        lines: [{ id: "SO-4105-1", productId: "P10", ordered: 8 }] },
      { id: "SO-4106", kind: "order", customerId: "c-mercury", po: "DEMO-MC-355", stage: "confirmed", owner: "saoirse", createdAt: t0 - 1 * D,
        lines: [{ id: "SO-4106-1", productId: "P03", ordered: 18 }] },
    ],
    picks: [
      { id: "PK-201", orderId: "SO-4103", lineId: "SO-4103-1", productId: "P02", qty: 2, bin: "A-02", assignee: "dara", state: "open", at: t0 - 20 * H },
      { id: "PK-202", orderId: "SO-4103", lineId: "SO-4103-2", productId: "P05", qty: 20, bin: "A-01", assignee: "dara", state: "open", at: t0 - 20 * H },
      { id: "PK-203", orderId: "SO-4105", lineId: "SO-4105-1", productId: "P10", qty: 8, bin: "A-01", assignee: "dara", state: "open", at: t0 - 6 * H },
    ],
    dispatches: [
      { id: "DSP-3988", orderId: "SO-4104", lines: [{ lineId: "SO-4104-1", productId: "P07", qty: 40 }], state: "acknowledged",
        at: t0 - 8 * D, by: "dara", includedInOpeningBaseline: true, noteRef: "DN-OUT-3988" },
    ],
    notes: [
      { id: "DN-001", supplierId: "sA", ref: "DEMO-A-7841", date: t0 - 2 * H, owner: "liam", extracted: false,
        file: { kind: "sample", name: "DN-001 Supplier A sample.html" },
        lines: [
          L("DN-001-1", "ELB 90 LR 6IN BW CS A234 WPB SCH40", 26, "PCS", "P01", "matched",
            "Type elbow 90° LR, 6-inch, butt-weld, carbon steel A234 WPB, SCH40, each. Same wording as approved Supplier A alias.", [46, 7]),
          L("DN-001-2", "CON RED 12 X 10IN BW CS A234 WPB SCH40", 18, "PCS", "P02", "check",
            "Concentric reducer, 12 × 10-inch, A234 WPB, SCH40. Compressed wording with two sizes; confirm against P02 and not P03 (12 × 8).", [53, 7]),
        ] },
      { id: "DN-002", supplierId: "sB", ref: "DEMO-B-2290", date: t0 - 5 * H, owner: "liam", extracted: true,
        file: { kind: "sample", name: "DN-002 Supplier B sample.html" },
        lines: [L("DN-002-1", "LR 90 ELL 16\" BW WPB S/40", 26, "PCS", "P04", "matched",
          "Matches approved Supplier B alias for P04: 16-inch 90° LR elbow, WPB, SCH40.", [46, 7], { countedQty: 24 })],
        receipt: { receiver: "liam", bin: "A-02", at: t0 - 4 * H, confirmed: false } },
      { id: "DN-003", supplierId: "sD", ref: "DEMO-D-0412", date: t0 - 26 * H, owner: "liam", extracted: true,
        file: { kind: "sample", name: "DN-003 Supplier D sample.html" },
        lines: [L("DN-003-1", "PIPE 4IN SCH40 A106 GR B PE  12 LENGTHS × 6.0 M", 12, "LENGTHS", "P07", "matched",
          "4-inch pipe, A106 Grade B, SCH40. Supplier counts lengths; stock unit is metre.", [46, 7],
          { conversion: { perLength: 6, evidence: "Line states 6.0 M per length; tally on paper matches 12 lengths.", approved: false } })] },
      { id: "DN-004", supplierId: "sA", ref: "DEMO-A-7802", date: t0 - 28 * H, owner: "liam", extracted: true,
        file: { kind: "sample", name: "DN-004 Supplier A sample.html" },
        lines: [L("DN-004-1", "WN FLG 8IN CL150 A105 SCH40 BORE", 10, "PCS", "P05", "matched",
          "Weld-neck flange, 8-inch, class 150, A105, SCH40 bore.", [46, 7], { matchConfirmed: true, receivedQty: 10 })],
        receipt: { receiver: "liam", bin: "A-01", at: t0 - 27 * H, confirmed: true }, jobId: "JOB-DN004" },
      { id: "DN-005", supplierId: "sB", ref: "DEMO-B-2201", date: t0 - 6 * D, owner: "liam", extracted: true, historical: true, posted: true, postedAt: t0 - 6 * D,
        file: { kind: "sample", name: "DN-005 Supplier B sample.html" },
        lines: [L("DN-005-1", "CAP 4\" BW WPB S/40", 10, "PCS", "P13", "matched", "4-inch cap, WPB, SCH40.", [46, 7], { matchConfirmed: true, receivedQty: 10 })],
        receipt: { receiver: "liam", bin: "A-01", at: t0 - 6 * D, confirmed: true } },
      { id: "DN-006", supplierId: "sA", ref: "DEMO-A-7766", date: t0 - 5 * D, owner: "liam", extracted: true, historical: true, posted: true, postedAt: t0 - 5 * D,
        file: { kind: "sample", name: "DN-006 Supplier A sample.html" },
        lines: [L("DN-006-1", "CAP 6IN BW CS A234 WPB SCH40", 6, "PCS", "P14", "matched", "6-inch cap, A234 WPB, SCH40.", [46, 7], { matchConfirmed: true, receivedQty: 6 })],
        receipt: { receiver: "liam", bin: "A-01", at: t0 - 5 * D, confirmed: true } },
      { id: "DN-007", supplierId: "sB", ref: "DEMO-B-2201", date: t0 - 4 * D, owner: "liam", extracted: true, duplicateOf: "DN-005", held: true,
        file: { kind: "sample", name: "DN-005 rescan.html" },
        lines: [L("DN-007-1", "CAP 4\" BW WPB S/40", 10, "PCS", "P13", "matched", "Same supplier, reference, date and lines as DN-005.", [46, 7])] },
    ],
    jobs: [
      { id: "JOB-DN005", idemKey: "rcpt-DN-005", kind: "receipt", sourceId: "DN-005", state: "acknowledged", sageRef: "SIM-SAGE-77102", attempts: [{ at: t0 - 6 * D, result: "Acknowledged" }], lastAckAt: t0 - 6 * D },
      { id: "JOB-DN006", idemKey: "rcpt-DN-006", kind: "receipt", sourceId: "DN-006", state: "acknowledged", sageRef: "SIM-SAGE-77131", attempts: [{ at: t0 - 5 * D, result: "Acknowledged" }], lastAckAt: t0 - 5 * D },
      { id: "JOB-DN004", idemKey: "rcpt-DN-004", kind: "receipt", sourceId: "DN-004", state: "pending", sageRef: "SIM-SAGE-77390",
        attempts: [{ at: t0 - 27 * H, result: "Submitted. Connection timed out before acknowledgement." }] },
      { id: "JOB-DSP3988", idemKey: "dsp-DSP-3988", kind: "dispatch", sourceId: "DSP-3988", state: "acknowledged", sageRef: "SIM-SAGE-76955", attempts: [{ at: t0 - 8 * D, result: "Acknowledged" }], lastAckAt: t0 - 8 * D },
    ],
    counts: [],
    tasks: [
      { id: "T-1", title: "Check DN-002 receipt: paper 26, counted 24", owner: "liam", due: t0, priority: "High", team: "Goods in", related: { type: "note", id: "DN-002" }, kind: "workflow", createdAt: t0 - 4 * H },
      { id: "T-2", title: "Approve DN-003 conversion: 12 lengths × 6 m", owner: "ciara", due: t0, priority: "Medium", team: "Stock control", related: { type: "note", id: "DN-003" }, kind: "workflow", createdAt: t0 - 20 * H },
      { id: "T-3", title: "Reconcile DN-004 posting with Sage", owner: "ciara", due: t0 - D, priority: "High", team: "Stock control", related: { type: "note", id: "DN-004" }, kind: "workflow", createdAt: t0 - 26 * H },
      { id: "T-4", title: "Count P17 12-inch tees (imported 8, unverified)", owner: "ciara", due: t0 + D, priority: "Medium", team: "Stock control", related: { type: "product", id: "P17" }, kind: "workflow", createdAt: t0 - 2 * D },
      { id: "T-5", title: "Count P18 8-inch pipe (imported 100 m, unverified)", owner: "ciara", due: t0 + 2 * D, priority: "Low", team: "Stock control", related: { type: "product", id: "P18" }, kind: "workflow", createdAt: t0 - 2 * D },
      { id: "T-6", title: "Resolve SO-4106 shortage: 18 reducers, 10 available", owner: "saoirse", due: t0 + D, priority: "High", team: "Sales", related: { type: "order", id: "SO-4106" }, kind: "workflow", createdAt: t0 - D },
    ],
    events: [
      { id: "EV-1", at: t0 - 8 * D, type: "Dispatched", actor: "dara", text: "Dispatched 40 m of P07 against SO-4104 (historical, inside opening baseline)", refs: [{ type: "order", id: "SO-4104" }, { type: "product", id: "P07" }], simulated: true },
      { id: "EV-2", at: t0 - 6 * D, type: "Acknowledged", actor: "system:sage", text: "Receipt DN-005 acknowledged (historical, inside opening baseline)", refs: [{ type: "note", id: "DN-005" }], simulated: true },
      { id: "EV-3", at: t0 - 5 * D, type: "Acknowledged", actor: "system:sage", text: "Receipt DN-006 acknowledged (historical, inside opening baseline)", refs: [{ type: "note", id: "DN-006" }], simulated: true },
      { id: "EV-4", at: t0 - 4 * D, type: "Duplicate blocked", actor: "agent:ops", text: "DN-007 matches DN-005 (same supplier, reference, date and lines). Held, no movement.", refs: [{ type: "note", id: "DN-007" }, { type: "note", id: "DN-005" }] },
      { id: "EV-5", at: opening, type: "Count approved", actor: "barry", text: "Opening baseline approved for 16 of 18 demo items", refs: [], simulated: true },
      { id: "EV-6", at: t0 - 27 * H, type: "Submitted", actor: "liam", text: "DN-004 receipt submitted to Sage. Connection timed out before acknowledgement.", refs: [{ type: "note", id: "DN-004" }, { type: "product", id: "P05" }], simulated: true },
      { id: "EV-7", at: t0 - 4 * H, type: "Physically confirmed", actor: "liam", text: "DN-002 counted: 24 on the rack against 26 on paper", refs: [{ type: "note", id: "DN-002" }, { type: "product", id: "P04" }] },
      { id: "EV-8", at: t0 - 3 * H, type: "Enquiry logged", actor: "saoirse", text: "O’Neill enquiry ENQ-4101 logged for 50 × P01 (not reserved)", refs: [{ type: "order", id: "ENQ-4101" }, { type: "product", id: "P01" }] },
    ],
    trackers: [],
    drafts: [],
    runs: [],
    prefs: { reportDays: ["Friday"], reviewerRequired: true, autoPost: false, failureScenario: false },
    // DN-004's write reached Sage; only the acknowledgement was lost.
    sage: {
      "rcpt-DN-005": { ref: "SIM-SAGE-77102", at: t0 - 6 * D, kind: "receipt" },
      "rcpt-DN-006": { ref: "SIM-SAGE-77131", at: t0 - 5 * D, kind: "receipt" },
      "dsp-DSP-3988": { ref: "SIM-SAGE-76955", at: t0 - 8 * D, kind: "dispatch" },
      "rcpt-DN-004": { ref: "SIM-SAGE-77390", at: t0 - 27 * H, kind: "receipt" },
    },
  };
}
