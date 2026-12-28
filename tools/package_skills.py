"""Build one standalone archive per specialist, with local links and MIT notice."""
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]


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
            deps = list(route["refs"])
            if name == "profession":
                deps.extend("job-" + k for k in catalog["jobs"])
            for dep in deps:
                path = ROOT / "references" / (dep + ".md")
                archive.write(path, f"{name}/references/{path.name}")


if __name__ == "__main__":
    build(ROOT / "output" / "skills")
