import { formats, entries, genreRoutes, formatOf } from "./formats.mjs";
const escape = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const paths = {
  long: "M5 5h7c3 0 4 2 4 2s1-2 4-2h7v22h-7c-3 0-4 2-4 2s-1-2-4-2H5z M16 7v22",
  short: "M9 4h11l6 6v19H9z M20 4v7h6 M13 16h9 M13 21h7",
  screenplay:
    "M5 10h24v19H5z M5 4h24v6H5z M10 4l-3 6 M18 4l-3 6 M26 4l-3 6 M15 15l8 5-8 5z",
  comic:
    "M4 5h26v23H4z M4 14h26 M16 5v9 M13 14v14 M24 14v14 M18 19l4 4 M6 22l4-4",
  english: "M5 7h24v22H5z M10 7v22 M15 13h10 M15 18h8 M15 23h10",
  learn: "M4 12l13-7 13 7-13 7z M9 16v8c6 5 10 5 16 0v-8 M30 12v12",
};
export const homeIcon = (id) =>
  `<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[id] || paths.long}"/></svg>`;

export function homeHTML(
  state,
  registry,
  lang,
  tab = "create",
  filter = "all",
  labels = {},
) {
  const t = (a, b) => (lang === "zh" ? a : b),
    esc = escape;
  const projects = state.projects;
  const nav = [
    ["create", "开始创作", "Start writing", "long"],
    ["library", "我的作品", "My projects", "short"],
    ["genres", "题材灵感", "Genre ideas", "english"],
    ["adapt", "改编工作室", "Adaptation studio", "comic"],
    ["tools", "全部创作工具", "Writing tools", "learn"],
  ];
  const genreList = () =>
    Object.entries(genreRoutes)
      .map(
        ([id, r]) =>
          `<button class="genre-route" data-genre-route="${id}"><span>${esc(t(r.zh, r.en))}</span><small>${esc(r.genres.join(" / "))}</small></button>`,
      )
      .join("");
  const bookList = (limit = Infinity) =>
    projects
      .filter((p) => filter === "all" || formatOf(p) === filter)
      .slice(0, limit)
      .map((p) => {
        const kind = formatOf(p),
          spec = formats[kind],
          n = p.chapters.reduce((s, c) => s + c.text.length, 0),
          progress = p.target
            ? Math.min(100, Math.round((n / p.target) * 100))
            : 0;
        return `<article class="project-tile" data-book-title="${esc(p.title.toLowerCase())}"><div class="project-jacket tone-${kind}" aria-hidden="true">${homeIcon(kind)}<span>${esc(t(spec.zh, spec.en))}</span></div><div class="project-information"><small>${esc(t(spec.zh, spec.en))} / ${esc(p.language)}</small><h3>${esc(p.title)}</h3><p>${esc(p.genres.slice(0, 3).join(" / ") || t("题材待设定", "Choose a genre"))}</p><progress class="project-progress" max="100" value="${progress}" aria-label="${t("目标完成度", "Target progress")}"></progress><small>${n.toLocaleString()} ${t("字符", "characters")} · ${p.chapters.length} ${t("章 / 场景", "chapters / scenes")}</small><button class="project-continue" data-project="${p.id}">${t("继续创作", "Continue writing")}</button></div></article>`;
      })
      .join("") ||
    `<div class="home-empty">${homeIcon("long")}<h3>${t("这里会放下你写过的每个故事", "A place for every story you write")}</h3><p>${t("选择一种创作形式，先记下你的第一个想法。", "Choose a format and put down your first idea.")}</p><button class="primary" data-preset="long">${t("新建第一部作品", "Create your first project")}</button></div>`;
  const actions = `<div class="home-actions"><button data-action="import-text">${t("导入正文", "Import manuscript")}</button><button data-action="restore">${t("导入作品备份", "Import backup")}</button><button data-action="backup">${t("下载作品备份", "Download backup")}</button></div>`;
  const formatsHTML = entries
    .map((entry) => {
      const spec = formats[entry.format];
      return `<article class="format-card tone-${entry.id}"><div class="format-art art-${entry.id}" aria-hidden="true"><div class="format-paper">${homeIcon(entry.id)}<i></i><i></i><i></i></div><span class="format-art-label">${esc(t(entry.badge[0], entry.badge[1]))}</span></div><div class="format-description"><h3>${esc(t(spec.zh, spec.en))}</h3><p>${esc(t(...spec.description))}</p><button data-preset="${entry.id}" aria-label="${esc(t("新建", "Create ") + t(spec.zh, spec.en))}">${t("开始创作", "Start writing")}${homeIcon(entry.id)}</button></div></article>`;
    })
    .join("");
  let content = "";
  if (tab === "create")
    content = `<section class="home-hero"><div><p class="home-greeting">${t("你的创作工作台", "Your writing studio")}</p><h1>${t("一个想法，<br>可以有很多种写法。", "One idea.<br>Many ways to tell it.")}</h1><p class="home-lead">${t("写一部长篇，讲一个短故事，<br>或把小说变成剧本与漫剧分镜。", "A novel, a short story, a screenplay —<br>or a storyboard for your next adaptation.")}</p><div class="home-actions"><button class="primary" data-action="new-project">${t("自由创建作品", "Create a custom project")}</button><button data-home-tab="library">${t("打开我的作品", "Open my projects")}</button></div></div><div class="story-path" aria-label="${t("从故事到分镜的创作路径", "A path from story to storyboard")}"><div class="path-manuscript"><span>${t("从文字出发", "Begin with words")}</span>${homeIcon("long")}<b>${t("故事", "Story")}</b><i></i><i></i><i></i></div><div class="path-script">${homeIcon("screenplay")}<b>${t("剧本", "Script")}</b><span>${t("场景 · 动作 · 对白", "Scenes · Action · Dialogue")}</span></div><div class="path-frames"><span>${t("让画面有故事", "Give every frame a story")}</span><div>${homeIcon("comic")}${homeIcon("screenplay")}${homeIcon("comic")}</div><b>${t("分镜与漫剧", "Storyboard & comic drama")}</b></div></div></section><section class="home-section"><div class="home-section-heading"><h2>${t("今天，想写点什么？", "What would you like to create?")}</h2><span>${t("先选形式，再自由组合题材", "Choose a format, then combine genres")}</span></div><div class="format-grid">${formatsHTML}</div><div class="secondary-entries"><button data-preset="english">${homeIcon("english")}<span><strong>${t("英文与国际创作", "Write for a global audience")}</strong><small>${t("英文原创、海外本地化与类型写作", "Original English fiction, localization & genre craft")}</small></span></button><button data-preset="learn">${homeIcon("learn")}<span><strong>${t("边学边写", "Learn as you write")}</strong><small>${t("讲方法、看示例，让作者自己练习", "A method, two examples, and room to practise")}</small></span></button></div></section><section class="home-section"><div class="home-section-heading"><h2>${t("从喜欢的题材开始", "Start with a genre you love")}</h2><button data-home-tab="genres">${t("展开全部题材", "Explore genres")}</button></div><div class="genre-preview">${Object.entries(
      genreRoutes,
    )
      .slice(0, 6)
      .map(
        ([id, r]) =>
          `<button data-genre-route="${id}">${esc(t(r.zh, r.en))}</button>`,
      )
      .join(
        "",
      )}</div><p class="home-caption">${t("男频、女频、大女主、无 CP、无男主与群像可分别设置，不自动替你决定感情线。", "Audience, cast and romance are separate choices. Your story decides the combination.")}</p></section><section class="home-section"><div class="home-section-heading"><h2>${t("继续你的故事", "Pick up your story")}</h2><button data-home-tab="library">${t("查看全部作品", "View all projects")} (${projects.length})</button></div><div class="project-grid">${bookList(3)}</div></section>`;
  if (tab === "library")
    content = `<section class="home-section"><div class="home-title-row"><div><p class="home-greeting">${t("保存每一次灵光", "Keep every spark")}</p><h1>${t("我的作品", "My projects")}</h1></div><button class="primary" data-action="new-project">${t("新建作品", "New project")}</button></div><div class="library-toolbar"><div class="format-filters">${[["all", t("全部", "All")], ...Object.entries(formats).map(([id, f]) => [id, t(f.zh, f.en)])].map(([id, label]) => `<button data-format-filter="${id}" class="${filter === id ? "selected" : ""}" aria-pressed="${filter === id}">${esc(label)}</button>`).join("")}</div><input id="search-books" aria-label="${t("搜索作品", "Search projects")}" placeholder="${t("搜索作品名称", "Search project titles")}"></div><div class="project-grid" id="books">${bookList()}</div>${actions}<p class="home-caption">${t("两个浏览器各自保存；用作品备份迁移。普通备份为明文，不含保存的 API Key。", "Browsers store work separately. Transfer with backups; normal backups are plaintext and omit saved API keys.")}</p></section>`;
  if (tab === "genres")
    content = `<section class="home-section"><p class="home-greeting">${t("不必只选一种", "You can combine them")}</p><h1>${t("题材，是故事的起点。", "A genre is a starting point.")}</h1><p class="home-lead">${t("从下面的组合开启长篇设定；创建时仍可修改形式、人物结构、感情线和全部题材。", "Begin with a combination below. You can still change the format, cast, romance and genre choices.")}</p><div class="genre-directory">${genreList()}</div><div class="home-note"><strong>${t("人物要有自己的生活", "Give characters lives of their own")}</strong><p>${t("专属工具记录燃料与物资、副本与规则、系统数值、证据与真相，也记录人物目标、知情和成长。", "Track supplies, dungeons, rules, progression and evidence alongside goals, knowledge and character growth.")}</p><button data-preset="long">${t("自定义题材组合", "Build your own combination")}</button></div></section>`;
  if (tab === "adapt")
    content = `<section class="home-section"><p class="home-greeting">${t("让故事换一种表达", "Find another form for your story")}</p><h1>${t("从小说，到剧本与分镜。", "From novel to script to storyboard.")}</h1><p class="home-lead">${t("保留人物和故事因果，重新组织场景、对白与画面。", "Keep characters and causality intact as you rethink scenes, dialogue and visual storytelling.")}</p><div class="adaptation-layout"><div class="adaptation-feature">${homeIcon("comic")}<h2>${t("用已有作品开始改编", "Adapt an existing project")}</h2><p>${t("选择你自己的作品与章节，复制为独立改编项目。原稿保留，内容发送给 AI 前仍会预览。", "Choose a project and chapter to copy into a separate adaptation. The original stays intact; AI requests still require review.")}</p><button class="primary" data-action="adapt-project">${t("选择作品开始改编", "Choose a project to adapt")}</button></div><div class="adaptation-steps"><article><strong>${t("改编方案与分集", "Adaptation & episodes")}</strong><p>${t("人物目标、关键转折、集尾钩子", "Character goals, turns and episode hooks")}</p></article><article><strong>${t("剧本与角色资产", "Script & consistent assets")}</strong><p>${t("场景、动作、对白、服装和授权来源", "Scenes, action, dialogue, wardrobe and rights")}</p></article><article><strong>${t("分镜与制作资料", "Storyboard & production pack")}</strong><p>${t("镜头、音画提示词、制作 JSON 与 SRT 字幕", "Shots, media prompts, production JSON and SRT")}</p></article></div></div><div class="secondary-entries"><button data-preset="screenplay">${homeIcon("screenplay")}<span><strong>${t("从零写原创剧本", "Write an original screenplay")}</strong><small>${t("不需要先有小说", "No existing novel required")}</small></span></button><button data-preset="comic">${homeIcon("comic")}<span><strong>${t("从零设计漫剧分镜", "Create an original comic drama")}</strong><small>${t("先搭故事，再拆镜头", "Story first, then shots")}</small></span></button></div><p class="home-caption">${t("这里生成和管理剧本、分镜及提示词。图片、配音和成片渲染仍由你选择的外部工具完成。请确认改编与素材授权。", "This workspace develops scripts, storyboards and prompts. Image, voice and video rendering use external tools. Verify adaptation and asset rights.")}</p></section>`;
  if (tab === "tools")
    content = `<section class="home-section"><p class="home-greeting">${t("在需要的地方，推敲得更细", "A closer look at every part")}</p><h1>${t("创作工具箱", "Writing toolkit")}</h1><p class="home-lead">${t("人物、大纲、开篇、对白、逻辑、文风、翻译和投稿；选工具，再选要处理的作品。", "Characters, outlines, openings, dialogue, continuity, style, translation and submissions. Choose a tool and the project to work on.")}</p><div class="actions"><button data-category="all">${t("全部", "All")}</button><button data-category="logic">${t("悬疑与强逻辑", "Story logic")}</button><button data-category="research">${t("专业与核查", "Research")}</button><button data-open-tool="article">${t("文章论证", "Argument review")}</button><button data-open-tool="audit">${t("剧情逻辑审查", "Plot audit")}</button></div><input id="tool-search" aria-label="${t("搜索工具", "Search tools")}" placeholder="${t("搜索技能名或用途", "Search a tool or purpose")}"><div class="tool-directory">${registry.skills.map((r) => `<button class="tool-entry" data-group="${["profession", "factcheck"].includes(r.name) ? "research" : registry.workflows?.routes[r.name] || ["continuity", "memory", "world", "outline"].includes(r.name) ? "logic" : "other"}" data-open-tool="${esc(r.name)}" data-tool-search="${esc((r.name + " " + (labels[r.name] || "") + " " + r.description).toLowerCase())}"><strong>${esc(lang === "en" ? labels[r.name] || r.name : r.description.split("。")[0].replace(/^中文网文/, ""))}</strong><span>${esc(lang === "en" ? "Use " + (labels[r.name] || r.name) + " with your selected project. Review the prompt before sending." : r.description)}</span><small>${t("用于我的作品", "Use with a project")}</small></button>`).join("")}</div></section>`;
  return `<main class="studio-home"><aside class="home-sidebar"><div class="home-sidebar-title">${t("创作空间", "Your workspace")}</div><nav aria-label="${t("创作导航", "Studio navigation")}">${nav.map(([id, zh, en, icon]) => `<button data-home-tab="${id}" class="${tab === id ? "active" : ""}" ${tab === id ? 'aria-current="page"' : ""}>${homeIcon(icon)}<span>${t(zh, en)}</span>${id === "library" ? `<small>${projects.length}</small>` : ""}</button>`).join("")}</nav><div class="sidebar-bottom"><button data-action="settings">${t("连接自己的 AI", "Connect your AI")}</button><button data-action="vault">${t("本地保存与备份", "Storage & backups")}</button><p><span class="local-dot"></span>${t("免密码 · 作品保存在本地", "Passwordless · Stored locally")}</p></div></aside><div class="home-content">${content}<footer class="home-footer"><span>网文工坊 · WebNovel Studio v1.0.0</span><span>${t("作者决定故事，AI 帮你推敲。", "The story is yours. AI helps you work on it.")}</span></footer></div></main>`;
}
