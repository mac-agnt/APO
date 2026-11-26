/* Description parsing for search and supplier-line matching. It reads
   attributes (type, size, material, schedule) and never infers that two
   different specifications are interchangeable. */
import type { ApoState, Product, ProductType } from "./types";

export interface Spec { type?: ProductType; sizes: number[]; family?: "CS" | "SS"; schedule?: string; flange?: boolean; text: string; }

const TYPE_WORDS: [RegExp, ProductType][] = [
  [/\b(elb|ell|elbows?|90|bends?)\b/, "Elbow"], [/\b(red|reducers?|con\s*red)\b/, "Reducer"],
  [/\b(flg|flanges?|wn)\b/, "Flange"], [/\b(pipes?|tube)\b/, "Pipe"], [/\b(tees?)\b/, "Tee"], [/\b(caps?)\b/, "Cap"],
];
const NUM_WORDS: Record<string, number> = { four: 4, six: 6, eight: 8, ten: 10, twelve: 12, sixteen: 16 };

export function parseSpec(raw: string): Spec {
  let t = " " + raw.toLowerCase().replace(/[“”"]/g, " in ").replace(/-/g, " ") + " ";
  Object.entries(NUM_WORDS).forEach(([w, n]) => { t = t.replace(new RegExp("\\b" + w + "\\b", "g"), String(n)); });
  let type: ProductType | undefined;
  for (const [re, ty] of TYPE_WORDS) { if (re.test(t)) { type = ty; if (ty !== "Elbow") break; } }
  if (/\b(red|reducer)/.test(t)) type = "Reducer";
  else if (/\b(flg|flange)/.test(t)) type = "Flange";
  else if (/\btee/.test(t)) type = "Tee";
  else if (/\bcap/.test(t)) type = "Cap";
  else if (/\bpipe/.test(t)) type = "Pipe";
  const sizes: number[] = [];
  const pair = t.match(/(\d+)\s*(?:x|×|by)\s*(\d+)\s*(?:in|inch|")?/);
  if (pair) sizes.push(+pair[1], +pair[2]);
  else {
    const one = t.match(/(\d+)\s*(?:in\b|inch|")/) || t.match(/\b(4|6|8|10|12|16)\b(?!\s*(?:pcs|m\b|lengths?))/);
    if (one) sizes.push(+one[1]);
  }
  const family = /\b(ss|stainless|316l?)\b/.test(t) ? "SS" : /\b(cs|carbon|wpb|a234|a105|a106)\b/.test(t) ? "CS" : undefined;
  const sch = t.match(/\b(?:sch|s\/)\s*(\d+s?)\b/);
  const schedule = sch ? "SCH" + sch[1].toUpperCase() : undefined;
  return { type, sizes, family, schedule, text: raw };
}

export interface MatchResult { product: Product; score: number; reasons: string[]; conflicts: string[]; }

export function matchProducts(s: ApoState, raw: string): MatchResult[] {
  const spec = parseSpec(raw);
  const res: MatchResult[] = [];
  s.products.forEach(p => {
    const reasons: string[] = [], conflicts: string[] = [];
    if (spec.type) (spec.type === p.type ? reasons : conflicts).push("type " + p.type.toLowerCase());
    if (spec.sizes.length) {
      const same = spec.sizes.length === p.sizes.length && spec.sizes.every((n, i) => n === p.sizes[i]);
      const first = spec.sizes.length === 1 && p.sizes[0] === spec.sizes[0];
      (same || first ? reasons : conflicts).push("size " + p.size + "-inch");
    }
    if (spec.family) (spec.family === p.family ? reasons : conflicts).push(p.family === "CS" ? "carbon steel" : "stainless 316L");
    if (spec.schedule) (spec.schedule === p.schedule ? reasons : conflicts).push(p.schedule);
    if (!conflicts.length && reasons.length) res.push({ product: p, score: reasons.length, reasons, conflicts });
  });
  return res.sort((a, b) => b.score - a.score);
}

/** Free-text product search: codes, sizes, type, material, schedule and approved aliases. */
export function searchProducts(s: ApoState, q: string): Product[] {
  const query = q.trim();
  if (!query) return s.products;
  const ql = query.toLowerCase();
  const direct = s.products.filter(p => p.code.toLowerCase().includes(ql) || p.id.toLowerCase() === ql || p.desc.toLowerCase().includes(ql));
  const alias = s.aliases.filter(a => a.state === "approved" && a.text.toLowerCase().includes(ql)).map(a => s.products.find(p => p.id === a.productId)!);
  const spec = parseSpec(query);
  const bySpec = (spec.type || spec.sizes.length || spec.family || spec.schedule) ? matchProducts(s, query).map(m => m.product) : [];
  const seen = new Set<string>();
  return [...direct, ...alias, ...bySpec].filter(p => p && !seen.has(p.id) && seen.add(p.id));
}
