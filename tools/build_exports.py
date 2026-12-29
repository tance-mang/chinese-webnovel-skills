# -*- coding: utf-8 -*-
"""
把 skills/ + references/ 编译成跨模型可用的导出文件。
用法：python tools/build_exports.py
产出（exports/）：
  - knowledge-skills.md       所有技能工作流（上传为各家 AI 的知识库文件）
  - knowledge-references.md   所有知识库（上传为各家 AI 的知识库文件）
  - instructions.md           通用指令（手写，已存在则不覆盖，见 SETUP.md）
源不变，导出随时重建，保证各模型版本与 Claude 版同步。
"""
import os, re, glob, json

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def read(p):
    with open(p, encoding='utf-8') as f:
        return f.read()

def export_links(text, source):
    """Keep local Markdown file links working after moving text into exports/."""
    def replace(match):
        label, target = match.groups()
        path, marker, fragment = target.partition('#')
        if not path or ':' in path or path.startswith('/'):
            return match.group(0)
        resolved = os.path.normpath(os.path.join(os.path.dirname(source), path))
        if not os.path.isfile(resolved):
            return match.group(0)
        relative = os.path.relpath(resolved, os.path.join(ROOT, 'exports')).replace(os.sep, '/')
        return f'[{label}]({relative}{marker}{fragment})'

    return re.sub(r'\[([^\]\n]+)\]\(([^)\s]+)\)', replace, text)

def strip_frontmatter(text):
    m = re.match(r'^---\s*\n(.*?)\n---\s*\n(.*)$', text, re.S)
    if not m:
        return None, None, text
    fm = m.group(1)
    name = re.search(r'name:\s*(\S+)', fm)
    desc = re.search(r'description:\s*(.+)', fm)
    return (name.group(1) if name else None,
            desc.group(1).strip() if desc else None,
            m.group(2).strip())

def version():
    return json.loads(read(os.path.join(ROOT, '.claude-plugin', 'plugin.json')))['version']


def build_skills():
    out = [f"# 网文工坊 v{version()} · 技能工作流合集（知识库）\n",
           "> 本文件由 tools/build_exports.py 自动生成。每个技能=一段写作工作流。\n",
           "> 用户描述需求或点名技能时，按对应技能的工作流执行。\n"]
    files = sorted(glob.glob(os.path.join(ROOT, 'skills', '*', 'SKILL.md')))
    for f in files:
        name, desc, body = strip_frontmatter(read(f))
        out.append(f"\n\n{'='*60}\n## 技能：{name}\n**触发场景**：{desc}\n\n{export_links(body, f)}")
    return '\n'.join(out), len(files)

def ref_files():
    from pathlib import Path
    refs_dir = Path(ROOT) / 'references'
    return sorted(refs_dir.rglob('*.md'), key=lambda p: p.relative_to(refs_dir).as_posix())


def build_references():
    from pathlib import Path
    refs_dir = Path(ROOT) / 'references'
    out = [f"# 网文工坊 v{version()} · 知识库合集\n",
           "> 本文件由 tools/build_exports.py 自动生成。供各技能调用的网文 know-how。\n"]
    files = ref_files()
    for f in files:
        out.append(f"\n\n{'='*60}\n{export_links(read(str(f)), str(f))}")
    return '\n'.join(out), len(files)

def main():
    skills_md, nskills = build_skills()
    refs_md, nrefs = build_references()
    outdir = os.path.join(ROOT, 'exports')
    os.makedirs(outdir, exist_ok=True)
    with open(os.path.join(outdir, 'knowledge-skills.md'), 'w', encoding='utf-8') as f:
        f.write(skills_md)
    with open(os.path.join(outdir, 'knowledge-references.md'), 'w', encoding='utf-8') as f:
        f.write(refs_md)
    from pathlib import Path
    root = Path(ROOT)
    refs_dir = root / 'references'
    refs = ref_files()
    skills = sorted((root / 'skills').glob('*/SKILL.md'))
    lines = [f"# WebNovel Studio v{version()}\n", f"{nskills} skills · {nrefs} references\n", "## Skills\n"]
    for path in skills:
        name, desc, _ = strip_frontmatter(read(path))
        lines.append(f"- [{name}](../skills/{name}/SKILL.md) · {desc}")
    lines.append("\n## References\n")
    for path in refs:
        rel = path.relative_to(refs_dir).as_posix()
        stem = rel[:-3] if rel.endswith('.md') else path.stem
        title = next((l[2:] for l in read(path).splitlines() if l.startswith('# ')), path.stem)
        lines.append(f"- [{stem}](../references/{rel}) · {title}")
    (root / 'exports' / 'catalog.md').write_text('\n'.join(lines)+'\n', encoding='utf-8')
    # 版本号
    try:
        ver = json.load(open(os.path.join(ROOT, '.claude-plugin', 'plugin.json'), encoding='utf-8')).get('version', '?')
    except Exception:
        ver = '?'
    print(f"[OK] 导出完成 v{ver}: {nskills} 技能 + {nrefs} 知识库")
    print(f"  -> exports/knowledge-skills.md")
    print(f"  -> exports/knowledge-references.md")
    print("  指令文件 exports/instructions.md 为手写，未覆盖。")

if __name__ == '__main__':
    main()

