import { test } from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { IDBFactory } from "fake-indexeddb";
import {
  createVault,
  createDeviceVault,
  openDeviceVault,
  storage,
} from "../public/vault.mjs";
import { newProject } from "../public/story.mjs";

let visit = 0;
async function until(predicate) {
  for (let i = 0; i < 150; i++) {
    if (await predicate()) return;
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  assert.fail("Workspace action did not complete");
}
async function openPage(db, registry) {
  const page = new JSDOM("<!doctype html><html><body></body></html>", {
    url: "https://workspace.test/",
  }).window;
  // jsdom has no modal presentation; model only the open/close event contract.
  page.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  page.HTMLDialogElement.prototype.close = function () {
    this.open = false;
    this.dispatchEvent(new page.Event("close"));
  };
  page.document.body.innerHTML = '<div id="app"></div><div id="notice"></div>';
  for (const [name, value] of Object.entries({
    document: page.document,
    window: page,
    location: page.location,
    localStorage: page.localStorage,
    indexedDB: db,
    navigator: {
      language: "zh-CN",
      locks: { request: async (name, options, callback) => callback({ name }) },
    },
  }))
    Object.defineProperty(globalThis, name, {
      configurable: true,
      value,
      writable: true,
    });
  globalThis.fetch = async () =>
    new Response(
      JSON.stringify(
        registry || {
          skills: [
            "expand",
            "outline",
            "spark",
            "script",
            "english",
            "coach",
          ].map((name) => ({
            name,
            description: name,
            content: "Work on the author-requested task.",
          })),
          references: {},
        },
      ),
      { headers: { "Content-Type": "application/json" } },
    );
  await import(`../public/app.mjs?visit=${++visit}`);
  return page;
}
function submit(page, form) {
  form.dispatchEvent(
    new page.Event("submit", { bubbles: true, cancelable: true }),
  );
}

test("new workspace opens without a password, saves prose and reopens automatically", async () => {
  const db = new IDBFactory();
  const page = await openPage(db);
  assert(page.document.querySelector('[data-action="new-project"]'));
  assert.equal(page.document.querySelector('input[type="password"]'), null);
  assert.equal(page.document.querySelector('[data-action="lock"]'), null);
  page.document.querySelector('[data-action="new-project"]').click();
  page.document.querySelector("#story-title").value = "两个浏览器的测试小说";
  submit(page, page.document.querySelector("dialog form"));
  await until(() => page.document.querySelector("#manuscript"));
  const editor = page.document.querySelector("#manuscript");
  editor.value = "她打开窗，看见第七站仍在下雨。";
  editor.dispatchEvent(new page.Event("input", { bubbles: true }));
  await until(async () => {
    const record = await storage("get");
    return (
      (await openDeviceVault(record)).state.projects[0].chapters[0].text ===
      editor.value
    );
  });
  const again = await openPage(db);
  assert.equal(again.document.querySelector('input[type="password"]'), null);
  again.document.querySelector("[data-project]").click();
  await until(() => again.document.querySelector("#manuscript"));
  assert.equal(
    again.document.querySelector("#manuscript").value,
    "她打开窗，看见第七站仍在下雨。",
  );
});

test("legacy workspace stays intact after a wrong password and migrates once with the correct one", async () => {
  const db = new IDBFactory();
  Object.defineProperty(globalThis, "indexedDB", {
    configurable: true,
    value: db,
    writable: true,
  });
  const data = {
    projects: [newProject("必须保留的旧作品")],
    config: {
      provider: "deepseek",
      url: "https://api.deepseek.com/v1",
      mode: "chat",
      model: "",
      max: 4096,
    },
    savedKey: "",
  };
  const old = await createVault("original-migration-password", data);
  await storage("put", old.envelope);
  const page = await openPage(db);
  const form = page.document.querySelector("#vault-form");
  page.document.querySelector("#password").value = "incorrect";
  submit(page, form);
  await until(() => !page.document.querySelector("#vault-error").hidden);
  assert.deepEqual(await storage("get"), old.envelope);
  page.document.querySelector("#password").value =
    "original-migration-password";
  submit(page, form);
  await until(() => page.document.querySelector('[data-action="new-project"]'));
  const local = await storage("get");
  assert.equal(local.version, 2);
  assert.equal(
    (await openDeviceVault(local)).state.projects[0].title,
    "必须保留的旧作品",
  );
  assert.deepEqual(
    await storage("get", undefined, "legacy-backup"),
    old.envelope,
  );
  const again = await openPage(db);
  assert.equal(again.document.querySelector("#password"), null);
});

test("prompt preview excludes other projects and stored keys, and treats titles as text", async () => {
  const db = new IDBFactory();
  Object.defineProperty(globalThis, "indexedDB", {
    configurable: true,
    value: db,
    writable: true,
  });
  const first = newProject("<img src=x onerror=alert(1)>");
  first.brief = "Current story only";
  first.people = [
    {
      id: crypto.randomUUID(),
      values: ["Alice", "", "current-goal", "", "", "", "", "", ""],
      status: "confirmed",
      locked: false,
    },
  ];
  const second = newProject("Private second project");
  second.brief = "OTHER-PROJECT-SECRET";
  const local = await createDeviceVault({
    projects: [first, second],
    config: {
      provider: "deepseek",
      url: "https://api.deepseek.com/v1",
      mode: "chat",
      model: "dummy",
      max: 4096,
    },
    savedKey: "DO-NOT-SEND-THIS-KEY",
  });
  await storage("put", local.envelope);
  const page = await openPage(db);
  assert.equal(page.document.querySelector('img[src="x"]'), null);
  page.document.querySelector(`[data-project="${first.id}"]`).click();
  await until(() => page.document.querySelector('[data-action="preview"]'));
  page.document.querySelector('[data-action="preview"]').click();
  await until(() => page.document.querySelector("#prompt-preview"));
  const preview = page.document.querySelector("#prompt-preview").textContent;
  assert(preview.includes("Current story only"));
  assert(preview.includes("current-goal"));
  assert(!preview.includes("OTHER-PROJECT-SECRET"));
  assert(!preview.includes("DO-NOT-SEND-THIS-KEY"));
});

test("home entries save distinct formats, route tools and filter the project library", async () => {
  const page = await openPage(new IDBFactory());
  for (const id of [
    "long",
    "short",
    "screenplay",
    "comic",
    "english",
    "learn",
  ]) {
    page.document.querySelector(`[data-preset="${id}"]`).click();
    page.document.querySelector("#story-title").value = "Entry " + id;
    if (id === "comic") {
      assert.equal(page.document.querySelector("#story-episodes").value, "12");
      assert.equal(page.document.querySelector("#story-seconds").value, "60");
    }
    submit(page, page.document.querySelector("dialog form"));
    await until(() => !page.document.querySelector("dialog"));
    if (["screenplay", "comic"].includes(id))
      assert(page.document.querySelector('[data-action="export-srt"]'));
    const saved = (
      await openDeviceVault(await storage("get"))
    ).state.projects.at(-1);
    assert.equal(
      saved.format,
      id === "english" ? "long" : id === "learn" ? "short" : id,
    );
    assert.equal(
      saved.episodes,
      ["screenplay", "comic"].includes(id) ? (id === "comic" ? 12 : 8) : 0,
    );
    if (id === "short") assert.equal(saved.target, 12000);
    if (id === "english") {
      assert.equal(saved.language, "English");
      assert.equal(saved.market, "global");
      assert.equal(page.document.querySelector("#skill").value, "english");
    }
    if (id === "learn") {
      assert.equal(saved.coach, true);
      assert.equal(saved.mode, "deep");
      assert.equal(page.document.querySelector("#skill").value, "coach");
    }
    page.document.querySelector('[data-action="home"]').click();
    await until(() => page.document.querySelector('[data-preset="long"]'));
  }
  page.document.querySelector('[data-home-tab="library"]').click();
  await until(() =>
    page.document.querySelector('[data-format-filter="short"]'),
  );
  page.document.querySelector('[data-format-filter="short"]').click();
  await until(
    () => page.document.querySelectorAll(".project-tile").length === 2,
  );
  const search = page.document.querySelector("#search-books");
  search.value = "Entry learn";
  search.dispatchEvent(new page.Event("input", { bubbles: true }));
  assert.equal(
    [...page.document.querySelectorAll(".project-tile")].filter(
      (n) => !n.hidden,
    ).length,
    1,
  );
});

test("genre entry preserves women ensemble and no-romance as editable independent choices", async () => {
  const page = await openPage(new IDBFactory());
  page.document.querySelector('[data-genre-route="women"]').click();
  assert.equal(
    page.document.querySelector("#story-cast").value,
    "女性群像 / Women ensemble",
  );
  assert.equal(
    page.document.querySelector("#story-romance").value,
    "无CP / No romance",
  );
  page.document.querySelector("#story-format").value = "short";
  page.document
    .querySelector("#story-format")
    .dispatchEvent(new page.Event("change", { bubbles: true }));
  assert.equal(page.document.querySelector("#story-target").value, "12000");
  submit(page, page.document.querySelector("dialog form"));
  await until(() => !page.document.querySelector("dialog"));
  const saved = (await openDeviceVault(await storage("get"))).state.projects[0];
  assert.equal(saved.format, "short");
  assert(saved.genres.includes("女性群像"));
  assert.equal(saved.romance, "无CP / No romance");
});

test("adaptation copies only the selected chapter and confirmed records without altering the original", async () => {
  const db = new IDBFactory();
  Object.defineProperty(globalThis, "indexedDB", {
    configurable: true,
    value: db,
    writable: true,
  });
  const original = newProject("Original novel");
  original.romance = "无男主 / No male lead";
  original.chapters[0].text = "DO NOT COPY THE FIRST CHAPTER";
  original.chapters.push({
    id: crypto.randomUUID(),
    title: "第二章",
    volume: "第一卷",
    text: "COPY ONLY THIS CHAPTER",
    history: [],
  });
  original.people = [
    {
      id: crypto.randomUUID(),
      values: ["Confirmed character", "", "", "", "", "", "", "", ""],
      status: "confirmed",
      locked: true,
    },
    {
      id: crypto.randomUUID(),
      values: ["Unconfirmed character", "", "", "", "", "", "", "", ""],
      status: "plan",
      locked: false,
    },
  ];
  const initial = {
    projects: [original],
    config: {
      provider: "deepseek",
      url: "https://api.deepseek.com/v1",
      mode: "chat",
      model: "",
      max: 4096,
    },
    savedKey: "",
  };
  await storage("put", (await createDeviceVault(initial)).envelope);
  const page = await openPage(db);
  page.document.querySelector('[data-home-tab="adapt"]').click();
  await until(() =>
    page.document.querySelector('[data-action="adapt-project"]'),
  );
  page.document.querySelector('[data-action="adapt-project"]').click();
  page.document.querySelector("#adapt-chapter").value = original.chapters[1].id;
  submit(page, page.document.querySelector("dialog form"));
  await until(() => !page.document.querySelector("dialog"));
  const projects = (await openDeviceVault(await storage("get"))).state.projects;
  assert.equal(projects.length, 2);
  assert.deepEqual(projects[0].chapters, original.chapters);
  assert.equal(projects[1].format, "comic");
  assert.equal(projects[1].chapters.length, 1);
  assert.equal(projects[1].chapters[0].text, "COPY ONLY THIS CHAPTER");
  assert.equal(projects[1].people.length, 1);
  assert.equal(projects[1].romance, original.romance);
  assert.equal(page.document.querySelector("#include-chapter").checked, true);
  assert.equal(page.document.querySelector("#skill").value, "script");
});

test("tool directory opens a chosen tool on an explicit existing project", async () => {
  const db = new IDBFactory();
  Object.defineProperty(globalThis, "indexedDB", {
    configurable: true,
    value: db,
    writable: true,
  });
  await storage(
    "put",
    (
      await createDeviceVault({
        projects: [newProject("Learning project")],
        config: {},
        savedKey: "",
      })
    ).envelope,
  );
  const page = await openPage(db);
  page.document.querySelector('[data-home-tab="tools"]').click();
  await until(() => page.document.querySelector('[data-open-tool="coach"]'));
  page.document.querySelector('[data-open-tool="coach"]').click();
  submit(page, page.document.querySelector("dialog form"));
  await until(() => page.document.querySelector("#skill"));
  assert.equal(page.document.querySelector("#skill").value, "coach");
  assert(page.document.querySelector("#manuscript"));
  assert.equal(page.document.querySelector("dialog"), null);
});

import { readFileSync } from "node:fs";
const realRegistry = () => {
  const read = (path) =>
    readFileSync(new URL("../../" + path, import.meta.url), "utf8");
  const workflows = JSON.parse(read("workflows.json"));
  return {
    workflows,
    skills: [
      ...new Set([
        "expand",
        "coach",
        ...Object.values(workflows.routes).flatMap((r) => r.skills),
      ]),
    ].map((name) => ({
      name,
      description: name,
      content: read("skills/" + name + "/SKILL.md"),
    })),
    references: {
      "logic-chains.md": read("references/logic-chains.md"),
      "job-astronomy.md": read("references/job-astronomy.md"),
    },
  };
};

test("English toolkit filters, routes and loads scoped reference text", async () => {
  const page = await openPage(new IDBFactory(), realRegistry());
  const q = (s) => page.document.querySelector(s);
  q('[data-action="language"]').click();
  await until(() => page.document.documentElement.lang === "en");
  q('[data-home-tab="tools"]').click();
  await until(() => q("#tool-search"));
  q('[data-category="research"]').click();
  assert(q('[data-open-tool="mystery"]').hidden);
  q("#tool-search").value = "professional";
  q("#tool-search").dispatchEvent(new page.Event("input"));
  assert(!q('[data-open-tool="profession"]').hidden);
  q('[data-open-tool="profession"]').click();
  q("#story-title").value = "Research";
  submit(page, q("dialog form"));
  await until(() => q("#skill"));
  assert.equal(q("#skill").value, "profession");
  q("#task").value = "astronomy";
  q("#task").dispatchEvent(new page.Event("input"));
  q('[data-action="preview"]').click();
  await until(() => q("#prompt-preview"));
  assert.match(q("#prompt-preview").textContent, /光年是距离/);
});

test("old work can add an unconfirmed ledger row, confirm, reopen, and preview", async () => {
  const db = new IDBFactory(),
    reg = realRegistry();
  const page = await openPage(db, reg);
  const project = newProject("旧作品");
  for (const k in reg.workflows.tables) delete project[k];
  project.chapters[0].text = "旧正文";
  await storage(
    "put",
    (await createDeviceVault({ projects: [project], config: {}, savedKey: "" }))
      .envelope,
  );
  const open = await openPage(db, reg),
    q = (s) => open.document.querySelector(s);
  q("[data-project]").click();
  await until(() => q("#manuscript"));
  assert.equal(q("#manuscript").value, "旧正文");
  q('[data-view="ledger"]').click();
  await until(() => q('[data-view="turns"]'));
  q('[data-view="turns"]').click();
  await until(() => q('[data-action="add-record"]'));
  q('[data-action="add-record"]').click();
  q("#field-0").value = "暗渡旧桥";
  q("#record-status").value = "suggestion";
  submit(open, q("dialog form"));
  await until(() => q("[data-edit]"));
  q('[data-action="preview"]').click();
  await until(() => q("#prompt-preview"));
  assert(!q("#prompt-preview").textContent.includes("暗渡旧桥"));
  q("dialog").close();
  q("[data-edit]").click();
  q("#record-status").value = "confirmed";
  submit(open, q("dialog form"));
  await until(() => !q("dialog"));
  const back = await openPage(db, reg);
  back.document.querySelector("[data-project]").click();
  await until(() => back.document.querySelector("#manuscript"));
  back.document.querySelector('[data-action="preview"]').click();
  await until(() => back.document.querySelector("#prompt-preview"));
  assert.match(
    back.document.querySelector("#prompt-preview").textContent,
    /暗渡旧桥/,
  );
});
