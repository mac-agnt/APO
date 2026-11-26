/* Seed data for Work › Canvas (pages, sheets, trackers, pipelines and files).
   Re-skin per client like data.js: names, folders, people and contents.
   APO Sales demo: every document here is a fictional fixture. No prices. */

/* People who own or edit things. "me" is whoever is signed in. */
export const CANVAS_PEOPLE = {
  me:       {name:"Barry Carolan", short:"Me", initials:"BC", tint:"var(--accent)"},
  saoirse:  {name:"Saoirse Byrne", short:"Saoirse Byrne", initials:"SB", tint:"#9fd6f0"},
  liam:     {name:"Liam Walsh", short:"Liam Walsh", initials:"LW", tint:"#e6c78a"},
  ciara:    {name:"Ciara Kelly", short:"Ciara Kelly", initials:"CK", tint:"#c8b4f0"},
  dara:     {name:"Dara Murphy", short:"Dara Murphy", initials:"DM", tint:"#a8e0c0"},
  niamh:    {name:"Niamh Ryan", short:"Niamh Ryan", initials:"NR", tint:"#e2a08c"},
  uploaded: {name:"Uploaded", short:"Uploaded", initials:"", tint:""},
  signed:   {name:"Signatures", short:"Signatures", initials:"", tint:""}
};

export const CANVAS_FOLDERS = [
  {id:"customers", name:"Customers", parent:null},
  {id:"oneill", name:"O’Neill", parent:"customers"},
  {id:"mercury", name:"Mercury", parent:"customers"},
  {id:"jones", name:"Jones", parent:"customers"},
  {id:"winthrop", name:"Winthrop", parent:"customers"},
  {id:"goodsin", name:"Goods in", parent:null},
  {id:"dnotes", name:"Delivery notes (sample)", parent:"goodsin"},
  {id:"receipts", name:"Receipts", parent:"goodsin"},
  {id:"stock", name:"Stock", parent:null},
  {id:"dispatch", name:"Dispatch", parent:null},
  {id:"pilot", name:"Pilot", parent:null},
  {id:"signed", name:"Signed documents", parent:null},
  {id:"templates", name:"Templates", parent:null}
];

/* kind: page | sheet | tracker | pipeline | pdf | image | file
   access: me (only me) | people (n people) | company | public (link) | records
   ago: minutes since the last activity. live: who has it open right now. */
export const CANVAS_DOCS = [
  {id:"d-checklist", title:"Goods-in checklist", kind:"tracker", folder:"goodsin", owner:"liam", access:"company", ago:40, shared:true, starred:true, live:["liam"]},
  {id:"d-discrep", title:"Receipt discrepancy log", kind:"sheet", folder:"receipts", owner:"liam", access:"company", ago:55, shared:true, starred:true},
  {id:"d-oneill", title:"O’Neill tracker", kind:"sheet", folder:"oneill", owner:"niamh", access:"people", people:3, ago:90, shared:true, live:["niamh"]},
  {id:"d-winthrop", title:"Winthrop tracker", kind:"sheet", folder:"winthrop", owner:"niamh", access:"people", people:3, ago:60 * 20, shared:true},
  {id:"d-picking", title:"Picking runs", kind:"tracker", folder:"dispatch", owner:"dara", access:"company", ago:120, shared:true, live:["dara"]},
  {id:"d-count", title:"P17 and P18 count sheet", kind:"sheet", folder:"stock", owner:"ciara", access:"company", ago:60 * 18, shared:true},
  {id:"d-catalogue", title:"Product catalogue (demo)", kind:"sheet", folder:"stock", owner:"ciara", access:"company", ago:60 * 24 * 2, starred:true},
  {id:"d-pilot", title:"Pilot scope notes (draft)", kind:"page", folder:"pilot", owner:"me", access:"me", ago:60 * 26},
  {id:"d-friday", title:"Friday customer update, draft", kind:"page", folder:"customers", owner:"niamh", access:"people", people:2, ago:60 * 30, shared:true},
  {id:"d-enquiry", title:"ENQ-4101 notes", kind:"page", folder:"oneill", owner:"saoirse", access:"people", people:2, ago:60 * 3, shared:true},
  {id:"f-dn001", title:"DN-001 Supplier A — sample delivery note.pdf", kind:"pdf", folder:"dnotes", owner:"uploaded", access:"records", ago:60 * 5, size:"180 KB", pages:1,
   body:["A sample document made for the demo. It is not a real supplier delivery.",
     "One line: 26 × DEMO-ELB-006-CS40, 6-inch 90° long-radius butt-weld elbow, carbon steel A234 WPB, SCH40.",
     "Read into lines and matched to P01. Not yet received: goods in still counts it."]},
  {id:"f-dn002", title:"DN-002 Supplier B — sample delivery note.pdf", kind:"pdf", folder:"dnotes", owner:"uploaded", access:"records", ago:60 * 6, size:"176 KB", pages:1,
   body:["A sample document made for the demo.",
     "The paper lists 26 × DEMO-TEE-006-CS40. Goods in counted 24. The receipt decision is waiting on management."]},
  {id:"f-dn003", title:"DN-003 Van Leeuwen — sample delivery note.pdf", kind:"pdf", folder:"dnotes", owner:"uploaded", access:"records", ago:60 * 6, size:"164 KB", pages:1,
   body:["A sample document made for the demo. Van Leeuwen was mentioned in a call; this is not their paperwork.",
     "12 lengths × 6 m of 4-inch pipe, A106 Gr B SCH40. Proposed as 72 m of P07, waiting on conversion approval."]},
  {id:"f-pilot", title:"Proposed 2–3 week pilot.pdf", kind:"pdf", folder:"pilot", owner:"me", access:"people", people:2, ago:60 * 24 * 3, size:"220 KB", pages:2,
   body:["A draft outline for discussion. Nothing in it is agreed.",
     "Goods in, stock, orders and customer trackers, run on sample paperwork and the demo catalogue. Sage is simulated; Excel output is a local CSV export.",
     "Agents read, flag, extract, suggest and prepare. A person approves every receipt decision and every customer update."]},
  {id:"f-signed-tracker", title:"O’Neill tracker format sign-off (signed).pdf", kind:"pdf", folder:"signed", owner:"signed", access:"records", ago:60 * 24 * 4, size:"96 KB", pages:2,
   body:["Demo sign-off of the O’Neill tracker layout. Signed by Niamh Ryan and Barry Carolan. Not a contract."]},
  {id:"f-signed-dn005", title:"DN-005 receipt record (signed).pdf", kind:"pdf", folder:"signed", owner:"signed", access:"records", ago:60 * 24 * 6, size:"88 KB", pages:2,
   body:["Demo receipt record for DN-005 from Supplier E — demo. Counted and checked. Signed by Liam Walsh and Ciara Kelly."]},
  {id:"d-tpl-update", title:"Customer update template", kind:"page", folder:"templates", owner:"niamh", access:"company", ago:60 * 24 * 9, shared:true},
  {id:"d-tpl-dncheck", title:"Delivery note check", kind:"page", folder:"templates", owner:"liam", access:"company", ago:60 * 24 * 12, shared:true},
  {id:"d-tpl-count", title:"Stock count sheet", kind:"sheet", folder:"templates", owner:"ciara", access:"company", ago:60 * 24 * 14},
  {id:"b-old-tracker", title:"Tracker layout, first try", kind:"sheet", folder:"customers", owner:"niamh", access:"company", ago:60 * 24 * 5, binned:true},
  {id:"b-notes", title:"Goods-in notes, rough", kind:"page", folder:"", owner:"liam", access:"company", ago:60 * 24 * 3, binned:true, shared:true}
];

/* Page contents. Each block: [type, text, checked]. Types: h1 h2 h3 p bullet number todo quote callout divider */
export const CANVAS_PAGES = {
  "d-pilot": [
    ["callout","Draft for discussion. Proposed length is 2 to 3 weeks. Nothing here is agreed."],
    ["h2","What the pilot covers"],
    ["bullet","Goods in: sample delivery notes read into lines, counted and decided"],
    ["bullet","Stock: on hand, reserved and available for the demo catalogue"],
    ["bullet","Orders: the open enquiry and confirmed sales orders"],
    ["bullet","Customer trackers: prepared for review, never sent automatically"],
    ["h2","Systems"],
    ["p","Sage is simulated. Excel output is a CSV saved locally. Scanned paperwork is local demo input."],
    ["h2","Open questions"],
    ["todo","Which customers get a Friday update", false],
    ["todo","Who signs off receipt decisions when Barry is out", false],
    ["todo","Confirm the four demo locations match how the yard is laid out", false]
  ],
  "d-friday": [
    ["callout","Draft only. A person approves before anything goes to a customer, and it is never sent from here."],
    ["h2","Winthrop, SO-4104"],
    ["p","PO DEMO-WT-204: 100 m of 4-inch pipe ordered, 40 m dispatched, 60 m open."],
    ["h2","O’Neill, SO-4105 and ENQ-4101"],
    ["p","SO-4105 (PO DEMO-ON-117): 8 × P10 picked and ready. ENQ-4101: 50 × P01 asked, 30 available today."],
    ["todo","Check DN-001 is received before quoting the full 50", false]
  ],
  "d-enquiry": [
    ["h2","Where it stands"],
    ["p","O’Neill asked for 50 × P01, DEMO-ELB-006-CS40. P01 has 42 on hand and 12 reserved for SO-4102, so 30 are available. Short 20."],
    ["h2","What would close the gap"],
    ["p","DN-001 lists 26 × P01 incoming from Supplier A — demo. Once goods in counts it, the enquiry can be covered in full."],
    ["todo","Reply with 30 now and the rest once DN-001 is received", false],
    ["todo","Do not reserve against DN-001 until it is counted", true]
  ],
  "d-tpl-update": [
    ["h2","Customer"],
    ["p","Name, customer PO and the orders covered."],
    ["h2","Status by line"],
    ["bullet","Ordered, dispatched, open"],
    ["h2","What is next"],
    ["p","The next picking run or delivery window, if known."],
    ["divider"],
    ["p","Prepared for review. A person approves before it goes anywhere."]
  ],
  "d-tpl-dncheck": [
    ["p","Run this for every delivery note before anything is received."],
    ["h2","Paperwork"],
    ["todo","Note number and supplier recorded", false],
    ["todo","Every line read into the system", false],
    ["h2","Count"],
    ["todo","Each line counted against the paper", false],
    ["todo","Units checked: lengths converted to metres where needed", false],
    ["h2","Decision"],
    ["todo","Gaps raised as a receipt decision, not adjusted by hand", false]
  ],
  "b-notes": [
    ["p","DN-002 short by two. Ask before receiving."]
  ],
  "t-meeting": [
    ["p","Date, time and who was there."],
    ["h2","Decisions"],
    ["bullet",""],
    ["h2","Actions"],
    ["todo","", false]
  ]
};

/* Sheets. rows: first row first; strings starting with = are formulas.
   fmt: per-column number format (eur | pct). bold: 1-based rows drawn bold. */
export const CANVAS_SHEETS = {
  "d-discrep": [
    {name:"Log", widths:{A:110, B:200, F:260}, fmt:{}, bold:[1],
     rows:[
       ["Note","Product","Paper","Counted","Gap","Decision"],
       ["DN-002","P05 DEMO-TEE-006-CS40","26","24","=D2-C2","Waiting: receive 24 or hold"],
       ["DN-003","P07 DEMO-PIPE-004-CS40","12 × 6 m","12 lengths","","Waiting: approve 72 m"],
       ["DN-004","2 lines","2","2","=D4-C4","Waiting: Sage confirmation (simulated)"]
     ]}
  ],
  "d-oneill": [
    {name:"O’Neill", widths:{B:130, C:200, F:240}, fmt:{}, bold:[1],
     rows:[
       ["Ref","Customer PO","Product","Qty","Status","Note"],
       ["ENQ-4101","-","P01 DEMO-ELB-006-CS40","50","Enquiry","30 available, short 20"],
       ["SO-4105","DEMO-ON-117","P10 DEMO-CAP-004-CS40","8","Confirmed","Picked, ready to dispatch"]
     ]}
  ],
  "d-winthrop": [
    {name:"Winthrop", widths:{B:130, C:200}, fmt:{}, bold:[1],
     rows:[
       ["Ref","Customer PO","Product","Ordered (m)","Dispatched (m)","Open (m)"],
       ["SO-4104","DEMO-WT-204","P07 DEMO-PIPE-004-CS40","100","40","=D2-E2"]
     ]}
  ],
  "d-count": [
    {name:"Count", widths:{A:220}, fmt:{}, bold:[1],
     rows:[
       ["Item","Location","System","Counted","Variance"],
       ["P17 DEMO-ELB-008-CS40","A-02","","",""],
       ["P18 DEMO-FLG-006-CS150","A-02","","",""]
     ]}
  ],
  "d-catalogue": [
    {name:"Catalogue", widths:{A:70, B:190, C:320}, fmt:{}, bold:[1],
     rows:[
       ["Item","Code","Description","Unit","Location"],
       ["P01","DEMO-ELB-006-CS40","6in 90° LR butt-weld elbow, CS A234 WPB SCH40","each","A-01"],
       ["P02","DEMO-RED-012-010-CS40","12 × 10in concentric reducer, CS SCH40","each","A-02"],
       ["P03","DEMO-FLG-008-CS150","8in weld-neck flange, A105 class 150","each","A-02"],
       ["P05","DEMO-TEE-006-CS40","6in equal tee, CS SCH40","each","A-01"],
       ["P07","DEMO-PIPE-004-CS40","4in pipe, A106 Gr B SCH40","metre","P-01"],
       ["P10","DEMO-CAP-004-CS40","4in cap, CS SCH40","each","A-01"],
       ["P17","DEMO-ELB-008-CS40","8in 90° LR butt-weld elbow, CS SCH40","each","A-02"],
       ["P18","DEMO-FLG-006-CS150","6in weld-neck flange, A105 class 150","each","A-02"]
     ]}
  ],
  "d-tpl-count": [
    {name:"Count", widths:{A:220}, fmt:{}, bold:[1],
     rows:[
       ["Item","Location","System","Counted","Variance"],
       ["","","0","0","=D2-C2"],
       ["","","0","0","=D3-C3"]
     ]}
  ],
  "b-old-tracker": [
    {name:"Old", widths:{A:160}, fmt:{}, bold:[1],
     rows:[["Ref","Status"],["SO-4104","part"]]}
  ]
};

/* Trackers and pipelines. who: a key of CANVAS_PEOPLE. value: pipelines only. */
export const CANVAS_BOARDS = {
  "d-checklist": {view:"table",
    columns:[{id:"todo", name:"Not started"},{id:"doing", name:"In progress"},{id:"done", name:"Done"}],
    cards:[
      {id:"g1", title:"Count DN-002 against the paper", col:"done", who:"liam", due:"Done", tag:"High"},
      {id:"g2", title:"Decide DN-002: receive 24 or hold", col:"doing", who:"me", due:"Today", tag:"High"},
      {id:"g3", title:"Approve DN-003 conversion to 72 m", col:"doing", who:"me", due:"Today", tag:"High"},
      {id:"g4", title:"Confirm DN-004 posting (Sage simulated)", col:"doing", who:"niamh", due:"Today", tag:"Medium"},
      {id:"g5", title:"Receive and count DN-001, 26 × P01", col:"todo", who:"liam", due:"On arrival", tag:"High"},
      {id:"g6", title:"Count P17 and P18 at A-02", col:"todo", who:"ciara", due:"Thu", tag:"Medium"}
    ]},
  "d-picking": {view:"board",
    columns:[{id:"todo", name:"To pick"},{id:"doing", name:"Picking"},{id:"done", name:"Dispatched"}],
    cards:[
      {id:"k1", title:"SO-4105 O’Neill, 8 × P10", col:"doing", who:"dara", due:"Today", tag:"Medium"},
      {id:"k2", title:"SO-4103 Jones, 2 × P02 and 20 × P05", col:"todo", who:"dara", due:"Tomorrow", tag:"Medium"},
      {id:"k3", title:"SO-4102 Mercury, 12 × P01", col:"todo", who:"dara", due:"Tomorrow", tag:"Medium"},
      {id:"k4", title:"SO-4104 Winthrop, remaining 60 m of P07", col:"todo", who:"dara", due:"Next run", tag:"Low"},
      {id:"k5", title:"SO-4106 Mercury, hold: short 8 × P03", col:"todo", who:"saoirse", due:"On hold", tag:"High"},
      {id:"k6", title:"SO-4104 Winthrop, 40 m of P07", col:"done", who:"dara", due:"Done", tag:"Medium"}
    ]}
};

/* The template gallery. from: a seeded doc whose contents the template copies. */
export const CANVAS_TEMPLATES = [
  {id:"t-page", kind:"page", title:"Blank page", sub:"Write anything. Type / for blocks", blank:true},
  {id:"t-sheet", kind:"sheet", title:"Blank sheet", sub:"Formulas, totals, tabs", blank:true},
  {id:"t-tracker", kind:"tracker", title:"Blank tracker", sub:"Table and board views", blank:true},
  {id:"t-meeting", kind:"page", title:"Meeting notes", sub:"Who was there, decisions, actions", from:"t-meeting"},
  {id:"t-update", kind:"page", title:"Customer update", sub:"Status by line, prepared for review", from:"d-tpl-update"},
  {id:"t-dncheck", kind:"page", title:"Delivery note check", sub:"Paperwork, count, decision", from:"d-tpl-dncheck"},
  {id:"t-count", kind:"sheet", title:"Stock count", sub:"Counted against the system", from:"d-tpl-count"},
  {id:"t-discrep", kind:"sheet", title:"Discrepancy log", sub:"Paper against count, with a decision", from:"d-discrep"},
  {id:"t-checklist", kind:"tracker", title:"Goods-in checklist", sub:"Owners, due dates, status", from:"d-checklist"},
  {id:"t-picking", kind:"tracker", title:"Picking runs", sub:"To pick, picking, dispatched", from:"d-picking"}
];
