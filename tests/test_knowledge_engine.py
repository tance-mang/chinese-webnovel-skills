"""Tests for Global Creative Knowledge & Terminology Engine (v1.1.0)."""
from io import BytesIO
import json
import os
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch
from urllib.error import URLError
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "cli"))
sys.path.insert(0, str(ROOT / "tools"))

import knowledge_lookup as kl
from logic import detect, route_prompt
from package_skills import build, install_agents


class _FakeResponse:
    def __init__(self, body):
        self._buf = BytesIO(body.encode("utf-8"))

    def read(self):
        return self._buf.read()

    def __enter__(self):
        return self

    def __exit__(self, *args):
        return False


class KnowledgeEngineTests(unittest.TestCase):
    def test_validate_sources_schemas_and_seed_cards(self):
        errors, n_sources, n_cards = kl.validate_all()
        self.assertEqual(errors, [], "\n".join(errors))
        self.assertGreaterEqual(n_sources, 35)
        self.assertGreaterEqual(n_cards, 5)

    def test_offline_routing_and_high_risk_l0_escalation(self):
        # Background medical/legal question must escalate out of L0
        res = kl.route_sources("三甲医院急诊剂量核对", role_importance="background")
        self.assertEqual(res["recommended_level"], "L1")
        self.assertTrue(res["high_risk_escalated"])
        self.assertIn("CN", res["detected_countries"])
        ids = {s["source_id"] for s in res["sources"]}
        self.assertIn("cn-nhc", ids)

        # Low-risk background job stays L0
        low = kl.route_sources("电梯里遇到的普通保洁阿姨", role_importance="background")
        self.assertEqual(low["recommended_level"], "L0")
        self.assertFalse(low["high_risk_escalated"])

        # Korea route surfaces Korean official sources
        kr = kl.route_sources("韩国财阀职场职级", country="KR", domain="occupation")
        kr_ids = {s["source_id"] for s in kr["sources"]}
        self.assertIn("kr-work24", kr_ids)
        self.assertIn("kr-kssc", kr_ids)

    def test_live_lookup_cache_retry_fallback_and_key_guard(self):
        with tempfile.TemporaryDirectory() as tmp:
            calls = []

            def fake_ok(req, timeout=10):
                calls.append(req.full_url)
                return _FakeResponse(json.dumps({
                    "results": [{"display_name": "Quantum entanglement", "publication_year": 2025, "id": "https://openalex.org/W1"}]
                }))

            first = kl.live_lookup("openalex", "quantum entanglement", cache_dir=tmp, fetcher=fake_ok)
            self.assertEqual(first["status"], "verified")
            self.assertFalse(first["cached"])
            self.assertEqual(len(calls), 1)
            # Second call hits cache without network call
            second = kl.live_lookup("openalex", "quantum entanglement", cache_dir=tmp, fetcher=fake_ok)
            self.assertTrue(second["cached"])
            self.assertEqual(len(calls), 1)

            # Failure retries bounded times and degrades gracefully
            fail_calls = []

            def fake_fail(req, timeout=10):
                fail_calls.append(1)
                raise URLError("offline")

            degraded = kl.live_lookup("crossref", "test", retries=2, cache_dir=tmp, fetcher=fake_fail)
            self.assertEqual(degraded["status"], "unverified")
            self.assertEqual(len(fail_calls), 3)
            self.assertTrue(degraded["fallback_urls"])

            # Missing ONET_API_KEY returns graceful fallback instead of crashing
            with patch.dict(os.environ, {}, clear=True):
                onet = kl.live_lookup("us-onet-api", "nurse", cache_dir=tmp, fetcher=fake_ok)
                self.assertEqual(onet["status"], "unverified")
                self.assertIn("missing_env_var", onet["reason"])

            # Non-allowlisted host is rejected
            bad_sources = [{
                "source_id": "openalex",
                "name": "Bad",
                "country": "INTL",
                "language": "en",
                "domains": ["research"],
                "authority": "B",
                "access": {"type": "api", "url": "https://openalex.org/", "api_url": "https://evil.example/api", "auth_required": False},
                "freshness": {"check_frequency": "monthly", "last_checked": "2026-12-29"},
            }]
            with patch.object(kl, "_allowed_url", return_value=False):
                blocked = kl.live_lookup("openalex", "bad", cache_dir=tmp, use_cache=False, sources=bad_sources, fetcher=fake_ok)
                self.assertEqual(blocked["reason"], "url_not_allowlisted")

            # Unknown source_id returns unverified
            unknown = kl.live_lookup("nonexistent-db", "x", cache_dir=tmp, fetcher=fake_ok)
            self.assertEqual(unknown["status"], "unverified")

    def test_topic_scoped_cli_prompt_loading(self):
        pet = route_prompt("profession", "查询中国冷门职业宠物殡葬师")
        self.assertIn("国家职业技能标准", pet)
        self.assertNotIn("사원 → 주임/대리", pet)

        gx = route_prompt("dialect", "广西桂柳话对白怎么写")
        self.assertIn("西南官话桂柳片", gx)

        cult = route_prompt("world-modeling", "搭建修仙工业化体系")
        self.assertIn("八维建模表", cult)
        self.assertEqual(detect("修仙工业化世界"), "world-modeling")

        comic = route_prompt("comic-visual", "AI漫剧医院急诊分镜")
        self.assertIn("六行漫剧转化表", comic)
        self.assertEqual(detect("AI漫剧医院急诊分镜"), "comic-visual")

        # Short ASCII 'us' must not false-trigger inside unrelated words like business
        biz = route_prompt("profession", "business")
        self.assertNotIn("Medical Examiner", biz)

    def test_packages_and_antigravity_agent_install(self):
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp) / "zips"
            build(out)
            zips = sorted(p.name for p in out.glob("*.zip"))
            self.assertEqual(len(zips), 8)
            with ZipFile(out / "profession.zip") as zp:
                names = set(zp.namelist())
                self.assertIn("profession/references/creative-knowledge/INDEX.md", names)
                self.assertIn("profession/references/creative-knowledge/sources/sources.yaml", names)
                self.assertEqual(sum("/job-" in n for n in names), 20)
            with ZipFile(out / "factcheck.zip") as zf:
                names = set(zf.namelist())
                self.assertIn("factcheck/references/creative-knowledge/retrieval/source-tiers.md", names)
                self.assertIn("factcheck/references/creative-knowledge/sources/sources.yaml", names)

            agents_dir = Path(tmp) / ".agents" / "skills"
            installed = install_agents(agents_dir, ["profession", "mystery"])
            self.assertEqual(installed, ["profession", "mystery"])
            skill_md = (agents_dir / "profession" / "SKILL.md").read_text(encoding="utf-8")
            self.assertNotIn("../../references/", skill_md)
            self.assertTrue((agents_dir / "profession" / "references" / "creative-knowledge" / "INDEX.md").is_file())
            self.assertTrue((agents_dir / "mystery" / "references" / "mystery-contracts.md").is_file())


if __name__ == "__main__":
    unittest.main()
