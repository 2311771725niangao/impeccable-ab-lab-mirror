const events = [
  { id: 1, title: "地表之下：城市考古展", date: "周六 10:00", period: "本周末", type: "展览", area: "上城", venue: "南山档案馆" },
  { id: 2, title: "纸上潮汐独立出版展", date: "周六 13:00", period: "本周末", type: "展览", area: "拱墅", venue: "运河旧仓" },
  { id: 3, title: "听见桥梁：现场采样", date: "周六 19:30", period: "本周末", type: "演出", area: "西湖", venue: "湖滨声场" },
  { id: 4, title: "慢速字体工作坊", date: "周日 09:30", period: "本周末", type: "工作坊", area: "上城", venue: "M8 工作室" },
  { id: 5, title: "夜航电影放映", date: "周日 20:00", period: "本周末", type: "放映", area: "滨江", venue: "江岸剧场" },
  { id: 6, title: "失重花园装置展", date: "周日 11:00", period: "本周末", type: "展览", area: "西湖", venue: "青芝空间" },
  { id: 7, title: "城市边角摄影散步", date: "周三 18:30", period: "本周", type: "工作坊", area: "拱墅", venue: "大关集合点" },
  { id: 8, title: "合成器与竹笛", date: "周五 21:00", period: "本周", type: "演出", area: "上城", venue: "巷口俱乐部" },
  { id: 9, title: "二手知识交换会", date: "周四 14:00", period: "本周", type: "讲座", area: "西湖", venue: "树下书房" },
  { id: 10, title: "无主之物设计展", date: "周五 10:00", period: "本周", type: "展览", area: "滨江", venue: "白塔空间" },
  { id: 11, title: "清晨短片单元", date: "周二 08:00", period: "本周", type: "放映", area: "上城", venue: "早鸟影院" },
  { id: 12, title: "山径声音档案", date: "周三 15:00", period: "本周", type: "展览", area: "西湖", venue: "北山实验室" },
  { id: 13, title: "漂浮的地方志", date: "07-29 10:00", period: "下周", type: "展览", area: "拱墅", venue: "运河美术馆" },
  { id: 14, title: "为陌生人做一把椅子", date: "07-30 13:30", period: "下周", type: "工作坊", area: "滨江", venue: "工造社" },
  { id: 15, title: "午夜电台公开录制", date: "07-31 22:00", period: "下周", type: "演出", area: "上城", venue: "无线电场" },
  { id: 16, title: "微型气候读书会", date: "08-01 19:00", period: "下周", type: "讲座", area: "西湖", venue: "树下书房" },
  { id: 17, title: "失落网页博物馆", date: "08-02 11:00", period: "下周", type: "展览", area: "滨江", venue: "像素仓库" },
  { id: 18, title: "屋顶默片放映", date: "08-02 20:30", period: "下周", type: "放映", area: "拱墅", venue: "北站天台" },
  { id: 19, title: "临时河流计划", date: "08-05 09:00", period: "本月", type: "展览", area: "上城", venue: "城市水台" },
  { id: 20, title: "口袋里的公共空间", date: "08-08 14:00", period: "本月", type: "讲座", area: "滨江", venue: "开放会议室" },
  { id: 21, title: "夜间植物标本", date: "08-09 19:30", period: "本月", type: "工作坊", area: "西湖", venue: "青芝空间" },
  { id: 22, title: "回声地图首演", date: "08-12 20:00", period: "本月", type: "演出", area: "拱墅", venue: "运河旧仓" },
  { id: 23, title: "一平方米建筑电影节", date: "08-16 10:00", period: "本月", type: "放映", area: "上城", venue: "南山档案馆" },
  { id: 24, title: "无法保存的颜色", date: "08-20 11:00", period: "本月", type: "展览", area: "滨江", venue: "白塔空间" }
];

const state = { period: "全部", type: "全部", area: "全部", saved: new Set(), savedOnly: false, dialogEvent: null, opener: null };
const list = document.querySelector("#eventList");
const emptyState = document.querySelector("#emptyState");
const count = document.querySelector("#resultsCount");
const heroCount = document.querySelector("#heroCount");
const summary = document.querySelector("#resultsSummary");
const clearButton = document.querySelector("#clearFilters");
const typeFilter = document.querySelector("#typeFilter");
const areaFilter = document.querySelector("#areaFilter");
const dialog = document.querySelector("#eventDialog");
const toast = document.querySelector("#toast");
const periodButtons = [...document.querySelectorAll("[data-period]")];
let toastTimer;

const descriptions = {
  展览: "沿着作品的线索慢慢走，留一点时间给驻足、观看与重新发现。",
  演出: "一场只在现场成立的声音与身体实验，适合把注意力暂时交给舞台。",
  工作坊: "带着好奇来，也带着一点可以亲手完成的东西离开。",
  放映: "在暗下来的空间里，和一群陌生人共享一段完整的观看时间。",
  讲座: "从一个具体的问题出发，在开放的讨论里交换新的观察角度。"
};

function filteredEvents() {
  return events.filter((event) => (
    (state.period === "全部" || event.period === state.period) &&
    (state.type === "全部" || event.type === state.type) &&
    (state.area === "全部" || event.area === state.area) &&
    (!state.savedOnly || state.saved.has(event.id))
  ));
}

function filtersActive() {
  return state.period !== "全部" || state.type !== "全部" || state.area !== "全部" || state.savedOnly;
}

function formatDate(date) {
  const [day, time] = date.split(" ");
  return `${day}<br>${time || ""}`;
}

function render() {
  const visible = filteredEvents();
  list.setAttribute("aria-busy", "true");
  count.textContent = visible.length;
  heroCount.textContent = filtersActive() ? visible.length : events.length;
  document.querySelector("#savedCount").textContent = state.saved.size;
  document.querySelector("#savedFilter").setAttribute("aria-pressed", String(state.savedOnly));
  clearButton.hidden = !filtersActive();
  const activeBits = [state.period === "全部" ? "所有时间" : state.period, state.type === "全部" ? "所有类型" : state.type, state.area === "全部" ? "所有区域" : state.area];
  if (state.savedOnly) activeBits.push("仅收藏");
  summary.textContent = activeBits.join(" · ");
  list.replaceChildren();
  visible.forEach((event, index) => {
    const card = document.createElement("article");
    card.className = "event-card";
    card.style.setProperty("--i", String(Math.min(index, 9)));
    card.innerHTML = `
      <time class="event-date">${formatDate(event.date)}</time>
      <button class="event-open" type="button" data-open="${event.id}" aria-label="查看 ${event.title} 详情">
        <span class="event-type">${event.type} · ${event.area}</span>
        <h3 class="event-title">${event.title}</h3>
        <p class="event-place">${event.venue}</p>
      </button>
      <button class="favorite-button" type="button" data-favorite="${event.id}" aria-pressed="${state.saved.has(event.id)}" aria-label="${state.saved.has(event.id) ? "取消收藏" : "收藏"} ${event.title}">${state.saved.has(event.id) ? "♥" : "♡"}</button>`;
    list.append(card);
  });
  emptyState.hidden = visible.length !== 0;
  list.hidden = visible.length === 0;
  requestAnimationFrame(() => list.setAttribute("aria-busy", "false"));
}

function syncPeriodButtons() {
  periodButtons.forEach((button) => {
    const active = button.dataset.period === state.period;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-checked", String(active));
    button.tabIndex = active ? 0 : -1;
  });
}

function announce(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2400);
}

function toggleFavorite(id) {
  const event = events.find((item) => item.id === id);
  if (state.saved.has(id)) {
    state.saved.delete(id);
    announce(`已从收藏中移除「${event.title}」`);
  } else {
    state.saved.add(id);
    announce(`已收藏「${event.title}」`);
  }
  if (state.dialogEvent?.id === id) fillDialog(event);
  render();
}

function fillDialog(event) {
  state.dialogEvent = event;
  document.querySelector("#dialogType").textContent = `${event.type} · ${event.period}`;
  document.querySelector("#dialogTitle").textContent = event.title;
  document.querySelector("#dialogDescription").textContent = descriptions[event.type];
  document.querySelector("#dialogDate").textContent = event.date;
  document.querySelector("#dialogVenue").textContent = event.venue;
  document.querySelector("#dialogArea").textContent = event.area;
  const favorite = document.querySelector("#dialogFavorite");
  const saved = state.saved.has(event.id);
  favorite.textContent = saved ? "♥ 已收藏" : "♡ 收藏活动";
  favorite.setAttribute("aria-pressed", String(saved));
}

function openDialog(id, opener) {
  const event = events.find((item) => item.id === id);
  state.opener = opener;
  fillDialog(event);
  dialog.showModal();
}

function clearFilters() {
  state.period = "全部";
  state.type = "全部";
  state.area = "全部";
  state.savedOnly = false;
  typeFilter.value = "全部";
  areaFilter.value = "全部";
  syncPeriodButtons();
  render();
  announce("已显示全部活动");
}

periodButtons.forEach((button, index) => {
  button.addEventListener("click", () => { state.period = button.dataset.period; state.savedOnly = false; syncPeriodButtons(); render(); });
  button.addEventListener("keydown", (event) => {
    const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, Home: -index, End: periodButtons.length - 1 - index };
    if (!(event.key in keys)) return;
    event.preventDefault();
    const next = (index + keys[event.key] + periodButtons.length) % periodButtons.length;
    periodButtons[next].click();
    periodButtons[next].focus();
  });
});
typeFilter.addEventListener("change", () => { state.type = typeFilter.value; state.savedOnly = false; render(); });
areaFilter.addEventListener("change", () => { state.area = areaFilter.value; state.savedOnly = false; render(); });
document.querySelector("#clearFilters").addEventListener("click", clearFilters);
document.querySelector("#emptyClear").addEventListener("click", clearFilters);
document.querySelector("#savedFilter").addEventListener("click", () => { state.savedOnly = !state.savedOnly; render(); });
list.addEventListener("click", (event) => {
  const favorite = event.target.closest("[data-favorite]");
  if (favorite) return toggleFavorite(Number(favorite.dataset.favorite));
  const opener = event.target.closest("[data-open]");
  if (opener) openDialog(Number(opener.dataset.open), opener);
});
document.querySelector("#dialogFavorite").addEventListener("click", () => toggleFavorite(state.dialogEvent.id));
dialog.addEventListener("close", () => {
  const replacementOpener = state.dialogEvent && list.querySelector(`[data-open="${state.dialogEvent.id}"]`);
  (replacementOpener || state.opener)?.focus();
  state.opener = null;
});

syncPeriodButtons();
render();
