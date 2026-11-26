/* UI state shared by the APO screens (not persisted) and a bridge to the
   Pulse shell's page switcher. */
import { useSyncExternalStore } from "react";
import type { Ref } from "./types";

export type StockTab = "availability" | "movements" | "locations" | "verification";
export type GoodsTab = "inbox" | "review" | "exceptions" | "posted";
export type OrdersTab = "overview" | "picking" | "trackers" | "drafts";
export type DashTab = "stock" | "orders";
export type SettingsTab = "organisation" | "team" | "systems" | "ai" | "pilot" | "appearance";
export type ActTab = "all" | "staff" | "assistant" | "system";

export interface Ui {
  stockTab: StockTab; goodsTab: GoodsTab; ordersTab: OrdersTab; dashTab: DashTab; settingsTab: SettingsTab; actTab: ActTab;
  stockQuery: string; reviewNote: string; trackerCustomer: string; drawer: Ref | null; drawerTab: string;
  roleView: "management" | "sales" | "warehouse" | "stock" | "admin"; confirmReset: boolean;
}

let ui: Ui = {
  stockTab: "availability", goodsTab: "inbox", ordersTab: "overview", dashTab: "stock", settingsTab: "organisation", actTab: "all",
  stockQuery: "", reviewNote: "DN-001", trackerCustomer: "c-oneill", drawer: null, drawerTab: "overview", roleView: "management", confirmReset: false,
};
const ls = new Set<() => void>();
export const getUi = () => ui;
export function subscribeUi(fn: () => void) { ls.add(fn); return () => { ls.delete(fn); }; }
export function setUi(p: Partial<Ui>) { ui = { ...ui, ...p }; ls.forEach(l => l()); }
export function useUi(): Ui { return useSyncExternalStore(subscribeUi, getUi, getUi); }

type GoFn = (page: string) => void;
let goFn: GoFn = () => {};
export function registerGo(fn: GoFn) { goFn = fn; }
export function go(page: string, patch: Partial<Ui> = {}) { setUi({ ...patch, drawer: patch.drawer ?? null }); goFn(page); }
export function openRecord(ref: Ref, tab = "overview") { setUi({ drawer: ref, drawerTab: tab }); }
export function closeRecord() { setUi({ drawer: null }); }

/** Where a record "lives" in the operational modules. */
export function openInModule(ref: Ref) {
  if (ref.type === "note") return go("Goods In", { goodsTab: "review", reviewNote: ref.id });
  if (ref.type === "tracker" || ref.type === "customer") return go("Orders", { ordersTab: "trackers" });
  if (ref.type === "draft") return go("Orders", { ordersTab: "drafts" });
  openRecord(ref);
}

export const APO_REC_SECTIONS = ["products", "customers", "suppliers", "staff", "notes", "receipts", "orders", "dispatches", "locations"];

/* Hash routes: #/stock/movements, #/goods-in/review/DN-001 … */
export const PAGE_SLUG: Record<string, string> = { Home: "home", Agents: "agents", Stock: "stock", "Goods In": "goods-in", Orders: "orders", Work: "work", Dashboard: "dashboard", Records: "records", Activity: "activity", Settings: "settings" };
export function routeOf(page: string, extra: { workSection?: string; recSection?: string; agentsTab?: string }): string {
  const u = ui; const slug = PAGE_SLUG[page] || "home";
  const tab = page === "Stock" ? u.stockTab : page === "Goods In" ? u.goodsTab + (u.goodsTab === "review" ? "/" + u.reviewNote : "") : page === "Orders" ? u.ordersTab
    : page === "Dashboard" ? u.dashTab : page === "Settings" ? u.settingsTab : page === "Activity" ? u.actTab : page === "Work" ? extra.workSection
    : page === "Records" ? extra.recSection : page === "Agents" ? extra.agentsTab : "";
  return "#/" + slug + (tab ? "/" + tab : "");
}
export function parseRoute(hash: string): { page?: string; patch: Partial<Ui>; workSection?: string; recSection?: string; agentsTab?: string } {
  const [slug, tab, extra] = hash.replace(/^#\/?/, "").split("/");
  const page = Object.keys(PAGE_SLUG).find(k => PAGE_SLUG[k] === slug);
  const patch: Partial<Ui> = {};
  const out: ReturnType<typeof parseRoute> = { page, patch };
  if (!page || !tab) return out;
  if (page === "Stock" && ["availability", "movements", "locations", "verification"].includes(tab)) patch.stockTab = tab as StockTab;
  if (page === "Goods In" && ["inbox", "review", "exceptions", "posted"].includes(tab)) { patch.goodsTab = tab as GoodsTab; if (extra) patch.reviewNote = decodeURIComponent(extra); }
  if (page === "Orders" && ["overview", "picking", "trackers", "drafts"].includes(tab)) patch.ordersTab = tab as OrdersTab;
  if (page === "Dashboard" && ["stock", "orders"].includes(tab)) patch.dashTab = tab as DashTab;
  if (page === "Settings" && ["organisation", "team", "systems", "ai", "pilot", "appearance"].includes(tab)) patch.settingsTab = tab as SettingsTab;
  if (page === "Activity" && ["all", "staff", "assistant", "system"].includes(tab)) patch.actTab = tab as ActTab;
  if (page === "Work") out.workSection = tab;
  if (page === "Records") out.recSection = tab;
  if (page === "Agents") out.agentsTab = tab;
  return out;
}
