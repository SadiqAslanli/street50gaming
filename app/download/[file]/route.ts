import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import release from "@/data/release.json";

// What an installed game asks for: /download/version.json, then the setup named in it.
// The setup is too big for most site hosts, so SETUP_BASE names the place it really lies in (for example a GitHub release).
// Without it the file is sent from RELEASE_DIR, which is what a test on one's own computer uses.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (file === "version.json") return Response.json(release, { headers: { "Cache-Control": "no-cache" } });
  if (file !== release.file && file !== "latest") return new Response("Not found", { status: 404 });

  const base = process.env.SETUP_BASE;
  if (base) return Response.redirect(base.replace(/\/$/, "") + "/" + release.file, 302);

  const dir = process.env.RELEASE_DIR;
  if (!dir) return new Response("The setup is not here yet", { status: 404 });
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
