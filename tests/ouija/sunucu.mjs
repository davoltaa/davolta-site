// Küçük statik sunucu (sadece 127.0.0.1). Kullanım: node sunucu.mjs <kök> <port>
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join, resolve, sep, extname } from "node:path";
const KOK = resolve(process.argv[2] || "."), PORT = +process.argv[3] || 8092;
const TIP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".wav": "audio/wav" };
createServer(async (q, r) => {
  try {
    let p = decodeURIComponent(new URL(q.url, "http://x").pathname);
    if (p.endsWith("/")) p += "index.html";
    const f = resolve(join(KOK, p));
    if (f !== KOK && !f.startsWith(KOK + sep)) { r.writeHead(403); return r.end(); }
    let veri; try { veri = await readFile(f); } catch { veri = await readFile(f + ".html"); }
    r.writeHead(200, { "Content-Type": TIP[extname(f)] || TIP[".html"], "Cache-Control": "no-store" }); r.end(veri);
  } catch { r.writeHead(404); r.end("yok"); }
}).listen(PORT, "127.0.0.1", () => console.log("hazir " + PORT));
