import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { relay } from "./relay.mjs";
const root = path.resolve(process.argv[2] || "public");
const types = {
  ".html": "text/html",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json",
};
const securityHeaders = Object.fromEntries(
  (await readFile(path.join(root, "_headers"), "utf8"))
    .split("\n")
    .filter((line) =>
      /^  (?:Content-Security-Policy|Referrer-Policy|X-Content-Type-Options|X-Frame-Options|Permissions-Policy):/.test(
        line,
      ),
    )
    .map((line) => {
      const i = line.indexOf(":");
      return [line.slice(0, i).trim(), line.slice(i + 1).trim()];
    }),
);
createServer(async (req, res) => {
  for (const [name, value] of Object.entries(securityHeaders))
    res.setHeader(name, value);
  try {
    if (await relay(req, res, "http://127.0.0.1:4173")) return;
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405);
      res.end();
      return;
    }
    const file = path.resolve(
      root,
      "." + decodeURIComponent(new URL(req.url, "http://localhost").pathname),
    );
    if (!file.startsWith(root + path.sep) && file !== root) throw Error();
    const target = (await stat(file)).isDirectory()
      ? path.join(file, "index.html")
      : file;
    const body = await readFile(target);
    res.writeHead(200, {
      "Content-Type": `${types[path.extname(target)] || "application/octet-stream"}; charset=utf-8`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end("Not found");
  }
}).listen(4173, "127.0.0.1", () => console.log("Local: http://127.0.0.1:4173"));
