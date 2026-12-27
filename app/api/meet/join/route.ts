import { find, isAddr, isId, knock } from "@/lib/meet";

export const dynamic = "force-dynamic";

// A guest leaves his address for the server and gets the server's: then both send at once, which opens the way through both routers.
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b || !isId(b.id) || !isAddr(b.addr)) return new Response("Bad request", { status: 400 });
  const s = await find(b.id);
  if (!s) return new Response("Closed", { status: 404 });
  await knock(b.id, b.strict ? b.addr + "*" : b.addr); // the star: this guest's router changes ports, try the ones around it
  // behind the same router the way outside and back in is often shut, so the address in the house goes along
  const same = s.addr.split(":")[0] === b.addr.split(":")[0];
  return Response.json({ at: same ? [...s.lan, s.addr] : [s.addr], strict: s.strict }, { headers: { "Cache-Control": "no-store" } });
}
