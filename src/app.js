import { setupAudioCleanup } from "./audio.js";
import { loadFonts } from "./fonts.js";
import {
  collectTranslationKeys,
  currentLanguage,
  initialLanguage,
  languages,
  onLanguageChange,
  registerLessonTranslations,
  setLanguage,
  translate,
  translateDocument,
} from "./i18n.js";
import {
  comingSoonLessons,
  defaultValues,
  experiments,
  findExperiment,
  lessonGroups,
} from "./lessons/index.js";
import { Workbench } from "./scene/workbench.js";
import { drawArtboardFrame } from "./ui/artboard-frame.js";
import { Callouts } from "./ui/callouts.js";
import { ChartCard } from "./ui/chart-card.js";
import { startClock } from "./ui/clock.js";
import { LessonBar } from "./ui/lesson-bar.js";
import { LessonPanel } from "./ui/lesson-panel.js";
import { LoadingScreen } from "./ui/loading-screen.js";
import { PartInspector } from "./ui/part-inspector.js";
import { Sidebar } from "./ui/sidebar.js";
import { ViewControls } from "./ui/view-controls.js";
setupAudioCleanup();
registerLessonTranslations(lessonGroups);
if (new URLSearchParams(location.search).get(`i18n`) === `collect`) {
  collectTranslationKeys((window.__i18nKeys = new Set()));
}
var artboardWidth = 1672;
var artboardHeight = 941;
var minimumArtboardScale = 0.8;
var compactArtboardWidth = 1280;
var minimumCompactScale = 0.62;
var homeOffset = {
  x: 10,
  y: 70,
};
var degreesPerRadian = 180 / Math.PI;
var storagePrefix = `learn-electronics`;
var query = (e) => document.querySelector(e);
var appRoot = query(`#app`);
var stage = query(`#stage`);
var benchRig = query(`#rig`);
var tooltip = query(`#tip`);
var layoutScale = 1;
var isCompact = false;
var fitBenchToViewport = true;
var basePath = `/`;
var experimentUrl = (e) => `${basePath}${e.id}${location.search}`;
var initialExperiment = (() => {
  let e = location.pathname.startsWith(basePath) ? location.pathname.slice(1) : ``;
  let t = location.hash.slice(1) || e.replace(/\/+$/, ``).replace(/\.html$/, ``);
  return experiments.find((e) => e.id === t);
})();
var appState = {
  exp: initialExperiment ?? experiments[0],
  powered: false,
  powerTouched: false,
  settings: loadSettings(),
  saved: readStored(`${storagePrefix}:values`, {}),
  values: {},
  live: null,
};
appState.values = experimentValues(appState.exp);
appState.live = appState.exp.live ? appState.exp.initial() : null;
function readStored(e, t) {
  try {
    return JSON.parse(localStorage.getItem(e) ?? `null`) ?? t;
  } catch {
    return t;
  }
}
function writeStored(e, t) {
  try {
    localStorage.setItem(e, JSON.stringify(t));
  } catch {}
}
function loadSettings() {
  return {
    labels: true,
    grid: true,
    flow: true,
    autoRotate: false,
    reducedMotion: window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches ?? false,
    ...readStored(`${storagePrefix}:settings`, {}),
  };
}
var updateChartFlow = () => {};
function resizeArtboard() {
  let e = document.documentElement.clientWidth || window.innerWidth;
  let t = document.documentElement.clientHeight || window.innerHeight;
  let n = Math.min(e / artboardWidth, t / artboardHeight);
  if (n < minimumArtboardScale) {
    n = Math.min(e / compactArtboardWidth, t / artboardHeight, minimumArtboardScale);
  }
  isCompact = n < minimumCompactScale || e / t < 0.95;
  document.documentElement.classList.toggle(`compact`, isCompact);
  updateChartFlow();
  if (isCompact) {
    layoutScale = 1;
    appRoot.style.width = ``;
    appRoot.style.height = ``;
    appRoot.style.transform = ``;
    return;
  }
  layoutScale = n;
  let r = e / layoutScale;
  let i = t / layoutScale;
  appRoot.style.width = `${r}px`;
  appRoot.style.height = `${i}px`;
  appRoot.style.transform = `scale(${layoutScale})`;
  drawArtboardFrame(query(`#traces`), r, i, {
    notch: Math.max(226, sidebarWidth() + 20),
  });
}
function sidebarWidth() {
  let e = query(`.tutorial-pick`);
  let t = query(`.tutorial-name`);
  if (!e || !t) {
    return 0;
  }
  let n = t.textContent;
  let r = appRoot.getBoundingClientRect().left;
  let i = 0;
  for (let n of [...lessonGroups, ...comingSoonLessons]) {
    t.textContent = n.title;
    i = Math.max(i, e.getBoundingClientRect().right);
  }
  t.textContent = n;
  return (i - r) / layoutScale;
}
resizeArtboard();
var updateClock = startClock(query(`#clock-date`), query(`#clock-time`));
var lessonPanel = new LessonPanel(query(`.info-card`), {
  onParam: (e, t) => setParameter(e, t),
  onPower: (e) => recordPowerAction(e),
  onReset: () => resetParameters(),
  onOpen: (e) => toggleCircuitDialog(e),
  onPick: (e) => selectPart(e),
  onPress: (e, t) => pressPart(e, t),
  describe: (e) => describePart(e),
});
var lessonBar = new LessonBar(query(`.lessons`), {
  tutorials: lessonGroups,
  comingSoon: comingSoonLessons,
  onSelect: (e) => selectExperiment(e),
  onTutorial: (e) => {
    let t = lessonGroups.find((t) => t.id === e);
    if (t && t !== appState.exp.tutorial) {
      selectExperiment(t.experiments[0].id);
    }
  },
  onStep: (e) => navigateExperiment(e),
});
var workbench = null;
var partInspector = new PartInspector(query(`#inspector`), {
  svg: query(`#insp-lines`),
  onParam: (e, t) => setParameter(e, t),
  onFocus: () => workbench?.selection && workbench.focusGroup(workbench.selection.group),
  onClose: () => workbench?.select(null),
  onRun: () => recordPowerAction(true),
});
var callouts = new Callouts({
  rig: benchRig,
  svg: query(`#leaders`),
  tags: query(`#tags`),
  onFocus: (e) => {
    if (!workbench) {
      return;
    }
    let t = e.anchor.slice(5);
    if (workbench.parts.has(t)) {
      workbench.select(t);
    } else {
      workbench.focusAnchor(e.anchor);
    }
  },
});
var chart = new ChartCard(query(`#chart-card`));
updateChartFlow = () => chart.setFlow(isCompact, appRoot, query(`.lessons`));
updateChartFlow();
var updateChart = (e) => chart.update(appState.exp.chart ? (e.solved?.chart ?? null) : null);
var circuitDialog = null;
var circuitDialogLoading = false;
var circuitDialogOpener = null;
function toggleCircuitDialog(opener) {
  if (circuitDialog) {
    circuitDialog.toggle(opener);
    return;
  }
  circuitDialogOpener = circuitDialogOpener ? null : opener;
  if (circuitDialogLoading) {
    return;
  }
  circuitDialogLoading = true;
  import("./ui/circuit-dialog.js")
    .then(({ CircuitDialog }) => {
      let dialog = new CircuitDialog(query(`#circuit-dialog`), {
        context: () => ({
          exp: appState.exp,
          ...getLessonStatus(),
        }),
        level: (e) => workbench?.lightLevel(e) ?? 0,
        diagram: () => lessonPanel.diagram?.querySelector(`svg.schematic`),
      });
      circuitDialog = dialog;
      if (circuitDialogOpener?.isConnected) {
        dialog.open(circuitDialogOpener);
      }
      circuitDialogOpener = null;
      circuitDialogLoading = false;
    })
    .catch((error) => {
      circuitDialogLoading = false;
      circuitDialogOpener = null;
      console.error(error);
    });
}
var viewControls = new ViewControls(query(`#viewbar`), {
  onTurn: (e) => workbench?.controls.turn(e),
  onZoom: (e) => workbench?.controls.zoomBy(e),
  onReset: () => workbench?.resetView(),
  onTop: () => toggleTopView(),
});
function toggleTopView() {
  if (workbench) {
    workbench.setTopView(!workbench.top);
    viewControls.setTop(workbench.top);
  }
}
var sidebar = new Sidebar(query(`.sidebar`), query(`#flyout`), {
  home: () => {
    selectExperiment(appState.exp.tutorial.experiments[0].id);
    workbench?.resetView();
  },
  languages: () => ({
    current: currentLanguage(),
    list: languages.map((e) => ({
      ...e,
      note: translate(e.english),
    })),
  }),
  setLanguage: (e) =>
    setLanguage(e, {
      fonts: loadFonts(e),
    }),
  state: () => ({
    tutorial: appState.exp.tutorial,
    current: appState.exp.id,
    done: lessonBar.done,
    comingSoon: comingSoonLessons,
  }),
  selectLesson: (e) => selectExperiment(e),
  parts: () => listParts(),
  focusPart: (e) => {
    if (e.group && workbench) {
      workbench.focusGroup(e.group);
      workbench.select(e.group);
    }
  },
  settings: () => appState.settings,
  setSetting: (e, t) => setSetting(e, t),
  resetProgress: () => {
    lessonBar.done.clear();
    lessonBar.save();
    lessonBar.paintDone();
    updateProgress();
    refreshLessonPanels();
  },
});
function updateProgress() {
  let e = appState.exp.tutorial;
  let t = e.experiments.filter((e) => lessonBar.done.has(e.id)).length;
  let n = e.experiments.length;
  query(`#progress-label`).textContent = e.title;
  query(`#progress-label`).classList.toggle(`is-long`, e.title.length > 14);
  query(`#progress-count`).textContent = `${t}/${n}`;
  query(`#progress-fill`).style.width = `${(t / n) * 100}%`;
  query(`.progress-track`).setAttribute(`aria-valuenow`, String(t));
  query(`.progress-track`).setAttribute(`aria-valuemax`, String(n));
}
function setSetting(e, t) {
  appState.settings[e] = t;
  writeStored(`${storagePrefix}:settings`, appState.settings);
  if (e === `labels`) {
    callouts.setVisible(t);
  }
  if (e === `grid`) {
    workbench?.setGrid(t);
  }
  if (e === `autoRotate` && workbench) {
    workbench.autoRotate = t;
  }
  if (e === `flow` && workbench) {
    workbench.dirty = true;
  }
  if (e === `reducedMotion`) {
    workbench?.setReducedMotion(t);
    document.documentElement.classList.toggle(`reduce-motion`, t);
  }
}
var parametersForPart = (e) => (appState.exp.params ?? []).filter((t) => t.part === e || t.also?.includes(e));
var solveExperiment = () =>
  appState.exp.solve(
    appState.values,
    {
      burnt: workbench?.burntParts() ?? new Set(),
      on: !!appState.powered,
    },
    appState.live,
  );
var lastPanelUpdate = 0;
var lastWatchedValue = null;
var lastLiveState = ``;
var lastSimulationFrame = 0;
function stepLiveSimulation(e, t) {
  let n = appState.exp;
  if (!n.live || !appState.live) {
    return;
  }
  let r = performance.now();
  let i = lastSimulationFrame ? Math.min(1000, r - lastSimulationFrame) : e;
  lastSimulationFrame = r;
  n.step(appState.live, appState.values, i / 1000, {
    on: appState.powered,
    pressed: !!t?.button,
    inputs: t ?? {},
  });
  let a = appState.live;
  let o = `${a.on}|${a.pressed}`;
  if (o !== lastLiveState) {
    lastPanelUpdate = 0;
  }
  let s = n.watch ? n.watch(a) : (a.vc ?? 0);
  let c = o !== lastLiveState || lastWatchedValue === null || Math.abs(s - lastWatchedValue) > 0.002;
  if (r - lastPanelUpdate > (c ? 120 : 1000)) {
    lastPanelUpdate = r;
    lastWatchedValue = s;
    lastLiveState = o;
    refreshLessonPanels();
  }
}
function getLessonStatus() {
  return {
    values: appState.values,
    solved: solveExperiment(),
    powered: appState.powered,
  };
}
function updateCompletion() {
  if (lessonBar.complete(appState.exp.id)) {
    updateProgress();
    sidebar.refresh();
  }
}
function refreshLessonPanels() {
  let e = getLessonStatus();
  lessonPanel.update(e);
  updateChart(e);
  circuitDialog?.refresh();
}
function setPower(e) {
  if (e !== appState.powered && workbench) {
    appState.powered = e;
    workbench.setPower(e);
    partInspector.setRunning(e);
    refreshLessonPanels();
  }
}
function recordPowerAction(e) {
  if (appState.exp.power !== `none`) {
    appState.powerTouched = true;
    setPower(e);
    updateCompletion();
  }
}
function togglePower() {
  recordPowerAction(!appState.powered);
}
function applyExperimentPower(e) {
  if (appState.exp === e && e.power !== `none` && !appState.powerTouched) {
    setPower(true);
  }
}
function experimentValues(e) {
  let t = defaultValues(e);
  let n = appState.saved[e.id] ?? {};
  for (let r of e.params ?? []) {
    if (!(r.key in n)) {
      continue;
    }
    let e = n[r.key];
    if (r.type === `range` && typeof e == `number`) {
      t[r.key] = Math.min(r.max, Math.max(r.min, e));
    } else if ((r.type === `toggle` && typeof e == `boolean`) || r.options?.some((t) => t.value === e)) {
      t[r.key] = e;
    }
  }
  e.constrain?.(t);
  return t;
}
var saveValuesTimer = 0;
function saveExperimentValuesSoon() {
  saveValuesTimer ||= setTimeout(() => {
    saveValuesTimer = 0;
    appState.saved[appState.exp.id] = {
      ...appState.values,
    };
    writeStored(`${storagePrefix}:values`, appState.saved);
  }, 400);
}
function setParameter(e, t) {
  let n = appState.exp;
  let r = n.params?.find((t) => t.key === e);
  if (!r) {
    return;
  }
  let i = appState.values;
  let a = t;
  if (r.type === `range`) {
    a = Math.min(r.max, Math.max(r.min, Number(t)));
  }
  if (r.type === `toggle`) {
    a = !!t;
  }
  if (i[e] !== a) {
    i[e] = a;
    n.constrain?.(i, e);
    workbench?.updateParams(i);
    if (
      partInspector.isOpen &&
      workbench?.selection &&
      workbench.selection.group.userData.part !== partInspector.sel?.info
    ) {
      openPartInspector();
    } else {
      partInspector.sync(i);
    }
    updateCompletion();
    refreshLessonPanels();
    saveExperimentValuesSoon();
  }
}
function toggleParameter(e) {
  let t = appState.exp.params?.find((t) => t.key === e);
  if (t) {
    if (t.type === `toggle`) {
      setParameter(e, !appState.values[e]);
    } else if (t.options) {
      let n = t.options.findIndex((t) => t.value === appState.values[e]);
      setParameter(e, t.options[(n + 1) % t.options.length].value);
    }
  }
}
function resetParameters() {
  let e = appState.exp;
  let t = defaultValues(e);
  for (let n of e.params ?? []) {
    setParameter(n.key, t[n.key]);
  }
}
var holdInstructions = {
  button: `Hold to press it`,
  set: `Hold to press it`,
  reset: `Hold to press it`,
  touch: `Hold your finger on it`,
  therm: `Hold your finger on it`,
};
var partDisplayNames = {
  battery: `Power supply`,
  meter: `Meter`,
  button: `Push button`,
  touch: `Touch pad`,
  therm: `Thermistor`,
  lamp: `Desk lamp`,
  ldr: `Light sensor`,
  link: `Wire link`,
  sample: `Across the gap`,
  posts: `Contacts`,
};
function describePart(e) {
  let t = appState.exp;
  let n = workbench?.parts.get(e)?.group.userData.part;
  let r = t.power ?? `battery`;
  return {
    name: translate(n?.name ?? partDisplayNames[e] ?? e),
    desc: translate(n?.desc ?? ``),
    params: parametersForPart(e).filter((e) => e.part !== `circuit`),
    power: e === `battery` && r === `battery` ? `power` : e === `meter` && r === `meter` ? `meter` : null,
    press: t.live && holdInstructions[e] ? translate(holdInstructions[e]) : null,
  };
}
var syncingSelection = false;
function selectPart(e) {
  if (workbench?.parts.has(e)) {
    syncingSelection = true;
    workbench.select(e);
    syncingSelection = false;
  }
}
function pressPart(e, t) {
  workbench?.press(e, t);
  if (t) {
    updateCompletion();
  }
}
function syncSelection() {
  let e = workbench?.selection;
  if (!syncingSelection) {
    if (e?.id) {
      lessonPanel.select(e.id);
    }
    if (isCompact) {
      openPartInspector();
    } else {
      partInspector.close();
    }
  }
}
function openPartInspector() {
  let e = workbench?.selection;
  showPartTooltip(null);
  if (!e) {
    partInspector.close();
    return;
  }
  let t = e.id ? parametersForPart(e.id) : [];
  let n = e.id ? workbench.parts.get(e.id)?.spec.interact?.type : null;
  partInspector.open(
    {
      id: e.id,
      info: e.group.userData.part,
      interact: n,
      live: false,
    },
    t,
    appState.values,
  );
  workbench.touch();
  if (partInspector.dock === `bottom` && !workbench.controls.grab) {
    requestAnimationFrame(() => workbench.revealSelection(partInspector.footprint));
  }
}
function selectExperiment(e) {
  let t = findExperiment(e) ?? experiments[0];
  if (t === appState.exp) {
    workbench?.resetView();
  } else {
    setPower(false);
    appState.powerTouched = false;
    appState.exp = t;
    appState.values = experimentValues(t);
    appState.live = t.live ? t.initial() : null;
    lastSimulationFrame = 0;
    updateLesson();
    callouts.show(t, {
      delay: appState.settings.reducedMotion ? 0 : 1000,
    });
    workbench
      ?.setLesson(t.id, {
        values: appState.values,
        live: !!t.live,
      })
      .then(() => applyExperimentPower(t));
    sidebar.refresh();
    history.replaceState(null, ``, experimentUrl(t));
    document.title = pageTitle(t);
  }
}
var thumbnailCache = new Map();
var thumbnailQueue = Promise.resolve();
var thumbnailObserver = new IntersectionObserver(
  (entries) => {
    let images = [];
    for (let entry of entries) {
      if (entry.isIntersecting) {
        thumbnailObserver.unobserve(entry.target);
        images.push(entry.target);
      }
    }
    if (images.length) {
      thumbnailQueue = thumbnailQueue
        .then(() => renderLessonThumbnails(images.filter((image) => image.isConnected)))
        .catch((error) => console.error(error));
    }
  },
  { root: lessonBar.list, rootMargin: `0px 80px` },
);
function observeLessonThumbnails(images) {
  thumbnailObserver.disconnect();
  for (let image of images) {
    thumbnailObserver.observe(image);
  }
}
async function renderLessonThumbnails(e) {
  let n = (e, t) => {
    if (t && e.isConnected) {
      e.src = t;
      e.classList.add(`is-ready`);
    }
  };
  let r = [];
  for (let t of e) {
    let e = thumbnailCache.get(t.dataset.thumb);
    if (typeof e == `string`) {
      n(t, e);
    } else if (e) {
      e.then((e) => n(t, e));
    } else {
      r.push(t);
    }
  }
  if (!r.length || !workbench) {
    return;
  }
  let i = new Map();
  for (let e of r) {
    if (i.has(e.dataset.thumb)) {
      continue;
    }
    let t;
    let n = new Promise((e) => (t = e));
    i.set(e.dataset.thumb, t);
    thumbnailCache.set(e.dataset.thumb, n);
  }
  try {
    let { drawLessonThumbnails } = await import("./scene/thumbnails.js");
    await drawLessonThumbnails(r, {
      renderer: workbench.renderer,
      environment: workbench.scene.environment,
    });
  } finally {
    for (let e of r) {
      if (e.dataset.url) {
        thumbnailCache.set(e.dataset.thumb, e.dataset.url);
      }
    }
    for (let [e, t] of i) {
      let n = thumbnailCache.get(e);
      if (typeof n != `string`) {
        thumbnailCache.delete(e);
      }
      t(typeof n == `string` ? n : null);
    }
  }
}
function updateWorkbenchOcclusion() {
  if (workbench) {
    workbench.keepClear = getClearRegions();
    workbench.keepClearKey = workbench.keepClear
      .map((e) => [e.x0, e.y0, e.x1, e.y1].map(Math.round).join(`,`))
      .join(`;`);
  }
}
function updateLesson() {
  let e = appState.exp;
  let t = e.tutorial.experiments;
  let n = lessonBar.setTutorial(e.tutorial);
  if (n && workbench) {
    observeLessonThumbnails(n);
  }
  lessonBar.setActive(e.id, {
    first: e === experiments[0],
    last: e === experiments[experiments.length - 1],
  });
  let r = getLessonStatus();
  lessonPanel.setExperiment(e, r);
  updateChart(r);
  circuitDialog?.refresh();
  updateProgress();
  return t;
}
function navigateExperiment(e) {
  let t = experiments[experiments.indexOf(appState.exp) + e];
  if (t) {
    selectExperiment(t.id);
  }
}
function pageTitle(e) {
  return `${e.title} · Electronics 101`;
}
function listParts() {
  if (!workbench) {
    return [];
  }
  let e = [];
  let t = (e) => e.position.y > 0;
  for (let [n, { group: r }] of workbench.parts) {
    if (r.userData.part && !r.userData.wire) {
      e.push({
        ...r.userData.part,
        group: r,
        inUse: t(r) || n === `battery`,
      });
    }
  }
  return e.sort((e, t) => t.inUse - e.inUse);
}
function showPartTooltip(e, t) {
  if (e && workbench?.selection?.group.userData.part === e) {
    e = null;
  }
  if (!e || !t) {
    tooltip.classList.remove(`is-on`);
    return;
  }
  tooltip.querySelector(`b`).textContent = translate(e.name);
  tooltip.querySelector(`span`).textContent = translate(e.desc ?? ``);
  let n = stageCoordinates(t.x, t.y);
  let r = n.x > stage.offsetWidth - 260;
  tooltip.style.transform = `translate(${n.x + (r ? -16 : 16)}px, ${n.y + 18}px) translateX(${r ? `-100%` : `0`})`;
  tooltip.classList.add(`is-on`);
}
function getPointerBlockers() {
  let e = stage.getBoundingClientRect();
  let t = [];
  let n = (n, r = false) => {
    let i = n.getBoundingClientRect();
    if (!i.width || !i.height) {
      return;
    }
    let a = getComputedStyle(n);
    if (a.display !== `none` && (!!r || (a.visibility !== `hidden` && !(Number(a.opacity) < 0.3)))) {
      t.push({
        x0: (i.left - e.left) / layoutScale,
        y0: (i.top - e.top) / layoutScale,
        x1: (i.right - e.left) / layoutScale,
        y1: (i.bottom - e.top) / layoutScale,
      });
    }
  };
  if (!benchRig.classList.contains(`is-free`) && !benchRig.classList.contains(`is-off`)) {
    document.querySelectorAll(`.callout:not(.is-leaving)`).forEach((e) => n(e, true));
    document.querySelectorAll(`.leaders .leader path`).forEach((e) => {
      let n = (e.getAttribute(`d`) ?? ``).match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
      for (let e = 0; e + 3 < n.length; e += 2) {
        t.push({
          poly: [
            [n[e], n[e + 1]],
            [n[e + 2], n[e + 3]],
          ],
        });
      }
    });
  } else {
    document.querySelectorAll(`.tags.is-free .tag:not(.is-hidden)`).forEach((e) => n(e, true));
  }
  document.querySelectorAll(`.viewbar, .inspector, .brand, .status`).forEach((e) => n(e));
  return t;
}
function getClearRegions() {
  let e = stage.getBoundingClientRect();
  let t = [];
  document.querySelectorAll(`.viewbar, .brand, .status`).forEach((n) => {
    let r = n.getBoundingClientRect();
    if (!r.width || !r.height || getComputedStyle(n).display === `none`) {
      return;
    }
    let i = (r.left - e.left) / layoutScale;
    let a = (r.top - e.top) / layoutScale;
    let o = (r.right - e.left) / layoutScale;
    let s = (r.bottom - e.top) / layoutScale;
    if (!(o <= 0) && !(s <= 0) && !(i >= e.width / layoutScale) && !(a >= e.height / layoutScale)) {
      t.push({
        x0: i,
        y0: a,
        x1: o,
        y1: s,
      });
    }
  });
  return t;
}
function stageCoordinates(e, t) {
  let n = stage.getBoundingClientRect();
  return {
    x: (e - n.left) / layoutScale,
    y: (t - n.top) / layoutScale,
  };
}
updateLesson();
if (initialExperiment) {
  document.title = pageTitle(initialExperiment);
  history.replaceState(null, ``, experimentUrl(initialExperiment));
}
callouts.setVisible(appState.settings.labels);
document.documentElement.classList.toggle(`reduce-motion`, appState.settings.reducedMotion);
var loader = new LoadingScreen(query(`#loader`));
var startupTimeout = 20000;
var webglUnavailableMessage = `The 3D bench is drawn with WebGL, which this browser has turned off. Turn on hardware acceleration in its settings, or try another browser — the lessons and their maths still work.`;
var appReady = false;
function revealApp() {
  appReady = true;
  query(`#app`).inert = false;
  loader.done();
}
function finishStartup() {
  if (!appReady && workbench) {
    revealApp();
    setTimeout(() => callouts.release(), 180);
    viewControls.startHint();
  }
}
function showWebglUnavailable() {
  if (appReady) {
    return;
  }
  stage.classList.add(`no-webgl`);
  let e = document.createElement(`div`);
  e.className = `stage-note`;
  e.setAttribute(`role`, `note`);
  e.innerHTML = `<b>${translate(`3D view unavailable`)}</b><p>${translate(webglUnavailableMessage)}</p>`;
  stage.append(e);
  revealApp();
}
var yieldFrames = (e) =>
  new Promise((t) => {
    let n = () => (e-- > 0 ? requestAnimationFrame(n) : t());
    n();
  });
function createWorkbench(e) {
  return new e(query(`#board-canvas`), stage, {
    toStage: stageCoordinates,
    onFrame: (e) => {
      callouts.update(e);
      let t = e.isHome();
      callouts.setFree(!t || !!e.selection || fitBenchToViewport || e.top);
      viewControls.update((e.view.azimuth - 36 / degreesPerRadian) * degreesPerRadian, t);
      partInspector.place(e.selectionScreen(), e.size.w, e.size.h);
    },
    onHover: (e, t) => showPartTooltip(e, t),
    onSelect: () => syncSelection(),
    onSwitch: () => togglePower(),
    onToggle: (e) => toggleParameter(e),
    onBurn: () => refreshLessonPanels(),
    step: (e, t) => stepLiveSimulation(e, t),
    blockers: () => getPointerBlockers(),
    onParam: (e, t) => setParameter(e, t),
    solve: () => solveExperiment(),
    showFlow: () => appState.settings.flow,
  });
}
export async function startApp() {
  setTimeout(finishStartup, startupTimeout);
  let e = initialLanguage();
  if (e !== `en`) {
    await setLanguage(e, {
      save: false,
      fonts: loadFonts(e),
    }).catch((e) => console.error(e));
  }
  loader.step(`Loading fonts`, 0.08);
  await loadFonts(currentLanguage());
  await Promise.all([
    document.fonts.load(`700 40px "Barlow Semi Condensed"`),
    document.fonts.load(`600 40px "Barlow Semi Condensed"`),
    document.fonts.load(`500 40px "Barlow Semi Condensed"`),
  ]).catch(() => {});
  resizeArtboard();
  loader.step(`Setting out the bench`, 0.32);
  await yieldFrames(2);
  try {
    workbench = createWorkbench(Workbench);
  } catch (e) {
    console.error(e);
    showWebglUnavailable();
    return;
  }
  workbench.setGrid(appState.settings.grid);
  workbench.autoRotate = appState.settings.autoRotate;
  workbench.setReducedMotion(appState.settings.reducedMotion);
  window.__app = {
    stage: workbench,
    selectExperiment: selectExperiment,
    setPower: setPower,
    state: appState,
    setParam: setParameter,
    inspector: partInspector,
    toggleTop: toggleTopView,
    sidebar: sidebar,
    panel: lessonPanel,
    lessonBar: lessonBar,
    get circuitDialog() {
      return circuitDialog;
    },
    chartCard: chart,
  };
  let t = () => {
    let e = stage.offsetWidth;
    let t = stage.offsetHeight;
    if (!e || !t) {
      return;
    }
    let n = Math.min(1, e / 1090, t / 800);
    fitBenchToViewport = true;
    let r = isCompact ? 12 : 100;
    let i = fitBenchToViewport
      ? {
          w: e - 28,
          h: t - r - 70,
        }
      : null;
    let a = fitBenchToViewport ? e / 2 : e / 2 + homeOffset.x * n;
    let o = fitBenchToViewport ? r + (t - r - 58) / 2 : t / 2 + homeOffset.y * n;
    let s = workbench.isHome();
    benchRig.style.left = `${a}px`;
    benchRig.style.top = `${o}px`;
    benchRig.style.transform = n < 1 ? `scale(${n})` : ``;
    callouts.origin = {
      x: a,
      y: o,
    };
    callouts.scale = n;
    callouts.invalidate();
    partInspector.top = isCompact ? 12 : 112;
    partInspector.dock = isCompact ? `bottom` : `corner`;
    let c = Math.min(2, Math.max(1.5, window.devicePixelRatio * layoutScale));
    workbench.chartRoom = !isCompact;
    updateWorkbenchOcclusion();
    workbench.resize(e, t, a, o, c, n, i);
    if (s) {
      workbench.controls.jumpTo(workbench.homeView());
    }
    chart.fit();
  };
  t();
  window.addEventListener(`resize`, () => {
    resizeArtboard();
    t();
  });
  new ResizeObserver(() => t()).observe(stage);
  workbench.setLesson(appState.exp.id, {
    instant: true,
    values: appState.values,
    live: !!appState.exp.live,
  });
  applyExperimentPower(appState.exp);
  refreshLessonPanels();
  callouts.show(appState.exp, {
    hold: true,
  });
  stage.addEventListener(`dblclick`, (e) => {
    if (e.target !== query(`#board-canvas`)) {
      return;
    }
    let t = workbench.pick(e.clientX, e.clientY);
    if (t && t.info.lift !== false) {
      workbench.focusGroup(t.group);
    } else {
      workbench.resetView();
    }
  });
  stage.addEventListener(`pointerdown`, () => viewControls.dismissHint(), {
    once: true,
  });
  await yieldFrames(2);
  finishStartup();
  await yieldFrames(1);
  observeLessonThumbnails(document.querySelectorAll(`.lesson-list [data-thumb]`));
}
onLanguageChange(() => {
  translateDocument();
  sidebar.setLanguage(currentLanguage());
  let e = appState.exp;
  let t = lessonBar.relabel();
  if (t && workbench) {
    observeLessonThumbnails(t);
  }
  lessonBar.setActive(e.id, {
    first: e === experiments[0],
    last: e === experiments[experiments.length - 1],
  });
  let n = getLessonStatus();
  lessonPanel.relabel(e, n);
  chart.relabel();
  updateChart(n);
  circuitDialog?.relabel();
  updateProgress();
  updateClock();
  if (appReady) {
    callouts.show(e);
  }
  if (workbench) {
    let e = appState.powered;
    setPower(false);
    workbench.relabel();
    if (e) {
      setPower(true);
    }
    partInspector.close();
  }
  document.title = pageTitle(e);
  resizeArtboard();
});
window.addEventListener(`keydown`, (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || !appReady) {
    return;
  }
  let t = document.activeElement?.tagName;
  if (t === `INPUT` || t === `TEXTAREA`) {
    return;
  }
  let n = t === `BUTTON` || document.activeElement?.getAttribute(`role`) === `button`;
  let r = workbench?.controls;
  let i = e.key;
  if (i === `Escape`) {
    if (circuitDialog?.isOpen || circuitDialogOpener) {
      circuitDialogOpener = null;
      circuitDialog?.close();
      return;
    }
    if (workbench?.selection) {
      workbench.select(null);
      return;
    }
    sidebar.close();
    lessonBar.toggleMenu(false);
    workbench?.resetView();
    return;
  }
  if (!r) {
    return;
  }
  let a = appState.exp.tutorial.experiments;
  if (i === `r` || i === `R` || i === `Home`) {
    workbench.resetView();
  } else if (i === `t` || i === `T`) {
    toggleTopView();
  } else if (/^[1-9]$/.test(i) && a[Number(i) - 1]) {
    selectExperiment(a[Number(i) - 1].id);
  } else if (i === `[` || i === `]`) {
    navigateExperiment(i === `]` ? 1 : -1);
  } else if (i === ` ` && !n) {
    togglePower();
  } else {
    return;
  }
  e.preventDefault();
});
export function reportStartupFailure(error) {
  console.error(error);
  loader.fail(`Something went wrong while starting. Try reloading the page.`);
}
