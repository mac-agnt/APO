/* Signatures (Work › Signatures): seed data for the e-sign tab.
   Re-skin per client like data.js: people, documents and wording all live here.
   Times are minutes before the page loads, so the demo always reads as recent.
   APO Sales demo: every document is a sample with no legal effect. */

const D = 1440, H = 60;

/* Who is signed in. Envelopes with this email show "Your turn to sign". */
export const SIGN_ME = { name: "Barry Carolan", email: "barry@apo-sales.example.com" };

/* One colour per signer, in the order they are added. Muted enough to read on dark and light. */
export const SIGN_COLORS = ["#5b8def", "#d98a3a", "#a07ad6", "#2fa39a"];

/* Shown in the audit trail next to each signer's IP. */
export const SIGN_WHERE = "Demo session";

/* Closing clauses every seeded document shares. */
export const SIGN_COMMON_CLAUSES = [
  ["Demo document", "This is a sample made for the APO Sales demo. It is not a contract and has no legal effect."],
  ["Records", "Signing records an acknowledgement in the demo audit trail only. Nothing is sent to a customer, supplier or business system."],
  ["Data", "All references, product codes and quantities are fictional fixtures."]
];

/* Documents render as real pages. `sides` label the two signature columns; `org`/`addr` set the letterhead. */
export const SIGN_DOCS = {
  "pilot-scope": {
    title: "Pilot Scope Acknowledgement, draft (demo)", ref: "DEMO-PILOT-001",
    intro: "This draft records what a proposed pilot of Pulse for APO Sales would cover. It is for discussion only. Nothing in it is agreed.",
    sides: ["For APO Sales, Management", "For the pilot team"],
    clauses: [
      ["Scope", "Goods in, stock, orders and customer trackers, run on sample delivery notes and the demo product catalogue."],
      ["Length", "Proposed at 2 to 3 weeks. Start date to be agreed."],
      ["Systems", "Sage is simulated. Excel output is a CSV saved locally. Scanned paperwork is local demo input. There are no live connections."],
      ["Agents", "Agents read, flag, extract, suggest and prepare. A person decides every receipt and approves every customer update. Agents never post stock or send anything."],
      ["Not included", "Pricing, invoicing and any live integration."]
    ]
  },
  "dispatch-note": {
    title: "Dispatch Note DSP-4104-01 (sample)", ref: "DSP-4104-01",
    intro: "Sample dispatch note for sales order SO-4104, Winthrop, customer PO DEMO-WT-204.",
    sides: ["Picked and packed, APO Sales", "Checked, APO Sales"],
    clauses: [
      ["Order", "SO-4104 for Winthrop: 100 m of P07, DEMO-PIPE-004-CS40, 4-inch pipe A106 Gr B SCH40."],
      ["This dispatch", "40 m of P07 from P-01 Pipe yard."],
      ["Balance", "60 m remains open on SO-4104."],
      ["Checks", "Quantity measured against the picking list. Product code checked against the order line."]
    ]
  },
  "conversion": {
    title: "Unit Conversion Approval, DN-003 (demo)", ref: "DEMO-RCV-003",
    intro: "Approval to record delivery note DN-003 (Van Leeuwen — mentioned in call, sample document) in the catalogue unit.",
    sides: ["Counted, APO Sales goods in", "Approved, APO Sales management"],
    clauses: [
      ["Paperwork", "DN-003 lists 12 lengths × 6 m of 4-inch pipe, A106 Gr B SCH40."],
      ["Catalogue unit", "P07, DEMO-PIPE-004-CS40, is held in metres."],
      ["Conversion", "12 lengths × 6 m is recorded as 72 m of P07 at P-01 Pipe yard."],
      ["Posting", "Posting happens only after this approval, at the simulated Sage step."]
    ]
  },
  "count-sheet": {
    title: "Stock Count Sheet, P17 and P18 (demo)", ref: "DEMO-CNT-017",
    intro: "Count sheet for the two catalogue items with no verified quantity.",
    sides: ["Counted, APO Sales stock control", "Reviewed, APO Sales management"],
    clauses: [
      ["Items", "P17, DEMO-ELB-008-CS40, and P18, DEMO-FLG-006-CS150, both at A-02 Large-bore fittings."],
      ["Method", "Physical count against the system quantity. Any variance is raised as a decision, not adjusted by hand."],
      ["Result", "To be completed at the count."]
    ]
  },
  "tracker-format": {
    title: "Customer Tracker Format, O’Neill (demo)", ref: "DEMO-TRK-001",
    intro: "Sign-off of the tracker layout prepared for O’Neill. O’Neill is an illustrative label in this demo.",
    sides: ["Prepared, APO Sales reporting", "Approved, APO Sales management"],
    clauses: [
      ["Columns", "Reference, customer PO, product, quantity, status and a short note."],
      ["Rows", "Every open enquiry and order for the customer, one line each."],
      ["Format", "Saved as a local CSV for Excel."],
      ["Sending", "The tracker is prepared for review. A person decides whether and how it goes to the customer."]
    ]
  },
  "receipt-record": {
    title: "Receipt Record, DN-005 (demo)", ref: "DEMO-RCV-005",
    intro: "Receipt record for delivery note DN-005 from Supplier E — demo, a sample document.",
    sides: ["Counted, APO Sales goods in", "Checked, APO Sales stock control"],
    clauses: [
      ["Paperwork", "DN-005 read into lines and matched to the catalogue."],
      ["Count", "Every line counted and agreed with the paper. No gap."],
      ["Posting", "Posted at the simulated Sage step."]
    ]
  }
};

/* What "From Canvas" offers. `doc` points at SIGN_DOCS. */
export const SIGN_CANVAS_PICKS = [
  { name: "Proposed 2–3 week pilot.pdf", where: "Pilot", meta: "2 pages", doc: "pilot-scope" },
  { name: "P17 and P18 count sheet.pdf", where: "Stock", meta: "2 pages", doc: "count-sheet" },
  { name: "O’Neill tracker format.pdf", where: "Customers / O’Neill", meta: "2 pages", doc: "tracker-format" },
  { name: "DN-003 conversion.pdf", where: "Goods in / Receipts", meta: "2 pages", doc: "conversion" }
];

/* Envelopes in the Sent list, newest work first. `party` is the signature column (0 left, 1 right). */
export const SIGN_ENVELOPES = [
  { id: "env-dn003", title: "DN-003 conversion approval (demo)", doc: "conversion", status: "waiting", sentAgo: 3 * H,
    message: "Barry, the DN-003 conversion to 72 m. Counted on my side, needs your approval before posting. Liam",
    signers: [
      { name: "Liam Walsh", email: "liam@apo-sales.example.com", party: 0, state: "signed", viewedAgo: 3 * H - 2, signedAgo: 3 * H - 5 },
      { name: "Barry Carolan", email: "barry@apo-sales.example.com", party: 1, me: true, state: "waiting" }
    ] },
  { id: "env-dispatch", title: "Dispatch note DSP-4104-01 (sample)", doc: "dispatch-note", status: "waiting", sentAgo: D + 2 * H,
    message: "Ciara, the sample dispatch note for the 40 m on SO-4104. Please check and sign. Dara",
    signers: [
      { name: "Dara Murphy", email: "dara@apo-sales.example.com", party: 0, state: "signed", viewedAgo: D + 2 * H - 3, signedAgo: D + 2 * H - 6 },
      { name: "Ciara Kelly", email: "ciara@apo-sales.example.com", party: 1, state: "viewed", viewedAgo: D }
    ] },
  { id: "env-pilot", title: "Pilot scope acknowledgement — draft (demo)", doc: "pilot-scope", status: "draft", editedAgo: 2 * D + 4 * H,
    message: "Draft for discussion. Nothing here is agreed. Barry",
    signers: [
      { name: "Barry Carolan", email: "barry@apo-sales.example.com", party: 0, me: true, state: "waiting" }
    ] },
  { id: "env-count", title: "P17 and P18 count sheet (demo)", doc: "count-sheet", status: "draft", editedAgo: D + 6 * H, signers: [] },
  { id: "env-tracker", title: "O’Neill tracker format sign-off (demo)", doc: "tracker-format", status: "signed", sentAgo: 4 * D,
    message: "Barry, the O’Neill tracker layout for sign-off. Niamh",
    signers: [
      { name: "Niamh Ryan", email: "niamh@apo-sales.example.com", party: 0, state: "signed", viewedAgo: 4 * D - 3, signedAgo: 4 * D - 6 },
      { name: "Barry Carolan", email: "barry@apo-sales.example.com", party: 1, me: true, state: "signed", signedAgo: 4 * D - 3 * H }
    ] },
  { id: "env-dn005", title: "DN-005 receipt record (demo)", doc: "receipt-record", status: "signed", sentAgo: 6 * D,
    message: "Ciara, DN-005 counted and agreed. Please check and sign. Liam",
    signers: [
      { name: "Liam Walsh", email: "liam@apo-sales.example.com", party: 0, state: "signed", viewedAgo: 6 * D - 2, signedAgo: 6 * D - 4 },
      { name: "Ciara Kelly", email: "ciara@apo-sales.example.com", party: 1, state: "signed", viewedAgo: 6 * D - 2 * H, signedAgo: 6 * D - 3 * H }
    ] }
];
