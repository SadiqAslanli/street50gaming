import { find, isAddr, isId, keep, list, shut, words, type Open } from "@/lib/meet";

export const dynamic = "force-dynamic";
const plain = { "Cache-Control": "no-store" };

// Who has a server open. Addresses are not in the list: only somebody who joins is told one.
export async function GET() {
  const all = await list();
  return Response.json({ servers: all.map(({ id, name, owner, version, players, most, locked }) => ({ id, name, owner, version, players, most, locked })) }, { headers: plain });
}

// The game that has its server open says so every few seconds and learns who wants in.
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b || !isId(b.id) || typeof b.key !== "string" || b.key.length !== 32) return new Response("Bad request", { status: 400 });
  const known = await find(b.id);
  if (known && known.key !== b.key) return new Response("Not yours", { status: 403 });
  if (b.closed) { if (known) await shut(b.id); return Response.json({ guests: [] }, { headers: plain }); }
  if (!isAddr(b.addr)) return new Response("Bad address", { status: 400 });
  const open: Open = {
    id: b.id, key: b.key, name: words(b.name, 20) || "Street50", owner: words(b.owner, 20), version: words(b.version, 12),
    players: Math.min(8, Math.max(1, Number(b.players) | 0)), most: Math.min(8, Math.max(2, Number(b.most) | 0)), locked: !!b.locked, strict: !!b.strict,
    addr: b.addr, lan: Array.isArray(b.lan) ? b.lan.filter(isAddr).slice(0, 3) : [],
  };
  return Response.json({ guests: await keep(open) }, { headers: plain });
}
