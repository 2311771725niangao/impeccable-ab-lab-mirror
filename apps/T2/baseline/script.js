const incidents = [
  { id: 'SY-2048', region: '华东', severity: '严重', status: '处理中', order: 'CN-883104', route: '宁波 → 杭州', cause: '温控偏离', eta: '延误 6h', owner: '周晴' },
  { id: 'SY-2041', region: '华南', severity: '严重', status: '待分配', order: 'CN-882991', route: '深圳 → 厦门', cause: '承运商中断', eta: '延误 9h', owner: '—' },
  { id: 'SY-2036', region: '华东', severity: '中等', status: '监控中', order: 'CN-882772', route: '上海 → 苏州', cause: '仓库拥堵', eta: '延误 2h', owner: '陈野' },
  { id: 'SY-2029', region: '西南', severity: '严重', status: '处理中', order: 'CN-882451', route: '成都 → 昆明', cause: '道路封闭', eta: '延误 11h', owner: '罗宁' },
  { id: 'SY-2022', region: '华北', severity: '轻微', status: '监控中', order: 'CN-882164', route: '天津 → 北京', cause: '扫描缺失', eta: '准时', owner: '许伊' },
  { id: 'SY-2017', region: '华东', severity: '严重', status: '待分配', order: 'CN-881908', route: '合肥 → 南京', cause: '库存不一致', eta: '延误 4h', owner: '—' },
  { id: 'SY-2009', region: '华中', severity: '中等', status: '处理中', order: 'CN-881663', route: '武汉 → 长沙', cause: '分拣延迟', eta: '延误 3h', owner: '江齐' },
  { id: 'SY-1998', region: '华东', severity: '轻微', status: '已解决', order: 'CN-881205', route: '温州 → 绍兴', cause: '标签重打', eta: '准时', owner: '周晴' }
];

const ui = { state: 'populated', selected: new Set(), activeId: null, lastFocus: null };
const $ = (selector) => document.querySelector(selector);
let rows = $('#incidentRows');
const stateArea = $('#stateArea');
const stateSelect = $('#viewState');

function severityClass(severity) { return severity === '严重' ? 'severe' : severity === '中等' ? 'medium' : 'low'; }
function getVisible() {
  const search = $('#searchInput').value.trim().toLowerCase();
  const region = $('#regionFilter').value;
  const severity = $('#severityFilter').value;
  return incidents.filter((item) => (region === 'all' || item.region === region) && (severity === 'all' || item.severity === severity) && (!search || Object.values(item).join(' ').toLowerCase().includes(search)));
}
function renderRows() {
  if (ui.state !== 'populated') return;
  const visible = getVisible();
  $('#queueCount').textContent = visible.length;
  rows.innerHTML = visible.map((item) => `<tr>
    <td><input type="checkbox" class="row-check" data-id="${item.id}" aria-label="选择 ${item.id}" ${ui.selected.has(item.id) ? 'checked' : ''}></td>
    <td><span class="incident-id">${item.id}</span><span class="cell-muted">${item.region} · <span class="pill ${severityClass(item.severity)}">${item.severity}</span></span></td>
    <td><strong>${item.order}</strong><span class="cell-muted">${item.route}</span></td>
    <td>${item.cause}<span class="cell-muted">${item.status}</span></td>
    <td><strong>${item.eta}</strong></td>
    <td>${item.owner}</td>
    <td><button class="row-action" type="button" data-open="${item.id}">查看</button></td>
  </tr>`).join('');
  $('#selectAll').checked = visible.length > 0 && visible.every((item) => ui.selected.has(item.id));
  $('#selectAll').indeterminate = visible.some((item) => ui.selected.has(item.id)) && !$('#selectAll').checked;
  updateBatch();
}
function setState(next) {
  ui.state = next;
  stateSelect.value = next;
  stateArea.innerHTML = '';
  if (next === 'populated') {
    stateArea.innerHTML = `<div class="table-wrap" id="orders"><table><caption class="sr-only">当前风险异常订单</caption><thead><tr><th scope="col"><input id="selectAll" type="checkbox" aria-label="选择所有当前异常"></th><th scope="col">异常</th><th scope="col">订单 / 路线</th><th scope="col">风险原因</th><th scope="col">预计影响</th><th scope="col">负责人</th><th scope="col"><span class="sr-only">操作</span></th></tr></thead><tbody id="incidentRows"></tbody></table></div>`;
    rows = $('#incidentRows'); renderRows(); return;
  }
  const panels = {
    loading: ['<div class="spinner" aria-hidden="true"></div>', '正在同步风险队列', '我们正在获取最新运输状态，请稍候。'],
    empty: ['<div class="state-symbol" aria-hidden="true">✓</div>', '当前没有待处理异常', '筛选条件下的订单状态正常。你可以调整筛选条件，或稍后再查看。'],
    error: ['<div class="state-symbol error" aria-hidden="true">!</div>', '风险队列暂时不可用', '无法获取最新异常。请检查连接后重试。'],
    permission: ['<div class="state-symbol" aria-hidden="true">⌁</div>', '你暂时没有查看此队列的权限', '请联系工作区管理员，申请“风险队列 · 查看”权限。']
  };
  const [symbol, title, message] = panels[next];
  stateArea.innerHTML = `<div class="state-panel">${symbol}<h3>${title}</h3><p>${message}</p>${next === 'error' ? '<button class="primary-button" id="retryButton" type="button">重试</button>' : next === 'empty' ? '<button class="secondary-button" id="resetEmpty" type="button">重置筛选</button>' : ''}</div>`;
  $('#queueCount').textContent = '—'; $('#batchResolve').disabled = true;
}
function updateBatch() { const button = $('#batchResolve'); button.disabled = ui.selected.size === 0 || ui.state !== 'populated'; button.textContent = ui.selected.size ? `标记已处理 (${ui.selected.size})` : '标记已处理'; }
function toast(message) { const node = $('#toast'); node.textContent = message; node.classList.add('show'); window.clearTimeout(toast.timer); toast.timer = window.setTimeout(() => node.classList.remove('show'), 2800); }
function openDrawer(id) {
  const item = incidents.find((incident) => incident.id === id); if (!item) return;
  ui.activeId = id; ui.lastFocus = document.activeElement; $('#drawerTitle').textContent = id;
  $('#drawerContent').innerHTML = `<div class="detail-grid"><div><span>订单 / 路线</span><strong>${item.order}</strong><br><span>${item.route}</span></div><div><span>异常原因</span><strong>${item.cause}</strong></div><div><span>风险等级</span><strong><span class="pill ${severityClass(item.severity)}">${item.severity}</span></strong></div><div><span>预计影响</span><strong>${item.eta}</strong></div><div><span>当前状态</span><strong>${item.status}</strong></div><div><span>负责人</span><strong>${item.owner}</strong></div></div>`;
  $('#drawerBackdrop').hidden = false;
  const drawer = $('#detailDrawer');
  drawer.classList.add('open');
  drawer.setAttribute('aria-hidden', 'false');
  $('.app-shell').inert = true;
  document.body.style.overflow = 'hidden';
  drawer.querySelector('.close-drawer').focus();
}
function closeDrawer() {
  const drawer = $('#detailDrawer');
  drawer.classList.remove('open');
  drawer.setAttribute('aria-hidden', 'true');
  $('#drawerBackdrop').hidden = true;
  $('.app-shell').inert = false;
  document.body.style.overflow = '';
  if (ui.lastFocus) ui.lastFocus.focus();
}
function resolve(ids) {
  let criticalResolved = 0;
  ids.forEach((id) => {
    const item = incidents.find((incident) => incident.id === id);
    if (item && item.status !== '已解决' && item.severity === '严重') criticalResolved += 1;
    if (item) item.status = '已解决';
    ui.selected.delete(id);
  });
  renderRows();
  const nextCritical = Math.max(0, Number($('#metricCritical').textContent) - criticalResolved);
  $('#metricCritical').textContent = nextCritical;
  $('#navCritical').textContent = nextCritical;
  toast(`已将 ${ids.length} 个异常标记为已处理`);
}

document.addEventListener('change', (event) => {
  if (event.target.matches('#regionFilter, #severityFilter, #timeFilter')) renderRows();
  if (event.target.id === 'viewState') setState(event.target.value);
  if (event.target.id === 'selectAll') { getVisible().forEach((item) => event.target.checked ? ui.selected.add(item.id) : ui.selected.delete(item.id)); renderRows(); }
  if (event.target.matches('.row-check')) { event.target.checked ? ui.selected.add(event.target.dataset.id) : ui.selected.delete(event.target.dataset.id); updateBatch(); }
});
document.addEventListener('input', (event) => { if (event.target.id === 'searchInput') renderRows(); });
document.addEventListener('click', (event) => {
  const open = event.target.closest('[data-open]'); if (open) openDrawer(open.dataset.open);
  if (event.target.closest('.close-drawer') || event.target.id === 'drawerBackdrop') closeDrawer();
  if (event.target.id === 'resolveDetail' && ui.activeId) { resolve([ui.activeId]); closeDrawer(); }
  if (event.target.id === 'batchResolve') resolve([...ui.selected]);
  if (event.target.id === 'retryButton' || event.target.id === 'refreshButton') { setState('loading'); window.setTimeout(() => { setState('populated'); toast('风险队列已更新'); }, 500); }
  if (event.target.id === 'resetEmpty' || event.target.id === 'clearFilters') { $('#regionFilter').value = 'all'; $('#severityFilter').value = 'all'; $('#searchInput').value = ''; setState('populated'); }
  if (event.target.id === 'focusEast') { $('#regionFilter').value = '华东'; $('#severityFilter').value = '严重'; setState('populated'); $('#queue').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && $('#detailDrawer').classList.contains('open')) closeDrawer();
  if (event.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'SELECT') { event.preventDefault(); $('#searchInput').focus(); }
  if (event.key === 'Tab' && $('#detailDrawer').classList.contains('open')) { const items = [...$('#detailDrawer').querySelectorAll('button:not([disabled])')]; const first = items[0], last = items.at(-1); if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); } }
});
setState('populated');
