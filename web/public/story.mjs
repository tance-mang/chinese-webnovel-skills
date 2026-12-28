import { checkLedger } from "./logic.mjs";
export const uid = () => crypto.randomUUID();
export const genres = [
  ["公路求生", "Road survival"],
  ["无限流", "Infinite worlds"],
  ["规则怪谈", "Rule horror"],
  ["诡异复苏", "Supernatural crisis"],
  ["系统", "System"],
  ["重生", "Rebirth"],
  ["穿越", "Portal fantasy"],
  ["快穿", "World hopping"],
  ["末世", "Apocalypse"],
  ["种田", "Farming"],
  ["经营", "Management"],
  ["基建", "Infrastructure"],
  ["修仙", "Cultivation"],
  ["玄幻", "Xuanhuan"],
  ["御兽", "Beast taming"],
  ["科幻", "Science fiction"],
  ["悬疑推理", "Mystery"],
  ["历史权谋", "Historical intrigue"],
  ["科举", "Imperial exams"],
  ["宅斗", "Family intrigue"],
  ["职场", "Workplace"],
  ["现实", "Realism"],
  ["竞技", "Sports"],
  ["游戏", "Gaming"],
  ["青春", "Coming of age"],
  ["情感", "Romance"],
  ["短篇反转", "Short suspense"],
  ["浪漫奇幻", "Romantasy"],
  ["LitRPG", "LitRPG"],
  ["Progression Fantasy", "Progression Fantasy"],
  ["Cozy Fantasy", "Cozy Fantasy"],
  ["女性成长", "Female growth"],
  ["女性群像", "Women ensemble"],
  ["全民求生", "Collective survival"],
  ["海岛求生", "Island survival"],
  ["列车求生", "Train survival"],
  ["穿书", "Transmigration into books"],
  ["囤货", "Stockpiling"],
  ["流放", "Exile"],
  ["开荒", "Settlement"],
  ["真假千金", "Switched identities"],
  ["豪门", "Wealth & family"],
  ["救赎", "Redemption"],
  ["武侠", "Wuxia"],
  ["异能", "Superpowers"],
  ["灵气复苏", "Spiritual resurgence"],
  ["奇幻", "Fantasy"],
  ["心理惊悚", "Psychological thriller"],
  ["互动叙事", "Interactive fiction"],
  ["系统末世", "System apocalypse"],
];
export const sections = {
  people: [
    "人物",
    "Characters",
    [
      "姓名 / Name",
      "身份与年龄 / Identity & age",
      "独立目标 / Goal",
      "欲望、恐惧、矛盾 / Desire, fear, conflict",
      "能力与代价 / Abilities & costs",
      "语言指纹 / Voice",
      "当前状态 / Current state",
      "知道与不知道 / Knowledge",
      "关系与成长 / Relationships & arc",
    ],
  ],
  outline: [
    "大纲",
    "Outline",
    [
      "标题 / Title",
      "层级 / Level",
      "上级 ID / Parent ID",
      "目标与冲突 / Goal & conflict",
      "结果与代价 / Result & cost",
      "开篇与章尾钩 / Hooks",
      "涉及角色 / Characters",
      "已确认约束 / Confirmed constraints",
    ],
  ],
  events: [
    "时间线",
    "Timeline",
    [
      "事件 / Event",
      "开始时刻 / Start number",
      "结束时刻 / End number",
      "角色 ID / Character ID",
      "地点 / Location",
      "前置事件 ID / Cause ID",
      "结果与世界变化 / Consequences",
    ],
  ],
  hooks: [
    "伏笔",
    "Foreshadowing",
    [
      "线索 / Clue",
      "埋点章节 / Planted chapter",
      "计划回收章 / Due chapter",
      "状态 / Status",
      "读者与角色知情 / Knowledge",
      "回收位置 / Payoff",
    ],
  ],
  world: [
    "世界与规则",
    "World & rules",
    [
      "名称 / Name",
      "类别 / Category",
      "规则与适用范围 / Rule & scope",
      "触发与代价 / Trigger & cost",
      "已知角色 / Who knows",
      "客观真相 / Objective truth",
    ],
  ],
  resources: [
    "资源与数值",
    "Resources",
    [
      "资源 / Resource",
      "初始数值 / Initial number",
      "变化数值 / Delta number",
      "所属角色 / Owner",
      "变化原因 / Reason",
    ],
  ],
  genre: [
    "题材专属",
    "Genre tools",
    [
      "条目 / Item",
      "模块 / Module",
      "地点、世界或副本 / World or stage",
      "条件与限制 / Conditions",
      "进度、里程、燃料 / Progress, distance, fuel",
      "奖励、库存、后果 / Reward, stock, consequence",
    ],
  ],
  shots: [
    "漫剧与分镜",
    "Screenplay & storyboard",
    [
      "镜头 / Shot",
      "集数 / Episode",
      "开始秒 / Start seconds",
      "结束秒 / End seconds",
      "景别与运镜 / Camera",
      "角色、服装、场景 / Assets",
      "动作与对白 / Action & dialogue",
      "图像与视频提示 / Image & video prompts",
      "状态与授权来源 / Status & rights",
    ],
  ],
  submissions: [
    "投稿记录",
    "Submissions",
    [
      "平台 / Platform",
      "日期 / Date",
      "稿件版本 / Manuscript version",
      "结果 / Result",
      "AI 使用记录 / AI use",
      "反馈与下一步 / Feedback",
    ],
  ],
  custom: [
    "自定义技能",
    "Personal skills",
    ["名称 / Name", "触发场景 / Purpose", "提示词 / Instructions"],
  ],
};
export function newProject(title = "未命名作品") {
  return {
    id: uid(),
    title,
    language: "中文",
    market: "CN",
    genres: [],
    cast: "大女主 / Female-led",
    romance: "无CP / No romance",
    pov: "第三人称 / Third person",
    mode: "manual",
    brief: "",
    constraints: "",
    chapters: [
      { id: uid(), title: "第1章", volume: "第一卷", text: "", history: [] },
    ],
    trash: [],
    ...Object.fromEntries(Object.keys(sections).map((k) => [k, []])),
    created: Date.now(),
    updated: Date.now(),
  };
}
export function diagnose(p) {
  const issues = checkLedger(p);
  const events = p.events.filter(
    (e) => !["discarded", "suggestion", "pending"].includes(e.status),
  );
  const ids = new Set(events.map((e) => e.id));
  for (const e of events) {
    const [name, start, end, person, place, cause] = e.values;
    if (start !== "" && end !== "" && Number(end) < Number(start))
      issues.push(`${name}: 时间结束早于开始 / End precedes start`);
    if (cause && !ids.has(cause))
      issues.push(`${name}: 前置事件 ID 未找到 / Cause not found`);
    if (cause === e.id) issues.push(`${name}: 自身因果循环 / Self cycle`);
    for (const other of events) {
      if (e.id >= other.id) continue;
      const v = other.values;
      if (
        person &&
        person === v[3] &&
        place &&
        v[4] &&
        place !== v[4] &&
        start !== "" &&
        end !== "" &&
        v[1] !== "" &&
        v[2] !== "" &&
        Math.max(Number(start), Number(v[1])) <
          Math.min(Number(end), Number(v[2]))
      )
        issues.push(
          `${name} / ${v[0]}: 同一角色同时在不同地点 / Location conflict`,
        );
    }
  }
  const totals = new Map();
  for (const r of p.resources.filter(
    (r) => !["discarded", "suggestion", "pending"].includes(r.status),
  )) {
    const [name, initial, delta, owner] = r.values;
    const k = `${name}|${owner}`;
    if (!totals.has(k)) totals.set(k, Number(initial) || 0);
    totals.set(k, totals.get(k) + (Number(delta) || 0));
  }
  for (const [k, n] of totals)
    if (n < 0) issues.push(`${k}: 资源余额 ${n} / Negative balance`);
  for (const h of p.hooks.filter(
    (r) => !["discarded", "suggestion", "pending"].includes(r.status),
  ))
    if (
      h.values[3] !== "已回收" &&
      h.values[3] !== "resolved" &&
      h.values[2] &&
      Number(h.values[2]) < p.chapters.length
    )
      issues.push(`${h.values[0]}: 已超过计划回收章 / Past payoff chapter`);
  const sentences = p.chapters
    .flatMap((c) => c.text.split(/[。！？.!?\n]/))
    .map((s) => s.trim())
    .filter((s) => s.length > 20);
  const seen = new Set();
  for (const s of sentences) {
    if (seen.has(s))
      issues.push(`重复句 / Repeated sentence: ${s.slice(0, 65)}`);
    seen.add(s);
  }
  return [...new Set(issues)];
}
export function srt(shots) {
  const time = (n) => {
    const ms = Math.round(Number(n) * 1000);
    if (!Number.isFinite(ms) || ms < 0) throw Error("Invalid subtitle time");
    return `${String(Math.floor(ms / 3600000)).padStart(2, "0")}:${String(Math.floor(ms / 60000) % 60).padStart(2, "0")}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")},${String(ms % 1000).padStart(3, "0")}`;
  };
  return shots
    .map((s, i) => {
      if (Number(s.values[3]) <= Number(s.values[2]))
        throw Error("Subtitle end must follow start");
      return `${i + 1}\n${time(s.values[2])} --> ${time(s.values[3])}\n${s.values[6]}\n`;
    })
    .join("\n");
}
