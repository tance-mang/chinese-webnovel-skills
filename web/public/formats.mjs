import { newProject } from "./story.mjs";

export const formats = {
  long: {
    zh: "长篇小说",
    en: "Long fiction",
    description: [
      "搭建世界、人物与长线伏笔，按章推进故事。",
      "Build a world, a cast and a story that unfolds chapter by chapter.",
    ],
    target: 500000,
    skill: "outline",
    view: "outline",
    task: [
      "先设计全书、分卷、剧情弧、章节、场景五层大纲，列出人物独立目标、关键因果与伏笔回收计划。给作者确认，不直接写整本。",
      "Design a book/volume/arc/chapter/scene outline, independent character goals, causality and payoffs. Ask the author to confirm before drafting.",
    ],
  },
  short: {
    zh: "短篇小说",
    en: "Short fiction",
    description: [
      "抓住一个核心冲突，写出完整反转与情绪闭环。",
      "Focus on one conflict, with a complete turn and emotional payoff.",
    ],
    target: 12000,
    skill: "spark",
    view: "outline",
    task: [
      "为一篇完整短篇给出三个原创故事方向，再推荐结构与篇幅分配，检查反转前证据和人物动机，等待作者选择。",
      "Offer three original short-story directions, structure and length allocation. Check clues and motives before the twist, then await author selection.",
    ],
  },
  screenplay: {
    zh: "影视 / 短剧剧本",
    en: "Screenplay & short drama",
    description: [
      "从分集梗概到场景、动作、对白与视听节奏。",
      "Plan episodes, scenes, action, dialogue and visual pacing.",
    ],
    target: 15000,
    skill: "script",
    view: "shots",
    task: [
      "先给原创剧本的故事前提、人物目标、分集节奏和首集场景方案；再按场景写动作与对白，标注镜头需要但不强行代替导演决策。等待作者确认分集梗概。",
      "Plan an original screenplay: premise, character goals, episode pacing and opening scenes. Await outline approval before action and dialogue.",
    ],
  },
  comic: {
    zh: "AI 漫剧 / 分镜",
    en: "Comic drama & storyboard",
    description: [
      "整理改编剧本、角色资产、分镜和音画提示词。",
      "Develop adaptation scripts, character assets, shots and media prompts.",
    ],
    target: 20000,
    skill: "script",
    view: "shots",
    task: [
      "设计原创漫剧方案：分集钩子、每集时长、角色/服装/场景一致性档案、镜头表、动作对白、音效、图像/视频提示词与授权来源。先等作者确认故事，不声称已经生成图片、配音或成片。",
      "Plan an original comic drama: episodes, hooks, duration, consistent assets, shots, dialogue, sound and image/video prompts with rights records. Await story approval; do not claim to have rendered media.",
    ],
  },
};
export const entries = [
  { id: "long", format: "long", badge: ["连载与长线", "Serial & long-form"] },
  {
    id: "short",
    format: "short",
    badge: ["短故事与反转", "Short stories & twists"],
  },
  {
    id: "screenplay",
    format: "screenplay",
    badge: ["影视与竖屏短剧", "Film & vertical drama"],
  },
  {
    id: "comic",
    format: "comic",
    badge: ["小说改编与分镜", "Adaptation & storyboard"],
  },
];
export const genreRoutes = {
  women: {
    zh: "女性成长与群像",
    en: "Women & ensemble",
    genres: ["女性成长", "女性群像"],
    cast: "女性群像 / Women ensemble",
    romance: "无CP / No romance",
  },
  road: { zh: "公路求生", en: "Road survival", genres: ["公路求生", "末世"] },
  rules: {
    zh: "规则怪谈 / 无限流",
    en: "Rule horror & infinite worlds",
    genres: ["规则怪谈", "无限流"],
  },
  system: {
    zh: "系统 / 重生 / 穿越",
    en: "System, rebirth & portals",
    genres: ["系统", "重生", "穿越"],
  },
  mystery: {
    zh: "都市悬疑与推理",
    en: "Urban mystery",
    genres: ["悬疑推理", "现实"],
  },
  fantasy: {
    zh: "修仙 / 玄幻 / 御兽",
    en: "Cultivation & fantasy",
    genres: ["修仙", "玄幻", "御兽"],
  },
  business: {
    zh: "种田 / 经营 / 基建",
    en: "Farming & management",
    genres: ["种田", "经营", "基建"],
  },
  history: {
    zh: "古代 / 权谋 / 科举",
    en: "History & intrigue",
    genres: ["历史权谋", "科举"],
  },
  romance: {
    zh: "现言 / 古言 / 情感",
    en: "Romance & relationships",
    genres: ["情感", "青春"],
    romance: "强感情线 / Romance focus",
  },
  scifi: {
    zh: "科幻 / 游戏 / 竞技",
    en: "Sci-fi, gaming & sports",
    genres: ["科幻", "游戏", "竞技"],
  },
  lit: {
    zh: "LitRPG / 成长奇幻",
    en: "LitRPG & progression",
    genres: ["LitRPG", "Progression Fantasy"],
  },
  cozy: {
    zh: "治愈 / 日常 / 现实",
    en: "Cozy & everyday life",
    genres: ["Cozy Fantasy", "现实"],
  },
};
export function createForEntry(entry = "long", genre = "") {
  const kind =
    entry === "english"
      ? "long"
      : entry === "learn"
        ? "short"
        : Object.hasOwn(formats, entry)
          ? entry
          : "long";
  const spec = formats[kind],
    project = newProject();
  Object.assign(project, {
    format: kind,
    target: spec.target,
    episodes: kind === "comic" ? 12 : kind === "screenplay" ? 8 : 0,
    episodeSeconds: kind === "comic" ? 60 : kind === "screenplay" ? 120 : 0,
  });
  if (entry === "english")
    Object.assign(project, { language: "English", market: "global" });
  if (entry === "learn") Object.assign(project, { coach: true, mode: "deep" });
  if (genreRoutes[genre]) {
    const route = genreRoutes[genre];
    project.genres = [...route.genres];
    if (route.cast) project.cast = route.cast;
    if (route.romance) project.romance = route.romance;
  }
  return project;
}
export function formatOf(project) {
  return Object.hasOwn(formats, project.format) ? project.format : "long";
}
export function entryTask(entry, lang = "zh") {
  if (entry === "english")
    return "Create an original English-language story plan. Clarify genre, readership, voice, character goals and a possible serial arc. Preserve the author’s romance choice.";
  if (entry === "learn")
    return lang === "zh"
      ? "围绕这本书做一次教学陪练：先问作者想练什么，解释一个方法，给两个示例和一个小练习，等作者自己写。"
      : "Teach one writing technique for this story. Ask what the author wants to practise, then provide two examples and a small exercise.";
  return (formats[entry] || formats.long).task[lang === "zh" ? 0 : 1];
}
