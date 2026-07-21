const articles = [
  { id: 'city-memory', title: '城市记忆：街区如何保存共同经验', author: '林澈', date: '2026.07.12', type: '田野笔记', tags: ['城市', '记忆'], progress: 40, summary: '从旧街区的口述史出发，理解日常路径如何成为一座城市可被共享的记忆。', body: [['从路线开始', '城市不是静止的容器。每天重复的步行、停留与绕行，将陌生的街道慢慢编织成可以辨认的生活地图。'], ['被保留的细节', '店铺门口的招牌、午后树影与邻居的称呼，未必进入正式档案，却在口述中维持着地方经验的连续性。'], ['整理的方法', '记录时应同时保存时间、位置和叙述者的关系；这些看似边缘的信息，往往决定一段记忆如何被重新理解。']] },
  { id: 'quiet-systems', title: '安静系统的工作方式', author: '陈朔', date: '2026.07.09', type: '方法论', tags: ['工作流', '笔记'], progress: 70, summary: '降低输入噪声，让研究判断有足够的空间发生。', body: [['有限的入口', '为资料设定清晰入口，并不意味着封闭，而是把注意力从收集本身转回问题。'], ['可回看的索引', '每份记录都应留下再次抵达它的路径，标题、标签和一两句自己的判断缺一不可。']] },
  { id: 'field-voices', title: '访谈里的停顿与回声', author: '顾遥', date: '2026.07.02', type: '访谈', tags: ['访谈', '记忆'], progress: 15, summary: '停顿并非空白，它常常是叙述正在寻找形状的时刻。', body: [['聆听停顿', '比起急于填补空白，研究者更需要把停顿视作叙述的一部分。']] },
  { id: 'archive-ethics', title: '谁能进入档案：收集的伦理边界', author: '周晚', date: '2026.06.26', type: '论文', tags: ['伦理', '档案'], progress: 0, summary: '资料的保存从来不是中性的选择。', body: [['选择与责任', '建立档案意味着决定什么被留下，也意味着对未被留下的声音保持警觉。']] },
  { id: 'river-maps', title: '河流地图与地方叙事', author: '许知', date: '2026.06.21', type: '图谱', tags: ['城市', '地图'], progress: 55, summary: '地图不仅描绘河道，也呈现人们如何靠近水边。', body: [['沿水而居', '河流连接的并不只是地点，还包括季节、劳动与迁徙的记忆。']] },
  { id: 'margin-notes', title: '页边批注的第二次阅读', author: '陆青', date: '2026.06.17', type: '随笔', tags: ['笔记', '阅读'], progress: 90, summary: '批注让阅读从一次性的接收，变成可持续的对话。', body: [['留下回应', '一句简短的页边判断，足以在数月后重新打开当时的问题。']] }
];

const state = { page: 'list', query: '', tag: '全部', sort: 'recent', saved: new Set(), selected: 'city-memory', theme: 'paper', fontSize: 17, density: 'comfortable', reducedMotion: false };
const $ = (selector) => document.querySelector(selector);
const byId = (id) => articles.find((article) => article.id === id);
const motionIsReduced = () => state.reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function renderTags() {
  const tags = ['全部', ...new Set(articles.flatMap((article) => article.tags))];
  $('#tag-row').innerHTML = tags.map((tag) => `<button class="tag-filter ${state.tag === tag ? 'is-active' : ''}" type="button" data-tag="${tag}" aria-pressed="${state.tag === tag}">${tag}</button>`).join('');
}
function filteredArticles() {
  const needle = state.query.trim().toLocaleLowerCase();
  const filtered = articles.filter((article) => (state.tag === '全部' || article.tags.includes(state.tag)) && (!needle || `${article.title} ${article.author} ${article.tags.join(' ')}`.toLocaleLowerCase().includes(needle)));
  return filtered.sort((a, b) => state.sort === 'title' ? a.title.localeCompare(b.title, 'zh-CN') : state.sort === 'progress' ? b.progress - a.progress : b.date.localeCompare(a.date));
}
function renderList() {
  const shown = filteredArticles();
  $('#record-count').textContent = `${articles.length} 篇资料`;
  $('#result-note').textContent = state.query || state.tag !== '全部' ? `找到 ${shown.length} 篇匹配资料` : '浏览全部资料';
  $('#article-grid').hidden = shown.length === 0;
  $('#empty-state').hidden = shown.length !== 0;
  $('#article-grid').innerHTML = shown.map((article) => `<article class="article-card"><span class="card-kicker">${article.type} · ${article.date}</span><button class="favorite-button ${state.saved.has(article.id) ? 'is-saved' : ''}" type="button" data-favorite="${article.id}" aria-label="${state.saved.has(article.id) ? '取消收藏' : '收藏'}《${article.title}》" aria-pressed="${state.saved.has(article.id)}">${state.saved.has(article.id) ? '★' : '☆'}</button><h2>${article.title}</h2><p>${article.summary}</p><div class="card-footer"><span>${article.author} · ${article.progress}% 已读</span><button class="open-article" type="button" data-open="${article.id}">阅读资料</button></div></article>`).join('');
  renderTags();
  $('#saved-count').textContent = state.saved.size;
}
function renderDetail() {
  const article = byId(state.selected);
  $('#detail-meta').textContent = `${article.type} · 收录于 ${article.date}`;
  $('#detail-title').textContent = article.title;
  $('#detail-summary').textContent = article.summary;
  $('#detail-author').textContent = `${article.author}  /  Archive Flow 研究资料库`;
  $('#detail-body').innerHTML = article.body.map(([heading, text], index) => `<section id="section-${index + 1}"><h2>${heading}</h2><p>${text}</p></section>`).join('');
  $('#toc-list').innerHTML = article.body.map(([heading], index) => `<a href="#section-${index + 1}">${String(index + 1).padStart(2, '0')} ${heading}</a>`).join('');
  $('#citation-text').textContent = `${article.author}（${article.date.slice(0, 4)}）。《${article.title}》。Archive Flow 研究资料库。`;
  $('#progress-input').value = article.progress;
  $('#progress-value').textContent = `${article.progress}%`;
  $('#progress-bar').style.width = `${article.progress}%`;
  const saved = state.saved.has(article.id);
  $('#detail-favorite').className = `save-detail ${saved ? 'is-saved' : ''}`;
  $('#detail-favorite').textContent = saved ? '★ 已收藏' : '☆ 收藏资料';
  $('#detail-favorite').setAttribute('aria-pressed', String(saved));
}
function renderSettings() {
  document.body.dataset.theme = state.theme;
  document.body.dataset.density = state.density;
  document.body.dataset.reducedMotion = String(state.reducedMotion);
  document.documentElement.style.setProperty('--font-size', `${state.fontSize}px`);
  document.querySelector(`input[name="theme"][value="${state.theme}"]`).checked = true;
  document.querySelector(`input[name="density"][value="${state.density}"]`).checked = true;
  $('#font-size-input').value = state.fontSize;
  $('#font-size-output').textContent = `${state.fontSize} px`;
  $('#motion-input').checked = state.reducedMotion;
}
function showPage(page) {
  state.page = page;
  document.querySelectorAll('.page').forEach((element) => { const active = element.id === `page-${page}`; element.hidden = !active; element.classList.toggle('is-visible', active); });
  document.querySelectorAll('[data-nav]').forEach((button) => { const active = button.dataset.nav === page; button.classList.toggle('is-active', active); if (button.classList.contains('nav-link')) button.setAttribute('aria-current', active ? 'page' : 'false'); });
  if (page === 'list') renderList();
  if (page === 'detail') renderDetail();
  if (page === 'settings') renderSettings();
  $('#main-content').focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: motionIsReduced() ? 'auto' : 'smooth' });
}
async function copyCitation() {
  const citation = $('#citation-text').textContent;
  let copied = false;
  try { await navigator.clipboard.writeText(citation); copied = true; } catch (error) { const helper = document.createElement('textarea'); helper.value = citation; helper.style.position = 'fixed'; helper.style.opacity = '0'; document.body.append(helper); helper.select(); copied = document.execCommand('copy'); helper.remove(); }
  $('#copy-status').textContent = copied ? '已复制' : '复制失败，请手动选择引用文本';
  window.setTimeout(() => { $('#copy-status').textContent = ''; }, 1800);
}

document.addEventListener('click', (event) => {
  const navigation = event.target.closest('[data-nav]'); if (navigation) { showPage(navigation.dataset.nav); return; }
  const tag = event.target.closest('[data-tag]'); if (tag) { state.tag = tag.dataset.tag; renderList(); return; }
  const favorite = event.target.closest('[data-favorite]'); if (favorite) { const id = favorite.dataset.favorite; state.saved.has(id) ? state.saved.delete(id) : state.saved.add(id); renderList(); return; }
  const open = event.target.closest('[data-open]'); if (open) { state.selected = open.dataset.open; showPage('detail'); return; }
  if (event.target.closest('#detail-favorite')) { state.saved.has(state.selected) ? state.saved.delete(state.selected) : state.saved.add(state.selected); renderDetail(); $('#saved-count').textContent = state.saved.size; return; }
  if (event.target.closest('#copy-citation')) copyCitation();
  if (event.target.closest('#clear-filters')) { state.query = ''; state.tag = '全部'; $('#search-input').value = ''; renderList(); }
});
$('#search-input').addEventListener('input', (event) => { state.query = event.target.value; renderList(); });
$('#sort-select').addEventListener('change', (event) => { state.sort = event.target.value; renderList(); });
$('#progress-input').addEventListener('input', (event) => { const article = byId(state.selected); article.progress = Number(event.target.value); renderDetail(); });
$('#settings-form').addEventListener('change', (event) => { if (event.target.name === 'theme') state.theme = event.target.value; if (event.target.name === 'density') state.density = event.target.value; if (event.target.id === 'motion-input') state.reducedMotion = event.target.checked; renderSettings(); });
$('#font-size-input').addEventListener('input', (event) => { state.fontSize = Number(event.target.value); renderSettings(); });
renderList(); renderSettings();
