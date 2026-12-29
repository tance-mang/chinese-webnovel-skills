"""Build one standalone archive per specialist, or install into .agents/skills/."""
import argparse
import json
from pathlib import Path
import re
import shutil
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
REFS_DIR = ROOT / "references"


def _skill_deps(name, catalog):
    route = catalog["routes"].get(name)
    files = []
    seen = set()

    def add_path(p):
        if p.is_file() and p not in seen:
            seen.add(p)
            files.append(p)

    if route:
        for dep in route["refs"]:
            add_path(REFS_DIR / f"{dep}.md")
    if name == "profession":
        for k in catalog["jobs"]:
            add_path(REFS_DIR / f"job-{k}.md")
        ck_dir = REFS_DIR / "creative-knowledge"
        for p in sorted(ck_dir.rglob("*")):
            if p.suffix.lower() in {".md", ".yaml", ".json"}:
                add_path(p)
    elif name == "factcheck":
        ck_dir = REFS_DIR / "creative-knowledge"
        add_path(ck_dir / "INDEX.md")
        for p in sorted((ck_dir / "retrieval").glob("*.md")):
            add_path(p)
        add_path(ck_dir / "schemas" / "source-record.schema.json")
        add_path(ck_dir / "sources" / "sources.yaml")
    else:
        # Also pull direct ../../references/... links from SKILL.md
        skill_text = (ROOT / "skills" / name / "SKILL.md").read_text(encoding="utf-8")
        for match in re.findall(r"\.\./\.\./references/([a-zA-Z0-9_./-]+\.(?:md|yaml|json))", skill_text):
            add_path(REFS_DIR / match)
    return files


def build(target):
    catalog = json.loads((ROOT / "workflows.json").read_text(encoding="utf-8"))
    target.mkdir(parents=True, exist_ok=True)
    for name, route in catalog["routes"].items():
        if name != route["skills"][0]:
            continue
        text = (ROOT / "skills" / name / "SKILL.md").read_text(encoding="utf-8")
        with ZipFile(target / f"{name}.zip", "w", compression=ZIP_DEFLATED) as archive:
            archive.writestr(f"{name}/SKILL.md", text.replace("../../references/", "references/"))
            archive.write(ROOT / "LICENSE", f"{name}/LICENSE")
            for path in _skill_deps(name, catalog):
                rel = path.relative_to(REFS_DIR).as_posix()
                archive.write(path, f"{name}/references/{rel}")


def install_agents(dest_dir, skills=None):
    """Install selected skills (or all 47) into an Agent skills directory like .agents/skills."""
    catalog = json.loads((ROOT / "workflows.json").read_text(encoding="utf-8"))
    all_skills = sorted(p.parent.name for p in (ROOT / "skills").glob("*/SKILL.md"))
    selected = all_skills if not skills else [s.strip() for s in skills if s.strip()]
    unknown = [s for s in selected if s not in all_skills]
    if unknown:
        raise ValueError(f"Unknown skills: {', '.join(unknown)}")
    dest_dir = Path(dest_dir)
    dest_dir.mkdir(parents=True, exist_ok=True)
    for name in selected:
        skill_root = dest_dir / name
        if skill_root.exists():
            shutil.rmtree(skill_root)
        skill_root.mkdir(parents=True, exist_ok=True)
        text = (ROOT / "skills" / name / "SKILL.md").read_text(encoding="utf-8")
        (skill_root / "SKILL.md").write_text(
            text.replace("../../references/", "references/"),
            encoding="utf-8",
        )
        shutil.copy2(ROOT / "LICENSE", skill_root / "LICENSE")
        for path in _skill_deps(name, catalog):
            rel = path.relative_to(REFS_DIR)
            target_path = skill_root / "references" / rel
            target_path.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(path, target_path)
    return selected


def main():
    parser = argparse.ArgumentParser(description="Package standalone skill ZIPs or install into .agents/skills/")
    parser.add_argument("--output", type=Path, default=ROOT / "output" / "skills")
    parser.add_argument("--install-agents", type=Path, help="Install skills into target directory (e.g. .agents/skills)")
    parser.add_argument("--skills", type=str, help="Comma-separated skill names for --install-agents")
    parser.add_argument("--all", action="store_true", help="Install all 47 skills with --install-agents")
    args = parser.parse_args()
    if args.install_agents:
        if args.all or not args.skills:
            selected = install_agents(args.install_agents)
        else:
            selected = install_agents(args.install_agents, args.skills.split(","))
        print(f"[OK] Installed {len(selected)} skills into {args.install_agents}")
    else:
        build(args.output)
        print(f"[OK] Built 8 standalone skill ZIPs in {args.output}")


if __name__ == "__main__":
    main()
