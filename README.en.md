<div align="center">

# WebNovel Studio · 网文工坊

**[v1.1.0 · Global Creative Knowledge Engine](https://github.com/tance-mang/chinese-webnovel-skills/releases/tag/v1.1.0)** · [Web Studio](https://webnovel-studio-6js.pages.dev/) · [Release checks](docs/RELEASE-1.1.md) · [Trial audit](docs/ANTIGRAVITY-TRIAL-v1.1.md) · [Codex / Antigravity / Qoder](docs/AGENTS-SETUP.md)

**Chinese and English fiction, screenplays and logical storytelling**
Claude Code plugin · also works with ChatGPT / DeepSeek / Gemini / Kimi and compatible models

Idea → Spark → Outline → Killer opening → Golden-finger → Characters → Prose → Face-slap beats → Rhythm annotation → Retention diagnosis → De-slop → Submission → Platform trends

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Claude Code Plugin](https://img.shields.io/badge/Claude%20Code-Plugin-blueviolet)](https://code.claude.com)
[![Skills](https://img.shields.io/badge/skills-47-brightgreen)](#-47-skills)
[![Version](https://img.shields.io/badge/version-1.1.0-blue)](https://github.com/tance-mang/chinese-webnovel-skills/releases/tag/v1.1.0)
[![References](https://img.shields.io/badge/references-104-blue)](exports/catalog.md#references)
[![CI](https://github.com/tance-mang/chinese-webnovel-skills/actions/workflows/web.yml/badge.svg?branch=main)](https://github.com/tance-mang/chinese-webnovel-skills/actions/workflows/web.yml)
[![Awesome LLM Projects](https://awesome-llm.su/badge/tance-mang/chinese-webnovel-skills.svg)](https://awesome-llm.su/en/projects/tance-mang/chinese-webnovel-skills)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-success)](#-contributing)

[简体中文](README.md) | **English**

</div>

**New in v1.1.0** · Shared **Global Creative Knowledge & Terminology Engine** ([INDEX](references/creative-knowledge/INDEX.md) · [source registry](references/creative-knowledge/sources/sources.yaml)) covering Chinese, US, Korea, Japan, EU, UK, Canada, AU/SG/HK/TW occupations, academic majors & terminology, cultivation/magic/sci-fi/system modeling templates, 4-layer dialect registers and AI comic-drama visualization. 47 skills (zero duplicates), **104 references**, **52 benchmark cases**, `tools/knowledge_lookup.py` and one-command `.agents/skills/` install.

---

> In one line: upgrade authors who write Chinese web novels with Claude from "copy-pasting scattered prompts" to "a professional toolkit that understands the commercial logic of web fiction."
> Covers both male-channel (男频) and female-channel (女频), tuned for Qidian / Fanqie / Jinjiang / UC / Zhihu / Webnovel (Qidian International), with fan-fiction compliance and a full genre library.

> **Writing languages:** Chinese workflows remain available. Use the English skills for original fiction, localization and translation; the web workspace lets you choose the story language independently of its Chinese/English interface.

## 📑 Table of Contents

- [Web workspace](web/README.md)

- [Why use it](#-why-use-it)
- [Install](#-install)
- [47 Skills](#-47-skills)
- [Typical workflows](#-typical-workflows)
- [Knowledge base](#-knowledge-base)
- [Project structure](#-project-structure)
- [Credits](#-credits)
- [Changelog](#-changelog)
- [Contributing](#-contributing)
- [License](#-license)

## ✨ Why use it

- **Built for Chinese web fiction**: not a generic writing wrapper — it follows the "爽点" (payoff) logic, the four-beat face-slap, and the retention pacing of Qidian/Fanqie.
- **Long projects** use explicit records for people, evidence, time and resources. Review proposed changes before adoption.
- **End-to-end**: 47 skills from "a single spark" to "passing editorial review."
- **Data-minded**: visual annotation of hooks/payoffs/modifiers, retention diagnosis, live platform trends — see the data, not just type.
- **Beginner-friendly**: an optional writing coach you can switch on to learn, off to just write.
- **Bilingual docs**: Chinese for non-English speakers, English for international users.
- **Not Claude-only**: export to ChatGPT (Custom GPT) and other LLMs (Gemini/DeepSeek/Kimi…) — see [exports/SETUP.md](exports/SETUP.md).

> For: overseas Chinese web-novel authors, mainland authors publishing abroad, anyone writing in Claude Code / VSCode, and newcomers learning the craft.

## 🚀 Install

### Three ways to start

**A. Local CLI** · Clone the repository and run `python -m pip install openai` followed by `python cli/webnovel.py` at its root. Windows users can launch `cli/启动.bat`. Configure your own provider in the [CLI guide](cli/README.md). Run `python cli/webnovel.py --workflow mystery "Compare two readings of this clue"` with a configured provider.

**B. Claude Code plugin**

> Prerequisite: [Claude Code](https://code.claude.com) installed (CLI or the VSCode / JetBrains extension).

In Claude Code, run:

```text
/plugin marketplace add tance-mang/chinese-webnovel-skills
/plugin install webnovel@webnovel-studio
```

Restart the session. Verify by typing `/webnovel:idea`.

**Local try-out** (before pushing to GitHub):
```text
/plugin marketplace add ./chinese-webnovel-skills
/plugin install webnovel@webnovel-studio
```

**C. [Web Studio](https://webnovel-studio-6js.pages.dev/)** · No installation or account. Manage projects and write long or short fiction, scripts, comic storyboards and English prose. Select specialist workflows from the writing toolkit. Use your own key or export a prompt. Your browser profile holds local work and its key. There is no cloud sync. Back up before clearing data. Ordinary backups are plaintext and omit saved API keys. Your chosen provider receives the approved text and may charge fees. [Local setup](web/README.md) · [Privacy](web/SECURITY.md).

## 🌐 Supported AIs (not Claude-only)

The methodology is model-agnostic — any AI with a system prompt or custom-agent feature works. This repo ships exports (`exports/`):
- **Claude** (native): the Claude Code plugin, `/webnovel:xxx`
- **DeepSeek / Gemini / Kimi / ChatGPT / Doubao / Qwen / GLM / ERNIE**: paste `exports/instructions.md` as the system prompt or custom-agent instructions, and upload the two `knowledge-*.md` files as knowledge
- **Stay in sync**: after adding skills, run `python tools/build_exports.py` to regenerate

See **[exports/SETUP.md](exports/SETUP.md)**. One methodology, works across Claude / ChatGPT / Chinese models.

## 📖 47 Skills

Start with `/webnovel:english` and choose `original`, `adapt`, or `translate`. Use `genre-style`, `globalize`, `native-edit`, and `intimacy` for focused tasks. See the [writing examples](references/english-genre-profiles.md), [adaptation example](references/bilingual-adaptation.md), [CLI model profiles](cli/README.md), and [Grok Bot handoff](integrations/grokbot/README.md). [Write a chapter with Grok](cli/README.md#grok-快速开始).

> Most skills accept a "**platform + channel + genre**" argument, e.g. `/webnovel:outline 番茄 男频 都市战神`, auto-adapting pacing and tropes.

| Skill | Command | What it does |
|---|---|---|
| Narrative logic | `/webnovel:narrative-logic` | Plan dependencies, reverse outlines and review arguments |
| Mystery | `/webnovel:mystery` | Separate truth from reveal order and test competing explanations |
| Plot twists | `/webnovel:plot-twist` | Check setup, misdirection and consequences for each turn |
| Professional research | `/webnovel:profession` | Look up a role or review workplace scenes in 20 fields |
| Fact checking | `/webnovel:factcheck` | Trace claims to sources, dates and units |
| Parallel storylines | `/webnovel:multiline` | Coordinate competing timelines and viewpoints |
| Character strategy | `/webnovel:character-strategy` | Compare decisions with limited information |
| Narrative details | `/webnovel:micro-detail` | Plant and reuse purposeful details |
| 🚪 Start / Router | `/webnovel:start` | Not sure which to use? Start here: four doors (new / continue / optimize / submit), auto-walks the flow and calls the right skills |
| 💡 Spark → Draft | `/webnovel:spark` | Jot down inspirations; grow one spark into outline → draft with target word count & chapter split |
| 🎯 Premise | `/webnovel:idea` | Pick channel/genre, hit premises + one-line selling point + golden three chapters |
| 🏷️ Title | `/webnovel:title` | Book titles with keyword + payoff + hook; kills "too AI / too literary / generic" names |
| 🗺️ Outline | `/webnovel:outline` | Whole-book / volume / chapter outlines with a foreshadowing tracker |
| 🪝 Hooks | `/webnovel:hook` | Opening hooks, chapter-end cliffhangers, paywall hooks |
| ⚙️ Golden-finger | `/webnovel:goldfinger` | System/sign-in/space/simulator cheats with thresholds & costs |
| 🌍 Worldbuilding | `/webnovel:world` | World-first for strong-setting genres: power/factions/politics/economy/geography/history + world-state that changes by chapter, prevents setting drift |
| 👤 Characters | `/webnovel:character` | Protagonist/villain/CP sheets with growth arcs |
| 🪪 Char names | `/webnovel:name` | Name/rename characters: era-fit, memorable; kills generic AI names |
| ✍️ Prose | `/webnovel:expand` | Turn chapter outlines into publishable prose, controlled pace & length |
| 🤝 Co-write | `/webnovel:cowrite` | Write together: Auto / Assist (you write a bit, AI continues + options) / Director (you set goal/conflict/emotion, AI drafts multiple versions); cures "what's the next line" |
| 🔥 Payoff & face-slap | `/webnovel:shuangdian` | Three-stage payoff loop + four-beat face-slap + escalation |
| 💬 Dialogue | `/webnovel:dialogue` | Write/fix dialogue, punchlines, face-slap lines; de-AI dialogue; distinct character voices |
| 🌱 Warmth | `/webnovel:warmth` | Warm, realistic short fiction: no melodrama/preaching/clichés — small conflict + life detail + warm aftertaste |
| 🏷️ Annotate | `/webnovel:annotate` | Mark hooks/payoffs/climax/modifiers + a rhythm data table |
| 🩺 Diagnose | `/webnovel:review` | Six-axis checkup: hooks/payoffs/foreshadowing/characters/pacing/human-texture (reader-retention lens) |
| 🧭 Continuity | `/webnovel:continuity` | Long-form logic + timeline: behavior/causality/resources/identity/injury/power-level contradictions → caught & fixed (anti-amnesia) |
| 🧹 De-slop | `/webnovel:deslop` | Remove AI-ese, gratuitous rhetoric, incongruous allusions → real feel |
| 📊 AI-score | `/webnovel:aidetect` | Quantified AI-slop scan: metaphor density / repeated sentence patterns / length variance / paragraph spread / emotion-word repetition → index (0–10) + located deductions |
| 😢 Emotion | `/webnovel:emotion` | Show emotion via action/detail instead of "I'm so heartbroken" (show don't tell) |
| ✅ Proofread | `/webnovel:proofread` | Typo check (Chinese homophone/near-shape errors) + sensitive/banned-content scan → "original → suggested" one-click-style replacements (heuristic, not a platform's exact wordlist) |
| 📮 Submission | `/webnovel:submission` | Checks against platform signing standards + title/blurb/tags |
| 📈 Trends | `/webnovel:trends` | Live web research of trending genres/tags/rankings per platform |
| 🔥 Slang | `/webnovel:slang` | Live-search current Douyin/RedNote/Weibo memes + rules to use them without feeling forced/dated |
| 🫀 Human texture | `/webnovel:human` | Deep de-AI: add irrational acts / unfinished emotion / loose ends so it reads like an "emotion log", not a "manual" |
| 🌍 English | `/webnovel:english` | Original English fiction, localization, or faithful translation |
| Genre | `/webnovel:genre-style` | Choose genre, narrative distance, pace and voice |
| Localization | `/webnovel:globalize` | Record bilingual decisions and preserve story facts |
| Intimacy | `/webnovel:intimacy` | Adult relationships, tension, boundaries and aftermath |
| English editing | `/webnovel:native-edit` | Translationese, character voice, tense and viewpoint |
| Model routing | `/webnovel:model-router` | Explicit model selection, comparison and handoff |
| Grok writing | `/webnovel:grok-write` | Discover account models, write from a brief, and save a new draft |
| 🎬 Script | `/webnovel:script` | Vertical short-drama / film scripts & novel-to-script, proper screenplay format, only what the camera can capture, hard cliffhanger per episode |
| 🎓 Coach | `/webnovel:coach` | Learn to write (opt-in, beginner-friendly, explains the "why") |
| 🎭 Fan-fiction | `/webnovel:fanfic` | Fanfic writing + copyright compliance check (character count / quote ratio / platform policy) |
| 🔬 Deconstruct | `/webnovel:deconstruct` | Reverse-engineer hit novels' structure into reusable templates (learn structure, don't copy text) |
| 🗄️ Memory | `/webnovel:memory` | Persistent project memory: outline/characters/foreshadowing/progress/submission log, resume across sessions, git-like snapshots |
| 📄 Draft | `/webnovel:draft` | Export a "draft for revision" .docx: TOC + left-aligned chapter titles + 【修改】 red edit notes; names 《book》修改N, never overwrites original |

> Claude can also trigger skills by context — just say "write me a cultivation-novel opening" and it calls `hook`.
> The coach only appears when you invoke it; it won't interrupt normal writing.

## 🧭 Typical workflows

<details>
<summary><b>From one spark to a draft</b></summary>

```text
/webnovel:spark      → log a spark, or incubate it into outline + draft (set words/chapters)
/webnovel:annotate   → inspect the draft's rhythm data
/webnovel:review     → checkup, revise per report
```
</details>

<details>
<summary><b>Start a new book (crafted)</b></summary>

```text
/webnovel:idea       → lock a premise (channel + golden-finger + selling point)
/webnovel:goldfinger → refine the cheat
/webnovel:character  → build protagonist and villain
/webnovel:outline    → main line + volume 1 + golden-three-chapter outline
/webnovel:hook       → polish the opening hook
/webnovel:expand     → write chapter 1
/webnovel:review     → check the first three chapters
```
</details>

<details>
<summary><b>Before submission / rescue a book</b></summary>

```text
/webnovel:trends     → what's hot on the target platform now
/webnovel:submission → checkup vs signing standards + blurb & tags
/webnovel:review     → retention dropping? diagnose why
```
</details>

## 📚 Knowledge base

[Full linked index](exports/catalog.md#references) · 104 references

|Topic|Resources|
|---|---|
|Planning|[Genre library](references/genre-library.md) · [Outline & world](references/worldbuilding.md) · [Hooks](references/hook-library.md)|
|Story logic|[Logic](references/logic-chains.md) · [Mystery](references/mystery-contracts.md) · [Twists](references/turn-design.md) · [Decisions](references/decision-lab.md) · [Timelines](references/weaving.md) · [Details](references/detail-ledger.md)|
|Global Knowledge Engine|[INDEX](references/creative-knowledge/INDEX.md) · [Source registry](references/creative-knowledge/sources/sources.yaml) · [20 US baseline cards](references/profession-index.md) · [Fact review](references/fact-review.md)|
|Records|[Memory](references/project-memory.md) · [Markdown](templates/logic.md) · [JSON](templates/logic.json)|
|Writing & publishing|[Voice](references/human-texture.md) · [Screenplays](references/script-format.md) · [Localization](references/bilingual-adaptation.md) · [Platforms](references/overseas-platforms.md)|

## 📂 Project structure

```
chinese-webnovel-skills/
├── web/                     # local encrypted workspace, deployment, guide and tests
│   ├── public/              # HTML / CSS / JS / PWA
│   ├── scripts/             # build / loopback connector
│   ├── tests/               # offline functional tests
│   └── start.bat            # Windows local launcher
├── .claude-plugin/
│   ├── plugin.json          # plugin manifest
│   └── marketplace.json     # marketplace manifest
├── skills/                  # 47 skills (draft bundles build_docx.py for Word)
├── references/              # 63 knowledge libraries
├── templates/               # book bible / submission log / progress
│   ├── book-bible-template.md
│   ├── submission-log-template.md
│   └── progress-template.md
├── README.md                # Chinese (primary)
├── README.en.md             # English (this file)
├── CHANGELOG.md
├── workflows.json
├── LICENSE                  # MIT
└── .gitignore
```

## 🙏 Credits

**tance-mang** maintains WebNovel Studio. **Claude** contributed to earlier skills and workflows. **OpenAI Codex** contributed to author-led drafting, long-form consistency checks, the English writing and localization workflows, and the multi-model CLI and tests. **Grok Bot** contributed the overseas research used to guide the platform and genre review.

- **Methodology seed**: the core hook examples and payoff tropes come from the author's own writing notes, *Novel Writing Logic*.
- Built on [Claude Code](https://code.claude.com)'s public plugin mechanism.
- Thanks to the open-source community and web-fiction authors everywhere.

> All skills and knowledge bases are **original work**. No third-party code or copyrighted content is included or copied. Open-sourced under the MIT License.

## 📝 Changelog

See [CHANGELOG.md](CHANGELOG.md).

- **v1.0.0** — Eight specialist skills, structured records, web studio, CLI routing and standalone packages.
- **v0.29.1** — Punctuation cleanup.
- **v0.29.0** — mode-based entry (start): 33 skills collapsed into 4 doors (new / continue / optimize / submit) that auto-walk the flow and call skills — no need to memorize commands; CLI adds `/mode /new /continue /optimize /submit` + a startup menu
- **v0.28.0** — Co-Write mode (cowrite): write with the AI in three levels — Auto / Assist (you write a bit, AI continues + options) / Director (you set goal/conflict/emotion, AI drafts versions); multi-version "recommended★ + score + alternatives" format cures "what's the next line". CLI adds `/co` `/director` `/write`; README gets a "3-minute start" path.
- **v0.27.1** — conventions fix: ① punctuation — simplified-Chinese web novels use only standard marks; dialogue uses curly quotes ""''，**no corner brackets「」『』**, em-dash —— used very rarely, no decorative symbols; ② Fanqie serialized long-form **best at 2000–2200 chars/chapter**; ③ added Fanqie's 5 publish rules (off-plot notes → "author's note", no pinyin-substitution/garbled/unsegmented text, no contact info / follow-baiting, no illegal content, no religion/superstition violations)
- **v0.27.0** — novel QA-system upgrade: new **worldbuilding** (world: power/factions/politics/economy/geography/history + per-chapter world-state, prevents setting drift) + AI-slop detector expanded to **12 metrics** (added summary-sentence/show-tell, action-dialogue-thought ratio, scenery audit, reading friction) + **emotion continuity** tracking (no "just broke up, laughing next chapter"; stored in memory, checked by continuity) + chapter-outline "goal/obstacle/result/cost" (anti-treading-water) + review "continue-rate" prediction
- **v0.26.1** — zero-setup terminal deploy: one-click launchers (Windows: double-click `cli/启动.bat`; Mac: `cli/start.sh`, auto-installs deps) + a 4-step deploy guide in `cli/README.md` (install Python → download → launch → connect your AI) + friendly first-run when no key is set
- **v0.26.0** — proofread: Chinese typo check + sensitive/banned-content scan with "original → suggested" one-click-style replacements (like Fanqie's editor); wired into submission (sensitive scan is a heuristic safety net, not a platform's exact wordlist). **CLI upgrades**: auto-save so nothing is lost (default .txt, optional .md/.docx, no-overwrite naming, shows path), git-like creation log (/history), learning-mode toggle (/coach), proofread in CLI (/proofread); save prefs are configurable via /set, not hardcoded
- **v0.25.0** — long-form four-engine boost: continuity (logic + timeline: behavior/causality/resources/identity/injury/power) + aidetect (quantified AI-slop score 0–10 with located deductions) + length-standards library + memory upgrade (factions/power-levels/timeline/speech-fingerprint)
- **v0.24.0** — script (script): vertical short-drama / film scripts & novel-to-script, proper screenplay format, only what the camera can capture, hard cliffhanger per episode
- **v0.23.0** — standalone terminal CLI (any OpenAI-compatible API: DeepSeek/Kimi/Ollama…) + Chinese punctuation rules (…… ellipsis, fewer em-dashes, no 【】 in prose)
- **v0.22.0** — English export (english): write/adapt for Wattpad/Royal Road/Webnovel like a local author, not translationese
- **v0.21.0** — Word body paragraphs: 2-character first-line indent (firstLineChars=200)
- **v0.20.0** — sentence rhythm (uneven length / pause punctuation / unfinished lines, fixes "too smooth") + dark style & dual "shuangwen / dark" version output
- **v0.19.0** — human texture (deep de-AI): irrational acts / unfinished emotion / loose ends / bias — reads like an "emotion log" not a "manual"; review now 6-axis
- **v0.18.0** — slang: live-search current Douyin/RedNote/Weibo memes + 6 rules to use them without feeling forced or dated
- **v0.17.0** — no decorative symbols (✦✨◆★); draft's Word chapter titles set to plain black (no default blue)
- **v0.16.0** — deeper de-AI: repeated rhetoric/sentence patterns, redundant synonyms, intensifier overuse, random declarative filler, period-as-comma, over-parallel paragraphs
- **v0.15.0** — warmth: warm realistic short fiction (no melodrama/preaching/clichés; warmth in restraint, cold-then-warm, aftertaste)
- **v0.14.0** — draft: export a "draft-for-revision" .docx (TOC + left-aligned chapters + 【修改】 red notes + 《book》修改N non-overwriting naming + short-piece word ranges)
- **v0.13.0** — multi-model positioning: universal exports (`exports/`) + step-by-step setup for DeepSeek/Gemini/Kimi/Doubao/Qwen/GLM/ERNIE, not Claude-only
- **v0.12.0** — POV: defaults to first person (immersive, reads like a personal account), switchable to third, stated upfront; Zhihu immersion strengthened
- **v0.11.0** — emotion (show, don't tell): turn "I'm so heartbroken" into felt description + show-emotion library
- **v0.10.0** — deeper de-AI (gratuitous rhetoric / incongruous allusions / register consistency) + Fanqie golden-300-words & 5 hook types + angst design + hit-novel case studies
- **v0.9.0** — cross-model export: ChatGPT Custom GPT (instructions + knowledge files) + universal system prompt, via `tools/build_exports.py`
- **v0.8.0** — dialogue (dialogue): de-AI speech, punchlines, face-slap/flex lines, distinct character voices
- **v0.7.0** — character naming (name): era-fit & memorable, fixes generic AI character names
- **v0.6.0** — title naming (title): keyword + payoff + hook, fixes "too AI / too literary / generic" book titles
- **v0.5.0** — project memory system (memory): store outline/characters/foreshadowing/progress, resume across sessions, git snapshots, submission-rejection log
- **v0.4.0** — fan-fiction compliance (fanfic), deconstruct, full genre library, 5-platform detailed profiles (fixed Mango → UC/Zhihu), platform/genre parameters
- **v0.3.0** — spark-to-draft, writing coach, bilingual docs, credits
- **v0.2.0** — annotate, submission, trends, modifier library, full male-channel coverage
- **v0.1.0** — initial release, 9 skills + 5 libraries

## 🤝 Contributing

PRs and issues welcome:

- Expand `references/` (more tropes, platform data, examples)
- Add/improve skills
- Improve bilingual docs and translations

To edit a skill, change `skills/<name>/SKILL.md`; the frontmatter `description` controls when Claude auto-triggers it.
Validate locally with `claude plugin validate .`. See [release checks](docs/RELEASE-1.md).

## 📜 License

[MIT](LICENSE) © 2026 tance-mang. The writing methodology inside the skills is free to use, modify, and redistribute.

<div align="center">

**Happy writing, may your subscriptions soar** 🎉

[⬆ Back to top](#webnovel-studio--网文工坊)

</div>
