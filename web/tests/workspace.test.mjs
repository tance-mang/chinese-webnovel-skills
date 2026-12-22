import { test } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";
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
async function openPage(db) {
  const page = new Window({ url: "https://workspace.test/" });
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
      JSON.stringify({
        skills: [
          {
            name: "expand",
            description: "Expand",
            content: "Write the requested passage.",
          },
        ],
        references: {},
      }),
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
