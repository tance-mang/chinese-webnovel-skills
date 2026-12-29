#!/usr/bin/env python3
"""Offline source router, card validator, and opt-in live API helper for creative knowledge."""
import argparse
from datetime import datetime, timezone
import hashlib
import json
import os
from pathlib import Path
import re
import sys
import time
from urllib.error import HTTPError, URLError
from urllib.parse import quote, urlencode, urlparse
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET

import yaml

ROOT = Path(__file__).resolve().parents[1]
CK_DIR = ROOT / "references" / "creative-knowledge"
SOURCES_PATH = CK_DIR / "sources" / "sources.yaml"
SCHEMAS_DIR = CK_DIR / "schemas"
CARDS_DIR = CK_DIR / "cards"
CACHE_DIR = ROOT / ".cache" / "knowledge_lookup"

HIGH_RISK_SIGNALS = (
    "医疗", "医院", "医生", "急诊", "剂量", "处方", "法律", "刑法", "民法", "诉讼",
    "刑期", "证书", "资质", "标准号", "安全", "监管", "工程", "辐射", "法规", "政策",
    "工资", "薪资", "数字", "费用", "medical", "legal", "dose", "statute", "safety",
)

SUPPORTED_LIVE_APIS = {"openalex", "crossref", "arxiv", "eu-esco", "us-onet-api"}

DOMAIN_HINTS = {
    "occupation": ("职业", "工作", "岗位", "冷门", "职级", "职责", "殡葬", "法医", "急诊", "医生", "律师"),
    "education": ("大学", "本科", "专业", "课程", "大一", "大二", "大三", "大四", "培养方案", "学科"),
    "terminology": ("术语", "名词", "概念", "公式", "定义", "量子", "化学", "物理", "单位", "量纲"),
    "research": ("论文", "文献", "doi", "预印本", "综述", "研究", "arxiv"),
    "law": ("法律", "诉讼", "法院", "检察", "公安", "刑期", "法条", "制度"),
    "medicine": ("医疗", "医院", "医学", "急诊", "护理", "临床", "药学", "病"),
    "dialect": ("方言", "桂柳", "白话", "粤语", "壮语", "语层", "敬语", "口音"),
}

COUNTRY_HINTS = {
    "CN": ("中国", "国内", "中文", "三甲", "教育部", "人社部", "广西", "桂柳", "宠物殡葬", "生物医学工程"),
    "US": ("美国", "美剧", "o*net", "bls", "法医病理", "medical examiner", "coroner"),
    "KR": ("韩国", "韩企", "财阀", "keco", "ksco", "work24", "科长", "部长"),
    "JP": ("日本", "日企", "job tag", "稟議", "係長", "取締役"),
    "EU": ("欧盟", "欧洲", "esco"),
    "DE": ("德国", "ausbildung", "berufenet"),
    "FR": ("法国", "france travail"),
    "UK": ("英国", "nhs", "barrister", "solicitor"),
    "CA": ("加拿大", "noc", "teer"),
    "AU": ("澳大利亚", "澳洲"),
    "SG": ("新加坡", "skillsfuture"),
    "HK": ("香港", "hkqf"),
    "TW": ("台湾", "taiwanjobs"),
}


def load_sources(path=SOURCES_PATH):
    data = yaml.safe_load(Path(path).read_text(encoding="utf-8"))
    if not isinstance(data, dict) or not isinstance(data.get("sources"), list):
        raise ValueError("sources.yaml must be a mapping with a 'sources' list")
    return data["sources"]


def parse_frontmatter(path):
    text = Path(path).read_text(encoding="utf-8")
    if not text.startswith("---\n"):
        raise ValueError(f"{path}: missing YAML frontmatter")
    parts = text.split("---", 2)
    if len(parts) < 3:
        raise ValueError(f"{path}: unclosed YAML frontmatter")
    meta = yaml.safe_load(parts[1])
    if not isinstance(meta, dict):
        raise ValueError(f"{path}: frontmatter must be a mapping")
    return meta


def validate_all(sources_path=SOURCES_PATH, schemas_dir=SCHEMAS_DIR, cards_dir=CARDS_DIR):
    errors = []
    # 1. JSON Schemas parse cleanly
    term_schema_path = Path(schemas_dir) / "term-card.schema.json"
    source_schema_path = Path(schemas_dir) / "source-record.schema.json"
    for schema_file in sorted(Path(schemas_dir).glob("*.json")):
        try:
            json.loads(schema_file.read_text(encoding="utf-8"))
        except Exception as exc:
            errors.append(f"Invalid JSON schema {schema_file.name}: {exc}")
    term_schema = json.loads(term_schema_path.read_text(encoding="utf-8")) if term_schema_path.is_file() else {}
    # 2. sources.yaml validation
    sources = load_sources(sources_path)
    seen_ids = set()
    iso_date = re.compile(r"^\d{4}-\d{2}-\d{2}$")
    for s in sources:
        sid = s.get("source_id", "")
        if not re.fullmatch(r"[a-z0-9-]+", sid):
            errors.append(f"Invalid source_id: {sid!r}")
        if sid in seen_ids:
            errors.append(f"Duplicate source_id: {sid}")
        seen_ids.add(sid)
        if s.get("authority") not in ("A", "B", "C"):
            errors.append(f"{sid}: authority must be A/B/C")
        access = s.get("access") or {}
        url = access.get("url", "")
        if not re.match(r"^https?://", url):
            errors.append(f"{sid}: invalid url {url!r}")
        api_url = access.get("api_url")
        if api_url and not api_url.startswith("https://"):
            errors.append(f"{sid}: api_url must use https://")
        checked = (s.get("freshness") or {}).get("last_checked", "")
        if not iso_date.match(str(checked)):
            errors.append(f"{sid}: invalid last_checked {checked!r}")
        for fb in s.get("fallback") or []:
            if not re.match(r"^https?://", fb):
                errors.append(f"{sid}: invalid fallback url {fb!r}")
    # 3. cards validation
    required_keys = term_schema.get("required", [])
    props = term_schema.get("properties", {})
    card_ids = set()
    for card_path in sorted(Path(cards_dir).rglob("*.md")):
        try:
            meta = parse_frontmatter(card_path)
        except Exception as exc:
            errors.append(str(exc))
            continue
        cid = meta.get("id", card_path.name)
        if cid in card_ids:
            errors.append(f"Duplicate card id: {cid}")
        card_ids.add(cid)
        for key in required_keys:
            if key not in meta:
                errors.append(f"{card_path.name}: missing required field '{key}'")
        for enum_field in ("card_type", "status", "level", "confidence", "author_approval", "archive_scope"):
            allowed = props.get(enum_field, {}).get("enum")
            if allowed and meta.get(enum_field) not in allowed:
                errors.append(f"{card_path.name}: invalid {enum_field}={meta.get(enum_field)!r}")
        if meta.get("status") == "fictional" and meta.get("archive_scope") != "project_only":
            errors.append(f"{card_path.name}: fictional card must use archive_scope=project_only")
        for src in meta.get("sources") or []:
            if not isinstance(src, dict):
                errors.append(f"{card_path.name}: source item must be a mapping")
                continue
            if src.get("authority") not in ("A", "B", "C", "D"):
                errors.append(f"{card_path.name}: invalid source authority {src.get('authority')!r}")
            if not iso_date.match(str(src.get("checked_at", ""))):
                errors.append(f"{card_path.name}: invalid source checked_at {src.get('checked_at')!r}")
            if src.get("url") and not re.match(r"^https?://", src["url"]):
                errors.append(f"{card_path.name}: invalid source url {src['url']!r}")
    return errors, len(sources), len(card_ids)


def recommend_level(query, role_importance="supporting"):
    base_map = {
        "background": "L0",
        "supporting": "L1",
        "lead": "L2",
        "core": "L3",
    }
    level = base_map.get(role_importance, "L1")
    lowered = query.lower()
    escalated = False
    reason = f"基于角色重要性 {role_importance} 建议 {level}"
    if level == "L0" and any(sig in lowered for sig in HIGH_RISK_SIGNALS):
        level = "L1"
        escalated = True
        reason = "检测到高风险领域（医疗/法律/安全/法规/具体数字/证书等），L0 自动提升至 L1，不可跳过核查"
    return level, escalated, reason


def route_sources(query, country=None, domain=None, role_importance="supporting", sources=None):
    sources = sources if sources is not None else load_sources()
    lowered = query.lower()
    detected_countries = set()
    if country:
        detected_countries.add(country.upper())
    else:
        for code, hints in COUNTRY_HINTS.items():
            if any(h in lowered for h in hints):
                detected_countries.add(code)
    detected_domains = set()
    if domain:
        detected_domains.add(domain.lower())
    else:
        for dom, hints in DOMAIN_HINTS.items():
            if any(h in lowered for h in hints):
                detected_domains.add(dom)
    scored = []
    for s in sources:
        score = 0
        if s["country"] in detected_countries:
            score += 6
        elif s["country"] == "INTL":
            score += 2
        if detected_domains and any(d in detected_domains for d in s["domains"]):
            score += 4
        if s["authority"] == "A":
            score += 2
        elif s["authority"] == "B":
            score += 1
        if score >= 4 or (not detected_countries and not detected_domains and s["authority"] == "A"):
            scored.append((score, s))
    scored.sort(key=lambda pair: (-pair[0], pair[1]["source_id"]))
    level, escalated, level_reason = recommend_level(query, role_importance)
    selected = []
    for _, s in scored[:8]:
        tmpl = s.get("query_template")
        selected.append({
            "source_id": s["source_id"],
            "name": s["name"],
            "country": s["country"],
            "authority": s["authority"],
            "url": s["access"]["url"],
            "api_url": s["access"].get("api_url"),
            "auth_required": s["access"]["auth_required"],
            "env_var": s["access"].get("env_var"),
            "license_notes": s["access"].get("license_notes", ""),
            "last_checked": s["freshness"]["last_checked"],
            "search_query": tmpl.format(term=query) if tmpl else None,
        })
    return {
        "query": query,
        "recommended_level": level,
        "high_risk_escalated": escalated,
        "level_reason": level_reason,
        "detected_countries": sorted(detected_countries),
        "detected_domains": sorted(detected_domains),
        "sources": selected,
        "fallback_chain": [
            "1. 换关键词（标准名/旧称/外文原名/上位类）",
            "2. 换来源（部门法规/高校课程/专业学会）",
            "3. 拆分复合职业为相邻模块",
            "4. 降低确定性并标待核实",
            "5. 经作者确认后转为 status: fictional",
            "6. 记录检索词与失败原因，严禁编造网址或证书",
        ],
    }


def _cache_key(source_id, term):
    digest = hashlib.sha256(f"{source_id}\0{term.strip()}".encode("utf-8")).hexdigest()[:24]
    return CACHE_DIR / f"{source_id}-{digest}.json"


def _allowed_url(source, url):
    parsed = urlparse(url)
    if parsed.scheme != "https":
        return False
    allowed_hosts = set()
    for candidate in (source["access"].get("api_url"), source["access"].get("url")):
        if candidate:
            host = urlparse(candidate).hostname
            if host:
                allowed_hosts.add(host.lower())
    return (parsed.hostname or "").lower() in allowed_hosts


def live_lookup(source_id, term, timeout=10, retries=2, cache_dir=CACHE_DIR, use_cache=True, sources=None, fetcher=urlopen):
    sources = sources if sources is not None else load_sources()
    by_id = {s["source_id"]: s for s in sources}
    source = by_id.get(source_id)
    now = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    if not source:
        return {"status": "unverified", "source_id": source_id, "reason": "unknown_source_id", "checked_at": now, "fallback_urls": []}
    if source_id not in SUPPORTED_LIVE_APIS or not source["access"].get("api_url"):
        return {
            "status": "unverified",
            "source_id": source_id,
            "reason": "no_supported_live_api",
            "checked_at": now,
            "fallback_urls": [source["access"]["url"], *(source.get("fallback") or [])],
        }
    cache_file = Path(cache_dir) / _cache_key(source_id, term).name
    if use_cache and cache_file.is_file():
        cached = json.loads(cache_file.read_text(encoding="utf-8"))
        cached["cached"] = True
        return cached

    headers = {"User-Agent": "WebNovelStudio/1.1 (+https://github.com/tance-mang/chinese-webnovel-skills)"}
    if source_id == "openalex":
        req_url = source["access"]["api_url"] + "?" + urlencode({"search": term, "per-page": 5})
    elif source_id == "crossref":
        req_url = source["access"]["api_url"] + "?" + urlencode({"query": term, "rows": 5})
    elif source_id == "arxiv":
        req_url = source["access"]["api_url"] + "?" + urlencode({"search_query": f"all:{term}", "max_results": 5})
    elif source_id == "eu-esco":
        req_url = source["access"]["api_url"] + "?" + urlencode({"text": term, "language": "en", "type": "occupation", "limit": 5})
    elif source_id == "us-onet-api":
        env_var = source["access"].get("env_var") or "ONET_API_KEY"
        token = os.environ.get(env_var, "").strip()
        if not token:
            return {
                "status": "unverified",
                "source_id": source_id,
                "reason": f"missing_env_var:{env_var}",
                "checked_at": now,
                "fallback_urls": [source["access"]["url"], *(source.get("fallback") or [])],
            }
        req_url = source["access"]["api_url"].rstrip("/") + "/online/search?keyword=" + quote(term)
        headers["X-API-Key"] = token
        headers["Accept"] = "application/json"
    else:
        return {"status": "unverified", "source_id": source_id, "reason": "unsupported_api", "checked_at": now}

    if not _allowed_url(source, req_url):
        return {
            "status": "unverified",
            "source_id": source_id,
            "reason": "url_not_allowlisted",
            "checked_at": now,
            "fallback_urls": [source["access"]["url"], *(source.get("fallback") or [])],
        }

    last_error = None
    for attempt in range(retries + 1):
        try:
            req = Request(req_url, headers=headers)
            with fetcher(req, timeout=timeout) as resp:
                raw = resp.read().decode("utf-8", errors="replace")
            if source_id == "arxiv":
                ns = {"a": "http://www.w3.org/2005/Atom"}
                root = ET.fromstring(raw)
                items = [
                    {
                        "title": (e.findtext("a:title", "", ns) or "").strip(),
                        "url": (e.findtext("a:id", "", ns) or "").strip(),
                        "note": "preprint (not necessarily peer-reviewed)",
                    }
                    for e in root.findall("a:entry", ns)[:5]
                ]
            elif source_id == "openalex":
                payload = json.loads(raw)
                items = [{"title": w.get("display_name"), "year": w.get("publication_year"), "url": w.get("id")} for w in (payload.get("results") or [])[:5]]
            elif source_id == "crossref":
                payload = json.loads(raw)
                items = [{"title": (w.get("title") or [""])[0], "doi": w.get("DOI"), "url": w.get("URL")} for w in ((payload.get("message") or {}).get("items") or [])[:5]]
            elif source_id == "eu-esco":
                payload = json.loads(raw)
                items = [{"title": w.get("title"), "url": w.get("_links", {}).get("self", {}).get("href") or w.get("uri")} for w in ((payload.get("_embedded") or {}).get("results") or [])[:5]]
            else:
                payload = json.loads(raw)
                items = [{"code": w.get("code"), "title": w.get("title")} for w in (payload.get("occupation") or [])[:5]]

            result = {
                "status": "verified" if items else "empty",
                "source_id": source_id,
                "authority": source["authority"],
                "source_url": req_url,
                "checked_at": now,
                "term": term,
                "cached": False,
                "items": items,
                "license_notes": source["access"].get("license_notes", ""),
            }
            if use_cache:
                Path(cache_dir).mkdir(parents=True, exist_ok=True)
                cache_file.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
            return result
        except (HTTPError, URLError, TimeoutError, ValueError, ET.ParseError) as exc:
            last_error = f"{type(exc).__name__}: {exc}"
            if attempt < retries:
                time.sleep(0.05 * (attempt + 1))

    return {
        "status": "unverified",
        "source_id": source_id,
        "term": term,
        "reason": last_error or "request_failed",
        "checked_at": now,
        "fallback_urls": [source["access"]["url"], *(source.get("fallback") or [])],
    }


def main():
    parser = argparse.ArgumentParser(description="Creative Knowledge Registry Lookup & Validator")
    parser.add_argument("--list-sources", action="store_true")
    parser.add_argument("--country", type=str)
    parser.add_argument("--domain", type=str)
    parser.add_argument("--query", type=str)
    parser.add_argument("--role-importance", choices=["background", "supporting", "lead", "core"], default="supporting")
    parser.add_argument("--validate", action="store_true")
    parser.add_argument("--live", action="store_true")
    parser.add_argument("--source-id", type=str)
    parser.add_argument("--term", type=str)
    parser.add_argument("--timeout", type=int, default=10)
    parser.add_argument("--retries", type=int, default=2)
    parser.add_argument("--no-cache", action="store_true")
    args = parser.parse_args()

    if args.validate:
        errors, n_sources, n_cards = validate_all()
        if errors:
            print("\n".join(errors), file=sys.stderr)
            sys.exit(1)
        print(f"[OK] Validated {n_sources} sources, JSON schemas, and {n_cards} seed cards.")
        return
    if args.live:
        if not args.source_id or not args.term:
            parser.error("--live requires --source-id and --term")
        res = live_lookup(args.source_id, args.term, timeout=args.timeout, retries=args.retries, use_cache=not args.no_cache)
        print(json.dumps(res, ensure_ascii=False, indent=2))
        return
    if args.list_sources:
        sources = load_sources()
        if args.country:
            sources = [s for s in sources if s["country"].upper() == args.country.upper()]
        if args.domain:
            d = args.domain.lower()
            sources = [s for s in sources if d in [x.lower() for x in s["domains"]]]
        for s in sources:
            print(f"{s['source_id']:20s} [{s['country']:4s}|{s['authority']}] {s['name']} -> {s['access']['url']}")
        return
    if args.query:
        print(json.dumps(route_sources(args.query, country=args.country, domain=args.domain, role_importance=args.role_importance), ensure_ascii=False, indent=2))
        return
    parser.print_help()


if __name__ == "__main__":
    main()
