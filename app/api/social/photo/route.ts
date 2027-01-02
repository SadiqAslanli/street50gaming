import { image, isPost, ready } from "@/lib/social";

export const dynamic = "force-dynamic";
// The photo of a post, for the game.
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id"); if (!ready() || !isPost(id)) return new Response("Not found", { status: 404 });
  const b = await image(id); if (!b) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(b), { headers: { "Content-Type": "image/jpeg", "X-Content-Type-Options": "nosniff", "Cache-Control": "public, max-age=86400" } });
}
