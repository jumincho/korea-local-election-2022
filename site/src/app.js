// The demo page: loads data.json (built from the tidy tables by build.mjs),
// draws the pixel map and the charts, and keeps them in the chosen language.

import { renderExitPoll, renderMargins, renderScatter, renderSwing, renderWaffles } from "./charts.js";
import { fixed, lead } from "./format.js";
import { LOAD_ERROR, facts, texts } from "./i18n.js";
import { PixelMap } from "./map.js";
import { FULL_MARGIN, bayer, winnerSixteenths } from "./pixels.js";

const $ = (selector) => document.querySelector(selector);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const version = document.querySelector('meta[name="build"]')?.content ?? "";

// A language picked with the toggle is kept under this page's own key. The demos on this site
// used to share the key "lang", which is no longer read, so every visitor starts in English once.
const LANG_KEY = "korea-local-election-2022.language";

// ?lang=ko or ?lang=en, then a language picked with the toggle, then English.
function initialLanguage() {
  const asked = new URLSearchParams(location.search).get("lang");
  if (asked === "ko" || asked === "en") return asked;
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === "ko" || saved === "en") return saved;
  } catch { /* storage can be unavailable */ }
  return "en";
}

const state = {
  lang: initialLanguage(),
  election: "local_2022",
  mode: "margin",
  selected: null,
  hovered: null,
  presPoint: null,
};

let model;
let f;
let t;
let map;
let autoplay = [];

function stopAutoplay() {
  autoplay.forEach(clearTimeout);
  autoplay = [];
}

function setText(selector, text) {
  const node = $(selector);
  if (node) node.textContent = text;
}

function swatch(colour) {
  const s = document.createElement("span");
  s.className = "swatch";
  s.style.background = colour;
  return s;
}

// One square per race, in the order of the tally, for the election buttons.
function tallyStrip(election) {
  const strip = document.createElement("span");
  strip.className = "strip";
  strip.setAttribute("aria-hidden", "true");
  for (const [party, n] of model.tally[election]) {
    for (let k = 0; k < n; k += 1) strip.append(swatch(model.parties[party].colour));
  }
  return strip;
}

function renderSteps() {
  const list = $("#steps");
  list.replaceChildren();
  for (const e of model.elections) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "step";
    button.dataset.election = e.id;
    button.setAttribute("aria-pressed", String(e.id === state.election));
    const date = document.createElement("span");
    date.className = "step-date";
    date.textContent = t.month(e.date);
    const name = document.createElement("span");
    name.className = "step-name";
    name.textContent = t.race(e.race);
    const tally = document.createElement("span");
    tally.className = "step-tally";
    tally.textContent = t.tally(model.tally[e.id]);
    button.append(date, name, tallyStrip(e.id), tally);
    button.addEventListener("click", () => {
      stopAutoplay();
      choose(e.id, true);
    });
    const item = document.createElement("li");
    item.append(button);
    list.append(item);
  }
}

function choose(election, animate) {
  state.election = election;
  document.querySelectorAll(".step").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.election === election));
  });
  map.show(state.election, state.mode, animate && !reduceMotion.matches);
  renderReadout();
  labelMap();
}

function setMode(mode) {
  stopAutoplay();
  state.mode = mode;
  document.querySelectorAll(".mode button").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.mode === mode));
  });
  map.show(state.election, state.mode, !reduceMotion.matches);
  renderLegend();
}

function labelMap() {
  const e = model.elections.find((x) => x.id === state.election);
  $("#map").setAttribute("aria-label", t.mapLabel(t.month(e.date), t.race(e.race), t.tally(model.tally[e.id])));
}

// Small 4 x 4 blocks showing how a lead turns into a mix of colours.
function renderLegend() {
  const legend = $("#legend");
  legend.replaceChildren();
  const text = document.createElement("p");
  text.textContent = state.mode === "margin" ? t.legendMargin : t.legendWinner;
  legend.append(text);
  if (state.mode !== "margin") return;
  const row = document.createElement("div");
  row.className = "ramp";
  row.setAttribute("aria-hidden", "true");
  const unit = document.createElement("span");
  unit.className = "ramp-unit";
  unit.textContent = t.leadUnit;
  row.append(unit);
  const leadColour = model.parties.ppp.colour;
  const trailColour = model.parties.dpk.colour;
  for (const margin of [0, FULL_MARGIN / 3, (2 * FULL_MARGIN) / 3, FULL_MARGIN]) {
    const item = document.createElement("span");
    item.className = "ramp-item";
    const block = document.createElement("span");
    block.className = "ramp-block";
    const share = winnerSixteenths(margin);
    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        block.append(swatch(bayer(c, r) < share ? leadColour : trailColour));
      }
    }
    const label = document.createElement("span");
    label.textContent = margin === FULL_MARGIN ? `${margin}+` : String(Math.round(margin));
    item.append(block, label);
    row.append(item);
  }
  legend.append(row);
}

function renderKey() {
  const key = $("#key");
  key.replaceChildren();
  for (const bloc of ["democratic", "conservative", "other"]) {
    const id = { democratic: "dpk", conservative: "ppp", other: "other" }[bloc];
    const item = document.createElement("li");
    item.append(swatch(model.parties[id].colour), document.createTextNode(t.key[bloc]));
    key.append(item);
  }
}

// The panel beside the map: the selected province's three races, or the
// current election's tally.
function renderReadout() {
  const box = $("#readout");
  const code = state.hovered ?? state.selected;
  box.replaceChildren();
  if (!code) {
    const e = model.elections.find((x) => x.id === state.election);
    const head = document.createElement("p");
    head.className = "readout-title";
    head.textContent = `${t.month(e.date)} ${t.race(e.race)}`;
    const tally = document.createElement("p");
    tally.className = "readout-tally";
    tally.textContent = t.tally(model.tally[e.id]);
    const hint = document.createElement("p");
    hint.className = "readout-hint";
    hint.textContent = t.readoutHint;
    box.append(head, tally, hint);
    return;
  }
  const head = document.createElement("p");
  head.className = "readout-title";
  head.textContent = t.province(code);
  const sub = document.createElement("span");
  sub.className = "readout-sub";
  sub.textContent = t.provinceSub(code);
  head.append(" ", sub);
  const table = document.createElement("table");
  const body = document.createElement("tbody");
  for (const e of model.elections) {
    const race = model.races[e.id][code];
    const results = model.results[e.id][code];
    const share = (party) => results.find((r) => r[0] === party)[1];
    const tr = document.createElement("tr");
    if (e.id === state.election) tr.className = "current";
    const when = document.createElement("th");
    when.scope = "row";
    when.textContent = t.shortMonth(e.date);
    const win = document.createElement("td");
    win.append(swatch(model.parties[race.winner].colour), `${t.party(race.winner)} ${fixed(share(race.winner))}`);
    const run = document.createElement("td");
    run.className = "muted";
    run.textContent = race.runnerUp ? `${t.party(race.runnerUp)} ${fixed(share(race.runnerUp))}` : "";
    const gap = document.createElement("td");
    gap.className = "num";
    gap.textContent = `+${lead(race.margin)}`;
    tr.append(when, win, run, gap);
    body.append(tr);
  }
  table.append(body);
  box.append(head, table);
}

function renderChips() {
  const list = $("#chips");
  list.replaceChildren();
  const sorted = model.provinces.slice();
  for (const p of sorted) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = t.province(p.code);
    button.dataset.code = p.code;
    button.setAttribute("aria-pressed", String(state.selected === p.code));
    button.addEventListener("click", () => pick(state.selected === p.code ? null : p.code));
    button.addEventListener("focus", () => hover(p.code));
    button.addEventListener("blur", () => hover(null));
    button.addEventListener("pointerenter", () => hover(p.code));
    button.addEventListener("pointerleave", () => hover(null));
    const item = document.createElement("li");
    item.append(button);
    list.append(item);
  }
}

function hover(code) {
  state.hovered = code;
  map.hovered = code;
  map.draw();
  renderReadout();
}

function pick(code) {
  stopAutoplay();
  state.selected = code;
  map.setSelected(code);
  document.querySelectorAll("#chips button").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.code === code));
  });
  renderReadout();
}

const charts = [
  ["#chart-margins", (box) => renderMargins(box, model, t)],
  ["#chart-swing", (box) => renderSwing(box, model, t)],
  ["#chart-pres", (box) => renderScatter(box, model, t, (code, bloc) => {
    state.presPoint = code ? [code, bloc] : null;
    renderPresReadout();
  })],
  ["#chart-exit", (box) => renderExitPoll(box, model, t)],
  ["#chart-officials", (box) => renderWaffles(box, model, t)],
];

function renderPresReadout() {
  const node = $("#pres-readout");
  if (!state.presPoint) {
    node.textContent = t.presHint;
    return;
  }
  const [code, bloc] = state.presPoint;
  const pair = model.correlations.presidential_vs_local_2022[bloc].pairs.find((p) => p[0] === code);
  node.textContent = t.presPoint(code, pair[1], pair[2]);
}

function renderCharts() {
  for (const [selector, draw] of charts) {
    const box = $(selector);
    if (box) draw(box);
  }
  renderPresReadout();
}

// Every piece of text on the page, in the current language.
function renderText() {
  document.documentElement.lang = t.lang;
  document.title = t.title;
  document.querySelector('meta[name="description"]').content = t.description;
  setText("#skip", t.skip);
  setText("#github", t.github);
  setText("#h1", t.h1);
  setText("#lede", t.lede);
  setText("#how", t.howTo);
  $("#steps").setAttribute("aria-label", t.electionLabel);
  $(".mode").setAttribute("aria-label", t.modeLabel);
  document.querySelectorAll(".mode button").forEach((b) => { b.textContent = t.modes[b.dataset.mode]; });
  $("#chips").setAttribute("aria-label", t.provincesLabel);
  $(".lang").setAttribute("aria-label", t.langLabel);
  document.querySelectorAll(".lang button").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.lang === t.lang));
  });
  for (const id of ["margins", "swing", "pres", "exit", "officials", "made"]) {
    setText(`#${id}-title`, t[`${id}Title`]);
    setText(`#${id}-text`, t[`${id}Text`]);
  }
  setText("#swing-note", t.swingNote);
  setText("#exit-caveat", t.exitCaveat);
  const readme = `https://github.com/jumincho/korea-local-election-2022/blob/main/${t.readme}`;
  const links = {
    repo: "https://github.com/jumincho/korea-local-election-2022",
    data: "https://github.com/jumincho/korea-local-election-2022/blob/main/data/README.md",
    method: `${readme}#${t.lang === "ko" ? "분석-방법" : "methods"}`,
  };
  for (const [key, href] of Object.entries(links)) {
    const a = $(`#link-${key}`);
    a.textContent = t.links[key];
    a.href = href;
  }
  setText("#footer-text", t.footer);
  renderSteps();
  renderLegend();
  renderKey();
  renderChips();
  renderReadout();
  labelMap();
}

function setLanguage(lang) {
  state.lang = lang;
  try { localStorage.setItem(LANG_KEY, lang); } catch { /* not saved */ }
  t = texts(lang, model, f);
  renderText();
  renderCharts();
}

async function main() {
  try {
    const response = await fetch(`data.json?v=${version}`);
    if (!response.ok) throw new Error(`data.json: ${response.status}`);
    model = await response.json();
  } catch (error) {
    document.body.classList.add("failed");
    setText("#lede", LOAD_ERROR[state.lang]);
    throw error;
  }
  f = facts(model);
  t = texts(state.lang, model, f);

  map = new PixelMap($("#map"), model, {
    onHover: (code) => {
      state.hovered = code;
      renderReadout();
    },
    onPick: (code) => pick(code === state.selected ? null : code),
  });
  const frame = $("#map-frame");
  map.resize(frame.clientWidth);

  document.querySelectorAll(".mode button").forEach((b) => {
    b.addEventListener("click", () => setMode(b.dataset.mode));
  });
  document.querySelectorAll(".lang button").forEach((b) => {
    b.addEventListener("click", () => setLanguage(b.dataset.lang));
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state.selected) pick(null);
  });

  renderText();
  renderCharts();
  document.body.classList.add("ready");

  // The one moment of motion on the page: the map plays the three elections
  // in order, once. With reduced motion it opens on the latest result.
  if (reduceMotion.matches) {
    choose("local_2022", false);
  } else {
    const order = model.elections.map((e) => e.id);
    choose(order[0], false);
    order.slice(1).forEach((id, k) => {
      autoplay.push(setTimeout(() => choose(id, true), 1400 + k * 2200));
    });
  }

  let lastWidth = document.documentElement.clientWidth;
  new ResizeObserver(() => {
    map.resize(frame.clientWidth);
    const width = document.documentElement.clientWidth;
    if (width !== lastWidth) {
      lastWidth = width;
      renderCharts();
    }
  }).observe(frame);
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => map.refreshTheme());
}

main();
