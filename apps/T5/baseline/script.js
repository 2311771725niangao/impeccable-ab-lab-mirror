'use strict';

const events = [
  { id: 1, title: '地表之下：城市考古展', date: '周六 10:00', period: '本周末', type: '展览', area: '上城', venue: '南山档案馆' },
  { id: 2, title: '纸上潮汐独立出版展', date: '周六 13:00', period: '本周末', type: '展览', area: '拱墅', venue: '运河旧仓' },
  { id: 3, title: '听见桥梁：现场采样', date: '周六 19:30', period: '本周末', type: '演出', area: '西湖', venue: '湖滨声场' },
  { id: 4, title: '慢速字体工作坊', date: '周日 09:30', period: '本周末', type: '工作坊', area: '上城', venue: 'M8 工作室' },
  { id: 5, title: '夜航电影放映', date: '周日 20:00', period: '本周末', type: '放映', area: '滨江', venue: '江岸剧场' },
  { id: 6, title: '失重花园装置展', date: '周日 11:00', period: '本周末', type: '展览', area: '西湖', venue: '青芝空间' },
  { id: 7, title: '城市边角摄影散步', date: '周三 18:30', period: '本周', type: '工作坊', area: '拱墅', venue: '大关集合点' },
  { id: 8, title: '合成器与竹笛', date: '周五 21:00', period: '本周', type: '演出', area: '上城', venue: '巷口俱乐部' },
  { id: 9, title: '二手知识交换会', date: '周四 14:00', period: '本周', type: '讲座', area: '西湖', venue: '树下书房' },
  { id: 10, title: '无主之物设计展', date: '周五 10:00', period: '本周', type: '展览', area: '滨江', venue: '白塔空间' },
  { id: 11, title: '清晨短片单元', date: '周二 08:00', period: '本周', type: '放映', area: '上城', venue: '早鸟影院' },
  { id: 12, title: '山径声音档案', date: '周三 15:00', period: '本周', type: '展览', area: '西湖', venue: '北山实验室' },
  { id: 13, title: '漂浮的地方志', date: '07-29 10:00', period: '下周', type: '展览', area: '拱墅', venue: '运河美术馆' },
  { id: 14, title: '为陌生人做一把椅子', date: '07-30 13:30', period: '下周', type: '工作坊', area: '滨江', venue: '工造社' },
  { id: 15, title: '午夜电台公开录制', date: '07-31 22:00', period: '下周', type: '演出', area: '上城', venue: '无线电场' },
  { id: 16, title: '微型气候读书会', date: '08-01 19:00', period: '下周', type: '讲座', area: '西湖', venue: '树下书房' },
  { id: 17, title: '失落网页博物馆', date: '08-02 11:00', period: '下周', type: '展览', area: '滨江', venue: '像素仓库' },
  { id: 18, title: '屋顶默片放映', date: '08-02 20:30', period: '下周', type: '放映', area: '拱墅', venue: '北站天台' },
  { id: 19, title: '临时河流计划', date: '08-05 09:00', period: '本月', type: '展览', area: '上城', venue: '城市水台' },
  { id: 20, title: '口袋里的公共空间', date: '08-08 14:00', period: '本月', type: '讲座', area: '滨江', venue: '开放会议室' },
  { id: 21, title: '夜间植物标本', date: '08-09 19:30', period: '本月', type: '工作坊', area: '西湖', venue: '青芝空间' },
  { id: 22, title: '回声地图首演', date: '08-12 20:00', period: '本月', type: '演出', area: '拱墅', venue: '运河旧仓' },
  { id: 23, title: '一平方米建筑电影节', date: '08-16 10:00', period: '本月', type: '放映', area: '上城', venue: '南山档案馆' },
  { id: 24, title: '无法保存的颜色', date: '08-20 11:00', period: '本月', type: '展览', area: '滨江', venue: '白塔空间' }
];

const controls = {
  period: document.querySelector('#periodFilter'),
  type: document.querySelector('#typeFilter'),
  area: document.querySelector('#areaFilter')
};
const grid = document.querySelector('#eventGrid');
const emptyState = document.querySelector('#emptyState');
const resultCount = document.querySelector('#resultCount');
const resultHint = document.querySelector('#resultHint');
const clearButton = document.querySelector('#clearFilters');
const dialog = document.querySelector('#eventDialog');
const favorites = new Set();
let activeEvent = null;
let dialogReturnId = null;

function selectedFilters() {
  return Object.fromEntries(Object.entries(controls).map(([key, control]) => [key, control.value]));
}

function filteredEvents() {
  const filters = selectedFilters();
  return events.filter((event) => Object.entries(filters).every(([key, value]) => !value || event[key] === value));
}

function cardTemplate(event, index) {
  const saved = favorites.has(event.id);
  return `<article class="event-card" style="animation-delay:${Math.min(index, 8) * 35}ms">
    <div class="card-topline"><span class="type-pill">${event.type}</span><span>${event.period}</span></div>
    <h2 class="card-title">${event.title}</h2>
    <div class="card-footer"><span>${event.date}</span><span>${event.area} · ${event.venue}</span></div>
    <button class="card-open" type="button" data-open="${event.id}" aria-label="查看 ${event.title} 的详情">查看详情</button>
    <button class="heart" type="button" data-favorite="${event.id}" aria-label="${saved ? '取消收藏' : '收藏'} ${event.title}" aria-pressed="${saved}">${saved ? '♥' : '♡'}</button>
  </article>`;
}

function updateSavedCount() {
  document.querySelector('#savedCount').textContent = String(favorites.size);
}

function render() {
  const list = filteredEvents();
  const hasFilters = Object.values(selectedFilters()).some(Boolean);
  resultCount.textContent = String(list.length);
  resultHint.textContent = list.length ? (hasFilters ? '筛选已更新，去一场现场。' : '按你的节奏，去一场现场。') : '没有匹配的活动。';
  clearButton.disabled = !hasFilters;
  grid.hidden = list.length === 0;
  emptyState.hidden = list.length !== 0;
  grid.innerHTML = list.map(cardTemplate).join('');
  updateSavedCount();
}

function toggleFavorite(id) {
  if (favorites.has(id)) favorites.delete(id);
  else favorites.add(id);
  render();
  if (activeEvent && activeEvent.id === id) populateDialog(activeEvent);
}

function populateDialog(event) {
  document.querySelector('#dialogType').textContent = event.type;
  document.querySelector('#dialogPeriod').textContent = event.period;
  document.querySelector('#dialogIndex').textContent = `活动 ${String(event.id).padStart(2, '0')} / 24`;
  document.querySelector('#dialogTitle').textContent = event.title;
  document.querySelector('#dialogDate').textContent = event.date;
  document.querySelector('#dialogVenue').textContent = event.venue;
  document.querySelector('#dialogArea').textContent = event.area;
  document.querySelector('#dialogCopy').textContent = `${event.type}在${event.area}发生。给自己留一点时间，在${event.venue}和这座城市重新相遇。`;
  const button = document.querySelector('#dialogFavorite');
  const saved = favorites.has(event.id);
  button.textContent = saved ? '已收藏 · 点击取消' : '收藏这场活动';
  button.setAttribute('aria-pressed', String(saved));
}

function openDialog(id) {
  activeEvent = events.find((event) => event.id === id) || null;
  if (!activeEvent) return;
  dialogReturnId = id;
  populateDialog(activeEvent);
  dialog.showModal();
  document.querySelector('#closeDialog').focus();
}

function clearFilters() {
  Object.values(controls).forEach((control) => { control.value = ''; });
  render();
  controls.period.focus();
}

Object.values(controls).forEach((control) => control.addEventListener('change', render));
clearButton.addEventListener('click', clearFilters);
document.querySelector('#emptyClear').addEventListener('click', clearFilters);
grid.addEventListener('click', (event) => {
  const target = event.target.closest('button');
  if (!target) return;
  const id = Number(target.dataset.open || target.dataset.favorite);
  if (target.dataset.favorite) toggleFavorite(id);
  if (target.dataset.open) openDialog(id);
});
document.querySelector('#dialogFavorite').addEventListener('click', () => {
  if (activeEvent) toggleFavorite(activeEvent.id);
});
document.querySelector('#closeDialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('cancel', () => { activeEvent = null; });
dialog.addEventListener('close', () => {
  activeEvent = null;
  // 收藏会重绘卡片；因此在原触发按钮已被替换时，显式回到同一活动的新按钮。
  const returnTarget = grid.querySelector(`[data-open="${dialogReturnId}"]`);
  if (returnTarget) returnTarget.focus();
  dialogReturnId = null;
});

render();
