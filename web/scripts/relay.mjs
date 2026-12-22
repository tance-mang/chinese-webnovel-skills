import { randomBytes, timingSafeEqual } from "node:crypto";

// This relay exists only in the optional loopback server. Never deploy it publicly.
const session = randomBytes(32).toString("hex");
const remoteHosts = new Set([
  "api.deepseek.com",
  "api.moonshot.cn",
  "api.moonshot.ai",
  "dashscope.aliyuncs.com",
  "ark.cn-beijing.volces.com",
  "open.bigmodel.cn",
  "api.siliconflow.cn",
  "api.openai.com",
  "api.x.ai",
  "api.anthropic.com",
  "generativelanguage.googleapis.com",
  "openrouter.ai",
  ...(process.env.WN_RELAY_HOSTS || "").split(",").filter(Boolean),
]);
export function allowedTarget(value) {
  const u = new URL(value);
  if (u.username || u.password || u.hash) throw Error("Invalid target");
  const loopback =
    ["127.0.0.1", "localhost"].includes(u.hostname) &&
    ["11434", "1234"].includes(u.port) &&
    u.protocol === "http:";
  if (
    !loopback &&
    !(
      u.protocol === "https:" &&
      (!u.port || u.port === "443") &&
      remoteHosts.has(u.hostname)
    )
  )
    throw Error("Target not allowed");
  if (
    !/\/(models(?:\/|$)|chat\/completions$|responses$|messages$)/.test(
      u.pathname,
    )
  )
    throw Error("Unsupported endpoint");
  return u;
}
export async function relay(req, res, origin) {
  if (!req.url.startsWith("/api/")) return false;
  const reject = (code) => {
    res.writeHead(code, { "Cache-Control": "no-store" });
    res.end("Local connector request rejected");
    return true;
  };
  if (
    req.headers.host !== new URL(origin).host ||
    (req.headers.origin && req.headers.origin !== origin) ||
    req.headers["sec-fetch-site"] === "cross-site"
  )
    return reject(403);
  if (req.url === "/api/session" && req.method === "GET") {
    res.writeHead(200, {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    });
    res.end(JSON.stringify({ token: session }));
    return true;
  }
  const token = Buffer.from(req.headers["x-wn-session"] || "");
  if (
    token.length !== session.length ||
    !timingSafeEqual(token, Buffer.from(session))
  )
    return reject(403);
  if (req.url !== "/api/relay" || req.method !== "POST") return reject(404);
  let size = 0;
  const chunks = [];
  try {
    for await (const chunk of req) {
      size += chunk.length;
      if (size > 8 * 1024 * 1024) return reject(413);
      chunks.push(chunk);
    }
    const { url, method, headers, body } = JSON.parse(
        Buffer.concat(chunks).toString("utf8"),
      ),
      target = allowedTarget(url);
    if (!["GET", "POST"].includes(method)) return reject(400);
    const clean = {};
    for (const name of [
      "Content-Type",
      "Authorization",
      "x-api-key",
      "anthropic-version",
      "x-goog-api-key",
    ])
      if (typeof headers?.[name] === "string") clean[name] = headers[name];
    const controller = new AbortController(),
      timeout = setTimeout(() => controller.abort(), 180000);
    res.on("close", () => controller.abort());
    try {
      const response = await fetch(target, {
        method,
        headers: clean,
        body: method === "POST" ? body : undefined,
        signal: controller.signal,
        redirect: "error",
      });
      res.writeHead(response.status, {
        "Content-Type":
          response.headers.get("content-type") || "application/json",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      });
      if (response.body)
        for await (const chunk of response.body) {
          if (!res.write(chunk))
            await new Promise((resolve) => res.once("drain", resolve));
        }
      res.end();
    } finally {
      clearTimeout(timeout);
    }
  } catch {
    if (!res.headersSent) res.writeHead(502, { "Cache-Control": "no-store" });
    res.end("Local connector failed");
  }
  return true;
}
