import { test } from "node:test";
import assert from "node:assert/strict";
import { createVault, unlockVault, encryptState } from "../public/vault.mjs";
import { newProject, diagnose, srt } from "../public/story.mjs";
import { endpoint, generate } from "../public/model.mjs";
import {
  suggestedModules,
  styleStats,
  workflowInstruction,
  validateState,
} from "../public/workbench.mjs";
import { allowedTarget, relay } from "../scripts/relay.mjs";
import { passwordProblem } from "../public/onboarding.mjs";
import { createDeviceVault, openDeviceVault } from "../public/vault.mjs";
import { portableBackup, readPortableBackup } from "../public/workbench.mjs";

test("passwordless local keys reopen after structured storage cloning", async () => {
  const data = {
    projects: [newProject("本地免密码作品")],
    config: { provider: "custom" },
    savedKey: "stay-on-device",
  };
  const local = await createDeviceVault(data);
  assert.equal(local.key.extractable, false);
  const stored = structuredClone(local.envelope);
  assert.deepEqual((await openDeviceVault(stored)).state, data);
  const changed = await encryptState(stored, stored.deviceKey, {
    ...data,
    reading: { size: 20 },
  });
  assert.equal((await openDeviceVault(changed)).state.reading.size, 20);
  assert(!JSON.stringify(stored).includes("本地免密码作品"));
});
test("passwordless cross-browser backups omit stored API keys and use a new local key", async () => {
  const data = {
    projects: [newProject("迁移作品")],
    config: { provider: "grok" },
    savedKey: "never-export-this-key",
  };
  const first = await createDeviceVault(data);
  const file = JSON.parse(JSON.stringify(portableBackup(data)));
  assert(!JSON.stringify(file).includes("never-export-this-key"));
  const second = await createDeviceVault(readPortableBackup(file));
  assert.notEqual(first.envelope.id, second.envelope.id);
  assert.equal(
    (await openDeviceVault(second.envelope)).state.projects[0].title,
    "迁移作品",
  );
  assert.equal((await openDeviceVault(second.envelope)).state.savedKey, "");
  assert.throws(() =>
    readPortableBackup({
      format: "webnovel-local-backup",
      version: 1,
      state: { projects: [{}] },
    }),
  );
});
test("legacy data migrates with its correct credential and optional encrypted exports still import", async () => {
  const data = { projects: [newProject("旧作品")], config: {}, savedKey: "" };
  const old = await createVault("original long password", data);
  const opened = await unlockVault(old.envelope, "original long password");
  const local = await createDeviceVault(opened.state);
  assert.deepEqual((await openDeviceVault(local.envelope)).state, data);
  const backup = await createVault(
    "backup-only-password",
    portableBackup(data).state,
  );
  assert.deepEqual(
    (await unlockVault(backup.envelope, "backup-only-password")).state,
    data,
  );
});

test("first-use validation differs from unlocking an existing local vault", () => {
  assert.equal(passwordProblem("", "", false), "empty");
  assert.equal(passwordProblem("123456", "123456", false), "short");
  assert.equal(
    passwordProblem("a sufficiently long password", "different", false),
    "mismatch",
  );
  assert.equal(
    passwordProblem(
      "a sufficiently long password",
      "a sufficiently long password",
      false,
    ),
    "",
  );
  // Unlocking must test the original credential, never impose new-password rules.
  assert.equal(passwordProblem("original password", "", true), "");
  assert.equal(passwordProblem("legacy", "", true), "");
});

test("vault encrypts metadata, recovers, rejects wrong passwords and tampering", async () => {
  const data = {
    projects: [newProject("秘密标题")],
    savedKey: "private-api-key",
  };
  data.projects[0].chapters[0].text = "私人正文".repeat(50000);
  const created = await createVault("long unique test password", data);
  assert(!JSON.stringify(created.envelope).includes("秘密标题"));
  assert(!JSON.stringify(created.envelope).includes("private-api-key"));
  assert.deepEqual(
    (await unlockVault(created.envelope, "long unique test password")).state,
    data,
  );
  assert.deepEqual(
    (await unlockVault(created.envelope, created.recoveryCode, true)).state,
    data,
  );
  await assert.rejects(unlockVault(created.envelope, "wrong password"));
  const changed = structuredClone(created.envelope);
  changed.data.ciphertext =
    (changed.data.ciphertext[0] === "A" ? "B" : "A") +
    changed.data.ciphertext.slice(1);
  await assert.rejects(unlockVault(changed, "long unique test password"));
  const next = await encryptState(created.envelope, created.key, {
    projects: [],
  });
  assert.notEqual(next.data.iv, created.envelope.data.iv);
  assert.deepEqual(
    (await unlockVault(next, "long unique test password")).state,
    { projects: [] },
  );
});
test("records detect temporal, location, resource and payoff conflicts", () => {
  const p = newProject();
  p.chapters.push({ text: "" });
  p.events = [
    { id: "a", values: ["A", "2", "5", "p", "North", ""] },
    { id: "b", values: ["B", "3", "4", "p", "South", ""] },
    { id: "c", values: ["C", "8", "7", "", "", "none"] },
  ];
  p.resources = [{ values: ["fuel", "1", "-2", "p", ""] }];
  p.hooks = [{ values: ["clue", "1", "1", "open"] }];
  const issues = diagnose(p).join("\n");
  for (const phrase of [
    "Location conflict",
    "End precedes start",
    "Cause not found",
    "Negative balance",
    "Past payoff",
  ])
    assert(issues.includes(phrase));
});
test("SRT preserves dialogue and validates times", () => {
  const values = ["镜头", "1", "0", "2.5", "", "", "你好"];
  assert(srt([{ values }]).includes("00:00:00,000 --> 00:00:02,500\n你好"));
  values[3] = "-1";
  assert.throws(() => srt([{ values }]));
});
test("API addresses reject embedded credentials and insecure remote endpoints", () => {
  for (const value of [
    "http://remote.example/v1",
    "https://user:pass@api.example",
    "javascript:alert(1)",
    "https://api.example?key=secret",
  ])
    assert.throws(() => endpoint(value));
  assert.equal(
    endpoint("http://localhost:11434/v1"),
    "http://localhost:11434/v1",
  );
});
test("Responses stream must complete before a draft can be accepted", async () => {
  const original = globalThis.fetch;
  try {
    for (const completed of [true, false]) {
      globalThis.fetch = async () =>
        new Response(
          'data: {"type":"response.output_text.delta","delta":"正文"}\n\n' +
            (completed ? 'data: {"type":"response.completed"}\n\n' : ""),
          { headers: { "content-type": "text/event-stream" } },
        );
      const job = generate(
        { url: "https://api.example/v1", mode: "responses", model: "test" },
        "test-key",
        "task",
        new AbortController().signal,
        () => {},
      );
      if (completed) assert.equal(await job, "正文");
      else await assert.rejects(job);
    }
  } finally {
    globalThis.fetch = original;
  }
});
test("genre combinations enable separate typed modules and validate restored records", () => {
  const p = newProject();
  p.genres = ["公路求生", "规则怪谈", "系统", "悬疑推理"];
  assert.deepEqual(suggestedModules(p), [
    "growth",
    "road",
    "rules",
    "system",
    "mystery",
  ]);
  const data = validateState({ projects: [p], config: {}, savedKey: "" });
  assert(data.projects[0].moduleData);
  const bad = structuredClone(data);
  bad.projects[0].people.push({
    id: "p",
    values: [{ html: "invalid" }],
    status: "confirmed",
  });
  assert.throws(() => validateState(bad));
});
test("learning and deep planning instructions retain author decisions and plain headings", () => {
  const p = newProject();
  p.mode = "deep";
  p.coach = true;
  p.language = "English";
  const text = workflowInstruction(p);
  for (const word of [
    "await author confirmation",
    "Chapter headings must be plain text",
    "开启",
    "English",
  ])
    assert(text.includes(word));
  assert.equal(styleStats("你好。\nHello!").length, 12);
});
test("local connector accepts explicit model routes and rejects other destinations", () => {
  assert.equal(
    allowedTarget("https://api.x.ai/v1/responses").hostname,
    "api.x.ai",
  );
  assert.equal(
    allowedTarget("http://localhost:11434/v1/chat/completions").port,
    "11434",
  );
  for (const target of [
    "https://example.com/v1/responses",
    "http://169.254.169.254/v1/models",
    "http://127.0.0.1:22/v1/models",
    "https://api.x.ai/admin",
    "https://name:secret@api.x.ai/v1/models",
  ])
    assert.throws(() => allowedTarget(target));
});
test("local connector refuses cross-origin and unauthenticated requests", async () => {
  for (const headers of [
    { host: "127.0.0.1:4173", origin: "https://other.example" },
    { host: "127.0.0.1:4173" },
  ]) {
    let status;
    const response = { writeHead: (code) => (status = code), end: () => {} };
    assert.equal(
      await relay(
        { url: "/api/relay", method: "POST", headers },
        response,
        "http://127.0.0.1:4173",
      ),
      true,
    );
    assert.equal(status, 403);
  }
});
test("all text protocols parse Unicode SSE chunks and withhold truncated output", async () => {
  const original = globalThis.fetch;
  try {
    for (const [mode, events, invalid] of [
      [
        "chat",
        [
          { choices: [{ delta: { content: "雨中的车站。" } }] },
          { choices: [{ finish_reason: "stop" }] },
        ],
        { choices: [{ finish_reason: "length" }] },
      ],
      [
        "anthropic",
        [
          { type: "content_block_delta", delta: { text: "雨中的车站。" } },
          { type: "message_stop" },
        ],
        { type: "message_delta", delta: { stop_reason: "max_tokens" } },
      ],
      [
        "gemini",
        [
          {
            candidates: [
              {
                content: { parts: [{ text: "雨中的车站。" }] },
                finishReason: "STOP",
              },
            ],
          },
        ],
        { candidates: [{ finishReason: "MAX_TOKENS" }] },
      ],
    ]) {
      const run = async (frames) => {
        const bytes = new TextEncoder().encode(
          frames.map((e) => "data: " + JSON.stringify(e) + "\n\n").join(""),
        );
        globalThis.fetch = async () =>
          new Response(
            new ReadableStream({
              start(c) {
                for (let i = 0; i < bytes.length; i += 7)
                  c.enqueue(bytes.slice(i, i + 7));
                c.close();
              },
            }),
          );
        return generate(
          { url: "https://api.example/v1", mode, model: "test" },
          "key",
          "task",
          new AbortController().signal,
          () => {},
        );
      };
      assert.equal(await run(events), "雨中的车站。");
      await assert.rejects(run([events[0], invalid]));
    }
  } finally {
    globalThis.fetch = original;
  }
});

import { checkLedger, ledgerExport, bundle } from "../public/logic.mjs";
import { readFileSync } from "node:fs";
const workflows = JSON.parse(
  readFileSync(new URL("../../workflows.json", import.meta.url)),
);
const row = (...values) => ({ status: "confirmed", values });
const ledgerCases = [
  [
    1,
    {
      events: [
        { id: "a", ...row("投票", "8", "10") },
        { id: "b", ...row("就职", "9", "11", "", "", "a") },
      ],
    },
    "Predecessor",
  ],
  [2, { knowledge: [row("暗号", "", "", "8", "4")] }, "discovery"],
  [3, { events: [{ id: "a", ...row("工作", "17", "14") }] }, "End precedes"],
  [
    4,
    {
      events: [
        { id: "a", ...row("港", "10", "12", "小满", "港口") },
        { id: "b", ...row("山", "11", "13", "小满", "山顶") },
      ],
    },
    "Location conflict",
  ],
  [5, { numbers: [row("印章", "", "3", "-1", "5", "枚")] }, "Balance mismatch"],
  [
    16,
    {
      seeds: [row("盒", "", "", "", "2", "")],
      chapters: Array(3).fill({ text: "" }),
    },
    "overdue",
  ],
  [17, { seeds: [row("戒指", "", "", "7", "", "3")] }, "Early reveal"],
  [
    20,
    {
      seeds: [row("遗嘱", "", "", "9", "9", "")],
      chapters: Array(3).fill({ text: "" }),
    },
    "",
  ],
  [24, { numbers: [row("欠款", "", "9", "-2", "7", "元")] }, ""],
  [
    30,
    {
      numbers: [
        { status: "suggestion", values: ["旧账", "", "3", "0", "17", "元"] },
      ],
    },
    "",
  ],
  [32, { numbers: [row("面粉", "", "1000", "-200", "800", "克")] }, ""],
];
for (const [id, patch, expected] of ledgerCases)
  test("benchmark structured case " + id, () => {
    const issues = diagnose({ ...newProject(), ...patch });
    if (expected)
      assert(
        issues.some((x) => x.includes(expected)),
        JSON.stringify(issues),
      );
    else assert.deepEqual(issues, []);
  });
test("ledger files, cyclic dependencies and article routing", () => {
  const p = newProject();
  p.turns = [row("旧雨伞", "真相")];
  assert.match(ledgerExport(p, workflows.tables, true), /旧雨伞/);
  assert.deepEqual(
    JSON.parse(ledgerExport(p, workflows.tables)).turns,
    p.turns,
  );
  p.events = ["a", "b"].map((id, i) => ({
    id,
    ...row(id, "", "", "", "", i ? "a" : "b"),
  }));
  assert.match(checkLedger(p).join(" "), /cycle/);
  assert.match(
    bundle(
      {
        workflows,
        skills: [{ name: "narrative-logic", content: "logic-body" }],
        references: {},
      },
      "article",
      "",
      false,
    ),
    /logic-body/,
  );
});
test("bundle resolves nested creative-knowledge refs and topic scoping", () => {
  const registry = {
    workflows,
    skills: [
      {
        name: "profession",
        content:
          "see [IDX](../../references/creative-knowledge/INDEX.md) for info",
      },
    ],
    references: {
      "profession-index.md": "idx-base",
      "creative-knowledge/INDEX.md": "ck-index",
      "creative-knowledge/retrieval/protocol.md": "ck-protocol",
      "creative-knowledge/sources/cn/occupation.md": "cn-occ-doc",
      "creative-knowledge/sources/intl/korea.md": "kr-occ-doc",
      "creative-knowledge/schemas/occupation-card.md": "occ-card-doc",
    },
  };
  const out = bundle(registry, "profession", "中国冷门职业 宠物殡葬师", true);
  assert.match(out, /ck-index/);
  assert.match(out, /ck-protocol/);
  assert.match(out, /cn-occ-doc/);
  assert.doesNotMatch(out, /kr-occ-doc/);
});
