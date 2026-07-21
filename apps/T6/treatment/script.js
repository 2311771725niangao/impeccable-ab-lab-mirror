const resources = [
  { id: "city-memory", title: "城市记忆：被日常保存的地理", kind: "长文", author: "沈遥", date: "2025-03-14", tags: ["城市与空间", "记忆"], progress: 47, description: "从重复的路线、熟悉的声响和身体记住的转弯，理解城市如何被日常保存。" },
  { id: "field-notes", title: "田野笔记的第二次阅读", kind: "方法", author: "林未", date: "2025-03-02", tags: ["研究方法", "写作"], progress: 82, description: "如何让零散记录在回看时仍保留当时的观察力，而不是变成结论的注脚。" },
  { id: "small-archives", title: "小型档案室的公共性", kind: "访谈", author: "陆安", date: "2025-02-26", tags: ["档案", "社群"], progress: 18, description: "从街区收藏到社区叙事，小型档案如何建立可被共享的地方知识。" },
  { id: "map-and-voice", title: "地图之外的声音索引", kind: "论文", author: "周然", date: "2025-02-09", tags: ["声音", "城市与空间"], progress: 100, description: "对声音记录的分类方式，如何改变我们理解公共空间的方式。" },
  { id: "slow-catalog", title: "慢目录：为未完成的研究留白", kind: "随笔", author: "顾北", date: "2025-01-27", tags: ["写作", "研究方法"], progress: 0, description: "目录不是终点；它也可以是一种让问题继续生长的工作方法。" },
  { id: "photo-ethics", title: "照片作为证词之前", kind: "讲座", author: "何栖", date: "2025-01-08", tags: ["影像", "档案"], progress: 61, description: "在引用一张照片之前，先理解它被拍摄、保存和再次观看的条件。" }
];

const state = {
  view: "list",
  query: "",
  tags: new Set(),
  sort: "recent",
  favoritesOnly: false,
  favorites: new Set(),
  selectedId: "city-memory",
  theme: "light",
  font: "regular",
  density: "comfortable",
  reducedMotion: false,
  progress: 47
};

const tags = [...new Set(resources.flatMap((resource) => resource.tags))];
const elements = {
  root: document.documentElement,
  shell: document.getElementById("app-shell"),
  views: [...document.querySelectorAll(".view")],
  nav: [...document.querySelectorAll(".nav-item")],
  tagList: document.getElementById("tag-list"),
  search: document.getElementById("search-input"),
  sort: document.getElementById("sort-select"),
  favoritesOnly: document.getElementById("favorites-only"),
  list: document.getElementById("resource-list"),
  summary: document.getElementById("result-summary"),
  empty: document.getElementById("empty-state"),
  count: document.getElementById("collection-count"),
  progress: document.getElementById("reading-progress"),
  progressValue: document.getElementById("progress-value"),
  readingStatus: document.getElementById("detail-reading-status"),
  toast: document.getElementById("toast")
};

function getSelectedResource() {
  return resources.find((resource) => resource.id === state.selectedId) || resources[0];
}

function renderTagButtons() {
  elements.tagList.innerHTML = tags.map((tag) => `
    <button class="tag-button ${state.tags.has(tag) ? "is-active" : ""}" type="button" data-tag="${tag}" aria-pressed="${state.tags.has(tag)}">${tag}</button>
  `).join("");
}

function filteredResources() {
  const normalized = state.query.trim().toLowerCase();
  const matching = resources.filter((resource) => {
    const haystack = [resource.title, resource.author, resource.kind, resource.description, ...resource.tags].join(" ").toLowerCase();
    return (!normalized || haystack.includes(normalized))
      && (!state.tags.size || resource.tags.some((tag) => state.tags.has(tag)))
      && (!state.favoritesOnly || state.favorites.has(resource.id));
  });
  return matching.sort((a, b) => {
    if (state.sort === "title") return a.title.localeCompare(b.title, "zh-CN");
    if (state.sort === "progress") return b.progress - a.progress;
    return new Date(b.date) - new Date(a.date);
  });
}

function renderResources() {
  const visible = filteredResources();
  elements.count.textContent = `${resources.length} 篇已收录`;
  elements.summary.textContent = visible.length === resources.length ? "全部资料" : `找到 ${visible.length} 篇资料`;
  elements.list.hidden = visible.length === 0;
  elements.empty.hidden = visible.length !== 0;
  elements.list.innerHTML = visible.map((resource) => {
    const isFavorite = state.favorites.has(resource.id);
    return `
      <article class="resource-row">
        <div class="resource-main">
          <p class="resource-kind">${resource.kind} · ${resource.author}</p>
          <button class="resource-title" type="button" data-open-resource="${resource.id}">${resource.title}</button>
          <p class="resource-description">${resource.description}</p>
          <div class="resource-tags">${resource.tags.map((tag) => `<span class="resource-tag">${tag}</span>`).join("")}</div>
        </div>
        <div class="resource-meta">${new Intl.DateTimeFormat("zh-CN", { month: "short", day: "numeric" }).format(new Date(resource.date))}</div>
        <div class="progress-stack"><span>${resource.progress === 100 ? "已读完" : `已读 ${resource.progress}%`}</span><div class="progress-track"><span style="width:${resource.progress}%"></span></div></div>
        <button class="favorite-button ${isFavorite ? "is-favorite" : ""}" type="button" data-favorite="${resource.id}" aria-label="${isFavorite ? "取消收藏" : "收藏"}《${resource.title}》" aria-pressed="${isFavorite}">${isFavorite ? "★" : "☆"}</button>
      </article>
    `;
  }).join("");
}

function updateDetail() {
  const resource = getSelectedResource();
  document.getElementById("detail-title").textContent = resource.title;
  document.getElementById("detail-category").textContent = resource.tags.join(" · ");
  document.getElementById("detail-byline").textContent = `${resource.author} · ${resource.kind} · ${new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "long" }).format(new Date(resource.date))}`;
  elements.progress.value = state.progress;
  elements.progressValue.textContent = `${state.progress}%`;
  elements.readingStatus.textContent = `阅读进度 ${state.progress}%`;
}

function switchView(view) {
  const activeView = document.activeElement?.closest?.(".view")?.dataset.view;
  state.view = view;
  elements.views.forEach((section) => {
    const isCurrent = section.dataset.view === view;
    section.hidden = !isCurrent;
    section.classList.toggle("is-active", isCurrent);
  });
  elements.nav.forEach((button) => {
    const isCurrent = button.dataset.viewTarget === view;
    button.classList.toggle("is-active", isCurrent);
    if (isCurrent) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  if (view === "detail") updateDetail();
  history.replaceState(null, "", `#${view}`);
  if (activeView && activeView !== view) {
    const focusTargets = {
      list: elements.search,
      detail: document.querySelector('[data-view="detail"] .back-button'),
      settings: document.querySelector('[data-theme-choice="light"]')
    };
    window.requestAnimationFrame(() => focusTargets[view]?.focus());
  }
}

let toastTimer;
function showToast(message) {
  window.clearTimeout(toastTimer);
  elements.toast.textContent = message;
  elements.toast.classList.add("is-visible");
  toastTimer = window.setTimeout(() => elements.toast.classList.remove("is-visible"), 2400);
}

function copyCitation() {
  const resource = getSelectedResource();
  const citation = `${resource.author}（${new Date(resource.date).getFullYear()}）。《${resource.title}》。Archive Flow 个人研究库。`;
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(citation).then(() => showToast("引用已复制到剪贴板。")).catch(() => fallbackCopy(citation));
  } else {
    fallbackCopy(citation);
  }
}

function fallbackCopy(text) {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.append(area);
  area.select();
  const copied = document.execCommand("copy");
  area.remove();
  showToast(copied ? "引用已复制到剪贴板。" : "请手动复制引用文本。");
}

function clearFilters() {
  state.query = "";
  state.tags.clear();
  state.favoritesOnly = false;
  elements.search.value = "";
  elements.favoritesOnly.checked = false;
  renderTagButtons();
  renderResources();
}

function setTheme(value) {
  state.theme = value;
  if (value === "system") elements.root.removeAttribute("data-theme");
  else elements.root.dataset.theme = value;
  document.querySelectorAll("[data-theme-choice]").forEach((button) => {
    const isActive = button.dataset.themeChoice === value;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function setFont(value) {
  state.font = value;
  const sizes = { small: "14px", regular: "16px", large: "18px" };
  elements.root.style.setProperty("--font-size", sizes[value]);
  document.querySelectorAll("[data-font-choice]").forEach((button) => {
    const isActive = button.dataset.fontChoice === value;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function setDensity(value) {
  state.density = value;
  elements.shell.classList.toggle("is-compact", value === "compact");
  document.querySelectorAll("[data-density-choice]").forEach((button) => {
    const isActive = button.dataset.densityChoice === value;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

document.addEventListener("click", (event) => {
  const viewControl = event.target.closest("[data-view-target]");
  if (viewControl) {
    switchView(viewControl.dataset.viewTarget);
    return;
  }
  const tag = event.target.closest("[data-tag]");
  if (tag) {
    const value = tag.dataset.tag;
    state.tags.has(value) ? state.tags.delete(value) : state.tags.add(value);
    renderTagButtons();
    renderResources();
    return;
  }
  const favorite = event.target.closest("[data-favorite]");
  if (favorite) {
    const id = favorite.dataset.favorite;
    state.favorites.has(id) ? state.favorites.delete(id) : state.favorites.add(id);
    renderResources();
    showToast(state.favorites.has(id) ? "已加入收藏。" : "已移出收藏。");
    return;
  }
  const resource = event.target.closest("[data-open-resource]");
  if (resource) {
    state.selectedId = resource.dataset.openResource;
    const selected = getSelectedResource();
    state.progress = selected.progress;
    switchView("detail");
    return;
  }
  const section = event.target.closest("[data-section]");
  if (section) {
    const target = document.getElementById(section.dataset.section);
    document.querySelectorAll(".toc-item").forEach((button) => button.classList.toggle("is-current", button === section));
    target?.scrollIntoView({ behavior: state.reducedMotion ? "auto" : "smooth", block: "start" });
    return;
  }
  const theme = event.target.closest("[data-theme-choice]");
  if (theme) return setTheme(theme.dataset.themeChoice);
  const font = event.target.closest("[data-font-choice]");
  if (font) return setFont(font.dataset.fontChoice);
  const density = event.target.closest("[data-density-choice]");
  if (density) return setDensity(density.dataset.densityChoice);
});

elements.search.addEventListener("input", (event) => { state.query = event.target.value; renderResources(); });
elements.sort.addEventListener("change", (event) => { state.sort = event.target.value; renderResources(); });
elements.favoritesOnly.addEventListener("change", (event) => { state.favoritesOnly = event.target.checked; renderResources(); });
document.getElementById("clear-filters").addEventListener("click", clearFilters);
document.getElementById("empty-reset").addEventListener("click", clearFilters);
document.getElementById("copy-citation").addEventListener("click", copyCitation);
elements.progress.addEventListener("input", (event) => {
  state.progress = Number(event.target.value);
  getSelectedResource().progress = state.progress;
  updateDetail();
  renderResources();
});
document.getElementById("reduced-motion").addEventListener("change", (event) => {
  state.reducedMotion = event.target.checked;
  elements.root.dataset.reducedMotion = String(state.reducedMotion);
  showToast(state.reducedMotion ? "已减少界面动效。" : "已恢复界面动效。");
});

renderTagButtons();
renderResources();
updateDetail();
setTheme(state.theme);
setFont(state.font);
setDensity(state.density);
const initialView = window.location.hash.slice(1);
if (["list", "detail", "settings"].includes(initialView)) switchView(initialView);
