// SumSocial, the players' own network: accounts, posts with a photo from the game, likes, comments. Lives in the same Redis as the meeting place.
// Without a Redis there is nowhere to keep accounts, so the service says it is off; only a developer's own computer keeps them in memory for tests.
import { createHash, randomBytes, scrypt as slow, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { redis, url } from "@/lib/meet";

const scrypt = promisify(slow) as (p: string, salt: Buffer, n: number) => Promise<Buffer>;
export const ready = () => !!url || process.env.NODE_ENV === "development";
export const KEEP = 300, PAGE = 30, PHOTO = 62000, TALK = 60, SESSION = 60 * 60 * 24 * 90; // posts kept, posts sent, letters of a photo (45 KB), comments, seconds a log-in lasts

// ---- a very small stand-in for the commands used here
type Cell = { v: string | Map<string, number> | string[]; until: number };
const mem = ((globalThis as { __social?: Map<string, Cell> }).__social ??= new Map<string, Cell>());
function local(c: (string | number)[]): unknown {
  const [cmd, key, ...a] = c.map(String), now = Date.now(); let e = mem.get(key); if (e && e.until < now) { mem.delete(key); e = undefined; }
  const put = (v: Cell["v"]) => mem.set(key, { v, until: e?.until ?? Infinity });
  const set = () => (e?.v as Map<string, number>) ?? new Map<string, number>(), rows = () => (e?.v as string[]) ?? [];
  switch (cmd) {
    case "GET": return e ? e.v : null;
    case "MGET": return [key, ...a].map((k) => local(["GET", k]));
    case "SET": if (a.includes("NX") && e) return null; mem.set(key, { v: a[0], until: a.includes("EX") ? now + 1000 * Number(a[a.indexOf("EX") + 1]) : Infinity }); return "OK";
    case "DEL": [key, ...a].forEach((k) => mem.delete(k)); return 1;
    case "INCR": { const n = Number(e?.v ?? 0) + 1; put(String(n)); return n; }
    case "EXPIRE": if (e && (!a.includes("NX") || e.until === Infinity)) e.until = now + 1000 * Number(a[0]); return 1;
    case "SADD": { const s = set(), had = s.has(a[0]); s.set(a[0], 0); put(s); return had ? 0 : 1; }
    case "SREM": { const s = set(), had = s.delete(a[0]); put(s); return had ? 1 : 0; }
    case "SISMEMBER": return set().has(a[0]) ? 1 : 0;
    case "SCARD": return set().size;
    case "LPUSH": { const r = [a[0], ...rows()]; put(r); return r.length; }
    case "RPUSH": { const r = [...rows(), a[0]]; put(r); return r.length; }
    case "LLEN": return rows().length;
    case "LREM": put(rows().filter((x) => x !== a[1])); return 1;
    case "LTRIM": case "LRANGE": { const r = rows(), at = (n: number) => (n < 0 ? r.length + n : n), s = r.slice(Math.max(0, at(Number(a[0]))), at(Number(a[1])) + 1); if (cmd === "LRANGE") return s; put(s); return "OK"; }
  }
  throw new Error("unknown " + cmd);
}
export const run = async (...c: (string | number)[][]): Promise<unknown[]> => (url ? redis(...c) : c.map(local));

// ---- accounts
type User = { name: string; salt: string; hash: string };
const low = (n: string) => n.toLocaleLowerCase("az");
const print = (t: string) => createHash("sha256").update(t).digest("hex"); // the store never holds a token that could be used
export const NAME = /^[\p{L}\p{N}_]{3,16}$/u;

/** False when this has been done more than "most" times within "span" seconds. */
export async function calm(what: string, most: number, span: number) {
  const k = "so:n:" + what; const [n] = await run(["INCR", k], ["EXPIRE", k, span, "NX"]); return Number(n) <= most;
}

async function session(name: string) { const t = randomBytes(32).toString("hex"); await run(["SET", "so:t:" + print(t), name, "EX", SESSION]); return t; }

export async function register(name: string, pass: string): Promise<string | null> {
  const salt = randomBytes(16), u: User = { name, salt: salt.toString("hex"), hash: (await scrypt(pass, salt, 32)).toString("hex") };
  const [ok] = await run(["SET", "so:u:" + low(name), JSON.stringify(u), "NX"]); return ok ? session(name) : null;
}

export async function login(name: string, pass: string): Promise<{ token: string; name: string } | null> {
  const [s] = await run(["GET", "so:u:" + low(name)]), u: User | null = s ? JSON.parse(s as string) : null;
  const h = await scrypt(pass, Buffer.from(u?.salt ?? "00".repeat(16), "hex"), 32); // the same work for a name that does not exist
  if (!u || !timingSafeEqual(h, Buffer.from(u.hash, "hex"))) return null;
  return { token: await session(u.name), name: u.name };
}

export async function who(token: unknown): Promise<string | null> { if (typeof token !== "string" || !/^[0-9a-f]{64}$/.test(token)) return null; const [n] = await run(["GET", "so:t:" + print(token)]); return (n as string) ?? null; }
export const logout = (token: string) => run(["DEL", "so:t:" + print(token)]);

// ---- posts
export type Post = { id: string; name: string; text: string; photo: boolean; at: number };
export const isPost = (s: unknown): s is string => typeof s === "string" && /^[0-9a-f]{20}$/.test(s);
const bits = (id: string) => ["p", "i", "l", "c", "r"].map((k) => `so:${k}:${id}`); // the post, its image, likes, comments, reports

export async function feed(me: string) {
  const [ids] = (await run(["LRANGE", "so:feed", 0, PAGE - 1])) as [string[]]; if (!ids.length) return [];
  const [raw, ...r] = await run(["MGET", ...ids.map((i) => "so:p:" + i)], ...ids.flatMap((i) => [["SCARD", "so:l:" + i], ["SISMEMBER", "so:l:" + i, me], ["LLEN", "so:c:" + i]]));
  return (raw as (string | null)[]).flatMap((s, i) => { if (!s) return []; const p: Post = JSON.parse(s); return [{ ...p, likes: Number(r[i * 3]), liked: !!Number(r[i * 3 + 1]), comments: Number(r[i * 3 + 2]), mine: p.name === me }]; });
}

export async function publish(me: string, text: string, photo: string) {
  const p: Post = { id: randomBytes(10).toString("hex"), name: me, text, photo: !!photo, at: Math.floor(Date.now() / 1000) };
  if (photo) await run(["SET", "so:i:" + p.id, photo]);
  await run(["SET", "so:p:" + p.id, JSON.stringify(p)], ["LPUSH", "so:feed", p.id]);
  const [old] = (await run(["LRANGE", "so:feed", KEEP, KEEP + 20])) as [string[]]; if (old.length) await run(["LTRIM", "so:feed", 0, KEEP - 1], ["DEL", ...old.flatMap(bits)]);
}

export async function one(id: string): Promise<Post | null> { const [s] = await run(["GET", "so:p:" + id]); return s ? JSON.parse(s as string) : null; }
export const remove = (id: string) => run(["LREM", "so:feed", 0, id], ["DEL", ...bits(id)]);
export async function like(me: string, id: string) { const [n] = await run(["SADD", "so:l:" + id, me]); if (!Number(n)) await run(["SREM", "so:l:" + id, me]); }
/** Five different people who report a post take it out of sight; it stays in the store for the owner of the site to look at. */
export async function report(me: string, id: string) { const [, n] = await run(["SADD", "so:r:" + id, me], ["SCARD", "so:r:" + id]); if (Number(n) >= 5) await run(["LREM", "so:feed", 0, id], ["LPUSH", "so:hidden", id]); }
export async function talk(id: string) { const [r] = (await run(["LRANGE", "so:c:" + id, 0, TALK - 1])) as [string[]]; return r.map((x) => JSON.parse(x) as { name: string; text: string; at: number }); }
export async function say(me: string, id: string, text: string) { await run(["RPUSH", "so:c:" + id, JSON.stringify({ name: me, text, at: Math.floor(Date.now() / 1000) })], ["LTRIM", "so:c:" + id, -TALK, -1]); }
export async function image(id: string): Promise<Buffer | null> { const [s] = await run(["GET", "so:i:" + id]); return s ? Buffer.from(s as string, "base64") : null; }
