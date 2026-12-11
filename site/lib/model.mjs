// The data the demo page draws, built from the tidy tables: everything is
// computed here, at build time and under test, so the browser only renders.

import {
  MAIN_BLOCS, blocMargin, blocSwing, correlationSummary, countWinners, exitPollGroups,
  keyStatistics, officialsByBloc, pairedShares, provinceWinners,
} from "./analysis.mjs";
import { encodeCells, rasterise } from "./raster.mjs";

// Cell size of the pixel map, in degrees of latitude (about 6.1 km).
export const CELL_DEGREES = 0.055;
const KM_PER_DEGREE = 111.32;

const round = (x, digits = 3) => (x === null ? null : Number(x.toFixed(digits)));

export function buildModel(d) {
  const codes = d.provinces.map((p) => p.province_code);
  const winners = provinceWinners(d.voteShare);

  // Every candidate's share, best first, by election and province.
  const results = {};
  for (const r of d.voteShare) {
    ((results[r.election] ??= {})[r.province_code] ??= []).push([r.party_id, r.vote_share_pct]);
  }
  for (const byProvince of Object.values(results)) {
    for (const list of Object.values(byProvince)) list.sort((a, b) => b[1] - a[1]);
  }

  const races = {};
  for (const [election, byProvince] of Object.entries(winners)) {
    races[election] = Object.fromEntries(Object.entries(byProvince).map(([code, w]) => [
      code, { winner: w.winner, runnerUp: w.runnerUp, margin: round(w.margin, 2) },
    ]));
  }

  const correlations = {};
  for (const [name, [x, y]] of Object.entries({
    presidential_vs_local_2022: ["presidential_2022", "local_2022"],
    local_2018_vs_2022: ["local_2018", "local_2022"],
  })) {
    correlations[name] = { x, y };
    for (const bloc of MAIN_BLOCS) {
      const pairs = pairedShares(d.voteShare, d.parties, d.provinces, x, y, bloc);
      const c = correlationSummary(pairs);
      correlations[name][bloc] = {
        pairs: pairs.map((p) => [p.code, round(p.x, 2), round(p.y, 2)]),
        r: round(c.r), confLow: round(c.confLow), confHigh: round(c.confHigh), n: c.n,
        slope: round(c.slope, 4), intercept: round(c.intercept, 4),
        meanDifference: round(c.meanDifference),
      };
    }
  }

  const swing = Object.fromEntries(MAIN_BLOCS.map((bloc) => [
    bloc,
    blocSwing(d.voteShare, d.parties, d.provinces, "local_2018", "local_2022", bloc)
      .map((s) => [s.code, round(s.from, 2), round(s.to, 2), round(s.change, 2)]),
  ]));

  const grid = rasterise(d.geometry, codes, CELL_DEGREES);

  return {
    provinces: d.provinces.map((p) => ({
      code: p.province_code, label: p.label, nameEn: p.name_en, nameKo: p.name_ko,
    })),
    parties: Object.fromEntries(d.parties.map((p) => [p.party_id, {
      label: p.label, nameEn: p.name_en, nameKo: p.name_ko, bloc: p.bloc, colour: p.colour,
    }])),
    elections: d.elections.map((e) => ({
      id: e.election, date: e.date, race: e.race, nameEn: e.name_en, nameKo: e.name_ko,
    })),
    offices: d.offices.map((o) => ({ id: o.office, label: o.label, nameEn: o.name_en, nameKo: o.name_ko })),
    results,
    races,
    tally: Object.fromEntries(d.elections.map((e) => [
      e.election, countWinners(winners, e.election).map((w) => [w.party, w.races]),
    ])),
    margin2022: blocMargin(d.voteShare, d.parties, d.provinces, "local_2022")
      .map((m) => [m.code, round(m.margin, 2)]),
    swing,
    correlations,
    exitPoll: exitPollGroups(d.exitPoll).map((g) => ({
      sex: g.sex, age: g.age, dpk: g.dpk, ppp: g.ppp, turnout: g.turnout,
    })),
    officials: officialsByBloc(d.officials, d.parties).map((o) => ({
      election: o.election, office: o.office,
      democratic: round(o.democratic, 2), conservative: round(o.conservative, 2), other: round(o.other, 2),
    })),
    stats: Object.fromEntries(Object.entries(keyStatistics(d)).map(([id, s]) => [
      id, { ...s, value: round(s.value) },
    ])),
    grid: { cols: grid.cols, rows: grid.rows, codes: grid.codes, cells: encodeCells(grid.cells), cellKm: round(CELL_DEGREES * KM_PER_DEGREE, 1) },
  };
}
