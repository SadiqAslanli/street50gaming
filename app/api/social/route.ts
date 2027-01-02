import { words } from "@/lib/meet";
import { calm, feed, isPost, like, login, logout, NAME, one, PHOTO, publish, ready, register, remove, report, say, talk, who } from "@/lib/social";

export const dynamic = "force-dynamic";
const say_ = (o: object) => Response.json({ ok: true, ...o }, { headers: { "Cache-Control": "no-store" } });
const no = (error: string) => Response.json({ ok: false, error }, { headers: { "Cache-Control": "no-store" } });
const jpeg = (s: string) => /^[A-Za-z0-9+/]+={0,2}$/.test(s) && s.startsWith("/9j/");

// Everything the phone in the game asks of SumSocial, one action per call.
export async function POST(req: Request) {
  if (!ready()) return new Response("Off", { status: 503 });
  if (Number(req.headers.get("content-length") ?? 0) > PHOTO + 4000) return no("The photo is too large");
  const raw = await req.text(); if (raw.length > PHOTO + 4000) return no("The photo is too large");
  let b: Record<string, unknown>; try { b = JSON.parse(raw); } catch { return new Response("Bad request", { status: 400 }); }
  if (!b || typeof b !== "object") return new Response("Bad request", { status: 400 });
  const ip = (req.headers.get("x-forwarded-for") ?? "here").split(",")[0].trim();

  if (b.act === "register" || b.act === "login") {
    const name = String(b.name ?? "").normalize("NFC").trim(), pass = String(b.pass ?? "");
    if (!NAME.test(name)) return no("Use only letters, digits and _");
    if (pass.length < 6 || pass.length > 64) return no("Name: at least 3 letters. Password: at least 6");
    if (b.act === "register") {
      if (!(await calm("reg:" + ip, 5, 3600))) return no("Too often. Wait a little");
      const token = await register(name, pass); return token ? say_({ token, name, posts: await feed(name) }) : no("This name is taken");
    }
    if (!(await calm("in:" + ip, 20, 900)) || !(await calm("as:" + name.toLocaleLowerCase("az"), 10, 900))) return no("Too often. Wait a little");
    const r = await login(name, pass); return r ? say_({ ...r, posts: await feed(r.name) }) : no("Wrong name or password");
  }

  const me = await who(b.token); if (!me) return no("Please log in again");
  if (!(await calm("do:" + me, 90, 60))) return no("Too often. Wait a little");
  if (b.act === "logout") { await logout(String(b.token)); return say_({}); }
  if (b.act === "feed") return say_({ posts: await feed(me) });
  if (b.act === "post") {
    const text = words(b.text, 280), photo = typeof b.photo === "string" ? b.photo : "";
    if (!text && !photo) return no("Write something or add a photo");
    if (photo && (photo.length > PHOTO || !jpeg(photo))) return no("The photo is too large");
    if (!(await calm("post:" + me, 10, 600))) return no("Too often. Wait a little");
    await publish(me, text, photo); return say_({ posts: await feed(me) });
  }
  if (!isPost(b.id)) return new Response("Bad request", { status: 400 });
  const p = await one(b.id); if (!p) return no("The post is gone");
  switch (b.act) {
    case "like": await like(me, p.id); return say_({});
    case "report": await report(me, p.id); return say_({});
    case "delete": if (p.name !== me) return new Response("Not yours", { status: 403 }); await remove(p.id); return say_({ posts: await feed(me) });
    case "comments": return say_({ comments: await talk(p.id) });
    case "comment": {
      const text = words(b.text, 160); if (!text) return no("Write something or add a photo");
      if (!(await calm("talk:" + me, 20, 600))) return no("Too often. Wait a little");
      await say(me, p.id, text); return say_({ comments: await talk(p.id) });
    }
  }
  return new Response("Bad request", { status: 400 });
}
