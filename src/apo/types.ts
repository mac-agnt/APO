/* Typed operating model for the API Sales demo. Every screen, chat answer,
   agent run and export derives from one ApoState. */

export type Unit = "each" | "metre";
export type ProductType = "Elbow" | "Reducer" | "Flange" | "Pipe" | "Tee" | "Cap";
export type BinId = "A-01" | "A-02" | "P-01" | "Q-01";
export type StaffId = "barry" | "saoirse" | "liam" | "ciara" | "dara" | "niamh";
export type ActorId = StaffId | "agent:briefing" | "agent:ops" | "agent:reader" | "agent:matcher" | "agent:updates" | "system:sage";

export interface Product {
  id: string;            // P01
  code: string;          // DEMO-ELB-006-CS40
  desc: string;
  type: ProductType;
  size: string;          // "6" or "12 × 10"
  sizes: number[];       // [6] or [12, 10]
  material: string;      // "Carbon steel A234 WPB"
  family: "CS" | "SS";
  grade: string;         // A234 WPB, A105, A106 Gr B, 316L
  schedule: string;      // SCH40
  rating?: string;       // Class 150
  unit: Unit;
  bin: BinId;
  importedRef?: number;  // unverified imported quantity
}

export interface Location { id: BinId; name: string; }
export interface Staff { id: StaffId; name: string; role: string; team: string; email?: string; initials: string; fictional: boolean; }
export interface Customer { id: string; name: string; note: string; templateId: string; }
export interface Supplier { id: string; name: string; note: string; }

export interface Alias {
  id: string; supplierId: string; text: string; productId: string;
  state: "approved" | "proposed"; approvedBy?: StaffId; at: number; source: string;
}

export type MovementType = "opening" | "receipt" | "dispatch" | "adjustment" | "count";
export interface Movement {
  id: string; productId: string; qty: number; type: MovementType;
  sourceType: "baseline" | "note" | "dispatch" | "count" | "adjustment";
  sourceId: string; actor: ActorId; at: number; sageRef?: string; txGroup?: string;
  includedInOpeningBaseline: boolean; note?: string;
}

export interface Hold { productId: string; qty: number; bin: BinId; reason: string; }

export interface Reservation {
  id: string; productId: string; orderId: string; lineId: string;
  qty: number;           // remaining reserved quantity (consumed by dispatch)
  original: number; at: number; by: ActorId; active: boolean;
}

export interface OrderLine { id: string; productId: string; ordered: number; }
export type OrderStage = "enquiry" | "converted" | "confirmed" | "ready" | "dispatched";
export interface Order {
  id: string; kind: "enquiry" | "order"; customerId: string; po: string;
  stage: OrderStage; lines: OrderLine[]; createdAt: number; owner: StaffId;
  fromEnquiry?: string; convertedTo?: string; note?: string;
}

export type PickState = "open" | "picked" | "dispatching" | "dispatched" | "cancelled";
export interface Pick {
  id: string; orderId: string; lineId: string; productId: string; qty: number;
  bin: BinId; assignee: StaffId; state: PickState; pickedQty?: number; at: number; dispatchId?: string;
}

export type PostState = "idle" | "validating" | "submitting" | "pending" | "acknowledged" | "failed" | "duplicate";
export interface PostingJob {
  id: string; idemKey: string; kind: "receipt" | "dispatch" | "count";
  sourceId: string; state: PostState; sageRef?: string; attempts: { at: number; result: string }[];
  lastAckAt?: number;
}

export interface DispatchLine { lineId: string; productId: string; qty: number; }
export interface Dispatch {
  id: string; orderId: string; lines: DispatchLine[]; state: "pending" | "acknowledged";
  at: number; by: StaffId; jobId?: string; includedInOpeningBaseline: boolean; noteRef: string;
}

export interface NoteLine {
  id: string; raw: string; docQty: number; docUnit: string; // "PCS", "LENGTHS"
  productId?: string; matchState: "matched" | "check" | "unmatched";
  matchConfirmed: boolean; explanation: string;
  conversion?: { perLength: number; evidence: string; approved: boolean; approvedBy?: StaffId };
  receivedQty?: number;         // confirmed physical receipt in product units
  countedQty?: number;          // warehouse count where it differs from paper
  discrepancyReason?: string; discrepancyApproved?: boolean; discrepancyApprovedBy?: StaffId;
  region: [number, number];     // highlight band on the sample paper (y %, h %)
}

export type NoteKind = "sample" | "upload";
export interface DeliveryNote {
  id: string; supplierId: string; ref: string; date: number;
  file: { kind: NoteKind; name: string; size?: number; type?: string; hash?: string };
  extracted: boolean; lines: NoteLine[];
  receipt?: { receiver: StaffId; bin: BinId; at: number; confirmed: boolean };
  jobId?: string; posted?: boolean; postedAt?: number;
  historical?: boolean;        // already reflected in opening baseline
  duplicateOf?: string; held?: boolean;
  owner: StaffId; scenario?: string;
}

export interface Count {
  productId: string; countedQty: number; countedBy: StaffId; countedAt: number;
  state: "entered" | "approved" | "acknowledged"; approvedBy?: StaffId; jobId?: string;
}

export interface Task {
  id: string; title: string; owner: StaffId; due: number; priority: "High" | "Medium" | "Low";
  team: string; related: { type: RefType; id: string }; kind: "workflow" | "admin";
  done?: boolean; doneAt?: number; createdAt: number;
}

export type RefType = "product" | "note" | "order" | "customer" | "supplier" | "dispatch" | "tracker" | "draft" | "location" | "staff" | "task" | "count";
export interface Ref { type: RefType; id: string; label?: string; }

export type EventType = "Extracted" | "Reviewed" | "Physically confirmed" | "Submitted" | "Acknowledged" | "Duplicate blocked"
  | "Reserved" | "Released" | "Picked" | "Dispatched" | "Report generated" | "Draft approved" | "Count entered" | "Count approved"
  | "Alias approved" | "Enquiry logged" | "Conversion approved" | "Discrepancy recorded" | "Posting failed" | "Agent run" | "Task completed" | "Uploaded" | "Demo reset";
export interface ApoEvent {
  id: string; at: number; type: EventType; actor: ActorId; text: string; refs: Ref[]; simulated?: boolean;
}

export interface TrackerRow { cells: string[]; orderId: string; lineId: string; }
export interface TrackerVersion {
  id: string; customerId: string; templateId: string; at: number; rows: TrackerRow[]; signature: string;
}
export interface Draft {
  id: string; customerId: string; trackerId: string; text: string; state: "draft" | "approved";
  at: number; approvedAt?: number; approvedBy?: StaffId;
}

export interface AgentRun {
  id: string; agentId: string; at: number; title: string; lines: string[]; refs: Ref[];
}

export interface Prefs { reportDays: string[]; reviewerRequired: boolean; autoPost: false; failureScenario: boolean; }

export interface ApoState {
  schema: number;
  seededAt: number;
  products: Product[];
  locations: Location[];
  staff: Staff[];
  customers: Customer[];
  suppliers: Supplier[];
  aliases: Alias[];
  movements: Movement[];
  holds: Hold[];
  reservations: Reservation[];
  orders: Order[];
  picks: Pick[];
  dispatches: Dispatch[];
  notes: DeliveryNote[];
  jobs: PostingJob[];
  counts: Count[];
  tasks: Task[];
  events: ApoEvent[];
  trackers: TrackerVersion[];
  drafts: Draft[];
  runs: AgentRun[];
  prefs: Prefs;
  /** Simulated external Sage ledger: idempotency key -> transaction reference. */
  sage: Record<string, { ref: string; at: number; kind: string }>;
  seq: number;
}
