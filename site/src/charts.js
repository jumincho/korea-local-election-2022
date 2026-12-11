// The page's charts, drawn as SVG at the width of their container. Every
// mark is square-cornered and aligned to whole pixels, to match the map.

import { fixed, signed } from "./format.js";

const NS = "http://www.w3.org/2000/svg";

function el(tag, attrs = {}, children = []) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== null && v !== undefined) node.setAttribute(k, v);
  }
  for (const child of [].concat(children)) {
    if (child === null || child === undefined) continue;
    node.append(typeof child === "string" ? document.createTextNode(child) : child);
  }
  return node;
}

function svg(width, height, label) {
  return el("svg", {
    width, height, viewBox: `0 0 ${width} ${height}`, role: "img", "aria-label": label,
  });
}

const title = (text) => el("title", {}, text);

// Left edge of the text column for row labels, wide enough for the longest
// label in the current language.
const labelWidth = (lang) => (lang === "ko" ? 40 : 80);

const BLOC_COLOUR = (model, bloc) => {
  const id = { democratic: "dpk", conservative: "ppp", other: "other" }[bloc];
  return model.parties[id].colour;
};

// Split a bar from a to b (in pixels) into blocks every `step` pixels, with a
// one-pixel gap between blocks, so that bars read as rows of pixels.
function blocks(group, a, b, y, h, step, fill) {
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  for (let x = lo; x < hi - 0.01; x += step) {
    const w = Math.min(step, hi - x) - (x + step < hi ? 1 : 0);
    if (w <= 0) continue;
    group.append(el("rect", { x: x.toFixed(2), y, width: w.toFixed(2), height: h, fill }));
  }
}

// 1. PPP lead over DPK in each June 2022 race, ranked.
export function renderMargins(box, model, t) {
  const width = box.clientWidth;
  const rows = model.margin2022.slice().sort((a, b) => b[1] - a[1]);
  const labelW = labelWidth(t.lang);
  const valueW = 40;
  const rowH = 22;
  const top = 26;
  const plotL = labelW + valueW;
  const plotR = width - valueW;
  const centre = Math.round((plotL + plotR) / 2);
  const half = (plotR - plotL) / 2;
  const max = 70;
  const x = (v) => centre + (v / max) * half;
  const step = (5 / max) * half;
  const height = top + rows.length * rowH + 22;
  const root = svg(width, height, t.marginsTitle);
  const cons = model.parties.ppp.colour;
  const dem = model.parties.dpk.colour;

  root.append(
    el("rect", { x: centre - 40 - 10, y: 6, width: 8, height: 8, fill: dem }),
    el("text", { x: centre - 46 - 8, y: 14, "text-anchor": "end", class: "t" }, t.dpkAhead),
    el("rect", { x: centre + 10, y: 6, width: 8, height: 8, fill: cons }),
    el("text", { x: centre + 24, y: 14, class: "t" }, t.pppAhead),
  );

  for (const v of [-60, -40, -20, 20, 40, 60]) {
    root.append(
      el("line", { x1: Math.round(x(v)) + 0.5, x2: Math.round(x(v)) + 0.5, y1: top - 4, y2: top + rows.length * rowH, class: "gridline" }),
      el("text", { x: x(v), y: height - 6, "text-anchor": "middle", class: "t muted" }, String(Math.abs(v))),
    );
  }

  rows.forEach(([code, margin], k) => {
    const y = top + k * rowH;
    const row = el("g", { class: "row" }, [title(`${t.province(code)}: ${margin > 0 ? t.pppAhead : t.dpkAhead} ${fixed(Math.abs(margin), 2)}`)]);
    row.append(el("text", { x: 0, y: y + 15, class: "t" }, t.province(code)));
    blocks(row, x(0), x(margin), y + 4, 13, step, margin > 0 ? cons : dem);
    const end = x(margin);
    row.append(el("text", {
      x: margin > 0 ? end + 5 : end - 5, y: y + 15, "text-anchor": margin > 0 ? "start" : "end", class: "t muted",
    }, t.pointsShort(margin)));
    root.append(row);
  });

  root.append(
    el("line", { x1: centre + 0.5, x2: centre + 0.5, y1: top - 4, y2: top + rows.length * rowH, class: "axis" }),
    el("text", { x: centre, y: height - 6, "text-anchor": "middle", class: "t muted" }, "0"),
  );
  box.replaceChildren(root);
}

// 2. Each bloc's share in 2018 and 2022, one row per province.
export function renderSwing(box, model, t) {
  const width = box.clientWidth;
  const sideBySide = width >= 760;
  const panelW = sideBySide ? Math.floor((width - 40) / 2) : width;
  const frag = document.createDocumentFragment();
  const legend = el("svg", { width: 220, height: 18, "aria-hidden": "true", class: "legend" }, [
    el("rect", { x: 1, y: 4, width: 9, height: 9, class: "hollow" }),
    el("text", { x: 16, y: 13, class: "t" }, "2018"),
    el("rect", { x: 60, y: 4, width: 10, height: 10, class: "ink-fill" }),
    el("text", { x: 76, y: 13, class: "t" }, "2022"),
  ]);
  frag.append(legend);
  const panels = el("div", { class: sideBySide ? "panels two" : "panels" });
  panels.style.display = "grid";
  for (const bloc of ["democratic", "conservative"]) {
    const rows = model.swing[bloc].slice().sort((a, b) => (b[3] ?? -Infinity) - (a[3] ?? -Infinity));
    const colour = BLOC_COLOUR(model, bloc);
    const labelW = labelWidth(t.lang);
    const valueW = t.lang === "ko" ? 84 : 104;
    const rowH = 22;
    const top = 28;
    const plotL = labelW + 6;
    const plotR = panelW - valueW;
    const max = 90;
    const x = (v) => Math.round(plotL + (v / max) * (plotR - plotL));
    const height = top + rows.length * rowH + 22;
    const root = svg(panelW, height, t.swingPanels[bloc]);
    root.append(el("text", { x: 0, y: 14, class: "t strong" }, t.swingPanels[bloc]));
    for (const v of [0, 20, 40, 60, 80]) {
      root.append(
        el("line", { x1: x(v) + 0.5, x2: x(v) + 0.5, y1: top - 4, y2: top + rows.length * rowH, class: v === 0 ? "axis" : "gridline" }),
        el("text", { x: x(v), y: height - 6, "text-anchor": "middle", class: "t muted" }, `${v}%`),
      );
    }
    rows.forEach(([code, from, to, change], k) => {
      const y = top + k * rowH + 11;
      const g = el("g", { class: "row" }, [title(
        `${t.province(code)}: ${from === null ? t.noCandidate : `${fixed(from)}%`} / ${fixed(to)}%`,
      )]);
      g.append(el("text", { x: 0, y: y + 4, class: "t" }, t.province(code)));
      if (from !== null) {
        g.append(el("rect", { x: Math.min(x(from), x(to)), y: y - 1, width: Math.abs(x(to) - x(from)), height: 2, fill: colour, opacity: 0.45 }));
        g.append(el("rect", { x: x(from) - 4.5, y: y - 4.5, width: 9, height: 9, fill: "var(--paper)", stroke: colour, "stroke-width": 2 }));
      }
      g.append(el("rect", { x: x(to) - 5, y: y - 5, width: 10, height: 10, fill: colour }));
      g.append(el("text", { x: panelW, y: y + 4, "text-anchor": "end", class: change === null ? "t muted" : "t" },
        change === null ? t.noCandidate : signed(change)));
      root.append(g);
    });
    panels.append(root);
  }
  frag.append(panels);
  box.replaceChildren(frag);
}

// 3. Presidential share against governor share, by province.
export function renderScatter(box, model, t, onPoint) {
  const width = box.clientWidth;
  const sideBySide = width >= 620;
  const panelW = sideBySide ? Math.floor((width - 32) / 2) : width;
  const size = Math.min(panelW, 400);
  const pad = { l: 36, r: 10, t: 30, b: 30 };
  const plot = size - pad.l - pad.r;
  const lo = 10;
  const hi = 90;
  const sx = (v) => pad.l + ((v - lo) / (hi - lo)) * plot;
  const sy = (v) => pad.t + plot - ((v - lo) / (hi - lo)) * plot;
  const panels = el("div", { class: sideBySide ? "panels two" : "panels" });
  panels.style.display = "grid";
  const corr = model.correlations.presidential_vs_local_2022;
  for (const bloc of ["democratic", "conservative"]) {
    const c = corr[bloc];
    const colour = BLOC_COLOUR(model, bloc);
    const height = pad.t + plot + pad.b;
    const root = svg(size, height, t.presPanels[bloc]);
    root.append(el("text", { x: 0, y: 14, class: "t strong" }, t.presPanels[bloc]));
    root.append(el("text", { x: size - pad.r, y: 14, "text-anchor": "end", class: "t" }, `r = ${fixed(c.r, 2)}`));
    for (const v of [10, 30, 50, 70, 90]) {
      root.append(
        el("line", { x1: Math.round(sx(v)) + 0.5, x2: Math.round(sx(v)) + 0.5, y1: pad.t, y2: pad.t + plot, class: "gridline" }),
        el("line", { y1: Math.round(sy(v)) + 0.5, y2: Math.round(sy(v)) + 0.5, x1: pad.l, x2: pad.l + plot, class: "gridline" }),
        el("text", { x: sx(v), y: height - 14, "text-anchor": "middle", class: "t muted" }, String(v)),
        el("text", { x: pad.l - 6, y: sy(v) + 4, "text-anchor": "end", class: "t muted" }, String(v)),
      );
    }
    root.append(el("line", { x1: sx(lo), y1: sy(lo), x2: sx(hi), y2: sy(hi), class: "diagonal" }));
    root.append(el("text", {
      x: sx(78), y: sy(80) - 8, "text-anchor": "end", class: "t muted",
    }, t.presSame));
    const pts = c.pairs.filter((p) => p[1] !== null && p[2] !== null);
    const xs = pts.map((p) => p[1]);
    const fit = (v) => c.intercept + c.slope * v;
    const x0 = Math.min(...xs);
    const x1 = Math.max(...xs);
    root.append(el("line", { x1: sx(x0), y1: sy(fit(x0)), x2: sx(x1), y2: sy(fit(x1)), stroke: colour, "stroke-width": 1.5, opacity: 0.6 }));
    for (const [code, px, py] of pts) {
      const r = el("rect", {
        x: Math.round(sx(px)) - 4, y: Math.round(sy(py)) - 4, width: 8, height: 8, fill: colour, class: "point",
      }, [title(t.presPoint(code, px, py))]);
      r.addEventListener("pointerenter", () => onPoint(code, bloc));
      r.addEventListener("pointerleave", () => onPoint(null));
      root.append(r);
    }
    root.append(el("text", { x: pad.l + plot, y: height - 1, "text-anchor": "end", class: "t muted" }, t.presAxisX));
    root.append(el("text", {
      x: 0, y: 0, transform: `translate(${10} ${pad.t + plot}) rotate(-90)`, class: "t muted",
    }, t.presAxisY));
    panels.append(root);
  }
  box.replaceChildren(panels);
}

// 4. Exit-poll shares and turnout, by sex and age.
export function renderExitPoll(box, model, t) {
  const width = box.clientWidth;
  const sideBySide = width >= 760;
  const panelW = sideBySide ? Math.floor((width - 40) / 2) : width;
  const panels = el("div", { class: sideBySide ? "panels two" : "panels" });
  panels.style.display = "grid";
  const dem = model.parties.dpk.colour;
  const cons = model.parties.ppp.colour;
  let repeated = false;
  for (const sex of ["male", "female"]) {
    const groups = model.exitPoll.filter((g) => g.sex === sex);
    const ageW = 40;
    const valueW = 38;
    const turnoutW = 84;
    const rowH = 26;
    const top = 30;
    const barL = ageW + valueW;
    const barR = panelW - turnoutW - valueW;
    const step = (barR - barL) / 20;
    const bx = (v) => barL + (v / 100) * (barR - barL);
    const height = top + groups.length * rowH + 4;
    const root = svg(panelW, height, t.sexes[sex]);
    root.append(
      el("text", { x: 0, y: 14, class: "t strong" }, t.sexes[sex]),
      el("rect", { x: barL, y: 6, width: 8, height: 8, fill: dem }),
      el("text", { x: barL + 13, y: 14, class: "t" }, t.party("dpk")),
      el("rect", { x: barR - 8, y: 6, width: 8, height: 8, fill: cons }),
      el("text", { x: barR - 13, y: 14, "text-anchor": "end", class: "t" }, t.party("ppp")),
      el("text", { x: panelW, y: 14, "text-anchor": "end", class: "t muted" }, t.turnout),
    );
    groups.forEach((g, k) => {
      const y = top + k * rowH;
      const same = groups.filter((o) => o.turnout === g.turnout).length > 1;
      repeated ||= same;
      const row = el("g", { class: "row" }, [title(
        `${t.sexes[sex]} ${t.age(g.age)}: ${t.party("dpk")} ${fixed(g.dpk)}%, ${t.party("ppp")} ${fixed(g.ppp)}%, ${t.turnout} ${fixed(g.turnout)}%`,
      )]);
      row.append(el("text", { x: 0, y: y + 13, class: "t" }, t.age(g.age)));
      row.append(el("rect", { x: barL, y: y + 2, width: barR - barL, height: 14, class: "track" }));
      blocks(row, bx(0), bx(g.dpk), y + 2, 14, step, dem);
      blocks(row, bx(100 - g.ppp), bx(100), y + 2, 14, step, cons);
      row.append(
        el("text", { x: barL - 6, y: y + 13, "text-anchor": "end", class: "t" }, fixed(g.dpk)),
        el("text", { x: barR + 6, y: y + 13, class: "t" }, fixed(g.ppp)),
      );
      const tw = turnoutW - 44;
      const tx = panelW - turnoutW + 8;
      row.append(
        el("rect", { x: tx, y: y + 6, width: tw, height: 6, class: "track" }),
        el("rect", { x: tx, y: y + 6, width: Math.round((g.turnout / 100) * tw), height: 6, class: "ink-fill" }),
        el("text", { x: panelW, y: y + 13, "text-anchor": "end", class: "t" }, `${fixed(g.turnout)}${same ? "*" : ""}`),
      );
      root.append(row);
    });
    panels.append(root);
  }
  box.replaceChildren(panels);
  if (repeated) {
    const note = document.createElement("p");
    note.className = "chart-note";
    note.textContent = `* ${t.turnoutRepeated}`;
    box.append(note);
  }
}

// Whole squares for shares that add up to about 100, by largest remainder.
function squares(shares) {
  const total = shares.reduce((a, s) => a + s, 0);
  const raw = shares.map((s) => (s / total) * 100);
  const whole = raw.map(Math.floor);
  let left = 100 - whole.reduce((a, s) => a + s, 0);
  const order = raw.map((r, k) => [r - whole[k], k]).sort((a, b) => b[0] - a[0]);
  for (const [, k] of order) {
    if (left <= 0) break;
    whole[k] += 1;
    left -= 1;
  }
  return whole;
}

// 5. Seats won below governor: a 10 x 10 grid per office and year.
export function renderWaffles(box, model, t) {
  const width = box.clientWidth;
  const elections = model.elections.filter((e) => e.race === "governor");
  const blocs = ["democratic", "other", "conservative"];
  const wide = width >= 560;
  const headW = wide ? Math.min(220, Math.floor(width * 0.3)) : 0;
  const colW = Math.floor((width - headW) / elections.length);
  const cell = Math.max(6, Math.min(13, Math.floor((colW - 16) / 10)));
  const grid = cell * 10;
  const table = document.createElement("div");
  table.className = "waffles";
  table.style.gridTemplateColumns = wide ? `${headW}px repeat(${elections.length}, 1fr)` : `repeat(${elections.length}, 1fr)`;
  if (wide) table.append(document.createElement("span"));
  for (const e of elections) {
    const h = document.createElement("span");
    h.className = "waffle-year";
    h.textContent = t.year(e.date);
    table.append(h);
  }
  for (const office of model.offices) {
    const head = document.createElement("span");
    head.className = "waffle-office";
    head.textContent = t.office(office.id);
    if (!wide) head.style.gridColumn = `1 / span ${elections.length}`;
    table.append(head);
    for (const e of elections) {
      const o = model.officials.find((x) => x.office === office.id && x.election === e.id);
      const counts = squares(blocs.map((b) => o[b]));
      const fig = document.createElement("figure");
      fig.className = "waffle";
      const label = blocs.map((b) => `${t.blocShort[b]} ${fixed(o[b])}%`).join(", ");
      const root = svg(grid, grid, `${t.office(office.id)}, ${t.year(e.date)}: ${label}`);
      let k = 0;
      blocs.forEach((b, bi) => {
        for (let n = 0; n < counts[bi]; n += 1, k += 1) {
          const col = k % 10;
          const row = Math.floor(k / 10);
          root.append(el("rect", {
            x: col * cell, y: row * cell, width: cell - 1, height: cell - 1, fill: BLOC_COLOUR(model, b),
          }));
        }
      });
      const caption = document.createElement("figcaption");
      caption.textContent = label;
      fig.append(root, caption);
      table.append(fig);
    }
  }
  box.replaceChildren(table);
}
