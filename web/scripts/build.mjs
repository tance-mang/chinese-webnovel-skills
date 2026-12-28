import { mkdir, readdir, readFile, writeFile, cp } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repo = path.dirname(root);
const workflows = JSON.parse(
  await readFile(path.join(repo, "workflows.json"), "utf8"),
);
const { version } = JSON.parse(
  await readFile(path.join(root, "package.json"), "utf8"),
);
const skills = [];
for (const name of (await readdir(path.join(repo, "skills"))).sort()) {
  const content = await readFile(
    path.join(repo, "skills", name, "SKILL.md"),
    "utf8",
  );
  const description = content.match(/^description:\s*(.+)$/m)?.[1] || name;
  skills.push({ name, description, content });
}
const references = {};
for (const name of await readdir(path.join(repo, "references"))) {
  if (name.endsWith(".md"))
    references[name] = await readFile(
      path.join(repo, "references", name),
      "utf8",
    );
}
await mkdir(path.join(root, "public"), { recursive: true });
await writeFile(
  path.join(root, "public", "skills.json"),
  JSON.stringify({ skills, references, workflows, version }),
);
await mkdir(path.join(root, "dist"), { recursive: true });
await cp(path.join(root, "public"), path.join(root, "dist"), {
  recursive: true,
});
console.log(
  `Built static app with ${skills.length} skills and ${Object.keys(references).length} references.`,
);
