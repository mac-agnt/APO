/* Demo data and pure helpers for the Pulse prototype (API Sales, Stock & Orders).
   Every record here is a fictional fixture: DEMO- product codes, sample paperwork, no prices. */

const INK="var(--ink)", BODY="var(--body)", DIM="var(--dim)", FAINT="var(--faint)";
const LIME="var(--accent)", GREEN="var(--ok)", AMBER="var(--warn)", RED="var(--bad)", NEUTRAL="var(--neutral)";
const MONO="var(--mono)";

const ICONS = {
  navHome:"M12 3.2 3.6 9.1v10a1.5 1.5 0 0 0 1.5 1.5h13.8a1.5 1.5 0 0 0 1.5-1.5v-10L12 3.2Z M8.9 13.1h2l1-2.6 1.5 5 1.1-2.4h1.6",
  navAgents:"M12 2.4v2.3 M12 2.4a.9.9 0 1 0 0-.02 M8.2 6.5h7.6A2.2 2.2 0 0 1 18 8.7v5.1a2.2 2.2 0 0 1-2.2 2.2H8.2A2.2 2.2 0 0 1 6 13.8V8.7a2.2 2.2 0 0 1 2.2-2.2Z M9.9 10.6v1.4 M14.1 10.6v1.4 M6 10h-1.9 M18 10h1.9 M9.2 18.6h5.6 M9.2 21.2h5.6",
  navDash:"M4 5.6h7.2v5.1H4V5.6Z M13.6 5.6H20v8.6h-6.4V5.6Z M4 13.1h7.2v5.3H4v-5.3Z M13.6 16.6H20v1.8h-6.4v-1.8Z",
  navWork:"M9.4 4.4h5.2a1.4 1.4 0 0 1 1.4 1.4v1.1h2.4A1.6 1.6 0 0 1 20 8.5v9.1a1.6 1.6 0 0 1-1.6 1.6H5.6A1.6 1.6 0 0 1 4 17.6V8.5a1.6 1.6 0 0 1 1.6-1.6H8V5.8a1.4 1.4 0 0 1 1.4-1.4Z M8 6.9h8 M9.6 13.3l1.8 1.8 3.4-3.6",
  navRecords:"M12 3.6c3.9 0 7 1.1 7 2.5S15.9 8.6 12 8.6 5 7.5 5 6.1 8.1 3.6 12 3.6Z M5 6.1v5.7c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6.1 M5 11.8v5.7c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-5.7",
  navActivity:"M4.6 4.6h14.8A1.6 1.6 0 0 1 21 6.2v11.6a1.6 1.6 0 0 1-1.6 1.6H4.6A1.6 1.6 0 0 1 3 17.8V6.2a1.6 1.6 0 0 1 1.6-1.6Z M6 12.4h2.2l1.5-4.1 2.3 8 1.9-5.4 1.2 1.5H18",
  navAdmin:"M12 2.9 5 5.6v5.9c0 4 2.8 7.1 7 8.6 4.2-1.5 7-4.6 7-8.6V5.6L12 2.9Z M12 8.6a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z M8.8 16.3a3.6 3.6 0 0 1 6.4 0",
  helios:"M21 11.5a8.4 8.4 0 0 1-9 8.4 9.9 9.9 0 0 1-4-.8L3 21l1.9-4.9A8.3 8.3 0 0 1 4 11.5 8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5Z M8 12h1.6l1.2-2.6 1.6 5 1.4-2.4H16",
  inbox:"M3 13h4l1.5 3h7l1.5-3h4 M3 13l2.4-7A2 2 0 0 1 7.3 4.6h9.4a2 2 0 0 1 1.9 1.4L21 13v4.4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V13Z",
  work:"M6 4.6h12a1.6 1.6 0 0 1 1.6 1.6v12.2A1.6 1.6 0 0 1 18 20H6a1.6 1.6 0 0 1-1.6-1.6V6.2A1.6 1.6 0 0 1 6 4.6Z M8.4 10.4l1.9 1.9 3.9-3.9 M8.4 15.6h7.2",
  approvals:"M12 3.6 19.5 6v6.1c0 4-3.1 6.9-7.5 8.3-4.4-1.4-7.5-4.3-7.5-8.3V6L12 3.6Z M9.2 12.2l2 2 3.6-3.7",
  insights:"M4.5 19.5V13 M9.7 19.5V7.5 M14.9 19.5v-8 M20 19.5V5",
  people:"M12 12.5a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2Z M5 20.2c.9-3.1 3.6-4.9 7-4.9s6.1 1.8 7 4.9",
  orgs:"M4.5 20V6.4A1.4 1.4 0 0 1 5.9 5h6.2a1.4 1.4 0 0 1 1.4 1.4V20 M13.5 10.5h4.6A1.4 1.4 0 0 1 19.5 12v8 M3 20h18 M7.5 8.5h2.5 M7.5 12h2.5 M7.5 15.5h2.5",
  teams:"M9 12a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 12Z M16.5 12.5a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z M2.6 19.6c.8-2.8 3.2-4.4 6.4-4.4s5.6 1.6 6.4 4.4 M17 15.4c2.2.4 3.7 1.8 4.3 4.2",
  locations:"M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15.4 12 21 12 21Z M12 12.8a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z",
  visits:"M8 4v3 M16 4v3 M4.5 9.5h15 M6.4 6h11.2A1.9 1.9 0 0 1 19.5 8v10a1.9 1.9 0 0 1-1.9 1.9H6.4A1.9 1.9 0 0 1 4.5 18V8A1.9 1.9 0 0 1 6.4 6Z M9 13.5l1.6 1.6 3.4-3.4",
  autos:"M18.5 8.5A5 5 0 0 0 8.9 7.3 3.8 3.8 0 0 0 6 14.6 M8 17.5l3.2 3.2 M11.2 20.7l3.2-3.2 M11.2 20.7V9.6",
  health:"M3 12.5h3.4l2-5 3 10 2.2-5H21",
  modules:"M6.6 4.4h10.8a2.2 2.2 0 0 1 2.2 2.2v10.8a2.2 2.2 0 0 1-2.2 2.2H6.6a2.2 2.2 0 0 1-2.2-2.2V6.6a2.2 2.2 0 0 1 2.2-2.2Z M4.4 9.6h15.2 M9.6 19.6V9.6",
  agents:"M8.5 3.6h7A2.4 2.4 0 0 1 17.9 6v5.6a2.4 2.4 0 0 1-2.4 2.4h-7A2.4 2.4 0 0 1 6.1 11.6V6a2.4 2.4 0 0 1 2.4-2.4Z M9.6 8.2h.01 M14.4 8.2h.01 M12 14v2.6 M7.6 20.4h8.8 M12 16.6c-2.4 0-4.4 1.7-4.4 3.8h8.8c0-2.1-2-3.8-4.4-3.8Z",
  dash:"M4.4 4.4h6v6h-6v-6Z M13.6 4.4h6v3.6h-6V4.4Z M13.6 11.6h6v8h-6v-8Z M4.4 14h6v5.6h-6V14Z",
  files:"M5 7.2a1.8 1.8 0 0 1 1.8-1.8h3l1.8 2.2h5.6A1.8 1.8 0 0 1 19 9.4v7.4a1.8 1.8 0 0 1-1.8 1.8H6.8A1.8 1.8 0 0 1 5 16.8V7.2Z",
  pulseLine:"M2.5 12.5h3.6l2.1-6.4 3.2 12.2 2.6-8.4 1.8 2.6h5.7",
  records:"M6.4 3.6h7.4l4.2 4.2v12.6H6.4V3.6Z M13.4 3.8v4.2h4.2 M9 12.4h6 M9 16h4",
  tree:"M4.5 6h5 M4.5 12h5 M4.5 18h5 M12.5 6h7 M12.5 12h7 M12.5 18h7",
  graph:"M7 7.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Z M17.6 10.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Z M9.4 21.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Z M8.6 6.4l7.6 2.6 M15.8 11.4l-5.6 5.2",
  bell:"M6 8.5a6 6 0 0 1 12 0c0 6.5 2.6 8.5 2.6 8.5H3.4S6 15 6 8.5Z M10.3 20.5a1.94 1.94 0 0 0 3.4 0",
  navStock:"M4 3.5v17 M20 3.5v17 M4 10h16 M4 16.5h16 M6.6 10V6.4h4.4V10 M12.4 16.5v-3.8h5v3.8 M6.6 16.5v-2.6h3.6v2.6",
  navGoodsIn:"M12 3.5v9 M8.4 9.2 12 12.8l3.6-3.6 M3.8 13.5h4.1l1.6 2.8h5l1.6-2.8h4.1 M3.8 13.5v4.4a1.8 1.8 0 0 0 1.8 1.8h12.8a1.8 1.8 0 0 0 1.8-1.8v-4.4",
  navOrders:"M9 4.2h6v2.4H9V4.2Z M15 5.4h2.2A1.6 1.6 0 0 1 18.8 7v12.4a1.6 1.6 0 0 1-1.6 1.6H6.8a1.6 1.6 0 0 1-1.6-1.6V7a1.6 1.6 0 0 1 1.6-1.6H9 M8.6 11h.01 M11 11h4.6 M8.6 14.6h.01 M11 14.6h4.6 M8.6 18.2h.01 M11 18.2h3"
};

/* Ontology stays first and is never removed (PulseLogic enforces this too). */
const REC_SECTIONS = [
  {id:"ontology", label:"Ontology", blurb:"How the records connect, from supplier paperwork to the customer tracker."},
  {id:"files", label:"Files", blurb:"Sample delivery notes, tracker templates and pilot documents. All demo material."},
  {id:"contacts", label:"Contacts", blurb:"Staff, customers and suppliers in one list."},
  {id:"products", label:"Products", blurb:"The demo catalogue. Every code starts DEMO-."},
  {id:"customers", label:"Customers", blurb:"Who orders, and what is open for them."},
  {id:"suppliers", label:"Suppliers", blurb:"Who delivers, and which notes came from them."},
  {id:"staff", label:"Staff", blurb:"Who does what across goods in, stock and dispatch."},
  {id:"notes", label:"Delivery notes", blurb:"Supplier paperwork, read into lines."},
  {id:"receipts", label:"Receipts", blurb:"What was counted in, and any gap against the paper."},
  {id:"orders", label:"Orders", blurb:"Enquiries and confirmed sales orders."},
  {id:"dispatches", label:"Dispatches", blurb:"What has left, and what is still open."},
  {id:"locations", label:"Locations", blurb:"Where stock sits. All locations are fictional."}
];

const CONTACTS = [
  ["Barry Carolan","Management","barry@api-sales.example.com","API Sales","staff","var(--accent)"],
  ["Saoirse Byrne","Sales & customer orders","saoirse@api-sales.example.com","API Sales","staff","#9fd6f0"],
  ["Liam Walsh","Goods in","liam@api-sales.example.com","API Sales","staff","#e6c78a"],
  ["Ciara Kelly","Stock control","ciara@api-sales.example.com","API Sales","staff","#c8b4f0"],
  ["Dara Murphy","Picking & dispatch","dara@api-sales.example.com","API Sales","staff","#a8e0c0"],
  ["Niamh Ryan","Customer reporting & admin","niamh@api-sales.example.com","API Sales","staff","#e2a08c"],
  ["O’Neill buyer (demo)","Customer contact","Not on file","O’Neill","customer","#9fd6f0"],
  ["Mercury buyer (demo)","Customer contact","Not on file","Mercury","customer","#e6c78a"],
  ["Jones buyer (demo)","Customer contact","Not on file","Jones","customer","#c8b4f0"],
  ["Winthrop buyer (demo)","Customer contact","Not on file","Winthrop","customer","#a8e0c0"],
  ["Supplier A contact (demo)","Supplier contact","Not on file","Supplier A — demo","supplier","#c8b4f0"],
  ["Van Leeuwen contact","Supplier contact","Not on file","Van Leeuwen — mentioned in call","supplier","#e2a08c"]
];

const FILE_TREE = [
  {type:"folder", id:"f-dn", name:"Delivery notes (sample)", depth:0},
  {type:"file", id:"fl-1", name:"DN-001 Supplier A — sample delivery note.pdf", depth:1, parent:"f-dn", indexed:true,
   path:"Delivery notes (sample) / DN-001", title:"DN-001, Supplier A (sample)",
   facts:[["TYPE","PDF · 1 page · sample"],["SOURCE","Scanned paperwork, demo input"],["READ","1 line"],["OWNER","Liam Walsh"]],
   body:["A sample document made for the demo. It is not a real supplier delivery.",
     "It lists one line: 26 × DEMO-ELB-006-CS40, 6-inch 90° long-radius butt-weld elbow, carbon steel A234 WPB, SCH40. The Stock Matcher matched it to P01.",
     "Nothing is received until goods in counts it. P01 has 42 on hand, 12 reserved and 30 available, so the O’Neill enquiry ENQ-4101 for 50 is 20 short today. If all 26 arrive, it can be covered."],
   links:[["Supplier A — demo","supplier"],["P01","product"],["ENQ-4101","order"]]},
  {type:"file", id:"fl-2", name:"DN-002 Supplier B — sample delivery note.pdf", depth:1, parent:"f-dn", indexed:true,
   path:"Delivery notes (sample) / DN-002", title:"DN-002, Supplier B (sample)",
   facts:[["TYPE","PDF · 1 page · sample"],["SOURCE","Scanned paperwork, demo input"],["READ","1 line"],["OWNER","Liam Walsh"]],
   body:["A sample document made for the demo.",
     "The paper lists 26 × DEMO-TEE-006-CS40, 6-inch equal tee. Goods in counted 24.",
     "Stock is unchanged until someone decides whether to receive 24 and record the gap of 2 against the paper. That decision is waiting in the inbox."],
   links:[["Supplier B — demo","supplier"],["P05","product"],["Liam Walsh","person"]]},
  {type:"file", id:"fl-3", name:"DN-003 Van Leeuwen — sample delivery note.pdf", depth:1, parent:"f-dn", indexed:true,
   path:"Delivery notes (sample) / DN-003", title:"DN-003, Van Leeuwen (sample)",
   facts:[["TYPE","PDF · 1 page · sample"],["SOURCE","Scanned paperwork, demo input"],["READ","1 line"],["OWNER","Liam Walsh"]],
   body:["A sample document made for the demo. Van Leeuwen was mentioned in a call; this is not their paperwork.",
     "It lists 12 lengths × 6 m of 4-inch pipe, A106 Gr B SCH40. The catalogue holds P07, DEMO-PIPE-004-CS40, in metres.",
     "The proposed conversion is 72 m. It needs a person to approve it before anything is posted."],
   links:[["Van Leeuwen — mentioned in call","supplier"],["P07","product"]]},
  {type:"file", id:"fl-4", name:"DN-004 Supplier D — sample delivery note.pdf", depth:1, parent:"f-dn", indexed:false,
   path:"Delivery notes (sample) / DN-004", title:"DN-004, Supplier D (sample)",
   facts:[["TYPE","PDF · 1 page · sample"],["SOURCE","Scanned paperwork, demo input"],["READ","2 lines"],["OWNER","Niamh Ryan"]],
   body:["A sample document made for the demo.",
     "Both lines are matched and counted. The posting is waiting on Sage confirmation. Sage is simulated in this demo, so there is no live connection."],
   links:[["Supplier D — demo","supplier"],["Sage (simulated)","system"]]},
  {type:"folder", id:"f-trk", name:"Customer tracker templates", depth:0},
  {type:"file", id:"fl-5", name:"O’Neill tracker template.csv", depth:1, parent:"f-trk", indexed:true,
   path:"Customer tracker templates / O’Neill", title:"O’Neill tracker template",
   facts:[["TYPE","CSV · local export"],["ROWS","2"],["SENT","Never sent"],["OWNER","Niamh Ryan"]],
   body:["A tracker template for the demo, exported as a local CSV.",
     "Rows: ENQ-4101, 50 × P01, short 20 against available. SO-4105, 8 × P10, customer PO DEMO-ON-117.",
     "The Customer Update Assistant prepares the tracker and a covering draft. A person approves it. It never sends anything."],
   links:[["O’Neill","customer"],["ENQ-4101","order"],["SO-4105","order"]]},
  {type:"file", id:"fl-6", name:"Winthrop tracker template.csv", depth:1, parent:"f-trk", indexed:true,
   path:"Customer tracker templates / Winthrop", title:"Winthrop tracker template",
   facts:[["TYPE","CSV · local export"],["ROWS","1"],["SENT","Never sent"],["OWNER","Niamh Ryan"]],
   body:["A tracker template for the demo, exported as a local CSV.",
     "SO-4104, customer PO DEMO-WT-204: 100 m of P07 ordered, 40 m dispatched, 60 m open."],
   links:[["Winthrop","customer"],["SO-4104","order"]]},
  {type:"folder", id:"f-pilot", name:"Pilot", depth:0},
  {type:"file", id:"fl-7", name:"Proposed 2–3 week pilot.pdf", depth:1, parent:"f-pilot", indexed:true,
   path:"Pilot", title:"Proposed 2 to 3 week pilot",
   facts:[["TYPE","PDF · 2 pages · draft"],["STATUS","Proposed, not agreed"],["INDEXED","Both pages"],["OWNER","Barry Carolan"]],
   body:["A draft outline for discussion. Nothing in it is agreed.",
     "Scope: goods in, stock, orders and customer trackers, run on sample paperwork and the demo catalogue. Sage is simulated. Excel output is a local CSV export.",
     "Agents read, flag, extract, suggest and prepare. A person approves every receipt decision and every customer update. Nothing is sent or posted on its own."],
   links:[["Barry Carolan","person"],["Sage (simulated)","system"]]}
];

const ONTO_NODES = [
  ["Product","entity",560,300,1,"The demo catalogue. Every code starts DEMO-, and stock is held against the product."],
  ["Supplier","entity",110,120,0,"Who delivers. Eight in the demo, Supplier A to H; Van Leeuwen is only a name mentioned in a call."],
  ["Delivery note","module",330,120,0,"Supplier paperwork from scanned sample documents, read into lines by the Delivery Note Reader."],
  ["Receipt line","entity",560,120,1,"One line counted in at goods in. A gap against the paper becomes a receipt decision."],
  ["Stock movement","ledger",830,210,0,"Receipts in, dispatches out. Posting is simulated against Sage in this demo."],
  ["Location","entity",860,80,0,"Where stock sits: A-01, A-02, P-01 and Q-01. All fictional."],
  ["Reservation / Order line","entity",830,400,1,"An enquiry or sales order line, reserving available stock."],
  ["Dispatch","entity",560,480,0,"What left the building against an order line."],
  ["Customer tracker","module",300,480,0,"Prepared for the customer as a CSV and a covering draft. A person approves; it is never sent automatically."],
  ["Customer","entity",110,380,0,"O’Neill, Mercury, Jones and Winthrop. Illustrative labels only."],
  ["Staff","entity",300,300,0,"The people who count, decide, pick and report."],
  ["listed on","predicate",445,120,0,"Receipt line → Delivery note."],
  ["matched to","predicate",560,210,0,"Receipt line → Product."],
  ["moves","predicate",695,255,0,"Stock movement → Product."],
  ["reserves","predicate",695,350,0,"Order line → Product."],
  ["fulfils","predicate",695,440,0,"Dispatch → Order line."],
  ["reported in","predicate",430,480,0,"Dispatch → Customer tracker."]
];

const ONTO_EDGES = [
  [110,120,330,120],[330,120,560,120],[560,120,560,300],[560,300,830,210],
  [830,210,860,80],[560,300,830,400],[830,400,560,480],[560,480,300,480],
  [300,480,110,380],[110,380,830,400],[300,300,560,120],[300,300,560,480]
];

const REC_TEMPLATES = [
  ["Field sheet","Records","Labelled fields in a grid. The default for a product, customer or supplier.",
   "M5 5.5h14v13H5v-13Z M5 10h14 M12 10v8.5","grid"],
  ["Contact card","Records","A portrait, key fields and every linked record in one compact panel.",
   "M12 11.5a3.4 3.4 0 1 0 0-6.8 3.4 3.4 0 0 0 0 6.8Z M5.5 19c.8-3 3.3-4.7 6.5-4.7s5.7 1.7 6.5 4.7","card"],
  ["Directory","Records","A sortable table of many records at once, built for lists.",
   "M4.5 6.5h15 M4.5 12h15 M4.5 17.5h15 M4.5 6.5h.01 M4.5 12h.01 M4.5 17.5h.01","rows"],
  ["Timeline","Goods in","Ordered events with who did what and when. Good for a delivery note.",
   "M12 3.5v17 M12 7.5h6 M12 13h-6 M12 18h6","timeline"],
  ["Kanban board","Goods in","Cards in columns by status. For anything that moves through stages.",
   "M5 5h4.5v14H5V5Z M9.75 5h4.5v9h-4.5V5Z M14.5 5H19v6h-4.5V5Z","kanban"],
  ["Checklist","Goods in","Ticked steps in order, with an owner and a due date on each.",
   "M5 6.5h2l1.4 1.4L11 5.5 M5 12.5h2l1.4 1.4 2.6-2.4 M5 18.5h2l1.4 1.4 2.6-2.4 M15 6.5h4 M15 12.5h4 M15 18.5h4","checklist"],
  ["Stock ledger","Stock","Rows and running quantities. For movements in and out.",
   "M4 6h16 M4 12h16 M4 18h16 M9 3.5v17","ledger"],
  ["Dispatch note","Stock","Lines, quantities and a status. Built to travel with the goods.",
   "M7 3.5h10v17H7v-17Z M9.5 8h5 M9.5 11.5h5 M9.5 15h3","invoice"],
  ["Document","Notes","Long-form text with linked records pulled out down the side.",
   "M7 3.5h7l5 5v12H7v-17Z M14 3.7v5h5 M10 13h6 M10 16.5h4","document"],
  ["Gallery","Notes","A wall of images and files with a caption on each. For scanned paperwork.",
   "M4.5 6h6v6h-6V6Z M13.5 6h6v6h-6V6Z M4.5 14h6v4h-6v-4Z M13.5 14h6v4h-6v-4Z","gallery"],
  ["Map & locations","Ops","A pinboard of locations, with the record's fields beside each pin.",
   "M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15.4 12 21 12 21Z M12 12.8a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z","map"],
  ["Schedule","Ops","A calendar of goods-in windows and picking runs against this record.",
   "M8 4v3 M16 4v3 M4.5 9.5h15 M6.4 6h11.2A1.9 1.9 0 0 1 19.5 8v10a1.9 1.9 0 0 1-1.9 1.9H6.4A1.9 1.9 0 0 1 4.5 18V8A1.9 1.9 0 0 1 6.4 6Z","schedule"]
];
const REC_TEMPLATE_CATS = ["All","Records","Goods in","Stock","Notes","Ops"];

/* ---- admin hub ---- */
/* ---- admin hub: 13 settings areas in five groups ---- */
const PEOPLE = [
  ["Barry Carolan","Management","barry@api-sales.example.com","API Sales","active","Admin","2 min ago"],
  ["Saoirse Byrne","Sales & customer orders","saoirse@api-sales.example.com","API Sales","active","Manager","12 min ago"],
  ["Liam Walsh","Goods in","liam@api-sales.example.com","API Sales","active","Standard","34 min ago"],
  ["Ciara Kelly","Stock control","ciara@api-sales.example.com","API Sales","active","Standard","1 h ago"],
  ["Dara Murphy","Picking & dispatch","dara@api-sales.example.com","API Sales","active","Standard","2 h ago"],
  ["Niamh Ryan","Customer reporting & admin","niamh@api-sales.example.com","API Sales","active","Standard","3 h ago"]
];
const ROLE_LEVELS = ["Admin","Manager","Standard","External"];
const PERM_KEYS = [["view","View records"],["edit","Edit records"],["approve","Approve decisions"]];
const GRANT_DEFS = [
  ["view","View records","Read anything in scope"],
  ["edit","Edit records","Create and change records"],
  ["approve","Approve decisions","Say yes to parked work"],
  ["post","Post receipts","Confirm stock movements"],
  ["export","Export data","Download a local CSV"],
  ["agents","Manage agents","Create and grant agents"],
  ["settings","Change settings","Modules, roles, systems"],
  ["audit","Read the audit log","Every action, everyone"]
];
const ROLE_SCOPES = ["All records","Their location","Assigned only"];
const DEFAULT_PERMS = {Admin:{view:true,edit:true,approve:true}, Manager:{view:true,edit:true,approve:true},
  Standard:{view:true,edit:true,approve:false}, External:{view:true,edit:false,approve:false}};
const INTEGRATIONS = [
  {name:"Sage", blurb:"The existing business system. In this demo it is simulated: postings wait for a confirmation step and nothing reaches a live Sage.", tint:"#00d639", status:"simulated", statusKind:"warn",
   glyph:"M4 8 12 4.5 20 8 12 11.5 4 8Z M4 13 12 16.5 20 13 M4 18 12 21.5 20 18",
   lastSync:"Not connected, simulated", usage:"1 posting awaiting confirmation", auth:"None (demo)", scopes:["Read (simulated)","Post (simulated)"]},
  {name:"Excel", blurb:"Trackers and lists export as a CSV saved locally. Nothing is uploaded or emailed.", tint:"#21a366", status:"local export", statusKind:"ok",
   glyph:"M6 3.5h8.5L19 8v12.5H6V3.5Z M14.3 3.7V8h4.5 M9 11.5l4.5 6 M13.5 11.5l-4.5 6",
   lastSync:"On request", usage:"2 tracker templates", auth:"None (local file)", scopes:["Export CSV"]},
  {name:"Scanned paperwork", blurb:"Known sample delivery notes added as local demo input, read into lines by the Delivery Note Reader.", tint:"var(--accent)", status:"demo input", statusKind:"ok",
   glyph:"M7 3.5h10v17H7v-17Z M9.5 8h5 M9.5 11.5h5 M9.5 15h3",
   lastSync:"7 sample notes", usage:"DN-001 to DN-007", auth:"None (local file)", scopes:["Read"]}
];

/* Background catalogue. Each entry is pure CSS so a tile is the real thing at
   thumbnail size, not a picture of it. */
const BG_DEFS = [
  {id:"bloom", name:"Bloom", cat:"Signature",
   css:"background:radial-gradient(60% 48% at 50% 34%, var(--accent-faint), transparent 72%), radial-gradient(44% 38% at 16% 84%, rgba(255,255,255,.05), transparent 70%)",
   thumb:"background:radial-gradient(62% 58% at 46% 34%, var(--accent-soft), transparent 74%), radial-gradient(50% 46% at 82% 84%, rgba(255,255,255,.08), transparent 72%), var(--surface-2)"},
  {id:"mist", name:"Mist", cat:"Signature",
   css:"background:radial-gradient(52% 44% at 24% 22%, rgba(255,255,255,.07), transparent 70%), radial-gradient(56% 46% at 80% 76%, rgba(255,255,255,.05), transparent 72%)",
   thumb:"background:radial-gradient(58% 52% at 24% 22%, rgba(255,255,255,.16), transparent 72%), radial-gradient(60% 54% at 82% 78%, rgba(255,255,255,.10), transparent 74%), var(--surface-2)"},
  {id:"grid", name:"Grid", cat:"Signature",
   css:"background-image:linear-gradient(var(--border) 1px, transparent 1px),linear-gradient(90deg, var(--border) 1px, transparent 1px);background-size:56px 56px;mask-image:radial-gradient(62% 56% at 50% 46%, #000, transparent 78%);-webkit-mask-image:radial-gradient(62% 56% at 50% 46%, #000, transparent 78%)",
   thumb:"background-color:var(--surface-2);background-image:linear-gradient(var(--border-strong) 1px, transparent 1px),linear-gradient(90deg, var(--border-strong) 1px, transparent 1px);background-size:14px 14px"},
  {id:"none", name:"None", cat:"Signature", css:"", thumb:"background:var(--surface-2)"},

  {id:"aurora", name:"Aurora", cat:"Gradient",
   css:"background:radial-gradient(70% 52% at 18% 8%, var(--bloom-a), transparent 66%), radial-gradient(64% 48% at 84% 22%, var(--bloom-b), transparent 68%), radial-gradient(70% 60% at 50% 104%, var(--bloom-c), transparent 70%);filter:blur(24px)",
   thumb:"background:radial-gradient(72% 60% at 16% 6%, var(--bloom-a), transparent 68%), radial-gradient(66% 54% at 86% 24%, var(--bloom-b), transparent 70%), radial-gradient(74% 66% at 50% 108%, var(--bloom-c), transparent 72%), var(--surface-2)"},
  {id:"horizon", name:"Horizon", cat:"Gradient",
   css:"background:linear-gradient(180deg, transparent 0%, var(--accent-faint) 58%, transparent 100%), radial-gradient(90% 40% at 50% 72%, var(--accent-soft), transparent 70%)",
   thumb:"background:linear-gradient(180deg, var(--surface-2) 0%, var(--accent-faint) 58%, var(--surface-2) 100%), radial-gradient(90% 44% at 50% 74%, var(--accent-soft), transparent 70%)"},
  {id:"dusk", name:"Dusk", cat:"Gradient",
   css:"background:linear-gradient(200deg, var(--bloom-c) -10%, transparent 46%), linear-gradient(20deg, var(--bloom-b) -10%, transparent 52%);opacity:.5",
   thumb:"background:linear-gradient(200deg, var(--bloom-c) -12%, transparent 48%), linear-gradient(20deg, var(--bloom-b) -12%, transparent 54%), var(--surface-2)"},
  {id:"ember", name:"Ember", cat:"Gradient",
   css:"background:radial-gradient(60% 70% at 84% 96%, var(--bloom-a), transparent 64%), radial-gradient(50% 60% at 10% 96%, var(--bloom-c), transparent 66%)",
   thumb:"background:radial-gradient(64% 76% at 84% 100%, var(--bloom-a), transparent 66%), radial-gradient(54% 66% at 8% 100%, var(--bloom-c), transparent 68%), var(--surface-2)"},

  {id:"mesh", name:"Mesh", cat:"Abstract",
   css:"background-image:radial-gradient(var(--border-strong) 1px, transparent 1px);background-size:22px 22px;mask-image:radial-gradient(70% 62% at 50% 46%, #000, transparent 76%);-webkit-mask-image:radial-gradient(70% 62% at 50% 46%, #000, transparent 76%)",
   thumb:"background-color:var(--surface-2);background-image:radial-gradient(var(--border-strong) 1px, transparent 1px);background-size:8px 8px"},
  {id:"contour", name:"Contour", cat:"Abstract",
   css:"background:repeating-radial-gradient(circle at 30% 110%, transparent 0 22px, var(--border) 22px 23px);mask-image:radial-gradient(80% 70% at 40% 80%, #000, transparent 78%);-webkit-mask-image:radial-gradient(80% 70% at 40% 80%, #000, transparent 78%)",
   thumb:"background:repeating-radial-gradient(circle at 26% 116%, var(--surface-2) 0 9px, var(--border-strong) 9px 10px)"},
  {id:"weave", name:"Weave", cat:"Abstract",
   css:"background:repeating-linear-gradient(48deg, transparent 0 16px, var(--border) 16px 17px), repeating-linear-gradient(-48deg, transparent 0 16px, var(--border) 16px 17px);opacity:.7",
   thumb:"background-color:var(--surface-2);background-image:repeating-linear-gradient(48deg, transparent 0 7px, var(--border-strong) 7px 8px), repeating-linear-gradient(-48deg, transparent 0 7px, var(--border-strong) 7px 8px)"},
  {id:"halo", name:"Halo", cat:"Abstract",
   css:"background:repeating-radial-gradient(circle at 50% 50%, transparent 0 46px, var(--accent-line) 46px 47px);mask-image:radial-gradient(60% 60% at 50% 50%, #000, transparent 72%);-webkit-mask-image:radial-gradient(60% 60% at 50% 50%, #000, transparent 72%)",
   thumb:"background:repeating-radial-gradient(circle at 50% 50%, var(--surface-2) 0 11px, var(--accent-line) 11px 12px)"},
  {id:"drift", name:"Drift", cat:"Abstract",
   css:"background:conic-gradient(from 210deg at 32% 38%, var(--bloom-b), transparent 38%), conic-gradient(from 20deg at 76% 70%, var(--bloom-a), transparent 34%);filter:blur(30px);opacity:.6",
   thumb:"background:conic-gradient(from 210deg at 32% 38%, var(--bloom-b), transparent 38%), conic-gradient(from 20deg at 76% 70%, var(--bloom-a), transparent 34%), var(--surface-2)"},
  {id:"scan", name:"Scanlines", cat:"Abstract",
   css:"background:repeating-linear-gradient(0deg, var(--border) 0 1px, transparent 1px 7px);mask-image:linear-gradient(180deg, #000, transparent 88%);-webkit-mask-image:linear-gradient(180deg, #000, transparent 88%)",
   thumb:"background-color:var(--surface-2);background-image:repeating-linear-gradient(0deg, var(--border-strong) 0 1px, transparent 1px 5px)"}
];

const THEMES = [
  {id:"dark", label:"Dark", group:"Dark", bg:"#0b0c0b", surface:"#1a1c19", ink:"#f2f3ef", accent:"#c8f04b"},
  {id:"indigo", label:"Indigo", group:"Dark", bg:"#0a0b13", surface:"#1a1b26", ink:"#f0f1fa", accent:"#8b93ff"},
  {id:"slate", label:"Slate", group:"Dark", bg:"#100e0c", surface:"#211c17", ink:"#f4f0ea", accent:"#e8a14a"},
  {id:"plum", label:"Plum", group:"Dark", bg:"#100a10", surface:"#20151f", ink:"#f6eef4", accent:"#f077b0"},
  {id:"ember", label:"Ember", group:"Dark", bg:"#0b0b0b", surface:"#1c1714", ink:"#f7f3ef", accent:"#f4561a"},
  {id:"harbour", label:"Harbour", group:"Dark", bg:"#0b0e10", surface:"#13171a", ink:"#f3f5f4", accent:"#5ee79a"},
  {id:"cargo", label:"Cargo", group:"Dark", bg:"#0a0a0a", surface:"#1a1c1a", ink:"#f2f5f2", accent:"#4ade80"},
  {id:"ocean", label:"Ocean", group:"Dark", bg:"#080e12", surface:"#141f25", ink:"#eaf4f8", accent:"#4fd4d0"},
  {id:"graphite", label:"Graphite", group:"Dark", bg:"#111112", surface:"#212124", ink:"#f4f4f5", accent:"#f4f4f5"},
  {id:"light", label:"Cream", group:"Light", bg:"#f4f2ed", surface:"#ffffff", ink:"#16181c", accent:"#0071e3"},
  {id:"warm", label:"Warm paper", group:"Light", bg:"#faf5ec", surface:"#fffdf9", ink:"#2a2016", accent:"#c9683f"},
  {id:"mist", label:"Mist", group:"Light", bg:"#eef1f4", surface:"#ffffff", ink:"#141e20", accent:"#0e9f6e"},
  {id:"sand", label:"Sand", group:"Light", bg:"#f6f1e6", surface:"#fffdf7", ink:"#221d12", accent:"#7d5fd6"}
];

const ADMIN_ICONS = {
  people:"M12 12.5a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2Z M5 20.2c.9-3.1 3.6-4.9 7-4.9s6.1 1.8 7 4.9",
  teams:"M9 12a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 12Z M16.5 12.5a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z M2.6 19.6c.8-2.8 3.2-4.4 6.4-4.4s5.6 1.6 6.4 4.4 M17 15.4c2.2.4 3.7 1.8 4.3 4.2",
  structure:"M4.5 20V6.4A1.4 1.4 0 0 1 5.9 5h6.2a1.4 1.4 0 0 1 1.4 1.4V20 M13.5 10.5h4.6A1.4 1.4 0 0 1 19.5 12v8 M3 20h18 M7.5 8.5h2.5 M7.5 12h2.5",
  shield:"M12 3.6 19.5 6v6.1c0 4-3.1 6.9-7.5 8.3-4.4-1.4-7.5-4.3-7.5-8.3V6L12 3.6Z M9.2 12.2l2 2 3.6-3.7",
  agent:"M2 12h4l2.5-6 3.5 12 3-8 2 2h5",
  flow:"M18.5 8.5A5 5 0 0 0 8.9 7.3 3.8 3.8 0 0 0 6 14.6 M8 17.5l3.2 3.2 M11.2 20.7l3.2-3.2 M11.2 20.7V9.6",
  plug:"M9 3.5v5 M15 3.5v5 M6.5 8.5h11v3a5.5 5.5 0 0 1-11 0v-3Z M12 17v3.5",
  modules:"M6.6 4.4h10.8a2.2 2.2 0 0 1 2.2 2.2v10.8a2.2 2.2 0 0 1-2.2 2.2H6.6a2.2 2.2 0 0 1-2.2-2.2V6.6a2.2 2.2 0 0 1 2.2-2.2Z M4.4 9.6h15.2 M9.6 19.6V9.6",
  health:"M3 12.5h3.4l2-5 3 10 2.2-5H21",
  lock:"M6.5 10.5h11a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19v-7a1.5 1.5 0 0 1 1.5-1.5Z M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3",
  audit:"M8 3.5h8l3.5 3.5v13a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 6 3.5h2Z M9 12h6 M9 16h4",
  brand:"M12 3.5 14.6 9l6.4.6-4.8 4.2 1.4 6.2-5.6-3.3-5.6 3.3 1.4-6.2L3 9.6 9.4 9 12 3.5Z",
  bell:"M6 8.5a6 6 0 0 1 12 0c0 6.5 2.6 8.5 2.6 8.5H3.4S6 15 6 8.5Z M10.3 20.5a1.94 1.94 0 0 0 3.4 0",
  data:"M4.5 7.5c0-1.7 3.4-3 7.5-3s7.5 1.3 7.5 3-3.4 3-7.5 3-7.5-1.3-7.5-3Z M4.5 7.5v9c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-9 M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"
};

const ADMIN_CARDS = [
  {id:"people", group:"ORGANISATION", title:"People & access", icon:"people", tint:"#6ad0f0",
   blurb:"Invite, suspend and offboard the people who use Pulse.",
   tags:["6 people","5 teams","4 locations"],
   footer:"All demo accounts on api-sales.example.com", action:"Review people",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Add, invite or remove staff","",""],["Create teams","5 teams"],["Assign managers","1 reporting line"],
     ["Set locations","A-01 · A-02 · P-01 · Q-01"],["Suspend accounts","none suspended"],["View last login","6 people tracked"]]},
  {id:"teams", group:"ORGANISATION", title:"Roles & permissions", icon:"shield", tint:"var(--accent)",
   blurb:"Permission templates, and exactly what each person can reach.",
   tags:["4 roles","3 scopes"],
   heroLabel:"THE QUESTION THIS ANSWERS", heroAction:"Show me what someone can access",
   heroText:"Pick a person and see every record and action they can reach, resolved through their grants rather than guessed from the menus.",
   footer:"Preview Pulse as another user", action:"Open preview",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Create permission templates","4 in use"],["View, edit and export access","per permission"],
     ["Restrict by team, location or record owner","3 scopes"],["Who decides receipts","Management"],["Preview Pulse as another user",""]]},
  {id:"structure", group:"ORGANISATION", title:"Company structure", icon:"structure", tint:"#f0c04b",
   blurb:"Who reports to whom, and where stock sits.",
   tags:["4 locations","Europe/Dublin"],
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Company details","API Sales"],["Teams","5"],["Locations","4, all fictional"],
     ["Reporting lines","1"],["Working hours","Set during the pilot"],["Timezone","Europe/Dublin"]]},

  {id:"agents", group:"CONTROL", title:"Agents & AI controls", icon:"agent", tint:"var(--accent)",
   blurb:"What agents may read, what they may do, and where they must stop.",
   tags:["5 agents","read · flag · suggest · prepare"],
   heroLabel:"GLOBAL CONTROL", heroAction:"Pause every agent",
   heroText:"One switch stops every agent immediately. Anything mid-run finishes its current step and then holds.",
   footer:"Agents never post stock or send anything", action:"Review limits",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Approved agent roles","5 approved"],["Which data agents can read","by permission"],
     ["Which actions agents can take","read · draft · suggest"],["Receipt decisions need a person","always", true],
     ["Customer updates need a person","always", true],["Agent memory","pilot only"]]},
  {id:"wf", group:"CONTROL", title:"Workflow controls", icon:"flow", tint:"#9d8cf5",
   blurb:"The guardrails for anything that runs on its own.",
   tags:["Management only","Proposes, never sends"],
   footer:"Recurring runs live in Work, on the Calendar", action:"Open Work",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Who can create workflows","Management only"],["Maximum autonomy","proposes, never sends", true],
     ["Approval rules","receipts and customer updates"],["Failure handling","hold and flag"],
     ["Global pause","all workflows", true],["Default notification","inbox only"]]},
  {id:"notif", group:"CONTROL", title:"Notifications", icon:"bell", tint:"#f0994b",
   blurb:"Which events reach people, and where.",
   tags:["Inbox only","No email or messaging"],
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Which events notify","receipt decisions, shortages"],["In-app","", true],["Email","", false],
     ["Mobile push","", false],["Escalation rules","after 4 hours unread"],["Daily summary","morning briefing"]]},

  {id:"integrations", group:"SYSTEMS", title:"Integrations", icon:"plug", tint:"#6ad0f0",
   blurb:"The systems this demo touches, and which way data flows.",
   tags:["Sage simulated","Excel CSV","Scanned paperwork"], badge:"Demo only", badgeKind:"warn",
   footer:"No live connections in this demo", action:"View systems",
   listLabel:"SYSTEMS",
   rows:[["Sage","simulated"],["Excel","local CSV export"],["Scanned paperwork","local demo input"]]},
  {id:"modules", group:"SYSTEMS", title:"Modules & configuration", icon:"modules", tint:"#f0c04b",
   blurb:"Turn modules on, and make Pulse speak the business's own words.",
   tags:["Stock","Goods in","Orders"],
   heroLabel:"TERMINOLOGY", heroAction:"Edit terminology",
   heroText:"Organisation reads as Customer or Supplier, and Task reads as Job, everywhere in the interface, including what Helios says back to you.",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Enable or disable modules","3 installed"],["Rename business terminology","2 overridden"],
     ["Units of measure","each, metres"],["Configure statuses","receipt, order, dispatch"],
     ["Set required information","per record type"]]},
  {id:"health", group:"SYSTEMS", title:"Data health", icon:"health", tint:"#e2705c",
   blurb:"What is incomplete in the demo data, and the fix.",
   tags:["5 issue types","7 records affected"], badge:"2 uncounted", badgeKind:"warn",
   footer:"Last scanned 12 minutes ago", action:"Review",
   listLabel:"ISSUES FOUND",
   trend:[11,10,10,9,8,8,7],
   bySeverity:[["High","3",RED],["Medium","3",AMBER],["Low","1",DIM]],
   issues:[["Items not counted","2","high","P17 and P18 have no verified count","Book a count"],
     ["Paper and count disagree","1","high","DN-002: paper 26, counted 24","Decide"],
     ["Unit conversion pending","1","medium","DN-003: 12 lengths × 6 m to 72 m","Approve"],
     ["Posting unconfirmed","1","medium","DN-004 waiting on Sage (simulated)","Review"],
     ["Short against available","2","low","ENQ-4101 short 20, SO-4106 short 8","Review"]],
   rows:[]},

  {id:"security", group:"GOVERNANCE", title:"Security", icon:"lock", tint:"#8fa6ff",
   blurb:"Sign-in, sessions and devices.",
   tags:["2FA on","Demo accounts"],
   footer:"Set up properly before any live use", action:"Review",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Two-factor authentication","on", true],["Login policies","30-day session"],["Active sessions","6"],
     ["IP restrictions","off", false],["Security alerts","on", true]]},
  {id:"audit", group:"GOVERNANCE", title:"Audit log", icon:"audit", tint:"#9d8cf5",
   blurb:"A locked history of who changed what. Searchable, exportable, never editable.",
   tags:["Append-only"],
   footer:"Nobody can edit or delete entries", action:"Export",
   listLabel:"WHAT IS RECORDED",
   rows:[["Receipt decisions","every one"],["Stock movements","every one"],["Data exports","every CSV"],
     ["Agent actions","every step"],["Permission changes","every change"]]},
  {id:"datamgmt", group:"GOVERNANCE", title:"Data management", icon:"data", tint:"#5fe0a8",
   blurb:"Import, export and restore.",
   tags:["Demo data","Local export"],
   footer:"All records in this demo are fixtures", action:"Export CSV",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Import data","sample paperwork"],["Export data","CSV, saved locally"],["Restore demo","reset on reload"],
     ["Delete company data","requires two admins"]]},

  {id:"brand", group:"EXPERIENCE", title:"Branding", icon:"brand", tint:"var(--accent)",
   blurb:"Logo, accent colour, templates and how agents appear.",
   tags:["Accent colour","2 templates"],
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Company name","API Sales"],["Pulse accent colour","theme default"],
     ["Tracker templates","2"],["Agent appearance","12 faces · 6 shells"]]},
  {id:"appearance", group:"EXPERIENCE", title:"Appearance & themes", icon:"brand", tint:"#6ad0f0",
   blurb:"Pick a light or dark theme for how Pulse looks to you.",
   tags:["8 themes","4 dark","4 light"],
   listLabel:"THEMES", rows:[]}
];

const ADMIN_GROUPS = [
  ["ORGANISATION", "repeat(3,1fr)"],
  ["CONTROL", "repeat(3,1fr)"],
  ["SYSTEMS", "repeat(3,1fr)"],
  ["GOVERNANCE", "repeat(3,1fr)"],
  ["EXPERIENCE", "repeat(3,1fr)"]
];

/* ---- activity feeds ---- */
const SRC_TINT = {Pulse:"var(--accent)", Sage:"#6ad0f0", Excel:"#5fe0a8", Scan:"#f0c04b", Agent:"var(--accent)"};
const SRC_ABBR = {Pulse:"PL", Sage:"SG", Excel:"XL", Scan:"SC", Agent:"AI"};

const DATA_EVENTS = [
  ["Delivery note added","DN-001 from Supplier A — demo, added as a sample scan.","Liam Walsh","DN-001","Scan","completed"],
  ["Delivery note read","DN-003 read into 1 line: 12 lengths × 6 m of 4-inch pipe.","Delivery Note Reader","DN-003","Scan","completed"],
  ["Receipt counted","DN-002 counted at 24 against 26 on the paper.","Liam Walsh","DN-002","Pulse","completed"],
  ["Enquiry logged","ENQ-4101 from O’Neill for 50 × P01.","Saoirse Byrne","O’Neill","Pulse","completed"],
  ["Order confirmed","SO-4106 for Mercury, 18 × P03.","Saoirse Byrne","Mercury","Pulse","completed"],
  ["Posting waiting","DN-004 posting is waiting on Sage confirmation (simulated).","Sage (simulated)","DN-004","Sage","awaiting"],
  ["Tracker exported","Winthrop tracker saved as a local CSV.","Niamh Ryan","Winthrop","Excel","completed"],
  ["Dispatch recorded","SO-4104: 40 m of P07 dispatched, 60 m open.","Dara Murphy","Winthrop","Pulse","completed"]
];

const PEOPLE_EVENTS = [
  ["Liam counted DN-002","24 × P05 counted against 26 on the paper.","Liam Walsh","DN-002","Pulse","completed"],
  ["Saoirse logged an enquiry","ENQ-4101, O’Neill, 50 × P01. 30 available.","Saoirse Byrne","O’Neill","Pulse","completed"],
  ["Dara dispatched a part order","SO-4104, 40 m of P07 from P-01 Pipe yard.","Dara Murphy","Winthrop","Pulse","completed"],
  ["Ciara asked for a count","P17 and P18 have no verified count yet.","Ciara Kelly","A-02 Large-bore fittings","Pulse","completed"],
  ["Niamh exported a tracker","O’Neill tracker template saved as CSV.","Niamh Ryan","O’Neill","Excel","completed"],
  ["Receipt decision waiting","DN-002: receive 24, or hold the note.","Barry Carolan","DN-002","Pulse","awaiting"],
  ["Conversion waiting","DN-003: approve 12 lengths × 6 m as 72 m of P07.","Barry Carolan","DN-003","Pulse","awaiting"]
];

const AI_EVENTS = [
  ["Delivery Note Reader read DN-001","1 line: 26 × DEMO-ELB-006-CS40.","Delivery Note Reader","DN-001","Agent","working"],
  ["Stock Matcher matched DN-001","“ELBOW 90 LR 6in SCH40 WPB” matched to P01.","Stock Matcher","P01","Agent","working"],
  ["Stock Matcher held a match","DN-002 line has no grade on the paper. Left for Ciara to confirm.","Stock Matcher","DN-002","Agent","awaiting"],
  ["Ops Watchdog flagged a gap","DN-002: paper 26, counted 24. Stock untouched.","Ops Watchdog","DN-002","Agent","working"],
  ["Ops Watchdog flagged a shortage","SO-4106 needs 18 × P03, 10 available, short 8.","Ops Watchdog","Mercury","Agent","working"],
  ["Customer Update Assistant prepared a tracker","Winthrop tracker and a covering draft, waiting for approval.","Customer Update Assistant","Winthrop","Agent","awaiting"],
  ["Briefing posted the morning brief","Three receipt decisions and one short enquiry.","Briefing","Barry Carolan","Agent","completed"]
];

const STREAM_DEFS = [
  {id:"data", title:"New data", sub:"Information entering Pulse", pool:DATA_EVENTS, every:3200,
   tint:"#6ad0f0", icon:"M4.5 7.5c0-1.7 3.4-3 7.5-3s7.5 1.3 7.5 3-3.4 3-7.5 3-7.5-1.3-7.5-3Z M4.5 7.5v9c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-9 M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"},
  {id:"people", title:"Employee activity", sub:"Decisions people made", pool:PEOPLE_EVENTS, every:6400,
   tint:"#f0c04b", icon:"M12 12.5a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2Z M5 20.2c.9-3.1 3.6-4.9 7-4.9s6.1 1.8 7 4.9"},
  {id:"ai", title:"AI activity", sub:"Agents at work", pool:AI_EVENTS, every:4600,
   tint:"var(--accent)", icon:"M2 12h4l2.5-6 3.5 12 3-8 2 2h5"}
];

const NAV = [
  {label:"Home", icon:"helios", page:"Home"},
  {label:"Agents", icon:"navAgents", page:"Agents"},
  {label:"Stock", icon:"navStock", page:"Stock"},
  {label:"Goods In", icon:"navGoodsIn", page:"Goods In"},
  {label:"Orders", icon:"navOrders", page:"Orders"},
  {label:"Work", icon:"navWork", page:"Work"},
  {label:"Dashboard", icon:"navDash", page:"Dashboard"},
  {label:"Records", icon:"navRecords", page:"Records"},
  {label:"Activity", icon:"pulseLine", page:"Activity"}
];

/* Inbox items follow the real InboxItem shape: what happened, why it matters, what I can do. */
const ITEMS = {
  dn002:{kind:"Approval", importance:"high", icon:ICONS.approvals, age:"40m",
    title:"DN-002: paper says 26, count says 24",
    why:"Supplier B — demo listed 26 × P05. Liam counted 24. Stock stays as it is until you decide.",
    detail:"Receive 24 and record a gap of 2 against the paper, or hold the note until the supplier is asked. The Ops Watchdog flagged it; it never changes stock itself.",
    actionLabel:"Receive 24", secondaryLabel:"Hold note", group:"Approvals",
    fields:[{k:"Note",v:"DN-002"},{k:"Product",v:"P05 DEMO-TEE-006-CS40"},{k:"Paper",v:"26"},{k:"Counted",v:"24"}],
    history:[{when:"Today 07:20",text:"Liam Walsh counted 24"},{when:"Today 07:40",text:"Ops Watchdog flagged the gap"}]},
  dn003:{kind:"Approval", importance:"high", icon:ICONS.approvals, age:"1h",
    title:"DN-003: approve 12 lengths × 6 m as 72 m",
    why:"The catalogue holds P07 in metres. The note lists lengths, so the conversion needs a person.",
    detail:"Van Leeuwen — mentioned in call; this is a sample document. Approving records 72 m of DEMO-PIPE-004-CS40 against P-01 Pipe yard. The Delivery Note Reader proposed it and cannot approve it.",
    actionLabel:"Approve 72 m", secondaryLabel:"Query", group:"Approvals",
    fields:[{k:"Note",v:"DN-003"},{k:"Product",v:"P07 DEMO-PIPE-004-CS40"},{k:"Paper",v:"12 × 6 m"},{k:"Proposed",v:"72 m"}],
    history:[{when:"Today 08:20",text:"Delivery Note Reader read 1 line"},{when:"Today 08:22",text:"Conversion proposed, waiting on approval"}]},
  dn004:{kind:"Alert", importance:"normal", icon:ICONS.health, age:"2h",
    title:"DN-004 posting is waiting on Sage confirmation",
    why:"Both lines are matched and counted. Sage is simulated in this demo, so the confirmation step is a stand-in.",
    detail:"Nothing is lost while it waits. Confirming marks the posting done in the demo; there is no live Sage connection.",
    actionLabel:"Confirm posting", secondaryLabel:"Snooze", group:"Alerts",
    fields:[{k:"Note",v:"DN-004"},{k:"Supplier",v:"Supplier D — demo"},{k:"Lines",v:"2"},{k:"System",v:"Sage (simulated)"}],
    history:[{when:"Today 08:05",text:"Lines matched and counted"},{when:"Today 08:06",text:"Posting sent to the simulated Sage step"}]},
  enq:{kind:"Task", importance:"high", icon:ICONS.work, age:"3h",
    title:"ENQ-4101: O’Neill wants 50 × P01, 30 available",
    why:"P01 has 42 on hand and 12 reserved for SO-4102. The enquiry is 20 short today.",
    detail:"DN-001 lists 26 × P01 incoming. Once goods in counts it, the enquiry can be covered in full. Until then, any reply to O’Neill should say 30 now.",
    actionLabel:"Open enquiry", secondaryLabel:"Assign", group:"Work",
    fields:[{k:"Enquiry",v:"ENQ-4101"},{k:"Customer",v:"O’Neill"},{k:"Asked",v:"50 × P01"},{k:"Available",v:"30"}],
    history:[{when:"Today 09:10",text:"Logged by Saoirse Byrne"},{when:"Today 09:11",text:"Short 20 against available"}]},
  count:{kind:"Task", importance:"normal", icon:ICONS.visits, age:"Thu",
    title:"P17 and P18 need a count",
    why:"16 of 18 catalogue items are verified. These two have no counted quantity yet.",
    detail:"Both sit at A-02 Large-bore fittings. Ciara Kelly has a count booked; until then the Stock Matcher will not suggest either one.",
    actionLabel:"Book count", secondaryLabel:"Reassign", group:"Work",
    fields:[{k:"Items",v:"P17, P18"},{k:"Location",v:"A-02"},{k:"Owner",v:"Ciara Kelly"},{k:"Verified",v:"16 of 18"}],
    history:[{when:"Yesterday 15:00",text:"Ciara Kelly asked for a count"}]}
};
const ORDER = ["dn002","dn003","enq","dn004","count"];

const ANSWERS = {
  stock:{tool:"stock_levels_read", effect:"read",
    text:"P01 has 42 on hand, 12 reserved for Mercury on SO-4102, so 30 are available. DN-001 lists 26 more incoming, but nothing counts until goods in receives it.",
    cols:["Product","On hand","Reserved","Available"],
    rows:[["P01 DEMO-ELB-006-CS40","42","12","30"],["P03 DEMO-FLG-008-CS150","10","10","0"],["P10 DEMO-CAP-004-CS40","15","8","7"]],
    actions:[["Open P01",1],["Open Stock",0]]},
  short:{tool:"orders_find", effect:"read",
    text:"Two lines are short against available. O’Neill’s enquiry ENQ-4101 asks for 50 × P01 with 30 available, so 20 short. Mercury’s SO-4106 needs 18 × P03 with 10 available, so 8 short.",
    cols:["Ref","Customer","Asked","Short"],
    rows:[["ENQ-4101","O’Neill","50 × P01","20"],["SO-4106","Mercury","18 × P03","8"]],
    actions:[["Open Orders",1],["Check DN-001",0]]},
  goodsin:{tool:"delivery_notes_find", effect:"read",
    text:"Four delivery notes are still in process. DN-001 is read but not yet received. DN-002 counted 24 against 26 on the paper. DN-003 needs the 12 lengths × 6 m converted to 72 m. DN-004 is waiting on Sage confirmation, which is simulated here.",
    cols:["Note","Supplier","State","Needs"],
    rows:[["DN-001","Supplier A — demo","read","a count"],["DN-002","Supplier B — demo","counted","a decision"],["DN-003","Van Leeuwen — mentioned in call","read","conversion approval"],["DN-004","Supplier D — demo","counted","Sage confirmation"]],
    actions:[["Open Goods In",1],["Show receipt decisions",0]]},
  update:{tool:"customer_update_prepare", effect:"write", confirm:true,
    confirmSummary:"Prepare the Winthrop tracker for SO-4104 (100 m ordered, 40 m dispatched, 60 m open) as a local CSV with a covering draft. Nothing is sent.",
    text:"Prepared, not sent. The tracker and covering draft are saved for you to review. I never send customer updates; you decide what goes out and how.",
    actions:[["Approve and export CSV",1],["Edit draft",0]]},
  sage:{tool:"system_status_read", effect:"read",
    text:"Sage is simulated in this demo. DN-004 is waiting at the confirmation step, which stands in for Sage. There is no live connection, so nothing has been posted to a real system.",
    actions:[["Open DN-004",1],["Open Integrations",0]]},
  fallback:{tool:"records_search", effect:"read",
    text:"I can answer that from the demo records you have access to: products, delivery notes, receipts, orders and dispatches. Every record here is a fixture, and anything you may not see comes back as not found.",
    actions:[["Show me what you can do",0]]}
};

// Turns a plain-English filter name into a full dashboard area — the "primitive
// vibe-coding" bit: no real backend, just a seeded generator so the same phrase
// always produces the same numbers, with direction and vocabulary nudged by
// keywords in the text (expansion/growth trends up, risk/issue trends down, a
// region/cost/people/ops/customer word picks which metrics show).
function synthesizeCustomArea(name){
  const trimmed = (name || "").trim();
  if (!trimmed) return null;
  let seed = 0;
  for (let i = 0; i < trimmed.length; i++) seed = (seed * 31 + trimmed.charCodeAt(i)) >>> 0;
  const rnd = (n) => (((seed >>> (n % 24)) ^ (seed << ((n * 7) % 13))) >>> 0) % 997 / 997;
  const low = trimmed.toLowerCase();
  const has = (...words) => words.some(w => low.indexOf(w) > -1);
  const growth = has("expansion","growth","launch","scale","pilot","new site","open","opening","grow");
  const risk = has("risk","issue","delay","problem","complaint","fault","incident","churn","decline");
  const dir = risk ? -1 : (growth ? 1 : (rnd(2) > 0.45 ? 1 : -1));

  let vocab = "generic";
  if (has("scotland","ireland","wales","england","region","dublin","belfast","cork","galway","london","glasgow","edinburgh"))
    vocab = "region";
  else if (has("cost","spend","budget","saving","margin")) vocab = "cost";
  else if (has("staff","hiring","team","recruit","headcount")) vocab = "people";
  else if (has("supplier","stock","inventory","warehouse","fleet")) vocab = "ops";
  else if (has("customer","client","retention","account")) vocab = "customer";

  const V = {
    region:   {labels:["New enquiries","Orders confirmed","Lines dispatched","Coverage"], unit:"COUNT · 30 DAYS"},
    cost:     {labels:["Receipts","Discrepancies","Conversions","Postings"], unit:"COUNT · 30 DAYS"},
    people:   {labels:["Headcount","Open roles","Time to hire","Retention"], unit:"PEOPLE"},
    ops:      {labels:["Items verified","Lead time","Short lines","Receipts"], unit:"COUNT"},
    customer: {labels:["Active customers","Repeat orders","Open lines","Trackers"], unit:"CUSTOMERS"},
    generic:  {labels:["Volume","Rate","Exceptions","Coverage"], unit:"ACTIVITY · 30 DAYS"}
  }[vocab];

  const months = ["Sep","Oct","Nov","Dec","Jan","Feb","Mar","Apr","May","Jun","Jul","Aug"];
  let v0 = 40 + Math.floor(rnd(1) * 220);
  const chart = months.map((m, i) => {
    v0 = Math.max(8, Math.round(v0 * (1 + dir * (0.03 + rnd(i + 3) * 0.07))));
    return [m, v0, String(v0)];
  });
  const metrics = V.labels.map((label, i) => {
    const val = 20 + Math.floor(rnd(i + 5) * 400);
    const pct = 2 + Math.round(rnd(i + 9) * 18);
    const up = dir > 0 ? rnd(i + 12) > 0.25 : rnd(i + 12) > 0.7;
    const bars = [0,1,2,3,4,5,6,7,8].map(k => 0.3 + rnd(i * 3 + k) * 0.7);
    return [label, i === 1 ? pct + "%" : String(val), (up ? "+" : "\u2212") + pct + (i === 1 ? "pt" : "%"), up ? "up" : "down", "vs last month", bars];
  });
  const capName = trimmed.replace(/\b\w/g, c => c.toUpperCase());
  const split = [
    [capName + " \u00b7 direct", String(Math.round(v0 * 0.5)), "48%", 1],
    ["Existing pipeline", String(Math.round(v0 * 0.3)), "31%", 0],
    ["Everything else", String(Math.round(v0 * 0.2)), "21%", 0]
  ];
  const table = [1,2,3].map(w => [capName + " \u00b7 week " + w, String(20 + Math.floor(rnd(20 + w) * 200)),
    (dir > 0 ? "+" : "\u2212") + (3 + Math.floor(rnd(23 + w) * 14)) + "%", "Auto-tagged from records mentioning \u201c" + low + "\u201d"]);
  table.push(["Everything else", String(20 + Math.floor(rnd(30) * 200)), "-", "Baseline"]);
  return {
    id: trimmed, label: capName, color: "var(--accent)", owner: "CUSTOM FILTER",
    description: "Generated from \u201c" + trimmed + "\u201d: a plain-English filter, not a registered metric set. Refine it and Pulse will tighten this up.",
    kind: "columns", chartTitle: capName + " over time", chartUnit: V.unit,
    chart, splitTitle: "Where \u201c" + low + "\u201d shows up", split,
    tableCols: ["Item","Value","Change","Note"], table,
    metrics, legend: [capName, "Pipeline", "Other"]
  };
}

function pickAnswer(q){
  const s = q.toLowerCase();
  if (/tracker|update|draft|send|email|customer update/.test(s)) return ANSWERS.update;
  if (/sage|posting|post|system|integration|sync/.test(s)) return ANSWERS.sage;
  if (/short|enquiry|order|o’neill|o'neill|mercury|jones|winthrop/.test(s)) return ANSWERS.short;
  if (/delivery|note|goods|receipt|dn-|count|discrepanc|conversion/.test(s)) return ANSWERS.goodsin;
  if (/stock|p01|available|reserved|on hand|product/.test(s)) return ANSWERS.stock;
  return ANSWERS.fallback;
}

const ORGS = [
  ["O’Neill","Customer","2 open","PO DEMO-ON-117","enquiry short"],
  ["Mercury","Customer","2 open","PO DEMO-ME-311","order short"],
  ["Jones","Customer","1 open","PO DEMO-JO-052","active"],
  ["Winthrop","Customer","1 open","PO DEMO-WT-204","part-dispatched"],
  ["Supplier A — demo","Supplier","1 note","DN-001","awaiting count"],
  ["Supplier B — demo","Supplier","1 note","DN-002","decision"]
];
const TEAMS = [
  ["Management","1 member","Barry Carolan","all permissions"],
  ["Sales & orders","1 member","Saoirse Byrne","orders:edit"],
  ["Goods in & stock","2 members","Liam Walsh","receipts:count"],
  ["Dispatch","1 member","Dara Murphy","dispatch:record"],
  ["Reporting & admin","1 member","Niamh Ryan","trackers:prepare"]
];
const LOCATIONS = [
  ["A-01 Fittings rack","Fictional demo location","P01, P05, P10","active"],
  ["A-02 Large-bore fittings","Fictional demo location","P02, P03, P17, P18","2 to count"],
  ["P-01 Pipe yard","Fictional demo location","P07, in metres","active"],
  ["Q-01 Quarantine","Fictional demo location","Nothing held","active"]
];

const AGENT_DEFS = [
  {id:"briefing", name:"Briefing", shape:"crown-pebble", tint:"#191c1f", state:"complete",
   role:"Tells Barry what needs attention. Reads and explains; never changes a record.",
   when:"08:02", preview:"three receipt decisions, one enquiry short.",
   thread:[
     {kind:"stamp", text:"Today 08:00"},
     {kind:"routine", text:"Ran routine", routine:"Morning briefing"},
     {kind:"agent", text:"morning briefing:", lines:[
       {k:"Stock", v:"P01: 42 on hand, 12 reserved, 30 available"},
       {k:"Enquiry", v:"ENQ-4101 O’Neill wants 50 × P01, 20 short today"},
       {k:"Goods in", v:"4 notes in process, 3 receipt decisions waiting"},
       {k:"Orders", v:"SO-4106 Mercury short 8 × P03"}]},
     {kind:"agent", text:"DN-001 lists 26 × P01 incoming. if it arrives as listed, the O’Neill enquiry can be covered in full. i can't say that for certain until goods in counts it."},
     {kind:"user", text:"what needs me today"},
     {kind:"agent", text:"three receipt decisions: DN-002 (paper 26, count 24), the DN-003 conversion from 12 lengths × 6 m to 72 m, and the DN-004 posting waiting on Sage, which is simulated. P17 and P18 still need a count. the rest is moving."}
   ]},
  {id:"ops", name:"Ops Watchdog", shape:"shield", tint:"#241b2e", state:"attention",
   role:"Detects exceptions across goods in, stock and orders. Flags them; never alters stock.",
   when:"07:40", preview:"dn-002 is two short against the paper.",
   thread:[
     {kind:"stamp", text:"Today 07:40"},
     {kind:"agent", text:"DN-002 from Supplier B — demo: the paper lists 26 × P05, Liam counted 24. stock is untouched until someone decides what to receive."},
     {kind:"agent", text:"also flagged: SO-4106 for Mercury needs 18 × P03 with 10 available, so 8 short. and P17, P18 have no verified count yet."},
     {kind:"user", text:"did you change anything"},
     {kind:"agent", text:"no. i flag and explain. receiving, posting and reserving stay with people."}
   ]},
  {id:"reader", name:"Delivery Note Reader", shape:"glass-visor", tint:"#1b2430", state:"working",
   role:"Structures known sample delivery notes into lines. Extracts only; cannot approve posting.",
   when:"08:20", preview:"dn-003 read: 12 lengths × 6 m, needs a conversion yes.",
   thread:[
     {kind:"stamp", text:"Today 08:20"},
     {kind:"agent", text:"read DN-003, a sample document labelled Van Leeuwen — mentioned in call. one line: 12 lengths × 6 m of 4-inch pipe, A106 Gr B SCH40."},
     {kind:"agent", text:"the catalogue holds P07 in metres, so that reads as 72 m. i've proposed the conversion. a person approves it before anything is posted."},
     {kind:"user", text:"and dn-001"},
     {kind:"agent", text:"DN-001, Supplier A — demo:", lines:[
       {k:"Line 1", v:"26 × DEMO-ELB-006-CS40"},
       {k:"State", v:"structured, not received"}]}
   ]},
  {id:"matcher", name:"Stock Matcher", shape:"control-cube", tint:"#16241f", state:"thinking",
   role:"Resolves delivery-note descriptions against the catalogue. Suggests matches; a reviewer confirms anything ambiguous.",
   when:"08:24", preview:"one dn-002 line left for ciara to confirm.",
   thread:[
     {kind:"stamp", text:"Today 08:24"},
     {kind:"agent", text:"DN-001 line 1 reads “ELBOW 90 LR 6in SCH40 WPB”. best match P01, DEMO-ELB-006-CS40. size, angle, schedule and grade all agree."},
     {kind:"agent", text:"DN-002 line 1 reads “TEE EQ 6 S40”. P05 fits on size and schedule, but the grade is missing from the paper, so i've left it for Ciara to confirm."},
     {kind:"agent", text:"P17 and P18 have no verified count, so i won't suggest them until they're counted."}
   ]},
  {id:"updates", name:"Customer Update Assistant", shape:"offset-pebble", tint:"#10282a", state:"waiting",
   role:"Prepares the customer tracker and a covering draft. You approve; it never sends.",
   when:"Yesterday", preview:"winthrop tracker ready for your review.",
   thread:[
     {kind:"stamp", text:"Yesterday 16:10"},
     {kind:"agent", text:"prepared the Winthrop tracker from SO-4104, PO DEMO-WT-204: 100 m of P07 ordered, 40 m dispatched, 60 m open. the covering note is a draft only."},
     {kind:"user", text:"and o’neill"},
     {kind:"agent", text:"the O’Neill tracker shows SO-4105 (8 × P10, PO DEMO-ON-117) and enquiry ENQ-4101, 50 × P01, short 20 until DN-001 is received. nothing has been sent. on your yes it saves as a local CSV."}
   ]}
];

const KPI_DEFS = {
  notes:{label:"Notes to process", value:"4", delta:"DN-001 to DN-004", dir:"down", hint:"goods in", hero:true},
  decisions:{label:"Receipt decisions", value:"3", delta:"DN-002, 003, 004", dir:"down", hint:"waiting on a person"},
  verified:{label:"Items verified", value:"16/18", delta:"P17, P18 to count", dir:"up", hint:"catalogue counted"},
  orders:{label:"Confirmed orders", value:"5", delta:"SO-4102 to SO-4106", dir:"up", hint:"open"},
  enquiries:{label:"Open enquiries", value:"1", delta:"ENQ-4101", dir:"up", hint:"O’Neill"},
  short:{label:"Lines short", value:"2", delta:"ENQ-4101, SO-4106", dir:"down", hint:"against available"},
  dispatched:{label:"Part-dispatched", value:"1", delta:"SO-4104, 40 of 100 m", dir:"up", hint:"Winthrop"},
  trackers:{label:"Trackers prepared", value:"2", delta:"drafts, not sent", dir:"up", hint:"O’Neill, Winthrop"}
};

const ASPECT_DEFS = [
  {id:"stock", label:"Stock", color:"var(--accent)", owner:"CIARA KELLY", description:"What is on hand, reserved and available. Demo fixtures.",
   kind:"columns", chartTitle:"On hand by product", chartUnit:"UNITS · DEMO FIXTURES",
   chart:[["P01",42,"42"],["P02",4,"4"],["P03",10,"10"],["P05",31,"31"],["P10",15,"15"]],
   splitTitle:"Fittings by location",
   split:[["A-01 Fittings rack","88","86%",1],["A-02 Large-bore fittings","14","14%",0],["Q-01 Quarantine","0","0%",0]],
   tableCols:["Product","On hand","Reserved","Note"],
   table:[["P01 DEMO-ELB-006-CS40","42","12","30 available, ENQ-4101 short 20"],["P03 DEMO-FLG-008-CS150","10","10","SO-4106 short 8"],["P05 DEMO-TEE-006-CS40","31","20","SO-4103, Jones"],["P10 DEMO-CAP-004-CS40","15","8","SO-4105, O’Neill"]],
   metrics:[["Items verified","16/18","P17, P18","up","counted",[.5,.55,.6,.65,.7,.75,.8,.85,.89]],
     ["P01 available","30","of 42","up","12 reserved",[.6,.6,.6,.6,.6,.6,.6,.6,.6]],
     ["Lines short","2","ENQ-4101, SO-4106","down","against available",[.3,.3,.3,.3,.3,.3,.3,.3,.3]],
     ["Locations","4","fictional","up","A-01 to Q-01",[.5,.5,.5,.5,.5,.5,.5,.5,.5]]]},
  {id:"goodsin", label:"Goods in", color:"#9fd6f0", owner:"LIAM WALSH", description:"Sample delivery notes, from paper to posted.",
   kind:"funnel", funnel:[["Notes logged","7","DN-001 to DN-007",7],["Read into lines","7","all sample notes",7],["Counted","6","DN-001 not yet",6],["Posted","3","DN-005 to DN-007",3]],
   chartTitle:"Notes logged by day", chartUnit:"NOTES",
   chart:[["Mon",2,"2"],["Tue",1,"1"],["Wed",2,"2"],["Thu",1,"1"],["Fri",1,"1"]],
   splitTitle:"By supplier",
   split:[["Supplier A — demo","1","14%",1],["Supplier B — demo","1","14%",0],["Van Leeuwen — mentioned in call","1","14%",0],["Supplier D — demo","1","14%",0],["Suppliers E to G — demo","3","43%",0]],
   tableCols:["Note","Lines","Gap","Needs"],
   table:[["DN-001","1","not counted","26 × P01 to receive"],["DN-002","1","−2","receive 24 or hold"],["DN-003","1","0","approve 72 m"],["DN-004","2","0","Sage confirmation (simulated)"]],
   metrics:[["Notes to process","4","DN-001 to DN-004","down","in process",[.4,.4,.4,.4,.4,.4,.4,.4,.4]],
     ["Receipt decisions","3","DN-002, 003, 004","down","waiting",[.3,.3,.3,.3,.3,.3,.3,.3,.3]],
     ["Posted","3","DN-005 to DN-007","up","done",[.3,.3,.3,.3,.3,.3,.3,.3,.3]],
     ["Discrepancies","1","DN-002","down","paper vs count",[.1,.1,.1,.1,.1,.1,.1,.1,.1]]]},
  {id:"orders", label:"Orders", color:"#e6c78a", owner:"SAOIRSE BYRNE", description:"The open enquiry and the five confirmed sales orders.",
   kind:"rows", rows:[["SO-4104 Winthrop · P07","100 m",100],["ENQ-4101 O’Neill · P01","50",50],["SO-4103 Jones · P02, P05","22",22],["SO-4106 Mercury · P03","18",18],["SO-4102 Mercury · P01","12",12],["SO-4105 O’Neill · P10","8",8]],
   chartTitle:"Quantity by order", chartUnit:"UNITS OR METRES",
   chart:[["ENQ-4101",50,"50"],["SO-4102",12,"12"],["SO-4103",22,"22"],["SO-4104",100,"100"],["SO-4105",8,"8"],["SO-4106",18,"18"]],
   splitTitle:"By customer",
   split:[["O’Neill","2","33%",1],["Mercury","2","33%",0],["Jones","1","17%",0],["Winthrop","1","17%",0]],
   tableCols:["Order","Customer PO","Status","Note"],
   table:[["SO-4104","DEMO-WT-204","40 of 100 m","Winthrop, part-dispatched"],["SO-4105","DEMO-ON-117","ready","O’Neill, 8 × P10"],["SO-4106","DEMO-ME-311","−8 short","Mercury, 18 × P03"],["SO-4103","DEMO-JO-052","picking","Jones, 2 × P02 and 20 × P05"]],
   metrics:[["Confirmed orders","5","SO-4102 to 4106","up","open",[.5,.5,.5,.5,.5,.5,.5,.5,.5]],
     ["Open enquiries","1","ENQ-4101","up","O’Neill",[.2,.2,.2,.2,.2,.2,.2,.2,.2]],
     ["Short lines","2","ENQ-4101, SO-4106","down","against available",[.3,.3,.3,.3,.3,.3,.3,.3,.3]],
     ["Customer POs","5","DEMO- references","up","on file",[.5,.5,.5,.5,.5,.5,.5,.5,.5]]]},
  {id:"dispatch", label:"Dispatch", color:"#dcded6", owner:"DARA MURPHY", description:"What has left, what is picked, and what is still open.",
   kind:"stacked", legend:["Dispatched","Picked","Open"], stacked:[["SO-4102",[0,0,12]],["SO-4103",[0,0,22]],["SO-4104",[40,0,60]],["SO-4105",[0,8,0]],["SO-4106",[0,0,18]]],
   chartTitle:"Order status by quantity", chartUnit:"UNITS OR METRES",
   chart:[["SO-4102",12,"12"],["SO-4103",22,"22"],["SO-4104",100,"100"],["SO-4105",8,"8"],["SO-4106",18,"18"]],
   splitTitle:"Dispatch status",
   split:[["Part-dispatched","1","20%",1],["Picked, ready","1","20%",0],["Not started","3","60%",0]],
   tableCols:["Dispatch","Order","Qty","Note"],
   table:[["DSP-4104-01","SO-4104","40 m","Winthrop, sample dispatch note"],["Next run","SO-4105","8","O’Neill, picked"],["Held","SO-4106","−8","Mercury, short P03"]],
   metrics:[["Dispatched","40 m","SO-4104","up","Winthrop",[.4,.4,.4,.4,.4,.4,.4,.4,.4]],
     ["Open on SO-4104","60 m","of 100 m","down","to dispatch",[.6,.6,.6,.6,.6,.6,.6,.6,.6]],
     ["Picked, ready","1","SO-4105","up","O’Neill",[.2,.2,.2,.2,.2,.2,.2,.2,.2]],
     ["Dispatch notes","1","DSP sample","up","demo",[.2,.2,.2,.2,.2,.2,.2,.2,.2]]]},
  {id:"exceptions", label:"Exceptions", color:"#e2705c", owner:"OPS WATCHDOG", description:"Everything flagged and waiting on a person. Flags only; stock is never changed by an agent.",
   kind:"dots", target:0, targetLabel:"Target: nothing open at end of day", chartTitle:"Open by type", chartUnit:"COUNT",
   chart:[["Count gap",1,"1"],["Conversion",1,"1"],["Posting",1,"1"],["Short",2,"2"],["Uncounted",2,"2"]],
   splitTitle:"By type",
   split:[["Receipt decisions","3","43%",1],["Short against available","2","29%",0],["Items not counted","2","29%",0]],
   tableCols:["Exception","Qty","Gap","Owner"],
   table:[["DN-002 count","24","−2","Liam Walsh"],["SO-4106 P03","10","−8","Saoirse Byrne"],["ENQ-4101 P01","30","−20","Saoirse Byrne"],["P17, P18","0","−2 items","Ciara Kelly"]],
   metrics:[["Open exceptions","7","all types","down","waiting",[.5,.5,.5,.5,.5,.5,.5,.5,.5]],
     ["Receipt decisions","3","DN-002, 003, 004","down","goods in",[.3,.3,.3,.3,.3,.3,.3,.3,.3]],
     ["Short lines","2","ENQ-4101, SO-4106","down","orders",[.2,.2,.2,.2,.2,.2,.2,.2,.2]],
     ["Uncounted items","2","P17, P18","down","stock",[.2,.2,.2,.2,.2,.2,.2,.2,.2]]]},
  {id:"pilot", label:"Pilot", color:"#7fd8a4", owner:"BARRY CAROLAN", description:"What the proposed 2 to 3 week pilot would cover. Proposed, not agreed.",
   kind:"rows", rows:[["Catalogue items","18",18],["Sample delivery notes","7",7],["Staff roles","6",6],["Customers","4",4],["Locations","4",4],["Tracker templates","2",2]],
   chartTitle:"Pilot scope", chartUnit:"COUNT",
   chart:[["Items",18,"18"],["Notes",7,"7"],["Roles",6,"6"],["Customers",4,"4"],["Locations",4,"4"],["Trackers",2,"2"]],
   splitTitle:"Systems in the demo",
   split:[["Sage (simulated)","1","33%",1],["Excel CSV export","1","33%",0],["Scanned paperwork","1","33%",0]],
   tableCols:["Item","Scope","State","Note"],
   table:[["Sage","read and post","simulated","no live connection"],["Excel","CSV export","local","saved locally"],["Paperwork","sample scans","demo input","known sample documents"],["Customer updates","Fridays","proposed","drafts only, never sent"]],
   metrics:[["Pilot length","2 to 3 weeks","proposed","up","not agreed",[.5,.5,.5,.5,.5,.5,.5,.5,.5]],
     ["Sample notes","7","DN-001 to DN-007","up","demo input",[.4,.4,.4,.4,.4,.4,.4,.4,.4]],
     ["Catalogue items","18","DEMO- codes","up","fictional",[.6,.6,.6,.6,.6,.6,.6,.6,.6]],
     ["Trackers","2","O’Neill, Winthrop","up","templates",[.2,.2,.2,.2,.2,.2,.2,.2,.2]]]}
];

const FILTER_GROUPS = [
  {title:"AREA", items:["Stock","Goods in","Orders","Dispatch","Exceptions","Pilot"]},
  {title:"SPINE", items:["Product","Customer","Supplier","Location","Staff"]},
  {title:"TIME", items:["This week","This month","This quarter","Year to date"]}
];

const OPS_DEFS = [
  {id:"o1", name:"Morning briefing", kind:"routine", owner:"Briefing", ownerKind:"agent", initials:"BR",
   trigger:"Weekdays, 07:30", triggerKind:"schedule", next:"Tomorrow", last:"Delivered 08:02", status:"healthy", rate:100, on:true,
   what:"Reads stock, goods in and orders overnight and tells Barry what needs attention.",
   why:"The day should start with the decisions that are waiting, not a hunt through paperwork.",
   saved:"0 · not measured in the demo",
   steps:[["Trigger","Every weekday at 07:30"],["Find","Open receipt decisions, short lines and uncounted items"],["Check","Drop anything already decided"],["Draft","Write the briefing"],["Update","Post it to Home"]],
   runs:[["Today 07:30","22s","ok","1 briefing","-"],["Yesterday 07:30","19s","ok","1 briefing","-"]]},
  {id:"o2", name:"Read sample delivery notes", kind:"automation", owner:"Delivery Note Reader", ownerKind:"agent", initials:"DR",
   trigger:"Sample note added", triggerKind:"event", next:"Event-based", last:"DN-003 read", status:"healthy", rate:100, on:true,
   what:"Structures each known sample delivery note into receipt lines: product description, quantity and unit.",
   why:"Paperwork has to become lines before anyone can count against it.",
   saved:"0 · not measured in the demo",
   steps:[["Trigger","A sample delivery note is added"],["Find","Lines on the document"],["Draft","Propose receipt lines"],["Approval","Goods in reviews the lines","gate"]],
   runs:[["Today 08:20","9s","ok","DN-003, 1 line","-"],["Today 08:02","8s","ok","DN-001, 1 line","-"]]},
  {id:"o3", name:"Match descriptions to the catalogue", kind:"automation", owner:"Stock Matcher", ownerKind:"agent", initials:"SM",
   trigger:"Receipt line proposed", triggerKind:"event", next:"Event-based", last:"1 left for review", status:"approval", rate:92, on:true,
   what:"Suggests a catalogue product for each receipt line. Anything ambiguous goes to a reviewer.",
   why:"Supplier wording rarely matches the catalogue exactly.",
   saved:"0 · not measured in the demo",
   steps:[["Trigger","A receipt line is proposed"],["Find","Candidate products by size, schedule and grade"],["Check","Is the match unambiguous?"],["Approval","Ciara confirms anything ambiguous","gate"]],
   runs:[["Today 08:24","4s","partial","1 of 2 matched","-","DN-002 line has no grade on the paper"],["Today 08:03","3s","ok","1 matched","-"]]},
  {id:"o4", name:"Receipt decision queue", kind:"routine", owner:"Ops Watchdog", ownerKind:"agent", initials:"OW",
   trigger:"Daily, 10:00", triggerKind:"schedule", next:"Tomorrow", last:"3 waiting", status:"approval", rate:100, on:true,
   what:"Collects every receipt that needs a person: count gaps, unit conversions and unconfirmed postings.",
   why:"A gap against the paper should never quietly become stock.",
   saved:"0 · not measured in the demo",
   steps:[["Trigger","Every day at 10:00"],["Find","Receipts with a gap, a conversion or a pending posting"],["Check","Nothing has changed stock"],["Approval","Management decides","gate"]],
   runs:[["Today 10:00","6s","ok","3 decisions","-"]]},
  {id:"o5", name:"Exception watch", kind:"automation", owner:"Ops Watchdog", ownerKind:"agent", initials:"OW",
   trigger:"Hourly", triggerKind:"schedule", next:"14:00", last:"2 short lines", status:"healthy", rate:100, on:true,
   what:"Compares open orders against available stock and flags anything short. It never alters stock.",
   why:"A shortage is cheaper to explain early than late.",
   saved:"0 · not measured in the demo",
   steps:[["Trigger","Every hour"],["Find","Order lines against available stock"],["Check","Flag anything short"],["Update","Raise it in the inbox"]],
   runs:[["Today 13:00","3s","ok","2 flagged","-"],["Today 12:00","3s","ok","2 flagged","-"]]},
  {id:"o6", name:"Count P17 and P18", kind:"task", owner:"Ciara Kelly", ownerKind:"person", initials:"CK",
   trigger:"Thursday, 08:30", triggerKind:"schedule", next:"Thu 08:30", last:"Booked", status:"approval", rate:100, on:true,
   what:"A physical count of the two catalogue items with no verified quantity.",
   why:"16 of 18 items are verified. The matcher will not suggest the other two until they are.",
   saved:"0 · not measured in the demo",
   steps:[["Trigger","Thursday at 08:30"],["Find","P17 and P18 at A-02"],["Check","Count against the system"],["Approval","Management signs the count sheet","gate"]],
   runs:[["Booked","-","ok","2 items","-"]]},
  {id:"o7", name:"Sage posting check (simulated)", kind:"automation", owner:"Ops Watchdog", ownerKind:"agent", initials:"OW",
   trigger:"Hourly", triggerKind:"schedule", next:"14:00", last:"DN-004 waiting", status:"approval", rate:100, on:true,
   what:"Checks whether postings have been confirmed at the simulated Sage step.",
   why:"Sage is simulated in this demo. This stands in for a confirmation step, not a live connection.",
   saved:"0 · not measured in the demo",
   steps:[["Trigger","Every hour"],["Find","Postings without confirmation"],["Check","Waiting longer than an hour?"],["Update","Flag it in the inbox"]],
   runs:[["Today 13:00","1s","ok","1 waiting","-"]]},
  {id:"o8", name:"Friday customer updates (proposed)", kind:"report", owner:"Customer Update Assistant", ownerKind:"agent", initials:"CU",
   trigger:"Fri, 14:00", triggerKind:"schedule", next:"Proposed", last:"Not started", status:"healthy", rate:100, on:false,
   what:"Prepares the O’Neill and Winthrop trackers with a covering draft for review. Nothing is sent.",
   why:"Proposed for the pilot so customers get a regular update from one place.",
   saved:"0 · not measured in the demo",
   steps:[["Trigger","Every Friday at 14:00"],["Find","Open orders and enquiries per customer"],["Draft","Prepare the tracker and a covering note"],["Approval","A person approves","gate"],["Update","Save the CSV locally"]],
   runs:[["Not run yet","-","ok","proposed","-"]]},
  {id:"o9", name:"Picking run list", kind:"task", owner:"Dara Murphy", ownerKind:"person", initials:"DM",
   trigger:"Weekdays, 10:30", triggerKind:"schedule", next:"Tomorrow", last:"SO-4105 picked", status:"healthy", rate:100, on:true,
   what:"Lists what to pick today from confirmed orders with stock available.",
   why:"Picking should only start on lines that can be filled.",
   saved:"0 · not measured in the demo",
   steps:[["Trigger","Every weekday at 10:30"],["Find","Confirmed lines with stock available"],["Update","Print the run list"]],
   runs:[["Today 10:30","2s","ok","SO-4105","-"]]},
  {id:"o10", name:"Tracker CSV export", kind:"task", owner:"Niamh Ryan", ownerKind:"person", initials:"NR",
   trigger:"Fri, 16:00", triggerKind:"schedule", next:"Fri 16:00", last:"Winthrop exported", status:"healthy", rate:100, on:true,
   what:"Saves the approved trackers as local CSV files.",
   why:"Excel stays the format customers already read.",
   saved:"0 · not measured in the demo",
   steps:[["Trigger","Every Friday at 16:00"],["Find","Approved trackers"],["Update","Save CSV locally"]],
   runs:[["Fri 16:00","1s","ok","1 file","-"]]}
];

const OPS_FILTERS = [
  ["all","All"], ["routine","Agent routines"], ["automation","Automations"],
  ["report","Scheduled reports"], ["task","Recurring tasks"], ["approval","Needs approval"], ["failed","Failed"]
];

const WORK_SECTIONS = [
  {id:"tasks", label:"Tasks", blurb:"Receipt decisions, counts and picking, in one list.",
   views:["All tasks","Due tasks","Review","Done"], filters:["Due date","Any status","Anyone","Any due date"]},
  {id:"canvas", label:"Canvas", blurb:"Checklists, logs and customer trackers, filed by area.",
   views:[], filters:[]},
  {id:"signatures", label:"Signatures", blurb:"Sign-offs for counts, receipts and dispatch notes. Demo documents only.",
   views:[], filters:[]},
  {id:"schedules", label:"Calendar", blurb:"Goods-in windows, picking runs and agent routines for the week.",
   views:[], filters:[]}
];

const WORK_TASKS = [
  {id:"w1", title:"Decide DN-002: receive 24 or hold", status:"In progress", priority:"High", who:"BC",
   due:"Due today", late:false, client:"Supplier B — demo", day:"Today", mins:"10 mins", view:"Due tasks"},
  {id:"w2", title:"Approve DN-003 conversion to 72 m", status:"Review", priority:"High", who:"BC",
   due:"Due today", late:false, client:"Van Leeuwen — mentioned in call", day:"Today", mins:"5 mins", view:"Review"},
  {id:"w3", title:"Reply to O’Neill on ENQ-4101, 30 available", status:"Not started", priority:"High", who:"SB",
   due:"1d overdue", late:true, client:"O’Neill", day:"Today", mins:"15 mins", view:"Due tasks"},
  {id:"w4", title:"Count P17 and P18 at A-02", status:"Not started", priority:"Medium", who:"CK",
   due:"Thursday", late:false, client:"A-02 Large-bore fittings", day:"Thu", mins:"1 hour", view:"All tasks"},
  {id:"w5", title:"Pick SO-4105, 8 × P10", status:"In progress", priority:"Medium", who:"DM",
   due:"Due 12:00", late:false, client:"O’Neill", day:"Today", mins:"30 mins", view:"Due tasks"},
  {id:"w6", title:"Dispatch 40 m on SO-4104", status:"Done", priority:"Medium", who:"DM",
   due:"Done Monday", late:false, client:"Winthrop", day:"Mon", mins:"1 hour", view:"Done", done:true}
];

const WORKFLOWS = [
  {name:"Receipt decision queue", state:"live", trigger:"schedule · daily 10:00",
   actions:[["notify.inbox","write"]], lastRun:"Today 10:00",
   result:"3 waiting", resultKind:"warn", runSummary:"14 ok",
   runs:["ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok"]},
  {name:"Read sample delivery notes", state:"live", trigger:"event · note added",
   actions:[["notes.extract","read"],["receipts.propose","write"]], lastRun:"Today 08:20",
   result:"ok", resultKind:"ok", runSummary:"7 ok",
   runs:["idle","idle","idle","idle","idle","idle","idle","ok","ok","ok","ok","ok","ok","ok"]},
  {name:"Exception watch", state:"live", trigger:"schedule · hourly",
   actions:[["notify.inbox","write"]], lastRun:"Today 13:00",
   result:"2 flagged", resultKind:"warn", runSummary:"14 ok",
   runs:["ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok"]},
  {name:"Sage posting check (simulated)", state:"live", trigger:"schedule · hourly",
   actions:[["sage.simulated.read","read"]], lastRun:"Today 13:00",
   result:"1 waiting", resultKind:"warn", runSummary:"14 ok",
   runs:["ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok"]}
];

const SCHEDULES = [
  {id:"s1", name:"Morning briefing", cadence:"Every weekday · 07:30", next:"Tomorrow 07:30", owner:"Briefing", on:true, day:1},
  {id:"s2", name:"Receipt decision queue", cadence:"Daily · 10:00", next:"Tomorrow 10:00", owner:"Ops Watchdog", on:true, day:1},
  {id:"s3", name:"Friday customer updates (proposed)", cadence:"Fridays · 14:00", next:"Proposed", owner:"Customer Update Assistant", on:false, day:4},
  {id:"s4", name:"Count P17 and P18", cadence:"Thursday · 08:30", next:"Thu 08:30", owner:"Ciara Kelly", on:true, day:3},
  {id:"s5", name:"Tracker CSV export", cadence:"Fridays · 16:00", next:"Fri 16:00", owner:"Niamh Ryan", on:true, day:4}
];

const WIDGET_DEFS = [["inbox","Action inbox"],["work","My work"],["activity","Activity"],["kpi","Today's numbers"],["visits","Goods-in windows"]];
const WORK_WIDGETS = [
  {id:"queue", label:"My queue", value:"3", hint:"assigned to you", icon:"work", queue:"mine"},
  {id:"late", label:"Running late", value:"1", hint:"past their due date", icon:"health", queue:"overdue"},
  {id:"unassigned", label:"Unassigned", value:"0", hint:"nobody owns it yet", icon:"teams", queue:"unassigned"},
  {id:"week", label:"Next 7 days", value:"5", hint:"due this week", icon:"visits", queue:"upcoming"}
];
const PERSONALITIES = ["Straight-talking","Warm","Formal","Dry"];
const ANSWER_STYLES = ["Short answers","Show the working","Ask before acting"];
/* Every context source and every registered tool the agent could be granted —
   the builder shows the whole catalogue, grouped, rather than a sample. */
const CONTEXT_DEFS = [
  ["Products","records","Catalogue, codes, units"],
  ["Customers","records","Who orders, open lines"],
  ["Suppliers","records","Who delivers, which notes"],
  ["Staff","records","Who does what"],
  ["Files","records","Sample paperwork and templates"],
  ["Tasks","work","Queues, owners, due dates"],
  ["Delivery notes","work","Lines read from paperwork"],
  ["Receipts","work","Counts and gaps"],
  ["Orders","work","Enquiries and sales orders"],
  ["Dispatches","work","What has left"],
  ["Stock movements","system","In and out, by location"],
  ["Activity log","system","Every event, agent and human"]
];
const CONTEXT_SOURCES = CONTEXT_DEFS.map(c => c[0]);
const SKILL_DEFS = [
  ["Search records","read"],["Summarise activity","read"],["Read delivery notes","read"],
  ["Read stock levels","read"],["Check permissions","read"],
  ["Propose receipt lines","write"],["Suggest a match","write"],["Create task","write"],
  ["Prepare customer tracker","write"],["Raise approval","write"],
  ["Export CSV (local)","external"],["Post to Sage (simulated)","external"]
];
/* The two questions the agent asks back once it knows the job. */
const TRAIN_PHASES = [
  ["Reading the demo records", "18 products"],
  ["Learning how this business words things", "lengths → metres"],
  ["Reading the sample paperwork", "7 delivery notes"],
  ["Writing its own system prompt", "1,240 tokens"]
];
const BRIEF_QUESTIONS = [
  {title:"What should it cover?", sub:"Pick as many as you like. You can refine it later.",
   options:[["Goods in","Notes in process and receipt decisions"],["Stock","Available, reserved and uncounted"],
            ["Orders","Enquiries and short lines"],["Dispatch","What left and what is open"],
            ["Something else","Tell me in the next message"]]},
  {title:"When should it land?", sub:"One is enough to start.",
   options:[["Every morning 07:30","Before goods in opens"],["Weekdays 08:00","Monday to Friday only"],
            ["Only when something changes","Event-driven, no noise"],["On demand","When you ask for it"]]}
];
/* The words under a name, keyed to the same state the face lights with. */
const STATE_LABELS = {working:"working", thinking:"thinking", waiting:"waiting on you",
  complete:"up to date", attention:"needs you", idle:"idle"};

const FACE_SHAPES = [
  ["crown-pebble","Pebble"],["executive-capsule","Executive"],["shield","Shield"],
  ["glass-visor","Visor"],["control-cube","Control cube"],["low-dome","Low dome"],
  ["offset-pebble","Offset pebble"],["rim-capsule","Capsule"],["wide-eyed","Wide-eyed"],
  ["precision-brow","Precision brow"],["tall-unit","Tall unit"],["soft-asymmetric","Soft asymmetric"]
];
/* Agent colours. Each pair is [deep, name, shell]: the shell is the bright body
   every theme shows, the deep tone draws the eyes. The first value is the id an
   agent stores. The status light keeps the state, cut out from the shell. */
const FACE_TINTS = [
  ["#191c1f","Lemon","#ffd35c"],["#1b2430","Sky","#5eaefc"],["#241b2e","Violet","#a98bff"],
  ["#2a2118","Tangerine","#ff9f5a"],["#16241f","Mint","#4fdaa0"],["#2b1b1e","Coral","#ff7b8f"],
  ["#10282a","Teal","#38cfd0"],["#1f2a10","Lime","#b5e655"]
];

/* ---- ontology graph: generation, Dijkstra traversal, canvas render ---- */
const CLUSTERS = [
  ["Products",        "#c8f04b", 0.00, 0.62, 46],
  ["Customers",       "#6ad0f0", 0.90, 0.70, 52],
  ["Suppliers",       "#b06cf0", 1.75, 0.66, 58],
  ["Delivery notes",  "#f0c04b", 2.55, 0.72, 44],
  ["Orders",          "#f0567f", 3.35, 0.60, 38],
  ["Stock movements", "#5fe0a8", 4.15, 0.70, 40],
  ["Locations",       "#f0803a", 4.95, 0.64, 30],
  ["Staff",           "#5f7cf0", 5.65, 0.72, 34]
];

function mulberry(seed){
  return function(){
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* Hub-and-spoke clusters around a dense phyllotaxis core, in unit space
   (-1..1 on both axes) so the layout is resolution independent. */
const _hexCache = {};
function hexRGB(hex){
  if (_hexCache[hex]) return _hexCache[hex];
  const h = hex.replace("#", "");
  const v = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  _hexCache[hex] = v;
  return v;
}


function buildGraph(){
  const rnd = mulberry(20260902);
  const nodes = [], edges = [], adj = [];
  const add = (x, y, z, r, cluster, kind) => {
    nodes.push({x, y, z, r, cluster, kind}); adj.push([]); return nodes.length - 1;
  };
  const link = (a, b) => {
    const dx = nodes[a].x - nodes[b].x, dy = nodes[a].y - nodes[b].y, dz = nodes[a].z - nodes[b].z;
    const w = Math.sqrt(dx * dx + dy * dy + dz * dz) + 0.004;
    const id = edges.length;
    edges.push({a, b, w});
    adj[a].push([b, w, id]); adj[b].push([a, w, id]);
  };

  // the core is a filled sphere on a Fibonacci lattice, not a disc
  const CORE = 880, coreIds = [];
  for (let i = 0; i < CORE; i++){
    const t = (i + 0.5) / CORE;
    const phi = Math.acos(1 - 2 * t);
    const theta = i * 2.39996;
    const shell = 0.16 + 0.28 * Math.pow(rnd(), 0.5);
    const grade = rnd();
    coreIds.push(add(
      Math.sin(phi) * Math.cos(theta) * shell * 1.04,
      Math.cos(phi) * shell * 0.96,
      Math.sin(phi) * Math.sin(theta) * shell,
      grade < 0.06 ? 3.4 + rnd() * 1.4 : grade < 0.3 ? 2.1 + rnd() * 0.7 : 1.0 + rnd() * 0.8, 0, "core"));
  }
  // lattice neighbours plus a mesh of chords, so the sphere reads as a volume
  for (let i = 1; i < coreIds.length; i++){
    link(coreIds[i], coreIds[i - 1]);
    if (i >= 13) link(coreIds[i], coreIds[i - 13]);
    if (i >= 21 && i % 2 === 0) link(coreIds[i], coreIds[i - 21]);
    if (i >= 34 && i % 3 === 0) link(coreIds[i], coreIds[i - 34]);
    if (i >= 55 && i % 4 === 0) link(coreIds[i], coreIds[i - 55]);
    if (i >= 89 && i % 5 === 0) link(coreIds[i], coreIds[i - 89]);
    if (i % 6 === 0) link(coreIds[i], coreIds[Math.floor(rnd() * coreIds.length)]);
  }

  // a mid shell between the nucleus and the lobes: the layer that makes it
  // read as a network rather than a ball with satellites
  const MID = 560, midIds = [];
  for (let i = 0; i < MID; i++){
    const t = (i + 0.5) / MID;
    const phi = Math.acos(1 - 2 * t), theta = i * 2.39996 + 0.7;
    const d = 0.52 + 0.16 * Math.pow(rnd(), 0.6);
    const g2 = rnd();
    midIds.push(add(
      Math.sin(phi) * Math.cos(theta) * d * 1.02,
      Math.cos(phi) * d * 0.96,
      Math.sin(phi) * Math.sin(theta) * d,
      g2 < 0.05 ? 2.6 + rnd() * 1.0 : g2 < 0.3 ? 1.6 + rnd() * 0.6 : 0.8 + rnd() * 0.7, 0, "core"));
  }
  for (let i = 0; i < midIds.length; i++){
    if (i >= 1) link(midIds[i], midIds[i - 1]);
    if (i >= 17) link(midIds[i], midIds[i - 17]);
    if (i >= 29 && i % 2 === 0) link(midIds[i], midIds[i - 29]);
    // radial spokes tying the shell to the nucleus
    if (i % 2 === 0) link(midIds[i], coreIds[Math.floor(rnd() * coreIds.length)]);
    if (i % 9 === 0) link(midIds[i], coreIds[Math.floor(rnd() * coreIds.length)]);
  }

  // clusters ride a sphere: each hub gets its own latitude as well as longitude
  const hubs = [], clusterLeaves = [];
  const onSphere = (lon, lat, d0) => { const d = d0 * 1.22;
    return [Math.cos(lat) * Math.cos(lon) * d * 1.02, Math.sin(lat) * d * 0.96, Math.cos(lat) * Math.sin(lon) * d]; };
  CLUSTERS.forEach((c, ci) => {
    const [, , ang, dist, leaves] = c;
    const lat = (ci % 2 ? 1 : -1) * (0.26 + rnd() * 0.5);
    const wob = 1.06 + rnd() * 0.16;
    const hp = onSphere(ang, lat, dist * wob);
    const hub = add(hp[0], hp[1], hp[2], 5.4, ci, "hub");
    hubs.push(hub);
    const mine = [];
    clusterLeaves.push(mine);
    for (let k = 0; k < 3; k++) link(hub, coreIds[Math.floor(rnd() * coreIds.length)]);
    for (let k = 0; k < 5; k++) link(hub, midIds[Math.floor(rnd() * midIds.length)]);

    const subs = 5 + Math.floor(rnd() * 4);
    const subIds = [];
    for (let s = 0; s < subs; s++){
      const sa = ang + (rnd() - 0.5) * 0.52, sl = lat + (rnd() - 0.5) * 0.3;
      const sd = dist + 0.08 + rnd() * 0.18;
      const sp = onSphere(sa, sl, sd);
      const sub = add(sp[0], sp[1], sp[2], 3.2, ci, "sub");
      subIds.push(sub);
      link(sub, hub);
      if (s > 0 && rnd() < 0.7) link(sub, subIds[s - 1]);
      const fan = Math.floor((leaves * 7.4) / subs);
      const spread = 0.17 + rnd() * 0.2;
      let prev = -1;
      for (let l = 0; l < fan; l++){
        const la = sa + (rnd() - 0.5) * spread * 2 + (rnd() - 0.5) * 0.06;
        const ll = sl + (rnd() - 0.5) * spread * 1.1;
        const ld = sd + 0.03 + Math.pow(rnd(), 0.8) * 0.17;
        const lp = onSphere(la, ll, ld);
        const lg = rnd();
        const leaf = add(lp[0], lp[1], lp[2],
          lg < 0.08 ? 2.8 + rnd() * 1.2 : lg < 0.34 ? 1.8 + rnd() * 0.6 : 1.0 + rnd() * 0.7, ci, "leaf");
        link(leaf, sub);
        mine.push(leaf);
        if (rnd() < 0.14) link(leaf, hub);
        if (prev >= 0 && rnd() < 0.34) link(leaf, prev);
        if (rnd() < 0.16) link(leaf, midIds[Math.floor(rnd() * midIds.length)]);
        prev = leaf;
      }
    }
  });
  // far satellites hanging off the outer leaves
  CLUSTERS.forEach((c, ci) => {
    const [, , ang, dist] = c;
    for (let s = 0; s < 7; s++){
      const sa = ang + (rnd() - 0.5) * 1.5, sl = (rnd() - 0.5) * 1.3;
      const sd = dist + 0.42 + rnd() * 0.22;
      const ap = onSphere(sa, sl, sd);
      const anchor = add(ap[0], ap[1], ap[2], 2.4, ci, "sub");
      link(anchor, hubs[ci]);
      const n = 14 + Math.floor(rnd() * 18);
      for (let l = 0; l < n; l++){
        const la = sa + (rnd() - 0.5) * 0.9, ll = sl + (rnd() - 0.5) * 0.7;
        const ld = sd + 0.02 + Math.pow(rnd(), 0.8) * 0.18;
        const p = onSphere(la, ll, ld);
        const leaf = add(p[0], p[1], p[2], 0.8 + rnd() * 0.9, ci, "leaf");
        link(leaf, anchor);
        clusterLeaves[ci].push(leaf);
      }
    }
  });

  // two hub rings and long chords across the sphere
  hubs.forEach((h, i) => {
    link(h, hubs[(i + 1) % hubs.length]);
    link(h, hubs[(i + 2) % hubs.length]);
    if (i % 3 === 0) link(h, hubs[(i + 4) % hubs.length]);
  });
  // neighbouring clusters share records, so their leaves cross-link
  for (let ci = 0; ci < clusterLeaves.length; ci++){
    const a = clusterLeaves[ci], b = clusterLeaves[(ci + 1) % clusterLeaves.length];
    const n = 26 + Math.floor(rnd() * 16);
    for (let k = 0; k < n; k++){
      link(a[Math.floor(rnd() * a.length)], b[Math.floor(rnd() * b.length)]);
    }
    // and a good number reach right across to the far side
    for (let k = 0; k < 12; k++){
      const far = clusterLeaves[(ci + 3) % clusterLeaves.length];
      link(a[Math.floor(rnd() * a.length)], far[Math.floor(rnd() * far.length)]);
    }
    for (let k = 0; k < 8; k++){
      const far = clusterLeaves[(ci + 4) % clusterLeaves.length];
      link(a[Math.floor(rnd() * a.length)], far[Math.floor(rnd() * far.length)]);
    }
  }

  let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, minZ = 1e9, maxZ = -1e9;
  for (const n of nodes){
    if (n.x < minX) minX = n.x; if (n.x > maxX) maxX = n.x;
    if (n.y < minY) minY = n.y; if (n.y > maxY) maxY = n.y;
    if (n.z < minZ) minZ = n.z; if (n.z > maxZ) maxZ = n.z;
  }
  const bounds = {minX, maxX, minY, maxY, cx:(minX + maxX) / 2, cy:(minY + maxY) / 2,
    cz:(minZ + maxZ) / 2, w:maxX - minX, h:maxY - minY, d:maxZ - minZ,
    radius: Math.max(maxX - minX, maxY - minY, maxZ - minZ) / 2,
    reach: nodes.reduce((m, n) => Math.max(m, Math.sqrt(n.x * n.x + n.y * n.y + n.z * n.z)), 0)};
  return {nodes, edges, adj, hubs, coreIds, bounds};
}

export {
  INK,
  BODY,
  DIM,
  FAINT,
  LIME,
  GREEN,
  AMBER,
  RED,
  NEUTRAL,
  MONO,
  ICONS,
  REC_SECTIONS,
  CONTACTS,
  FILE_TREE,
  ONTO_NODES,
  ONTO_EDGES,
  REC_TEMPLATES,
  REC_TEMPLATE_CATS,
  PEOPLE,
  ROLE_LEVELS,
  PERM_KEYS,
  GRANT_DEFS,
  ROLE_SCOPES,
  DEFAULT_PERMS,
  INTEGRATIONS,
  BG_DEFS,
  THEMES,
  ADMIN_ICONS,
  ADMIN_CARDS,
  ADMIN_GROUPS,
  SRC_TINT,
  SRC_ABBR,
  DATA_EVENTS,
  PEOPLE_EVENTS,
  AI_EVENTS,
  STREAM_DEFS,
  NAV,
  ITEMS,
  ORDER,
  ANSWERS,
  synthesizeCustomArea,
  pickAnswer,
  ORGS,
  TEAMS,
  LOCATIONS,
  AGENT_DEFS,
  KPI_DEFS,
  ASPECT_DEFS,
  FILTER_GROUPS,
  OPS_DEFS,
  OPS_FILTERS,
  WORK_SECTIONS,
  WORK_TASKS,
  WORKFLOWS,
  SCHEDULES,
  WIDGET_DEFS,
  WORK_WIDGETS,
  PERSONALITIES,
  ANSWER_STYLES,
  CONTEXT_DEFS,
  CONTEXT_SOURCES,
  SKILL_DEFS,
  TRAIN_PHASES,
  BRIEF_QUESTIONS,
  STATE_LABELS,
  FACE_SHAPES,
  FACE_TINTS,
  CLUSTERS,
  mulberry,
  _hexCache,
  hexRGB,
  buildGraph
};
