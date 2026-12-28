"""Offline matched prompts, blinded reading copies and separate answer key."""
import argparse
import json
from pathlib import Path
import random
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'cli'))
from logic import route_prompt

BASE = "d5eb3d0549c492a4f12b9de79f728c558a0f58b2"
CASES = json.loads((ROOT / "tests/cases.json").read_text(encoding="utf-8"))


def prepare(dest):
    old = subprocess.check_output(["git", "show", BASE + ":exports/instructions.md"], cwd=ROOT).decode()
    new = (ROOT / "exports/instructions.md").read_text(encoding="utf-8")
    dest.mkdir(parents=True, exist_ok=False)
    for c in CASES:
        for arm, system in [("none", ""), ("old", old), ("v1", new + "\n" + route_prompt(c["route"], c["input"]))]:
            p = dest / f"{c['id']:02}-{arm}.json"
            p.write_text(json.dumps(dict(system=system, user=c["input"]), ensure_ascii=False), encoding="utf-8")


def blind(src, dest):
    dest.mkdir(parents=True, exist_ok=False)
    key = {}
    for c in CASES:
        files = [src / f"{c['id']:02}-{a}.txt" for a in ("none", "old", "v1")]
        if not all(p.exists() and p.stat().st_size for p in files):
            continue
        random.SystemRandom().shuffle(files)
        for letter, p in zip("ABC", files):
            label = f"{c['id']:02}-{letter}"
            (dest / (label + ".txt")).write_bytes(p.read_bytes())
            key[label] = p.name
    if not key:
        raise ValueError("No complete three-way responses")
    with (src / ("key-" + dest.name + ".json")).open("x", encoding="utf-8") as out:
        json.dump(key, out)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("output", type=Path)
    parser.add_argument("--blind", type=Path)
    args = parser.parse_args()
    if args.blind:
        blind(args.blind, args.output)
    else:
        prepare(args.output)
