// The meeting place: which games are open to friends elsewhere, and who is knocking at which. The driving itself never passes through here,
// the two computers talk to each other directly. Kept in Redis when the host of the site gives one (Upstash, KV_REST_API_URL), otherwise in memory,
// which is enough for a single running copy of the site.
export type Open = { id: string; key: string; name: string; owner: string; version: string; players: number; most: number; locked: boolean; strict: boolean; addr: string; lan: string[] };
const LIFE = 14; // seconds a server stays listed after its last word

export const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
export async function redis(...commands: (string | number)[][]): Promise<unknown[]> {
  const r = await fetch(url + "/pipeline", { method: "POST", headers: { Authorization: "Bearer " + token }, body: JSON.stringify(commands), cache: "no-store" });
  if (!r.ok) throw new Error("store " + r.status);
  return ((await r.json()) as { result: unknown }[]).map((x) => x.result);
}

type Kept = { open: Open; until: number; knocks: string[] };
const held = ((globalThis as { __meet?: Map<string, Kept> }).__meet ??= new Map<string, Kept>());
const sweep = () => { const now = Date.now(); for (const [k, v] of held) if (v.until < now) held.delete(k); };

export async function find(id: string): Promise<Open | null> {
  if (url) { const [s] = await redis(["GET", "s:" + id]); return s ? JSON.parse(s as string) : null; }
  sweep(); return held.get(id)?.open ?? null;
}

/** Keeps the server listed and hands over who has knocked since the last word. */
export async function keep(o: Open): Promise<string[]> {
  if (url) {
    const now = Math.floor(Date.now() / 1000);
    const [, , knocks] = await redis(["SET", "s:" + o.id, JSON.stringify(o), "EX", LIFE], ["ZADD", "open", now, o.id], ["LRANGE", "g:" + o.id, 0, 7], ["DEL", "g:" + o.id], ["ZREMRANGEBYSCORE", "open", 0, now - LIFE]);
    return knocks as string[];
  }
  sweep();
  if (held.size > 500 && !held.has(o.id)) return [];
  const knocks = held.get(o.id)?.knocks ?? [];
  held.set(o.id, { open: o, until: Date.now() + LIFE * 1000, knocks: [] });
  return knocks;
}

export async function shut(id: string) {
  if (url) await redis(["DEL", "s:" + id, "g:" + id], ["ZREM", "open", id]); else held.delete(id);
}

export async function list(): Promise<Open[]> {
  if (url) {
    const [ids] = (await redis(["ZREVRANGE", "open", 0, 49])) as [string[]];
    if (!ids.length) return [];
    const [all] = (await redis(["MGET", ...ids.map((i) => "s:" + i)])) as [(string | null)[]];
    return all.filter((x): x is string => !!x).map((x) => JSON.parse(x));
  }
  sweep(); return [...held.values()].slice(-50).map((k) => k.open);
}

export async function knock(id: string, addr: string) {
  if (url) { await redis(["RPUSH", "g:" + id, addr], ["LTRIM", "g:" + id, -8, -1], ["EXPIRE", "g:" + id, LIFE]); return; }
  const k = held.get(id); if (k && k.knocks.length < 8 && !k.knocks.includes(addr)) k.knocks.push(addr);
}

const part = "(25[0-5]|2[0-4]\\d|1?\\d?\\d)";
const ADDR = new RegExp(`^${part}(\\.${part}){3}:([1-9]\\d{0,4})$`);
export const isAddr = (s: unknown): s is string => typeof s === "string" && ADDR.test(s) && Number(s.split(":")[1]) < 65536;
export const isId = (s: unknown): s is string => typeof s === "string" && /^[0-9a-f]{16}$/.test(s);
export const words = (s: unknown, n: number) => String(s ?? "").replace(/[\u0000-\u001f<>\\]/g, "").slice(0, n).trim();
