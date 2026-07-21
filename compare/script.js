(() => {
  "use strict";

  const TASKS = {
    T1: { title: "Morrow Index 品牌发布页", description: "品牌发布页的双条件实现对照。", a: 80.33, b: 88.33, verdict: "明显提升" },
    T2: { title: "Signal Yard 运营控制台", description: "多状态运营控制台的双条件实现对照。", a: 85.33, b: 59.33, verdict: "确认的响应式回归" },
    T3: { title: "Ledgerline 旧页面重构", description: "财务报告旧页面重构的双条件实现对照。", a: 82, b: 85.33, verdict: "小幅提升" },
    T4: { title: "Atlas Checkout 移动结账", description: "移动结账流程的双条件实现对照。", a: 87, b: 80.67, verdict: "出现回归" },
    T5: { title: "Pulseboard 动效与性能", description: "动效、性能与可访问性要求下的双条件实现对照。", a: 84, b: 84.67, verdict: "基本持平" },
    T6: { title: "Archive Flow 跨页系统", description: "跨页系统体验的双条件实现对照。", a: 82.33, b: 86, verdict: "小幅提升" }
  };
  const VIEWPORTS = {
    desktop: { width: 1440, height: 900, label: "1440 × 900" },
    mobile: { width: 390, height: 844, label: "390 × 844" }
  };
  const LOAD_TIMEOUT_MS = Math.min(30000, Math.max(100, Number(window.__COMPARE_TEST_TIMEOUT_MS__) || 8000));
  const defaultViewport = window.matchMedia("(max-width: 600px)").matches ? "mobile" : "desktop";
  const state = { task: "T1", viewport: defaultViewport, zoom: "overview", sync: true, scrolling: false, horizontalScrolling: false, scrollTargets: new Map() };
  const panes = { baseline: createPane("baseline"), treatment: createPane("treatment") };

  function createPane(name) {
    const root = document.querySelector(`[data-pane="${name}"]`);
    return {
      name,
      root,
      frame: root.querySelector("iframe"),
      stage: root.querySelector(".frame-stage"),
      canvas: root.querySelector(".frame-canvas"),
      overlay: root.querySelector(".frame-overlay"),
      errorDetail: root.querySelector(".frame-error-detail"),
      status: root.querySelector(".load-status"),
      open: root.querySelector(".open-link"),
      readout: root.querySelector(".viewport-readout span"),
      retry: root.querySelector(".retry-pane"),
      generation: 0,
      phase: "idle",
      expectedUrl: "",
      expectedNavigationUrl: "",
      controller: null,
      preflightTimer: 0,
      navigationTimer: 0,
      scale: 1
    };
  }

  function sourceFor(task, name) { return `../apps/${task}/${name}/`; }

  function normalPath(value) {
    try { return new URL(value, window.location.href).pathname.replace(/\/index\.html$/i, "").replace(/\/+$/, "").toLowerCase(); }
    catch (_) { return ""; }
  }

  function matchesExpected(actual, expected) { return normalPath(actual) === normalPath(expected); }

  function matchesNavigation(actual, expected) {
    try {
      const actualUrl = new URL(actual, window.location.href);
      const expectedUrl = new URL(expected, window.location.href);
      return normalPath(actualUrl.href) === normalPath(expectedUrl.href)
        && actualUrl.searchParams.get("__compare_nav") === expectedUrl.searchParams.get("__compare_nav");
    } catch (_) { return false; }
  }

  function readHash() {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const task = params.get("task");
    const viewport = params.get("viewport");
    return { task: TASKS[task] ? task : null, viewport: VIEWPORTS[viewport] ? viewport : null };
  }

  function writeHash() {
    const hash = new URLSearchParams({ task: state.task, viewport: state.viewport });
    history.replaceState(null, "", `#${hash.toString()}`);
  }

  function setStatus(pane, text, mode) {
    pane.status.textContent = text;
    pane.status.dataset.state = mode;
    pane.root.dataset.loadState = mode;
  }

  function renderTask(focusTab = false) {
    const meta = TASKS[state.task];
    document.querySelectorAll("#task-tabs [role=tab]").forEach((tab) => {
      const selected = tab.dataset.task === state.task;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && focusTab) tab.focus();
    });
    document.querySelector("#summary-task").textContent = state.task;
    document.querySelector("#task-summary").setAttribute("aria-labelledby", `tab-${state.task}`);
    document.querySelector("#task-title").textContent = meta.title;
    document.querySelector("#task-description").textContent = meta.description;
    document.querySelector("#task-score-a").textContent = meta.a.toFixed(2);
    document.querySelector("#task-score-b").textContent = meta.b.toFixed(2);
    const delta = Number((meta.b - meta.a).toFixed(2));
    document.querySelector("#task-delta").textContent = `${delta > 0 ? "+" : ""}${delta.toFixed(2)}`;
    document.querySelector("#task-verdict").textContent = meta.verdict;
    document.querySelector(".task-score").dataset.direction = delta > 1 ? "positive" : delta < -1 ? "negative" : "neutral";
  }

  function setTask(task, options = {}) {
    if (!TASKS[task]) return;
    const changed = task !== state.task;
    state.task = task;
    renderTask(Boolean(options.focus));
    if (changed || options.force) {
      Object.values(panes).forEach((pane) => {
        pane.frame.title = `${task} ${pane.name === "baseline" ? "未加载 Skill 的 Baseline" : "已加载 Impeccable Skill 的 Treatment"} 版本`;
        loadPane(pane);
      });
    }
    if (options.write !== false) writeHash();
  }

  function setViewport(viewport, options = {}) {
    if (!VIEWPORTS[viewport]) return;
    state.viewport = viewport;
    document.body.dataset.viewport = viewport;
    document.querySelector("#viewport-desktop").setAttribute("aria-pressed", String(viewport === "desktop"));
    document.querySelector("#viewport-mobile").setAttribute("aria-pressed", String(viewport === "mobile"));
    Object.values(panes).forEach((pane) => { pane.readout.textContent = VIEWPORTS[viewport].label; });
    layoutAll();
    if (options.write !== false) writeHash();
  }

  function setZoom(zoom) {
    if (!/^(overview|detail)$/.test(zoom)) return;
    state.zoom = zoom;
    document.body.dataset.zoom = zoom;
    document.querySelector("#zoom-overview").setAttribute("aria-pressed", String(zoom === "overview"));
    document.querySelector("#zoom-detail").setAttribute("aria-pressed", String(zoom === "detail"));
    layoutAll();
  }

  function syncStageHorizontal(originName) {
    if (!state.sync || state.zoom !== "detail" || state.horizontalScrolling) return;
    const origin = panes[originName].stage;
    const otherName = originName === "baseline" ? "treatment" : "baseline";
    const other = panes[otherName].stage;
    const maximum = Math.max(0, origin.scrollWidth - origin.clientWidth);
    const ratio = maximum ? origin.scrollLeft / maximum : 0;
    state.horizontalScrolling = true;
    other.scrollLeft = Math.max(0, other.scrollWidth - other.clientWidth) * ratio;
    requestAnimationFrame(() => { state.horizontalScrolling = false; });
  }

  function layoutPane(pane) {
    const { width, height } = VIEWPORTS[state.viewport];
    const availableWidth = Math.max(1, pane.stage.clientWidth);
    const scale = state.zoom === "detail" ? 1 : Math.min(1, availableWidth / width);
    pane.scale = scale;
    pane.canvas.style.width = `${Math.round(width * scale)}px`;
    pane.canvas.style.height = `${Math.round(height * scale)}px`;
    pane.frame.style.width = `${width}px`;
    pane.frame.style.height = `${height}px`;
    pane.frame.style.transform = `scale(${scale})`;
  }

  function updateZoomValue() {
    const percent = Math.round(Math.min(...Object.values(panes).map((pane) => pane.scale)) * 100);
    document.querySelector("#zoom-value").textContent = state.zoom === "detail" ? "细节 · 100%" : `总览 · ${percent}%`;
  }

  function layoutAll() {
    Object.values(panes).forEach(layoutPane);
    updateZoomValue();
  }

  function detachScroll(paneName) {
    const target = state.scrollTargets.get(paneName);
    if (target) target.eventTarget.removeEventListener("scroll", target.listener);
    state.scrollTargets.delete(paneName);
  }

  function clearPending(pane, abortReason = "superseded") {
    window.clearTimeout(pane.preflightTimer);
    window.clearTimeout(pane.navigationTimer);
    pane.preflightTimer = 0;
    pane.navigationTimer = 0;
    if (pane.controller) pane.controller.abort(abortReason);
    pane.controller = null;
    detachScroll(pane.name);
  }

  function failLoad(pane, generation, detail) {
    if (generation !== pane.generation) return;
    clearPending(pane, "failed");
    pane.phase = "error";
    pane.errorDetail.textContent = detail;
    pane.overlay.hidden = false;
    setStatus(pane, "载入失败", "error");
  }

  function invalidHtml(text) {
    const head = String(text || "").slice(0, 5000);
    return /<title[^>]*>\s*(?:404|500|not found|internal server error|bad gateway)/i.test(head) || /<h1[^>]*>\s*(?:404|500|not found|internal server error|bad gateway)/i.test(head);
  }

  async function preflight(pane, generation, expectedUrl, controller) {
    const response = await fetch(expectedUrl, { method: "GET", cache: "no-store", credentials: "same-origin", headers: { Accept: "text/html" }, signal: controller.signal });
    if (generation !== pane.generation) return false;
    if (!response.ok) throw new Error(`预检返回 HTTP ${response.status}`);
    if (!matchesExpected(response.url, expectedUrl)) throw new Error("预检被重定向到非预期页面");
    const contentType = response.headers.get("content-type") || "";
    if (!/html|xhtml/i.test(contentType)) throw new Error(`预检返回非 HTML 内容${contentType ? `（${contentType.split(";")[0]}）` : ""}`);
    const html = await response.text();
    if (!html.trim() || invalidHtml(html)) throw new Error("预检识别到空白或错误页");
    return true;
  }

  async function loadPane(pane) {
    clearPending(pane);
    const generation = ++pane.generation;
    const expectedUrl = new URL(sourceFor(state.task, pane.name), window.location.href).href;
    const navigationUrl = new URL(expectedUrl);
    navigationUrl.searchParams.set("__compare_nav", `${generation}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`);
    const controller = new AbortController();
    pane.expectedUrl = expectedUrl;
    pane.expectedNavigationUrl = navigationUrl.href;
    pane.controller = controller;
    pane.phase = "preflight";
    pane.frame.dataset.loadGeneration = String(generation);
    pane.open.href = expectedUrl;
    pane.overlay.hidden = true;
    setStatus(pane, "正在预检", "loading");
    pane.preflightTimer = window.setTimeout(() => controller.abort("timeout"), LOAD_TIMEOUT_MS);

    try {
      const valid = await preflight(pane, generation, expectedUrl, controller);
      if (!valid || generation !== pane.generation) return;
      window.clearTimeout(pane.preflightTimer);
      pane.preflightTimer = 0;
      pane.controller = null;
      pane.phase = "navigating";
      setStatus(pane, "正在载入", "loading");
      pane.navigationTimer = window.setTimeout(() => failLoad(pane, generation, "页面导航超时，请重试。"), LOAD_TIMEOUT_MS);
      pane.frame.src = navigationUrl.href;
    } catch (error) {
      if (generation !== pane.generation) return;
      const timedOut = controller.signal.aborted && controller.signal.reason === "timeout";
      const detail = timedOut ? "同源预检超时，请检查本地服务后重试。" : `${error.message || "同源预检失败"}，请重试。`;
      failLoad(pane, generation, detail);
    }
  }

  function documentIsValid(pane) {
    const doc = pane.frame.contentDocument;
    if (!doc || !doc.documentElement || !doc.body) return false;
    const heading = doc.querySelector("h1")?.textContent || "";
    const signature = `${doc.title}\n${heading}`;
    return doc.readyState !== "loading" && !/^(?:\s*)(?:404|500|not found|internal server error|bad gateway)/i.test(signature);
  }

  function connectScroll(pane, generation) {
    let doc;
    let win;
    try { doc = pane.frame.contentDocument; win = pane.frame.contentWindow; } catch (_) { return false; }
    if (!doc || !win || generation !== pane.generation) return false;
    const scrollingElement = doc.scrollingElement || doc.documentElement;
    const onScroll = () => syncScroll(pane.name, scrollingElement, generation);
    win.addEventListener("scroll", onScroll, { passive: true });
    state.scrollTargets.set(pane.name, { element: scrollingElement, eventTarget: win, listener: onScroll, generation });
    return true;
  }

  function completeLoad(pane, generation) {
    if (generation !== pane.generation || pane.phase !== "navigating") return;
    let actualUrl = "";
    try { actualUrl = pane.frame.contentWindow.location.href; } catch (_) { failLoad(pane, generation, "页面不是同源内容，无法安全比较。"); return; }
    if (!matchesNavigation(actualUrl, pane.expectedNavigationUrl)) {
      if (/\/apps\/t[1-6]\/(?:baseline|treatment)\/?$/i.test(normalPath(actualUrl))) return;
      failLoad(pane, generation, "页面导航到了非预期地址，请重试。");
      return;
    }
    if (!documentIsValid(pane)) { failLoad(pane, generation, "载入内容是空白或错误页，请重试。"); return; }
    window.clearTimeout(pane.navigationTimer);
    pane.navigationTimer = 0;
    detachScroll(pane.name);
    pane.phase = "ready";
    pane.overlay.hidden = true;
    setStatus(pane, "已载入", "ready");
    connectScroll(pane, generation);
    layoutPane(pane);
    updateZoomValue();
  }

  function handleFrameError(pane) {
    const generation = pane.generation;
    queueMicrotask(() => {
      if (generation !== pane.generation || pane.phase !== "navigating") return;
      let actual = "";
      try { actual = pane.frame.contentWindow.location.href; } catch (_) { actual = pane.frame.src; }
      if (matchesNavigation(actual, pane.expectedNavigationUrl)) failLoad(pane, generation, "iframe 导航失败，请重试。");
    });
  }

  function syncScroll(originName, origin, generation) {
    if (!state.sync || state.scrolling || state.scrollTargets.get(originName)?.generation !== generation) return;
    const maximum = Math.max(0, origin.scrollHeight - origin.clientHeight);
    const ratio = maximum ? origin.scrollTop / maximum : 0;
    const otherName = originName === "baseline" ? "treatment" : "baseline";
    const other = state.scrollTargets.get(otherName);
    if (!other || other.generation !== panes[otherName].generation) return;
    state.scrolling = true;
    other.element.scrollTop = Math.max(0, other.element.scrollHeight - other.element.clientHeight) * ratio;
    requestAnimationFrame(() => { state.scrolling = false; });
  }

  function applyHash() {
    const next = readHash();
    if (next.task && next.task !== state.task) setTask(next.task, { write: false });
    if (next.viewport && next.viewport !== state.viewport) setViewport(next.viewport, { write: false });
  }

  document.querySelector("#task-tabs").addEventListener("click", (event) => {
    const tab = event.target.closest("[role=tab]");
    if (tab) setTask(tab.dataset.task);
  });
  document.querySelector("#task-tabs").addEventListener("keydown", (event) => {
    const tabs = [...document.querySelectorAll("#task-tabs [role=tab]")];
    const current = tabs.indexOf(document.activeElement);
    if (current < 0) return;
    let next = current;
    if (event.key === "ArrowRight") next = (current + 1) % tabs.length;
    else if (event.key === "ArrowLeft") next = (current - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;
    event.preventDefault();
    setTask(tabs[next].dataset.task, { focus: true });
  });
  document.querySelector("#viewport-desktop").addEventListener("click", () => setViewport("desktop"));
  document.querySelector("#viewport-mobile").addEventListener("click", () => setViewport("mobile"));
  document.querySelector("#zoom-overview").addEventListener("click", () => setZoom("overview"));
  document.querySelector("#zoom-detail").addEventListener("click", () => setZoom("detail"));
  document.querySelector("#sync-toggle").addEventListener("change", (event) => { state.sync = event.target.checked; });
  document.querySelector("#reload-panes").addEventListener("click", () => Object.values(panes).forEach(loadPane));
  document.querySelectorAll("[data-jump-pane]").forEach((button) => button.addEventListener("click", () => panes[button.dataset.jumpPane].root.scrollIntoView({ block: "start" })));
  Object.values(panes).forEach((pane) => {
    pane.frame.addEventListener("load", () => completeLoad(pane, pane.generation));
    pane.frame.addEventListener("error", () => handleFrameError(pane));
    pane.retry.addEventListener("click", () => loadPane(pane));
    pane.stage.addEventListener("scroll", () => syncStageHorizontal(pane.name), { passive: true });
  });
  window.addEventListener("resize", layoutAll);
  window.addEventListener("hashchange", applyHash);

  const initial = readHash();
  state.task = initial.task || state.task;
  state.viewport = initial.viewport || state.viewport;
  renderTask();
  setViewport(state.viewport, { write: false });
  setZoom("overview");
  Object.values(panes).forEach(loadPane);
  writeHash();
})();
