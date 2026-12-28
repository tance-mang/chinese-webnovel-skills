import { sections } from "./story.mjs";
const baseSections = new Set(Object.keys(sections));
export const genreModules = {
  road: [
    "公路与求生 / Road & survival",
    [
      "车辆 / Vehicle",
      "里程 / Distance",
      "燃料 / Fuel",
      "道路节点 / Route node",
      "物资与交易 / Supplies & trades",
      "升级与代价 / Upgrades & costs",
    ],
  ],
  dungeon: [
    "无限流与副本 / Dungeons",
    [
      "副本 / Dungeon",
      "难度 / Difficulty",
      "进入条件 / Entry requirements",
      "任务 / Quest",
      "通关机制 / Clear conditions",
      "隐藏线索 / Hidden clues",
    ],
  ],
  rules: [
    "规则与诡异 / Rules & anomalies",
    [
      "规则 / Rule",
      "真假与来源 / Truth & source",
      "适用范围 / Scope",
      "触发条件 / Trigger",
      "违反后果 / Consequences",
      "弱点与限制 / Weaknesses & limits",
    ],
  ],
  system: [
    "系统与数值 / System & progression",
    [
      "系统权限 / Permissions",
      "职业与等级 / Class & level",
      "经验 / Experience",
      "任务与奖励 / Quests & rewards",
      "技能与限制 / Skills & limits",
      "商城与消耗 / Shop & costs",
    ],
  ],
  worlds: [
    "穿越与世界线 / Worldlines",
    [
      "世界 / World",
      "原始时间线 / Original timeline",
      "新时间线 / New timeline",
      "已改变事件 / Changed events",
      "角色知情 / Character knowledge",
      "跨世界连续性 / Continuity",
    ],
  ],
  growth: [
    "成长与群像 / Growth & ensemble",
    [
      "角色 / Character",
      "独立目标 / Independent goal",
      "决策与代价 / Decisions & costs",
      "事业与能力成长 / Career & skills",
      "非爱情关系 / Non-romantic bonds",
      "视角与剧情线 / POV & plotline",
    ],
  ],
  cultivation: [
    "修炼与势力 / Cultivation",
    [
      "境界 / Realm",
      "功法 / Technique",
      "战力边界 / Power limits",
      "资源与代价 / Resources & costs",
      "势力 / Faction",
      "突破条件 / Advancement",
    ],
  ],
  business: [
    "经营与生产 / Business",
    [
      "经营实体 / Business",
      "资金 / Funds",
      "库存 / Stock",
      "生产链 / Production chain",
      "顾客与季节 / Customers & seasons",
      "经营事件 / Events",
    ],
  ],
  mystery: [
    "证据与真相 / Evidence",
    [
      "案件 / Case",
      "客观真相 / Objective truth",
      "证据与来源 / Evidence & source",
      "证词与知情 / Testimony & knowledge",
      "误导 / Misdirection",
      "揭晓顺序 / Reveal order",
    ],
  ],
  short: [
    "短篇与反转 / Short fiction",
    [
      "核心冲突 / Conflict",
      "开篇承诺 / Opening promise",
      "信息投放 / Information",
      "反转与证据 / Twist & evidence",
      "情绪闭环 / Emotional payoff",
      "删减目标 / Cuts",
    ],
  ],
};
export function suggestedModules(project) {
  const text = project.genres.join(" "),
    result = new Set(["growth"]);
  for (const [pattern, id] of [
    [/公路|求生|末世/, "road"],
    [/无限|副本/, "dungeon"],
    [/规则|诡异/, "rules"],
    [/系统|LitRPG|Progression/, "system"],
    [/穿越|重生|快穿|穿书/, "worlds"],
    [/修仙|玄幻|御兽/, "cultivation"],
    [/种田|经营|基建|囤货/, "business"],
    [/悬疑|推理|心理/, "mystery"],
    [/短篇|反转/, "short"],
  ])
    if (pattern.test(text)) result.add(id);
  return [...result];
}
export function styleStats(text) {
  const paragraphs = text.split(/\n+/).filter((x) => x.trim()),
    sentences = text.split(/[。！？.!?]+/).filter((x) => x.trim());
  const words = text.match(/[\p{L}\p{N}]+/gu) || [];
  const count = (pattern) => (text.match(pattern) || []).length;
  return [
    ["字符 / Characters", text.length],
    ["英文词数 / Word groups", words.length],
    ["段落 / Paragraphs", paragraphs.length],
    ["句子 / Sentences", sentences.length],
    [
      "平均句长 / Mean sentence length",
      sentences.length
        ? Math.round(
            sentences.reduce((s, x) => s + x.trim().length, 0) /
              sentences.length,
          )
        : 0,
    ],
    [
      "最长段落 / Longest paragraph",
      Math.max(0, ...paragraphs.map((x) => x.length)),
    ],
    ["对白引号 / Dialogue quotes", count(/[“「«"]/g)],
    ["问号 / Questions", count(/[？?]/g)],
    ["感叹号 / Exclamations", count(/[！!]/g)],
    ["省略号 / Ellipses", count(/……|\.\.\./g)],
    ["破折号 / Dashes", count(/——|—/g)],
    [
      "比喻提示词 / Simile cues",
      count(/仿佛|犹如|宛如|好似|\blike\b|\bas if\b/gi),
    ],
  ];
}
export function workflowInstruction(project) {
  const mode = {
    manual:
      "只完成作者本次指定任务，不自动续写。Only perform the requested task.",
    quick:
      "先生成可编辑的完整创作方案：主题、人物目标、规则代价、五层大纲、时间线、伏笔表与开篇备选；不要直接生成整本正文。Create an editable complete story plan first.",
    deep: "依次核对人物、世界、大纲、事件与伏笔；先指出缺口并提出不超过三个关键问题，等待作者确认后继续。Review gaps and ask at most three questions; await author confirmation.",
  }[project.mode];
  const formatInstruction = {
    long: "长篇：按全书、分卷、剧情弧、章节和场景规划，维护长线伏笔。Long fiction: layered plans and long-term payoffs.",
    short:
      "短篇：围绕核心冲突形成完整结局，检查反转证据和情绪闭环。Short fiction: a complete conflict, earned turn and resolution.",
    screenplay:
      "剧本：按分集与场景组织动作、对白和视听信息，不按小说段落输出。Screenplay: episodes, scenes, action and dialogue.",
    comic:
      "漫剧：先分集剧本，再拆分镜、角色资产、音画提示词与字幕；不声称已渲染成片。Comic drama: scripts, assets, shots, prompts and subtitles; do not claim video rendering.",
  }[project.format || "long"];
  return `${formatInstruction}\n${mode}\n以下作者约定优先于 Skill 中的通用建议和旧参考资料。锁定事实不得更改；如有冲突请明确列出。无CP和无男主按作者定义执行；女频不等于言情，男频不等于升级打脸。题材和平台不能推翻作者的感情线、节奏与文风选择。旧资料中的热度、比例、字数门槛、版权与同人签约结论都不是已核实政策；不可声称联网查到数据，除非本次另有可核验来源。原创机制、事件、人物关系，勿照搬现有作品桥段或复刻特定作者文风。教学开关 ${project.coach ? "开启：建议后解释方法，附一个小练习。" : "关闭：不附教学。"}\nThese author choices override generic skill advice. Female readership does not require romance; male readership does not require power fantasy. Never invent current platform rules or claim web research without sources.\nOutput language: ${project.language}. Separate draft prose from editorial notes. Chapter headings must be plain text, with no Markdown bullets, hashes, bold markers or decorative separators. No automatic adoption.`;
}
export function validateState(state) {
  if (
    !state ||
    !Array.isArray(state.projects) ||
    !state.config ||
    typeof state.savedKey !== "string"
  )
    throw Error("Invalid vault state");
  const validId = (id) =>
    typeof id === "string" && /^[a-zA-Z0-9_-]{1,100}$/.test(id);
  const ids = new Set();
  for (const p of state.projects) {
    if (
      p.format !== undefined &&
      !["long", "short", "screenplay", "comic"].includes(p.format)
    )
      throw Error("Invalid project format");
    if (
      !p ||
      !validId(p.id) ||
      ids.has(p.id) ||
      typeof p.title !== "string" ||
      !Array.isArray(p.chapters) ||
      !p.chapters.length
    )
      throw Error("Invalid project");
    ids.add(p.id);
    for (const c of p.chapters) {
      if (
        !validId(c.id) ||
        typeof c.title !== "string" ||
        typeof c.text !== "string" ||
        !Array.isArray(c.history)
      )
        throw Error("Invalid chapter");
      for (const h of c.history)
        if (
          !validId(h.id) ||
          typeof h.text !== "string" ||
          typeof h.title !== "string"
        )
          throw Error("Invalid version");
    }
    for (const k of Object.keys(sections)) {
      if (p[k] === undefined && !baseSections.has(k)) p[k] = [];
      if (!Array.isArray(p[k])) throw Error("Invalid records");
      for (const r of p[k])
        if (
          !validId(r.id) ||
          !Array.isArray(r.values) ||
          r.values.some((v) => typeof v !== "string") ||
          !["plan", "suggestion", "pending", "confirmed", "discarded"].includes(
            r.status,
          )
        )
          throw Error("Invalid record");
    }
    if (!Array.isArray(p.genres) || !Array.isArray(p.trash))
      throw Error("Invalid project");
    p.modules ||= suggestedModules(p);
    p.moduleData ||= {};
    p.relations ||= [];
    if (
      !Array.isArray(p.modules) ||
      p.modules.some((id) => !Object.hasOwn(genreModules, id)) ||
      !Array.isArray(p.relations)
    )
      throw Error("Invalid modules");
    for (const [id, rows] of Object.entries(p.moduleData)) {
      if (!Object.hasOwn(genreModules, id) || !Array.isArray(rows))
        throw Error("Invalid module");
      for (const r of rows)
        if (
          !validId(r.id) ||
          !Array.isArray(r.values) ||
          r.values.some((v) => typeof v !== "string") ||
          !["plan", "confirmed"].includes(r.status)
        )
          throw Error("Invalid module record");
    }
    for (const r of p.relations)
      if (
        !validId(r.id) ||
        !validId(r.from) ||
        !validId(r.to) ||
        typeof r.label !== "string" ||
        !["plan", "confirmed"].includes(r.status)
      )
        throw Error("Invalid relationship");
    for (const r of p.suggestions || [])
      if (
        !validId(r.id) ||
        typeof r.text !== "string" ||
        typeof r.model !== "string"
      )
        throw Error("Invalid suggestion");
  }
  return state;
}
export function portableBackup(state) {
  const copy = structuredClone(state);
  // Credentials are neither required nor appropriate for cross-browser backups.
  copy.savedKey = "";
  return {
    format: "webnovel-local-backup",
    version: 1,
    exportedAt: new Date().toISOString(),
    state: copy,
  };
}
export function readPortableBackup(value) {
  if (value?.format !== "webnovel-local-backup" || value.version !== 1)
    throw Error("Invalid workspace backup");
  const copy = validateState(structuredClone(value.state));
  copy.savedKey = "";
  return copy;
}
