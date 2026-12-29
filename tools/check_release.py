"""Offline release checks. Run from the repository root after both builds."""
import json
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import unquote

import yaml

root = Path(__file__).resolve().parents[1]
errors = []


def check(ok, message):
    if not ok:
        errors.append(message)


def read(p):
    return (root / p).read_text(encoding="utf-8")


def data(p):
    return json.loads(read(p))


def anchors(text):
    found = set(re.findall(r'<a (?:id|name)="([^"]+)"', text))
    for heading in re.findall(r'^#+\s+(.+)$', text, re.M):
        slug = re.sub(r'[^\w -]', '', heading.strip().lower()).replace(' ', '-')
        found.add(slug)
    return found


def check_links(path, text):
    prose = re.sub(r'^\x60\x60\x60.*?^\x60\x60\x60[^\n]*', '', text, flags=re.M | re.S)
    for target in re.findall(r'\]\(([^)\s]+)\)', prose):
        if re.match(r'^(https?:|mailto:)', target):
            continue
        file, _, fragment = unquote(target).partition('#')
        dest = (path.parent / file).resolve() if file else path
        if not dest.is_relative_to(root) or not dest.exists():
            errors.append(f'{path.name}: missing {target}')
        elif fragment and dest.suffix == '.md':
            check(fragment.lower() in anchors(read(dest)), f'{path.name}: missing anchor {target}')


def main():
    plugin = data('.claude-plugin/plugin.json')
    market = data('.claude-plugin/marketplace.json')
    version = plugin['version']
    lock = data('web/package-lock.json')
    web = data('web/dist/skills.json')
    catalog = data('workflows.json')
    for other in [market['metadata']['version'], market['plugins'][0]['version'],
                  data('web/package.json')['version'], lock['version'],
                  lock['packages']['']['version'], web['version']]:
        check(version == other, f'Version mismatch {other}')
    check(plugin['name'] == market['plugins'][0]['name'] and plugin['license'] == 'MIT', 'Plugin identity')
    check(re.fullmatch(r'\d+\.\d+\.\d+', version), 'Expected stable version')
    check(f'[{version}]' in read('CHANGELOG.md').split('## [', 1)[0] or
          read('CHANGELOG.md').split('## [', 1)[1].startswith(version + ']'), 'Changelog')
    check('v'+version in read('web/dist/home.mjs'), 'Home version')
    check('v'+version in read('web/dist/index.html') and version in read('web/dist/sw.js'), 'Web version')
    check(web['workflows'] == catalog, 'Web workflow registry')
    skills = {p.parent.name: read(p) for p in root.glob('skills/*/SKILL.md')}
    refs_dir = root / 'references'
    refs = {p.relative_to(refs_dir).as_posix(): read(p) for p in refs_dir.rglob('*.md')}
    check(refs == web['references'], 'Web reference content')
    check(skills == {s['name']: s['content'] for s in web['skills']}, 'Web skills')
    for name, content in skills.items():
        header = yaml.safe_load(content.split('---', 2)[1])
        check(header['name'] == name and re.fullmatch('[a-z0-9-]{1,64}', name)
              and isinstance(header['description'], str) and 0 < len(header['description']) <= 1024,
              'Skill metadata: ' + name)
    for name in ['README.md', 'README.en.md']:
        text = read(name)
        for token in ['releases/tag/v'+version, f'skills-{len(skills)}-', f'references-{len(refs)}-',
                      'actions/workflows/web.yml/badge.svg', 'awesome-llm.su/badge/']:
            check(token in text, f'{name} missing {token}')
        for skill in skills:
            check('/webnovel:'+skill+'#' in text.replace('\x60','#'), f'{name} lacks {skill}')
    for route in catalog['routes'].values():
        check(all(s in skills for s in route['skills']), str(route))
        check(all(r+'.md' in refs for r in route['refs']), str(route))
    for topic, meta in catalog.get('knowledge_topics', {}).items():
        check(all(r+'.md' in refs for r in meta['refs']), f'knowledge_topics.{topic}: {meta}')
    for key in catalog['jobs']:
        check('job-'+key+'.md' in refs, key)
    # Validate creative-knowledge schemas and sources.yaml
    ck_dir = refs_dir / 'creative-knowledge'
    if ck_dir.is_dir():
        for schema_path in (ck_dir / 'schemas').glob('*.json'):
            try:
                json.loads(schema_path.read_text(encoding='utf-8'))
            except Exception as exc:
                errors.append(f'Invalid JSON schema {schema_path.name}: {exc}')
        sources_data = yaml.safe_load((ck_dir / 'sources' / 'sources.yaml').read_text(encoding='utf-8'))
        check(isinstance(sources_data, dict) and isinstance(sources_data.get('sources'), list), 'Invalid sources.yaml')
        sids = set()
        for src in (sources_data or {}).get('sources', []):
            sid = src.get('source_id', '')
            check(bool(re.fullmatch(r'[a-z0-9-]+', sid)) and sid not in sids, f'Bad/duplicate source_id: {sid}')
            sids.add(sid)
            check(src.get('authority') in ('A', 'B', 'C'), f'{sid}: invalid authority')
            check(bool(re.match(r'^https?://', (src.get('access') or {}).get('url', ''))), f'{sid}: invalid url')
            check(bool(re.fullmatch(r'\d{4}-\d{2}-\d{2}', str((src.get('freshness') or {}).get('last_checked', '')))), f'{sid}: invalid last_checked')
    for k, (_, _, fields) in catalog['tables'].items():
        check(data('templates/logic.json')[k][0]['values'] == fields, k)
    files = subprocess.check_output(['git', 'ls-files', '-co', '--exclude-standard', '-z'], cwd=root)
    for name in files.decode('utf-8').split('\0'):
        if not name:
            continue
        path = root / name
        check(not re.search(r'(^|/)(\.env($|\.)|config\.json$|.*\.key$|.*backup.*\.json$|node_modules/|书稿/)', name), 'Private path: '+name)
        if path.suffix.lower() in {'.png', '.jpg', '.zip', '.docx'}:
            continue
        text = read(path)
        check(not re.search(r'(?:gh[pousr]_|github_pat_|sk-(?:proj-)?|xai-)[a-zA-Z0-9_-]{28,}|-----BEGIN [A-Z ]*PRIVATE KEY-----', text),
              'Possible credential in '+name)
        if path.suffix == '.md':
            check_links(path, text)
    if errors:
        sys.exit('\n'.join(errors))
    print(f'v{version}: {len(skills)} skills, {len(refs)} references, metadata, links and credential checks OK')


if __name__ == '__main__':
    main()
