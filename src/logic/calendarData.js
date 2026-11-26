/* Seed data for Work › Calendar. Re-skin per client like data.js.
   Days are relative, so the demo always opens on a full week:
   - series: repeat on ISO weekdays (1 = Monday ... 7 = Sunday)
   - events: day = days from this week's Monday (negative = earlier weeks)
   - tasks: due = days from today
   APO Sales demo: fictional fixtures only. */

export const CAL_PEOPLE = {
  me:      {name:"Barry Carolan", initials:"BC", tint:"var(--accent)"},
  saoirse: {name:"Saoirse Byrne", initials:"SB", tint:"#9fd6f0"},
  liam:    {name:"Liam Walsh", initials:"LW", tint:"#e6c78a"},
  ciara:   {name:"Ciara Kelly", initials:"CK", tint:"#c8b4f0"},
  dara:    {name:"Dara Murphy", initials:"DM", tint:"#a8e0c0"},
  niamh:   {name:"Niamh Ryan", initials:"NR", tint:"#e2a08c"}
};

/* kind: meeting | call | routine (an agent runs it) | focus (time blocked for work) */
export const CAL_SERIES = [
  {id:"s-brief", title:"Morning briefing", kind:"routine", days:[1,2,3,4,5], start:"07:30", end:"08:00",
   agent:"Briefing", note:"Reads stock, goods in and orders overnight and posts what needs Barry's attention to Home."},
  {id:"s-goodsin", title:"Goods-in window", kind:"focus", days:[1,2,3,4,5], start:"08:00", end:"10:00",
   who:["liam","ciara"], place:"Goods in"},
  {id:"s-queue", title:"Receipt decision queue", kind:"routine", days:[1,2,3,4,5], start:"10:00", end:"10:20",
   agent:"Ops Watchdog", note:"Collects count gaps, unit conversions and unconfirmed postings for a person to decide. Never changes stock."},
  {id:"s-pick-am", title:"Picking run", kind:"focus", days:[1,2,3,4,5], start:"10:30", end:"12:00",
   who:["dara"], place:"A-01 Fittings rack"},
  {id:"s-pick-pm", title:"Picking run", kind:"focus", days:[2,4], start:"14:30", end:"15:30",
   who:["dara"], place:"P-01 Pipe yard"},
  {id:"s-orders", title:"Orders check-in", kind:"meeting", days:[1,3], start:"09:00", end:"09:20",
   who:["me","saoirse"], place:"Office"},
  {id:"s-friday", title:"Friday customer updates (proposed)", kind:"routine", days:[5], start:"14:00", end:"14:30",
   agent:"Customer Update Assistant", note:"Proposed for the pilot. Prepares the O’Neill and Winthrop trackers with a covering draft for review. Nothing is sent."},
  {id:"s-export", title:"Tracker CSV export", kind:"focus", days:[5], start:"16:00", end:"16:30",
   who:["niamh"], place:"Office"}
];

export const CAL_EVENTS = [
  {day:-5, title:"Tracker template review", kind:"call", start:"11:00", end:"11:45", who:["me","niamh"], meet:true},
  {day:-3, title:"Sample paperwork walkthrough", kind:"meeting", start:"14:00", end:"15:00", who:["me","liam"], place:"Goods in"},
  {day:-2, title:"SO-4104 part dispatch, 40 m", kind:"focus", start:"09:00", end:"10:00", who:["dara"], place:"P-01 Pipe yard"},
  {day:0, title:"Decide DN-002 receipt", kind:"meeting", start:"11:00", end:"11:30", who:["me","liam"], place:"Goods in"},
  {day:0, title:"DN-003 conversion review", kind:"call", start:"15:00", end:"15:30", who:["me","ciara"], meet:true},
  {day:1, title:"O’Neill enquiry, ENQ-4101", kind:"call", start:"10:00", end:"10:30", who:["me","saoirse"], meet:true},
  {day:1, title:"DN-001 expected", kind:"focus", start:"08:15", end:"09:00", who:["liam"], place:"Goods in"},
  {day:2, title:"Mercury SO-4106 shortage", kind:"meeting", start:"11:00", end:"11:30", who:["me","saoirse"], place:"Office"},
  {day:3, title:"Count P17 and P18", kind:"focus", start:"08:30", end:"10:00", who:["ciara"], place:"A-02 Large-bore fittings"},
  {day:4, title:"Pilot scope walkthrough (demo)", kind:"meeting", start:"10:00", end:"11:00", who:["me","niamh"], place:"Office"},
  {day:7, title:"Pilot week one check-in (proposed)", kind:"meeting", start:"10:00", end:"10:45", who:["me","saoirse","liam"], place:"Office"},
  {day:9, title:"Q-01 quarantine review", kind:"focus", start:"09:00", end:"09:30", who:["ciara"], place:"Q-01 Quarantine"},
  {day:11, title:"Tracker format review", kind:"call", start:"11:00", end:"11:30", who:["me","niamh"], meet:true}
];

/* All-day checklists on the given weekdays. The first one is already ticked on past days. */
export const CAL_CHECKLISTS = [
  {title:"Goods-in opening checks", days:[1,2,3,4,5]},
  {title:"Q-01 quarantine check", days:[1,3,5]},
  {title:"Picking list printed", days:[1,3,5]}
];

/* Up next. leverage: 1 to 5, how much finishing it moves the business. mins: how long it takes. */
export const CAL_TASKS = [
  {title:"Decide DN-002: receive 24 or hold", due:0, leverage:5, priority:"High", mins:10},
  {title:"Approve DN-003 conversion to 72 m", due:0, leverage:5, priority:"High", mins:5},
  {title:"Reply to O’Neill on ENQ-4101", due:-1, leverage:5, priority:"High", mins:15},
  {title:"Confirm DN-004 posting (Sage simulated)", due:0, leverage:4, priority:"High", mins:10},
  {title:"Agree SO-4106 shortage with Mercury", due:1, leverage:4, priority:"High", mins:20},
  {title:"Receive and count DN-001", due:1, leverage:4, priority:"High", mins:45},
  {title:"Count P17 and P18", due:3, leverage:3, priority:"Medium", mins:60},
  {title:"Review the Winthrop tracker draft", due:0, leverage:3, priority:"Medium", mins:15},
  {title:"Pick SO-4103 for Jones", due:1, leverage:3, priority:"Medium", mins:45},
  {title:"Check the four demo locations", due:4, leverage:2, priority:"Low", mins:30},
  {title:"Draft pilot questions for week one", due:6, leverage:2, priority:"Low", mins:30}
];
