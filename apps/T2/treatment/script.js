const incidents = [
  { id: "SY-2048", region: "华东", severity: "严重", status: "处理中", order: "CN-883104", route: "宁波 → 杭州", cause: "温控偏离", eta: "延误 6h", owner: "周晴" },
  { id: "SY-2041", region: "华南", severity: "严重", status: "待分配", order: "CN-882991", route: "深圳 → 厦门", cause: "承运商中断", eta: "延误 9h", owner: "—" },
  { id: "SY-2036", region: "华东", severity: "中等", status: "监控中", order: "CN-882772", route: "上海 → 苏州", cause: "仓库拥堵", eta: "延误 2h", owner: "陈野" },
  { id: "SY-2029", region: "西南", severity: "严重", status: "处理中", order: "CN-882451", route: "成都 → 昆明", cause: "道路封闭", eta: "延误 11h", owner: "罗宁" },
  { id: "SY-2022", region: "华北", severity: "轻微", status: "监控中", order: "CN-882164", route: "天津 → 北京", cause: "扫描缺失", eta: "准时", owner: "许伊" },
  { id: "SY-2017", region: "华东", severity: "严重", status: "待分配", order: "CN-881908", route: "合肥 → 南京", cause: "库存不一致", eta: "延误 4h", owner: "—" },
  { id: "SY-2009", region: "华中", severity: "中等", status: "处理中", order: "CN-881663", route: "武汉 → 长沙", cause: "分拣延迟", eta: "延误 3h", owner: "江齐" },
  { id: "SY-1998", region: "华东", severity: "轻微", status: "已解决", order: "CN-881205", route: "温州 → 绍兴", cause: "标签重打", eta: "准时", owner: "周晴" }
];

const ui = {
  region: document.querySelector("#regionFilter"), severity: document.querySelector("#severityFilter"), search: document.querySelector("#searchInput"),
  queue: document.querySelector("#queueList"), statePanel: document.querySelector("#statePanel"), queueCount: document.querySelector("#queueCount"), queueNote: document.querySelector("#queueNote"),
  body: document.querySelector("#ordersBody"), selectAll: document.querySelector("#selectAll"), selectedCount: document.querySelector("#selectedCount"), batch: document.querySelector("#batchResolve"),
  appShell: document.querySelector(".app-shell"), drawer: document.querySelector("#detailDrawer"), drawerContent: document.querySelector("#drawerContent"), closeDrawer: document.querySelector("#closeDrawer"), scrim: document.querySelector("#scrim"), toast: document.querySelector("#toast"),
  stateButtons: [...document.querySelectorAll(".state-button")], dialog: document.querySelector("#shortcutDialog"), help: document.querySelector("#helpButton"), closeHelp: document.querySelector("#closeHelp")
};

let activeState = "populated";
let selectedIds = new Set();
let openIncidentId = null;
let lastTrigger = null;
let toastTimer;
let drawerTimer;

function filteredIncidents() {
  const query = ui.search.value.trim().toLowerCase();
  return incidents.filter((item) => (ui.region.value === "全部" || item.region === ui.region.value)
    && (ui.severity.value === "全部" || item.severity === ui.severity.value)
    && (!query || [item.id, item.order, item.route, item.cause, item.owner].join(" ").toLowerCase().includes(query)));
}

function chip(type, value) { return `<span class="${type}-chip ${value}">${value}</span>`; }

function renderQueue(data) {
  ui.queue.innerHTML = data.map((item) => `<button class="incident-row" type="button" data-open="${item.id}" aria-label="查看 ${item.id} ${item.cause} 详情"><span class="id">${item.id}<small class="route">${item.order}</small></span><span class="cause">${item.cause}<small class="route">${item.route}</small></span>${chip("severity", item.severity)}<span class="owner">负责人 · ${item.owner}</span>${chip("status", item.status)}<span class="row-arrow" aria-hidden="true">›</span></button>`).join("");
  ui.queue.querySelectorAll("[data-open]").forEach((button) => button.addEventListener("click", () => openDrawer(button.dataset.open, button)));
}

function renderTable(data) {
  ui.body.innerHTML = data.map((item) => `<tr><td><input type="checkbox" class="row-check" data-select="${item.id}" ${selectedIds.has(item.id) ? "checked" : ""} aria-label="选择 ${item.id}" /></td><td><strong>${item.id}</strong><small>${item.region} · ${item.severity}</small></td><td><strong>${item.order}</strong><small>${item.route}</small></td><td>${item.cause}</td><td>${item.eta}</td><td>${item.owner}</td><td>${chip("status", item.status)}</td><td><button class="table-action" data-open="${item.id}" type="button">查看</button></td></tr>`).join("");
  ui.body.querySelectorAll("[data-select]").forEach((box) => box.addEventListener("change", () => { box.checked ? selectedIds.add(box.dataset.select) : selectedIds.delete(box.dataset.select); updateSelection(); }));
  ui.body.querySelectorAll("[data-open]").forEach((button) => button.addEventListener("click", () => openDrawer(button.dataset.open, button)));
}

function updateSelection() {
  const data = filteredIncidents();
  const visibleSelected = data.filter((item) => selectedIds.has(item.id)).length;
  ui.selectedCount.textContent = visibleSelected ? `已选择 ${visibleSelected} 项` : "未选择";
  ui.batch.disabled = visibleSelected === 0;
  ui.selectAll.checked = data.length > 0 && data.every((item) => selectedIds.has(item.id));
  ui.selectAll.indeterminate = visibleSelected > 0 && visibleSelected < data.length;
}

function renderState() {
  const data = filteredIncidents();
  const nonData = activeState !== "populated";
  ui.statePanel.hidden = !nonData;
  ui.queue.hidden = nonData;
  document.querySelector(".orders-section").hidden = nonData;
  ui.queueCount.textContent = activeState === "populated" ? data.length : "—";
  ui.queueNote.textContent = activeState === "populated" ? (data.length ? "按风险等级与预计延误排序" : "当前筛选没有待处理异常") : "演示状态";
  ui.stateButtons.forEach((button) => { button.classList.toggle("is-active", button.dataset.state === activeState); button.setAttribute("aria-pressed", String(button.dataset.state === activeState)); });
  if (activeState === "populated") { renderQueue(data); renderTable(data); updateSelection(); return; }
  const states = {
    loading: { kicker: "正在同步", title: "正在收集各节点信号", text: "订单与承运商状态将在几秒内回到当前视图。", action: "完成同步" },
    empty: { kicker: "没有待办", title: "这个范围内没有异常", text: "可以调整地区、严重度或时间范围，继续查看其他风险。", action: "恢复数据" },
    error: { kicker: "同步中断", title: "风险队列暂时不可用", text: "最新承运商状态没有写入。已保留你当前的筛选条件。", action: "重试同步" },
    permission: { kicker: "访问受限", title: "你没有查看此范围的权限", text: "请向区域管理员申请华东供应链异常的查看权限。", action: "返回数据" }
  };
  if (activeState === "loading") ui.statePanel.innerHTML = `<div><p class="eyebrow">${states.loading.kicker}</p><div class="skeleton"></div><div class="skeleton" style="margin-top:8px"></div><h3>${states.loading.title}</h3><p>${states.loading.text}</p><button id="stateAction" class="primary-button" type="button">${states.loading.action}</button></div>`;
  else { const item = states[activeState]; ui.statePanel.innerHTML = `<div><p class="eyebrow">${item.kicker}</p><h3>${item.title}</h3><p>${item.text}</p><button id="stateAction" class="primary-button" type="button">${item.action}</button></div>`; }
  document.querySelector("#stateAction").addEventListener("click", () => { const previousState = activeState; activeState = "populated"; renderState(); announce(previousState === "error" ? "同步已恢复，风险队列已刷新" : "已返回风险队列"); });
}

function openDrawer(id, trigger) {
  const item = incidents.find((incident) => incident.id === id); if (!item) return;
  openIncidentId = id; lastTrigger = trigger;
  ui.drawerContent.innerHTML = `<h2 id="drawerTitle" class="drawer-title">${item.id}</h2><p class="drawer-route">${item.order} · ${item.route}</p><div class="detail-grid"><div><span>风险原因</span><strong>${item.cause}</strong></div><div><span>严重度</span>${chip("severity", item.severity)}</div><div><span>当前负责人</span><strong>${item.owner}</strong></div><div><span>预计影响</span><strong>${item.eta}</strong></div></div><section class="timeline" aria-label="处理轨迹"><h3>处理轨迹</h3><ol><li><strong>09:18 · 信号触发</strong>温控读数连续 15 分钟超出阈值。</li><li><strong>09:22 · 已分配</strong>${item.owner === "—" ? "等待值班人员接手。" : `已通知 ${item.owner}。`}</li><li><strong>下一步 · 09:45 前</strong>确认补救运输方案并同步客户。</li></ol></section><div class="drawer-actions"><button id="drawerResolve" class="primary-button" type="button" ${item.status === "已解决" ? "disabled" : ""}>${item.status === "已解决" ? "已处理" : "标记已处理"}</button><button id="drawerCloseAction" class="secondary-button" type="button">关闭</button></div>`;
  clearTimeout(drawerTimer); ui.appShell.inert = true; ui.drawer.inert = false; ui.drawer.classList.add("is-open"); ui.drawer.setAttribute("aria-hidden", "false"); ui.drawer.setAttribute("aria-modal", "true"); ui.scrim.hidden = false; requestAnimationFrame(() => ui.scrim.classList.add("is-visible")); ui.closeDrawer.focus();
  document.querySelector("#drawerResolve").addEventListener("click", () => resolveIncidents([id])); document.querySelector("#drawerCloseAction").addEventListener("click", closeDrawer);
}

function closeDrawer(restoreFocus = true) { if (!openIncidentId) return; ui.drawer.classList.remove("is-open"); ui.drawer.setAttribute("aria-hidden", "true"); ui.drawer.removeAttribute("aria-modal"); ui.drawer.inert = true; ui.appShell.inert = false; ui.scrim.classList.remove("is-visible"); clearTimeout(drawerTimer); drawerTimer = setTimeout(() => { if (!ui.drawer.classList.contains("is-open")) ui.scrim.hidden = true; }, 220); if (restoreFocus && lastTrigger) lastTrigger.focus(); openIncidentId = null; }
function resolveIncidents(ids) { const changed = incidents.filter((item) => ids.includes(item.id) && item.status !== "已解决"); changed.forEach((item) => { item.status = "已解决"; }); selectedIds = new Set([...selectedIds].filter((id) => !ids.includes(id))); renderState(); if (openIncidentId && changed.some((item) => item.id === openIncidentId)) { const refreshedTrigger = ui.queue.querySelector(`[data-open="${openIncidentId}"]`) || ui.body.querySelector(`[data-open="${openIncidentId}"]`); openDrawer(openIncidentId, refreshedTrigger); } announce(changed.length ? `已标记 ${changed.length} 个异常为已处理` : "所选异常已处理"); }
function announce(message) { ui.toast.textContent = message; ui.toast.classList.add("is-visible"); clearTimeout(toastTimer); toastTimer = setTimeout(() => ui.toast.classList.remove("is-visible"), 2800); }

[ui.region, ui.severity, ui.search].forEach((control) => control.addEventListener(control === ui.search ? "input" : "change", () => { selectedIds.clear(); renderState(); }));
ui.stateButtons.forEach((button) => button.addEventListener("click", () => { activeState = button.dataset.state; closeDrawer(false); renderState(); }));
ui.selectAll.addEventListener("change", () => { filteredIncidents().forEach((item) => ui.selectAll.checked ? selectedIds.add(item.id) : selectedIds.delete(item.id)); renderState(); });
ui.batch.addEventListener("click", () => resolveIncidents([...selectedIds])); ui.closeDrawer.addEventListener("click", closeDrawer); ui.scrim.addEventListener("click", closeDrawer);
ui.help.addEventListener("click", () => ui.dialog.showModal()); ui.closeHelp.addEventListener("click", () => ui.dialog.close());
document.addEventListener("keydown", (event) => { if (event.key === "Tab" && openIncidentId) { const controls = [...ui.drawer.querySelectorAll("button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])")]; const first = controls[0]; const last = controls.at(-1); if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); } } if (event.key === "Escape" && openIncidentId) closeDrawer(); if (event.key === "/" && !["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement.tagName)) { event.preventDefault(); ui.search.focus(); } if (event.key === "?" && !ui.dialog.open && !["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement.tagName)) { event.preventDefault(); ui.dialog.showModal(); } });
renderState();
