// Read the tidy tables in data/ and the key statistics in results/. The R
// readers in R/data.R validate these files in depth. The checks here only
// make sure the site is built from the columns and ids it expects, so that a
// change to the data fails the build instead of drawing a wrong page.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseCsv } from "./csv.mjs";

function readTable(root, file, columns) {
  const rows = parseCsv(readFileSync(join(root, file), "utf8"));
  const header = rows.length > 0 ? Object.keys(rows[0]) : [];
  const missing = columns.filter((c) => !header.includes(c));
  if (missing.length > 0) throw new Error(`${file}: missing column(s) ${missing.join(", ")}`);
  return rows;
}

function toNumber(rows, file, ...columns) {
  for (const row of rows) {
    for (const c of columns) {
      const value = Number(row[c]);
      if (row[c] === "" || !Number.isFinite(value)) {
        throw new Error(`${file}: ${c} is not a number in ${JSON.stringify(row)}`);
      }
      row[c] = value;
    }
  }
  return rows;
}

function checkKnown(rows, file, column, allowed) {
  const known = new Set(allowed);
  const unknown = [...new Set(rows.map((r) => r[column]))].filter((v) => !known.has(v));
  if (unknown.length > 0) throw new Error(`${file}: unknown ${column} ${unknown.join(", ")}`);
}

export function loadData(root) {
  const provinces = readTable(root, "data/provinces.csv", [
    "province_code", "name_en", "name_ko", "label",
  ]);
  const parties = readTable(root, "data/parties.csv", [
    "party_id", "name_en", "name_ko", "label", "bloc", "colour",
  ]);
  const elections = readTable(root, "data/elections.csv", [
    "election", "date", "name_en", "name_ko", "race", "label",
  ]).sort((a, b) => a.date.localeCompare(b.date));
  const offices = readTable(root, "data/offices.csv", ["office", "name_en", "name_ko", "label"]);

  const voteShare = toNumber(
    readTable(root, "data/vote_share.csv", [
      "election", "province_code", "party_id", "vote_share_pct",
    ]),
    "vote_share.csv", "vote_share_pct",
  );
  checkKnown(voteShare, "vote_share.csv", "election", elections.map((e) => e.election));
  checkKnown(voteShare, "vote_share.csv", "province_code", provinces.map((p) => p.province_code));
  checkKnown(voteShare, "vote_share.csv", "party_id", parties.map((p) => p.party_id));

  const exitPoll = toNumber(
    readTable(root, "data/exit_poll_2022.csv", [
      "sex", "age_group", "party_id", "vote_share_pct", "turnout_pct",
    ]),
    "exit_poll_2022.csv", "vote_share_pct", "turnout_pct",
  );
  checkKnown(exitPoll, "exit_poll_2022.csv", "party_id", parties.map((p) => p.party_id));

  const officials = toNumber(
    readTable(root, "data/elected_officials_share.csv", [
      "election", "office", "party_id", "share_pct",
    ]),
    "elected_officials_share.csv", "share_pct",
  );
  checkKnown(officials, "elected_officials_share.csv", "office", offices.map((o) => o.office));
  checkKnown(officials, "elected_officials_share.csv", "party_id", parties.map((p) => p.party_id));

  const geometry = JSON.parse(readFileSync(join(root, "data/geo/provinces.geojson"), "utf8"));
  const codes = geometry.features.map((f) => f.properties.province_code).sort();
  const expected = provinces.map((p) => p.province_code).sort();
  if (codes.join() !== expected.join()) {
    throw new Error("provinces.geojson: features must match data/provinces.csv one to one");
  }

  const keyStatistics = readTable(root, "results/key_statistics.csv", [
    "statistic", "value", "unit", "detail",
  ]);

  return {
    provinces, parties, elections, offices, voteShare, exitPoll, officials, geometry,
    keyStatistics,
  };
}
