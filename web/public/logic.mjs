// Local diagnostics use structured, author-confirmed entries only.
export function checkLedger(p) {
  const messages = [];
  const rows = (key) =>
    (p[key] || []).filter((r) => r.status === "confirmed").map((r) => r.values);
  const numeric = (...xs) =>
    xs.every(
      (x) => typeof x === "string" && x.trim() && Number.isFinite(Number(x)),
    );
  for (const [name, , before, delta, after] of rows("numbers")) {
    if (
      numeric(before, delta, after) &&
      Math.abs(+before + +delta - +after) > 1e-8
    )
      messages.push(name + " · 数值不平 / Balance mismatch");
  }
  for (const [name, , , source, use] of rows("knowledge")) {
    if (numeric(source, use) && +source > +use)
      messages.push(name + " · 早于获知章 / Used before discovery");
  }
  for (const [name, , , earliest, due, actual] of rows("seeds")) {
    if (numeric(earliest, actual) && +actual < +earliest)
      messages.push(name + " · 提前揭露 / Early reveal");
    if (!actual && numeric(due) && +due < p.chapters.length)
      messages.push(name + " · 请确认是否延期 / Check overdue payoff");
  }
  const events = new Map(
    (p.events || [])
      .filter((r) => r.status === "confirmed")
      .map((r) => [r.id, r.values]),
  );
  for (const [id, [name, start, , , , parent]] of events) {
    const end = events.get(parent)?.[2];
    if (numeric(end, start) && +end > +start)
      messages.push(name + " · 前置事件尚未结束 / Predecessor unfinished");
    const visited = new Set([id]);
    for (let prev = parent; events.has(prev); prev = events.get(prev)[5]) {
      if (visited.has(prev)) {
        messages.push(name + " · 依赖成环 / Dependency cycle");
        break;
      }
      visited.add(prev);
    }
  }
  return messages;
}

export function ledgerExport(project, tables, markdown = false) {
  const rows = Object.fromEntries(
    Object.keys(tables).map((k) => [k, project[k] || []]),
  );
  if (!markdown) return JSON.stringify(rows, null, 2);
  const cell = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll("|", "\\|")
      .replaceAll("\n", "<br>");
  return Object.entries(rows)
    .map(([key, records]) => {
      const [zh, en, fields] = tables[key];
      return [
        "## " + zh + " / " + en,
        "",
        "|Status|" + fields.join("|") + "|",
        "|" + "---|".repeat(fields.length + 1),
        ...records.map(
          (r) => "|" + r.status + "|" + r.values.map(cell).join("|") + "|",
        ),
      ].join("\n");
    })
    .join("\n\n");
}

const TOPIC_ROUTES = new Set([
  "profession",
  "factcheck",
  "world-modeling",
  "global-culture",
  "dialect",
  "comic-visual",
  "world",
  "globalize",
  "dialogue",
  "script",
]);

function normalizeRefKey(raw) {
  let key = raw.replaceAll("\\", "/").replace(/^(?:\.\.\/)+/, "");
  if (key.startsWith("references/")) key = key.slice("references/".length);
  return key;
}

export function bundle(registry, name, task, includeRefs) {
  const flow = registry.workflows?.routes[name];
  const ids = flow?.skills || [name];
  const body = ids
    .map((id) => registry.skills.find((s) => s.name === id)?.content || "")
    .join("\n");
  const refs = new Set(flow?.refs.map((x) => x + ".md") || []);
  if (includeRefs)
    for (const match of body.matchAll(/([a-zA-Z0-9_./-]+\.md)/g)) {
      const key = normalizeRefKey(match[1]);
      if (registry.references[key]) refs.add(key);
    }
  const lowered = (task || "").toLowerCase();
  if (["profession", "factcheck"].includes(name))
    for (const [key, label] of Object.entries(registry.workflows?.jobs || {}))
      if ((task || "").includes(label) || lowered.includes(key))
        refs.add("job-" + key + ".md");
  if (TOPIC_ROUTES.has(name))
    for (const meta of Object.values(
      registry.workflows?.knowledge_topics || {},
    ))
      if (meta.keywords.some((k) => lowered.includes(k.toLowerCase())))
        for (const ref of meta.refs) refs.add(ref + ".md");
  return [
    flow?.goal || "",
    body,
    ...[...refs].map((x) => registry.references[x] || ""),
  ].join("\n");
}
