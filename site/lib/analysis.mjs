// The analysis behind the demo page, computed from the tidy tables. It follows
// the definitions of R/analysis.R and R/key_statistics.R, and the tests check
// every number it shares with results/key_statistics.csv, so the page and the
// README can never disagree.

export const MAIN_BLOCS = ["democratic", "conservative"];

const byNumber = (a, b) => a - b;

function groupBy(rows, key) {
  const groups = new Map();
  for (const row of rows) {
    const k = key(row);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(row);
  }
  return groups;
}

export function median(values) {
  const v = [...values].sort(byNumber);
  const mid = Math.floor(v.length / 2);
  return v.length % 2 === 1 ? v[mid] : (v[mid - 1] + v[mid]) / 2;
}

export function mean(values) {
  return values.reduce((s, x) => s + x, 0) / values.length;
}

// Winner, runner-up and margin (winner minus runner-up, in percentage points)
// of every race, keyed by election and then province code.
export function provinceWinners(voteShare) {
  const out = {};
  for (const [key, rows] of groupBy(voteShare, (r) => `${r.election} ${r.province_code}`)) {
    const [election, code] = key.split(" ");
    const sorted = [...rows].sort((a, b) => b.vote_share_pct - a.vote_share_pct);
    const [first, second] = sorted;
    const race = {
      winner: first.party_id,
      winnerPct: first.vote_share_pct,
      runnerUp: second ? second.party_id : null,
      runnerUpPct: second ? second.vote_share_pct : null,
      margin: second ? first.vote_share_pct - second.vote_share_pct : null,
    };
    if (race.margin === 0) throw new Error(`Tied race in ${election}, province ${code}`);
    (out[election] ??= {})[code] = race;
  }
  return out;
}

// Races won by each party in one election, the most first.
export function countWinners(winners, election) {
  const counts = new Map();
  for (const race of Object.values(winners[election])) {
    counts.set(race.winner, (counts.get(race.winner) ?? 0) + 1);
  }
  return [...counts]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([party, races]) => ({ party, races }));
}

function partyBloc(parties) {
  return new Map(parties.map((p) => [p.party_id, p.bloc]));
}

// Share of `bloc` in `election`, by province code. A bloc that had no
// candidate in a race has no entry.
export function blocShares(voteShare, parties, election, bloc) {
  const blocOf = partyBloc(parties);
  const out = {};
  for (const r of voteShare) {
    if (r.election === election && blocOf.get(r.party_id) === bloc) {
      out[r.province_code] = (out[r.province_code] ?? 0) + r.vote_share_pct;
    }
  }
  return out;
}

// Each bloc's share in two elections side by side: one row per province, in
// the order of `provinces`, with null where the bloc had no candidate.
export function pairedShares(voteShare, parties, provinces, xElection, yElection, bloc) {
  const x = blocShares(voteShare, parties, xElection, bloc);
  const y = blocShares(voteShare, parties, yElection, bloc);
  return provinces.map((p) => ({
    code: p.province_code,
    x: x[p.province_code] ?? null,
    y: y[p.province_code] ?? null,
  }));
}

// Change in a bloc's share between two elections. A missing candidate is not
// a swing, so the change is null where the bloc did not stand both times.
export function blocSwing(voteShare, parties, provinces, from, to, bloc) {
  return pairedShares(voteShare, parties, provinces, from, to, bloc).map((p) => ({
    code: p.code,
    from: p.x,
    to: p.y,
    change: p.x === null || p.y === null ? null : p.y - p.x,
  }));
}

// Lead of one bloc over another in each race of an election, by province.
export function blocMargin(voteShare, parties, provinces, election,
  lead = "conservative", trail = "democratic") {
  const a = blocShares(voteShare, parties, election, lead);
  const b = blocShares(voteShare, parties, election, trail);
  return provinces.map((p) => ({
    code: p.province_code,
    margin: (a[p.province_code] ?? NaN) - (b[p.province_code] ?? NaN),
  }));
}

// Quantile of the standard normal distribution for a 95% interval.
const Z_975 = 1.959963984540054;

// Pearson's r with the 95% interval R's cor.test() reports (Fisher's z), and
// the least-squares line. Pairs with a missing value are dropped.
export function correlationSummary(pairs) {
  const p = pairs.filter((d) => d.x !== null && d.y !== null);
  const n = p.length;
  if (n < 4) throw new Error("Need at least four complete pairs");
  const mx = mean(p.map((d) => d.x));
  const my = mean(p.map((d) => d.y));
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (const d of p) {
    sxy += (d.x - mx) * (d.y - my);
    sxx += (d.x - mx) ** 2;
    syy += (d.y - my) ** 2;
  }
  const r = sxy / Math.sqrt(sxx * syy);
  const z = Math.atanh(r);
  const half = Z_975 / Math.sqrt(n - 3);
  const slope = sxy / sxx;
  return {
    n,
    r,
    confLow: Math.tanh(z - half),
    confHigh: Math.tanh(z + half),
    slope,
    intercept: my - slope * mx,
    meanDifference: mean(p.map((d) => d.y - d.x)),
  };
}

// One row per sex and age group: each main party's share, the turnout and
// the PPP lead over the DPK.
export function exitPollGroups(exitPoll) {
  const groups = [];
  for (const [key, rows] of groupBy(exitPoll, (r) => `${r.sex} ${r.age_group}`)) {
    const [sex, age] = key.split(" ");
    const share = (party) => rows.find((r) => r.party_id === party)?.vote_share_pct ?? null;
    groups.push({
      sex, age, dpk: share("dpk"), ppp: share("ppp"), turnout: rows[0].turnout_pct,
      gap: share("ppp") - share("dpk"),
    });
  }
  return groups;
}

// Elected-officials shares summed by bloc: one row per election and office.
export function officialsByBloc(officials, parties) {
  const blocOf = partyBloc(parties);
  const out = new Map();
  for (const r of officials) {
    const key = `${r.election} ${r.office}`;
    if (!out.has(key)) out.set(key, { election: r.election, office: r.office });
    const row = out.get(key);
    const bloc = blocOf.get(r.party_id);
    row[bloc] = (row[bloc] ?? 0) + r.share_pct;
  }
  return [...out.values()];
}

// The rows of results/key_statistics.csv that this module can compute, with
// the same ids, in a plain object: id -> { value, unit, detail }.
export function keyStatistics(d) {
  const stats = {};
  const put = (id, value, unit, detail = "") => {
    stats[id] = { value, unit, detail };
  };
  const label = new Map(d.provinces.map((p) => [p.province_code, p.label]));
  const winners = provinceWinners(d.voteShare);

  for (const election of ["local_2018", "local_2022"]) {
    for (const { party, races } of countWinners(winners, election)) {
      put(`governor_races_won.${election}.${party}`, races, "races");
    }
  }

  const margins = blocMargin(d.voteShare, d.parties, d.provinces, "local_2022")
    .sort((a, b) => Math.abs(a.margin) - Math.abs(b.margin));
  const widest = (sign) => margins.reduce((best, m) => (sign * m.margin > sign * best.margin ? m : best));
  put("margin_2022.closest", margins[0].margin, "pp", label.get(margins[0].code));
  put("margin_2022.second_closest", margins[1].margin, "pp", label.get(margins[1].code));
  put("margin_2022.races_within_5pp", margins.filter((m) => Math.abs(m.margin) < 5).length, "races");
  put("margin_2022.largest_ppp_lead", widest(1).margin, "pp", label.get(widest(1).code));
  put("margin_2022.largest_dpk_lead", widest(-1).margin, "pp", label.get(widest(-1).code));

  for (const bloc of MAIN_BLOCS) {
    const s = blocSwing(d.voteShare, d.parties, d.provinces, "local_2018", "local_2022", bloc)
      .filter((r) => r.change !== null);
    const id = `swing_2018_2022.${bloc}.`;
    const names = (rows) => rows.map((r) => label.get(r.code)).join(", ");
    const lowest = s.reduce((a, b) => (b.change < a.change ? b : a));
    const highest = s.reduce((a, b) => (b.change > a.change ? b : a));
    put(`${id}provinces_compared`, s.length, "provinces");
    put(`${id}provinces_up`, s.filter((r) => r.change > 0).length, "provinces",
      names(s.filter((r) => r.change > 0)));
    put(`${id}median_change`, median(s.map((r) => r.change)), "pp");
    put(`${id}min_change`, lowest.change, "pp", label.get(lowest.code));
    put(`${id}max_change`, highest.change, "pp", label.get(highest.code));
  }

  const comparisons = {
    presidential_vs_local_2022: ["presidential_2022", "local_2022"],
    local_2018_vs_2022: ["local_2018", "local_2022"],
  };
  for (const [name, [x, y]] of Object.entries(comparisons)) {
    for (const bloc of MAIN_BLOCS) {
      const c = correlationSummary(pairedShares(d.voteShare, d.parties, d.provinces, x, y, bloc));
      const id = `correlation.${name}.${bloc}.`;
      put(`${id}r`, c.r, "r");
      put(`${id}conf_low`, c.confLow, "r");
      put(`${id}conf_high`, c.confHigh, "r");
      put(`${id}n`, c.n, "provinces");
      put(`${id}mean_difference`, c.meanDifference, "pp",
        "unweighted mean over provinces of (second election - first)");
    }
  }

  const groups = exitPollGroups(d.exitPoll);
  const group = (sex, age) => groups.find((g) => g.sex === sex && g.age === age);
  const groupNames = (rows) => rows.map((g) => `${g.sex} ${g.age}`).join(", ");
  put("exit_poll.male_20s.ppp", group("male", "20s").ppp, "%");
  put("exit_poll.male_20s.dpk", group("male", "20s").dpk, "%");
  put("exit_poll.female_20s.dpk", group("female", "20s").dpk, "%");
  put("exit_poll.female_20s.ppp", group("female", "20s").ppp, "%");
  const men = groups.filter((g) => g.sex === "male");
  const byAge = men.map((m) => ({ age: m.age, diff: m.gap - group("female", m.age).gap }));
  const widestAge = byAge.reduce((a, b) => (Math.abs(b.diff) > Math.abs(a.diff) ? b : a));
  put("exit_poll.widest_sex_difference", widestAge.diff, "pp",
    `PPP-minus-DPK gap, men minus women, age ${widestAge.age}`);
  const led = groups.filter((g) => g.gap < 0);
  put("exit_poll.groups_led_by_dpk", led.length, "groups", groupNames(led));
  const turnouts = groups.map((g) => g.turnout);
  const lo = Math.min(...turnouts);
  const hi = Math.max(...turnouts);
  put("exit_poll.turnout_min", lo, "%", groupNames(groups.filter((g) => g.turnout === lo)));
  put("exit_poll.turnout_max", hi, "%", groupNames(groups.filter((g) => g.turnout === hi)));

  for (const row of officialsByBloc(d.officials, d.parties)) {
    for (const bloc of ["democratic", "conservative", "other"]) {
      if (row[bloc] !== undefined) {
        put(`officials.${row.office}.${row.election}.${bloc}`, row[bloc], "%");
      }
    }
  }
  return stats;
}
