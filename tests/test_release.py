import json
from pathlib import Path
import sys
import tempfile
import unittest
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'cli'))
sys.path.insert(0, str(ROOT / 'tools'))
from logic import detect, ROUTES, route_prompt
from package_skills import build
from benchmark import CASES, blind


class StableTests(unittest.TestCase):
    def test_all_routes_and_scoped_material(self):
        for route, meta in ROUTES.items():
            self.assertEqual(detect(meta['keywords'][0]), route)
            self.assertEqual(detect('/'+route+' test'), route)
            content = route_prompt(route, '天文学')
            for skill in meta['skills']:
                self.assertIn('name: '+skill+'\n', content)
        self.assertNotIn('门诊核对', route_prompt('profession', '天文学'))
        self.assertIn('光年是距离', route_prompt('profession', '天文学'))
        self.assertIsNone(detect('只翻译“强逻辑”'))

    def test_case_dispatch(self):
        self.assertEqual(len(set(c['input'] for c in CASES)), len(CASES))
        self.assertGreaterEqual(len(CASES), 30)
        for c in CASES:
            name = detect('/'+c['route']+' '+c['input'])
            self.assertEqual(name, c['route'])
            self.assertIn(ROUTES[name]['goal'], route_prompt(name, c['input']))

    def test_packages(self):
        with tempfile.TemporaryDirectory() as temp:
            build(Path(temp))
            archives = list(Path(temp).glob('*.zip'))
            self.assertEqual(len(archives), 8)
            for p in archives:
                with ZipFile(p) as z:
                    text = z.read(p.stem+'/SKILL.md').decode()
                    self.assertNotIn('../../references', text)
                    for ref in ROUTES[p.stem]['refs']:
                        self.assertGreater(len(z.read(p.stem+'/references/'+ref+'.md')), 100)
                    if p.stem == 'profession':
                        self.assertEqual(sum('/job-' in k for k in z.namelist()), 20)

    def test_blind_copies(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            for arm in ['none', 'old', 'v1']:
                (root/f'01-{arm}.txt').write_text(arm)
            blind(root, root/'review')
            key = json.loads((root/'key-review.json').read_text())
            self.assertEqual(len(key), 3)
            for label, source in key.items():
                self.assertEqual((root/'review'/(label+'.txt')).read_bytes(), (root/source).read_bytes())
