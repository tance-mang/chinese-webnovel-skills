export const providers = {
  deepseek: {
    name: "DeepSeek",
    url: "https://api.deepseek.com/v1",
    mode: "chat",
  },
  kimi: { name: "Kimi", url: "https://api.moonshot.cn/v1", mode: "chat" },
  qwen: {
    name: "通义千问 / Qwen",
    url: "https://dashscope.aliyuncs.com/compatible-mode/v1",
    mode: "chat",
  },
  doubao: {
    name: "豆包 / Doubao",
    url: "https://ark.cn-beijing.volces.com/api/v3",
    mode: "chat",
  },
  glm: {
    name: "智谱 GLM",
    url: "https://open.bigmodel.cn/api/paas/v4",
    mode: "chat",
  },
  silicon: {
    name: "硅基流动",
    url: "https://api.siliconflow.cn/v1",
    mode: "chat",
  },
  openai: {
    name: "OpenAI",
    url: "https://api.openai.com/v1",
    mode: "responses",
  },
  grok: { name: "Grok", url: "https://api.x.ai/v1", mode: "responses" },
  claude: {
    name: "Claude",
    url: "https://api.anthropic.com/v1",
    mode: "anthropic",
  },
  gemini: {
    name: "Gemini",
    url: "https://generativelanguage.googleapis.com/v1beta",
    mode: "gemini",
  },
  openrouter: {
    name: "OpenRouter",
    url: "https://openrouter.ai/api/v1",
    mode: "chat",
  },
  ollama: {
    name: "Ollama / LM Studio",
    url: "http://localhost:11434/v1",
    mode: "chat",
  },
  custom: { name: "自定义 / Custom", url: "", mode: "chat" },
};
let connector = "";
export async function initConnector() {
  if (!["127.0.0.1", "localhost"].includes(location.hostname)) return;
  try {
    const r = await fetch("/api/session", {
      cache: "no-store",
      signal: AbortSignal.timeout(2000),
    });
    if (r.ok) connector = (await r.json()).token;
  } catch {}
}
export const hasConnector = () => Boolean(connector);
async function request(url, options) {
  if (!connector) return fetch(url, options);
  return fetch("/api/relay", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-wn-session": connector },
    body: JSON.stringify({
      url,
      method: options.method || "GET",
      headers: options.headers,
      body: options.body,
    }),
    signal: options.signal,
    credentials: "omit",
    redirect: "error",
  });
}
export function endpoint(value) {
  const url = new URL(value);
  if (
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    !["https:", "http:"].includes(url.protocol)
  )
    throw Error("Invalid API URL");
  if (
    url.protocol === "http:" &&
    !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)
  )
    throw Error("Use HTTPS");
  return url.href.replace(/\/$/, "");
}
export async function modelList(config, key, signal) {
  const base = endpoint(config.url);
  const headers =
    config.mode === "anthropic"
      ? {
          "x-api-key": key,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        }
      : config.mode === "gemini"
        ? { "x-goog-api-key": key }
        : { Authorization: `Bearer ${key}` };
  const response = await request(base + "/models", {
    headers,
    signal,
    credentials: "omit",
    redirect: "error",
    referrerPolicy: "no-referrer",
  });
  if (!response.ok) throw Error(`HTTP ${response.status}`);
  const data = await response.json();
  return (data.data || data.models || [])
    .map((m) => m.id || m.name?.replace("models/", ""))
    .filter(Boolean);
}
export async function generate(config, key, prompt, signal, onDelta) {
  const base = endpoint(config.url),
    headers = { "Content-Type": "application/json" };
  if (!config.model) throw Error("Model ID required");
  let path = "/chat/completions",
    body;
  const max = Number(config.max) || 4096;
  if (config.mode === "responses") {
    headers.Authorization = `Bearer ${key}`;
    path = "/responses";
    body = {
      model: config.model,
      input: prompt,
      max_output_tokens: max,
      stream: true,
      store: false,
    };
  } else if (config.mode === "anthropic") {
    Object.assign(headers, {
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    });
    path = "/messages";
    body = {
      model: config.model,
      messages: [{ role: "user", content: prompt }],
      max_tokens: max,
      stream: true,
    };
  } else if (config.mode === "gemini") {
    headers["x-goog-api-key"] = key;
    path = `/models/${encodeURIComponent(config.model)}:streamGenerateContent?alt=sse`;
    body = {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { maxOutputTokens: max },
    };
  } else {
    headers.Authorization = `Bearer ${key}`;
    body = {
      model: config.model,
      messages: [{ role: "user", content: prompt }],
      max_tokens: max,
      stream: true,
    };
  }
  const response = await request(base + path, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    signal,
    credentials: "omit",
    redirect: "error",
    referrerPolicy: "no-referrer",
  });
  if (!response.ok) throw Error(`HTTP ${response.status}`);
  if (!response.body) throw Error("Empty response");
  const reader = response.body.getReader(),
    decoder = new TextDecoder();
  let buffer = "",
    result = "",
    complete = false;
  function frame(text) {
    const raw = text
      .split("\n")
      .filter((l) => l.startsWith("data:"))
      .map((l) => l.slice(5).trimStart())
      .join("\n");
    if (!raw) return;
    if (raw === "[DONE]") {
      complete = true;
      return;
    }
    const event = JSON.parse(raw);
    if (
      event.error ||
      [
        "response.failed",
        "response.incomplete",
        "response.refusal.delta",
      ].includes(event.type)
    )
      throw Error("Generation refused or incomplete");
    let delta = "";
    if (config.mode === "responses") {
      if (event.type === "response.output_text.delta") delta = event.delta;
      if (event.type === "response.completed") {
        if (event.response?.status && event.response.status !== "completed")
          throw Error("Output incomplete");
        complete = true;
      }
    } else if (config.mode === "anthropic") {
      if (event.type === "content_block_delta") delta = event.delta?.text || "";
      if (
        event.type === "message_delta" &&
        ["max_tokens", "refusal"].includes(event.delta?.stop_reason)
      )
        throw Error("Output incomplete");
      if (event.type === "message_stop") complete = true;
    } else if (config.mode === "gemini") {
      const c = event.candidates?.[0];
      if (
        event.promptFeedback?.blockReason ||
        (c?.finishReason &&
          c.finishReason !== "STOP" &&
          c.finishReason !== "FINISH_REASON_UNSPECIFIED")
      )
        throw Error("Output incomplete");
      delta =
        c?.content?.parts
          ?.map((p) => (p.thought ? "" : p.text || ""))
          .join("") || "";
      if (c?.finishReason === "STOP") complete = true;
    } else {
      const c = event.choices?.[0];
      delta = c?.delta?.content || "";
      if (
        c?.finish_reason === "length" ||
        c?.finish_reason === "content_filter" ||
        c?.delta?.refusal
      )
        throw Error("Output incomplete");
      if (c?.finish_reason === "stop") complete = true;
    }
    if (delta) {
      result += delta;
      onDelta(result);
    }
  }
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      buffer = buffer.replace(/\r\n/g, "\n");
      let i;
      while ((i = buffer.indexOf("\n\n")) >= 0) {
        frame(buffer.slice(0, i));
        buffer = buffer.slice(i + 2);
      }
    }
    if (buffer.trim()) frame(buffer);
    if (!complete || !result.trim()) throw Error("Output incomplete");
    return result;
  } finally {
    await reader.cancel().catch(() => {});
  }
}
