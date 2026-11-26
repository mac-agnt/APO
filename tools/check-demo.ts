/* Scripted walk through the five demo stories against the shared store.
   Run: npm run check:demo. Exits non-zero on any failed invariant. */
import * as S from "../src/apo/store";
import * as Q from "../src/apo/selectors";
const wait = (ms=800) => new Promise(r => setTimeout(r, ms));
const P = (id: string) => { const p = Q.position(S.getState(), id); return [p.onHand, p.reserved, p.held, p.available].join("/"); };
let failed = 0;
const eq = (label: string, got: unknown, exp: unknown) => { const ok = String(got) === String(exp); if (!ok) failed++; console.log((ok ? "PASS " : "FAIL ") + label + " got=" + got + " exp=" + exp); };
(async () => {
  const s = () => S.getState();
  eq("P01 open", P("P01"), "42/12/0/30");
  const gi = Q.goodsInSummary(s()); eq("toProcess", gi.toProcess, 4); eq("decisions", gi.decisions, 3); eq("historical", gi.historical, 2); eq("dup", gi.duplicates, 1);
  eq("verified", Q.stockSummary(s()).verified, 16); eq("reservedLines", Q.stockSummary(s()).reservedLines, 5);
  eq("SO-4106 shortage", Q.lineMath(s(), Q.order(s(),"SO-4106")!, Q.order(s(),"SO-4106")!.lines[0]).shortage, 8);
  console.log(Q.briefing(s()).join(" "));
  // blocked post before confirm
  S.extractNote("DN-001"); eq("DN-001 extracted qty line2", s().notes[0].lines[1].docQty, 18);
  eq("post blocked", S.postNote("DN-001").ok, false);
  S.confirmMatch("DN-001","DN-001-2","P02", false);
  S.confirmArrival("DN-001","liam","A-01",{"DN-001-1":26,"DN-001-2":18});
  eq("post ok", S.postNote("DN-001").ok, true); eq("double post", S.postNote("DN-001").ok, false);
  await wait();
  eq("P01 recv", P("P01"), "68/12/0/56"); eq("P02 recv", P("P02"), "26/2/0/24");
  S.openSample(); eq("P01 after dup", P("P01"), "68/12/0/56");
  eq("reserve", S.reserveEnquiry("ENQ-4101").ok, true); eq("reserve again", S.reserveEnquiry("ENQ-4101").ok, false);
  eq("P01 reserved", P("P01"), "68/62/0/6");
  const pk = s().picks.find(p => p.orderId === "SO-4101")!;
  S.confirmPick(pk.id, 50); eq("dispatch", S.dispatchPicks("SO-4101").ok, true); eq("dispatch dbl", S.dispatchPicks("SO-4101").ok, false);
  await wait(); eq("P01 dispatched", P("P01"), "18/12/0/6");
  const t = Q.trackerRows(s(), "c-oneill"); console.log(JSON.stringify(t.map(r=>r.cells)));
  // DN-002
  eq("dn2 approve w/o reason", S.approveDiscrepancy("DN-002","DN-002-1").ok, false);
  S.recordDiscrepancy("DN-002","DN-002-1",24,"2 missing"); S.approveDiscrepancy("DN-002","DN-002-1");
  eq("dn2 status", Q.noteStatus(s(), Q.note(s(),"DN-002")!).key, "ready");
  S.postNote("DN-002"); await wait(); eq("P04", P("P04"), "34/0/0/34");
  // DN-003
  S.approveConversion("DN-003","DN-003-1"); S.confirmArrival("DN-003","liam","P-01",{"DN-003-1":72}); S.postNote("DN-003"); await wait();
  eq("P07", P("P07"), "192/60/0/132");
  const so4 = Q.order(s(),"SO-4104")!; const m4 = Q.lineMath(s(), so4, so4.lines[0]); eq("SO-4104", [m4.ordered,m4.dispatched,m4.remaining].join("/"), "100/40/60");
  // DN-004
  S.checkPosting("DN-004"); await wait(); eq("P05", P("P05"), "110/20/5/85"); S.checkPosting("DN-004"); await wait(); eq("P05 again", P("P05"), "110/20/5/85");
  // P17
  S.enterCount("P17", 7); S.approveCount("P17"); await wait(); eq("P17", P("P17"), "7/0/0/7"); eq("verified 17", Q.stockSummary(s()).verified, 17);
  // SO-4106
  eq("alloc 18", S.allocate("SO-4106","SO-4106-1",18).ok, false); S.allocate("SO-4106","SO-4106-1",10);
  const o6 = Q.order(s(),"SO-4106")!; const m6 = Q.lineMath(s(), o6, o6.lines[0]); eq("SO-4106", [m6.remaining,m6.reserved,m6.free,m6.shortage].join("/"), "18/10/0/8");
  console.log(Q.briefing(s()).join(" "));
  eq("movements dup check", s().movements.filter(m=>m.sourceId==="DN-001").length, 2);
  S.resetDemo(); eq("reset P01", P("P01"), "42/12/0/30");
  console.log(failed ? failed + " FAILED" : "All invariants passed");
  process.exit(failed ? 1 : 0);
})();
