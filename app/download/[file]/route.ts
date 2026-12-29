import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import release from "@/data/release.json";
import android from "@/data/android.json";

// What an installed game asks for: /download/version.json, then the setup named in it.
// The setup is too big for the site's host, so it lies in the newest GitHub release; SETUP_BASE names another place.
// With RELEASE_DIR the file is sent from that folder, which is what a test on one's own computer uses.
const RELEASES = "https://github.com/SadiqAslanli/street50gaming/releases/latest/download";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (file === "version.json") return Response.json(release, { headers: { "Cache-Control": "no-cache" } });
  // the phone's file lies in a release of its own, so that the installed games keep finding theirs in the newest one
  // what the game on a phone asks; written by Tools/android_manifest.py, which has looked into the APK first
  if (file === "android.json") return "versionCode" in android ? Response.json(android, { headers: { "Cache-Control": "no-cache" } }) : new Response("Not found", { status: 404 });
  if (file === "android") return Response.redirect(`https://github.com/SadiqAslanli/street50gaming/releases/download/${android.tag}/${android.file}`, 302);
  if (file !== release.file && file !== "latest") return new Response("Not found", { status: 404 });

  const dir = process.env.RELEASE_DIR;
  if (!dir) return Response.redirect((process.env.SETUP_BASE ?? RELEASES).replace(/\/$/, "") + "/" + release.file, 302);
  const at = path.join(/*turbopackIgnore: true*/ dir, release.file);
  try {
    const { size } = await stat(at);
    return new Response(Readable.toWeb(createReadStream(at)) as ReadableStream, {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Length": String(size),
        "Content-Disposition": `attachment; filename="${release.file}"`,
      },
    });
  } catch {
    return new Response("The setup is not here yet", { status: 404 });
  }
}
