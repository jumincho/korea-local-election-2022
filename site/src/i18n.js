// Everything the page says, in English and Korean. Numbers are never typed
// here: they come from the data (model.stats and the tables in data.json), so
// the words cannot drift from the results.

import { fixed, josa, lead } from "./format.js";

const KO_PROVINCE = {
  11: "서울", 26: "부산", 27: "대구", 28: "인천", 29: "광주", 30: "대전", 31: "울산", 36: "세종",
  41: "경기", 42: "강원", 43: "충북", 44: "충남", 45: "전북", 46: "전남", 47: "경북", 48: "경남",
  50: "제주",
};

const KO_PARTY = { dpk: "민주당", lkp: "자유한국당", ppp: "국민의힘", independent: "무소속", other: "기타" };

const EN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August",
  "September", "October", "November", "December"];

// Facts the text quotes, worked out once from the model. Province and group
// identities come from the tables, values from the key statistics.
export function facts(model) {
  const s = (id) => model.stats[id].value;
  const byLabel = Object.fromEntries(model.provinces.map((p) => [p.label, p.code]));
  const code = (id) => byLabel[model.stats[id].detail];
  const swingUp = model.swing.democratic.filter((r) => r[3] !== null && r[3] > 0).map((r) => r[0]);

  const groups = model.exitPoll;
  const turnoutMin = Math.min(...groups.map((g) => g.turnout));
  const turnoutMax = Math.max(...groups.map((g) => g.turnout));
  const ages = [...new Set(groups.map((g) => g.age))];
  const gapByAge = ages.map((age) => {
    const gap = (sex) => {
      const g = groups.find((x) => x.sex === sex && x.age === age);
      return g.ppp - g.dpk;
    };
    return { age, gap: gap("male") - gap("female") };
  });
  const widestAge = gapByAge.reduce((a, b) => (Math.abs(b.gap) > Math.abs(a.gap) ? b : a)).age;
  const group = (sex, age) => groups.find((g) => g.sex === sex && g.age === age);
  const official = (office, election) =>
    model.officials.find((o) => o.office === office && o.election === election);

  return {
    independent2018: Object.entries(model.races.local_2018)
      .filter(([, r]) => model.parties[r.winner].bloc === "independent").map(([c]) => c),
    noConservative2018: model.swing.conservative.filter((r) => r[1] === null).map((r) => r[0]),
    won: (election, party) => (model.tally[election].find((t) => t[0] === party) ?? [party, 0])[1],
    provinces: model.provinces.length,
    closest: { code: code("margin_2022.closest"), margin: s("margin_2022.closest") },
    second: { code: code("margin_2022.second_closest"), margin: s("margin_2022.second_closest") },
    within5: s("margin_2022.races_within_5pp"),
    largestPpp: { code: code("margin_2022.largest_ppp_lead"), margin: s("margin_2022.largest_ppp_lead") },
    largestDpk: { code: code("margin_2022.largest_dpk_lead"), margin: s("margin_2022.largest_dpk_lead") },
    dpkSwing: {
      compared: s("swing_2018_2022.democratic.provinces_compared"),
      up: s("swing_2018_2022.democratic.provinces_up"),
      median: s("swing_2018_2022.democratic.median_change"),
      upCodes: swingUp,
    },
    consSwing: {
      compared: s("swing_2018_2022.conservative.provinces_compared"),
      up: s("swing_2018_2022.conservative.provinces_up"),
      min: { code: code("swing_2018_2022.conservative.min_change"), value: s("swing_2018_2022.conservative.min_change") },
      max: { code: code("swing_2018_2022.conservative.max_change"), value: s("swing_2018_2022.conservative.max_change") },
    },
    pres: {
      dpkR: s("correlation.presidential_vs_local_2022.democratic.r"),
      consR: s("correlation.presidential_vs_local_2022.conservative.r"),
      dpkDiff: s("correlation.presidential_vs_local_2022.democratic.mean_difference"),
      consDiff: s("correlation.presidential_vs_local_2022.conservative.mean_difference"),
    },
    exit: {
      age: widestAge,
      menPpp: group("male", widestAge).ppp,
      womenDpk: group("female", widestAge).dpk,
      dpkGroups: s("exit_poll.groups_led_by_dpk"),
      groups: groups.length,
      turnoutMin,
      turnoutMax,
      minGroups: groups.filter((g) => g.turnout === turnoutMin),
      maxGroups: groups.filter((g) => g.turnout === turnoutMax),
    },
    officials: {
      head2018: official("municipal_head", "local_2018").democratic,
      head2022: official("municipal_head", "local_2022").democratic,
      council2018: official("provincial_council", "local_2018").democratic,
      council2022: official("provincial_council", "local_2022").democratic,
    },
  };
}

function listEn(items) {
  if (items.length < 2) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}

function listKo(items) {
  if (items.length < 2) return items.join("");
  return `${josa(items.slice(0, -1).join(", "), "과", "와")} ${items.at(-1)}`;
}

const parseDate = (date) => date.split("-").map(Number);

const en = (model, f) => {
  const province = (code) => model.provinces.find((p) => p.code === code).label;
  const party = (id) => model.parties[id].label;
  const ageEn = (age) => age;
  const sexEn = (sex) => (sex === "male" ? "men" : "women");
  const groupList = (gs) => {
    const sexes = [...new Set(gs.map((g) => g.sex))];
    return listEn(sexes.map((sex) => `${sexEn(sex)} in their ${listEn(gs.filter((g) => g.sex === sex).map((g) => ageEn(g.age)))}`));
  };
  return {
    lang: "en",
    title: "South Korea's 2022 local elections, in pixels",
    description: "An interactive pixel map of South Korea's 2018 and 2022 local elections and the 2022 presidential vote, province by province, with the analysis behind it.",
    skip: "Skip to the map",
    github: "Source on GitHub",
    langLabel: "Language",
    h1: "In four years, the map changed sides.",
    lede: `In June 2018 the Democratic Party (DPK) won ${f.won("local_2018", "dpk")} of the ${f.provinces} races for metropolitan mayor and governor. In June 2022, three months after the presidential election, the People Power Party (PPP) won ${f.won("local_2022", "ppp")}.`,
    howTo: `Each square is about ${fixed(model.grid.cellKm)} km across. Point at a province, or pick one from the list, to see all three of its results.`,
    electionLabel: "Election",
    month: (date) => { const [y, m] = parseDate(date); return `${EN_MONTHS[m - 1]} ${y}`; },
    shortMonth: (date) => { const [y, m] = parseDate(date); return `${EN_MONTHS[m - 1].slice(0, 3)} ${y}`; },
    race: (race) => (race === "president" ? "Presidential election" : "Local elections"),
    party,
    partyLong: (id) => model.parties[id].nameEn,
    province,
    provinceSub: (code) => model.provinces.find((p) => p.code === code).nameKo,
    tally: (rows) => rows.map(([p, n]) => `${party(p)} ${n}`).join(", "),
    modeLabel: "Colour by",
    modes: { margin: "Margin", winner: "Winner" },
    legendMargin: "Mixed squares mean a close race. A lead of 48 points or more is solid.",
    legendWinner: "Every square takes the winner's colour.",
    leadUnit: "Lead in points",
    key: {
      democratic: "Democratic Party",
      conservative: "Liberty Korea Party, later People Power Party",
      other: "Other or independent",
    },
    provincesLabel: "Provinces",
    readoutHint: "Point at a province to compare its three elections.",
    readoutLead: "Lead",
    clear: "Clear",
    mapLabel: (date, race, tally) => `Map of South Korea's 17 provinces coloured by the ${race.toLowerCase()} of ${date}. ${tally}.`,
    pointsShort: (x) => `${lead(x)}`,

    marginsTitle: "How close each race was",
    marginsText: `The PPP's share minus the DPK's, in each June 2022 race. ${province(f.closest.code)} went to the ${f.closest.margin < 0 ? "DPK" : "PPP"} by ${fixed(Math.abs(f.closest.margin), 2)} points, and ${province(f.second.code)} to the ${f.second.margin < 0 ? "DPK" : "PPP"} by ${fixed(Math.abs(f.second.margin), 2)}. Only ${f.within5} races were within 5 points. The widest leads were the PPP's ${fixed(f.largestPpp.margin)} points in ${province(f.largestPpp.code)} and the DPK's ${fixed(-f.largestDpk.margin)} in ${province(f.largestDpk.code)}.`,
    dpkAhead: "DPK ahead",
    pppAhead: "PPP ahead",

    swingTitle: "Where the vote moved",
    swingText: `Each side's share of the vote for mayor or governor, in 2018 and in 2022. The DPK's share fell in ${f.dpkSwing.compared - f.dpkSwing.up} of ${f.dpkSwing.compared} provinces and rose only in ${listEn(f.dpkSwing.upCodes.map(province))}, a median fall of ${fixed(-f.dpkSwing.median)} points. The conservative share rose in all ${f.consSwing.up} provinces where the party ran both times, from ${fixed(f.consSwing.min.value)} points in ${province(f.consSwing.min.code)} to ${fixed(f.consSwing.max.value)} in ${province(f.consSwing.max.code)}.`,
    swingPanels: { democratic: "Democratic Party", conservative: "LKP in 2018, PPP in 2022" },
    noCandidate: "no 2018 candidate",
    swingNote: `An independent won ${listEn(f.independent2018.map(province))} in 2018, so the conservative change there is not like for like. The LKP had no candidate in ${listEn(f.noConservative2018.map(province))}.`,

    presTitle: "The March vote, three months on",
    presText: `Each square is a province: its share in the March 2022 presidential election across, and in the June 2022 race for mayor or governor up. The two votes line up closely, with r = ${fixed(f.pres.dpkR, 2)} for the DPK and ${fixed(f.pres.consR, 2)} for the PPP. On average the PPP's candidates polled ${fixed(f.pres.consDiff)} points above the party's presidential share, and the DPK's ${fixed(-f.pres.dpkDiff)} points below.`,
    presPanels: { democratic: "Democratic Party", conservative: "People Power Party" },
    presAxisX: "Presidential, March 2022",
    presAxisY: "Mayor or governor, June 2022",
    presSame: "same share in both",
    presHint: "Point at a square to see which province it is.",
    presPoint: (code, x, y) => `${province(code)}: ${fixed(x)}% in March, ${fixed(y)}% in June`,

    exitTitle: "How each age group voted",
    exitText: `From the June 2022 exit poll. Men in their ${f.exit.age} voted ${fixed(f.exit.menPpp)}% for the PPP, and women in their ${f.exit.age} ${fixed(f.exit.womenDpk)}% for the DPK, the widest gap between the sexes of any age group. The DPK led in ${f.exit.dpkGroups} of the ${f.exit.groups} groups. Turnout ran from ${fixed(f.exit.turnoutMin)}% among ${groupList(f.exit.minGroups)} to ${fixed(f.exit.turnoutMax)}% among ${groupList(f.exit.maxGroups)}.`,
    exitCaveat: "The figures are attributed to the broadcasters' joint exit poll, but the source file does not name its source, so treat them as indicative.",
    sexes: { male: "Men", female: "Women" },
    age: (age) => age,
    turnout: "Turnout",
    turnoutRepeated: "One turnout figure covers both the 60s and the 70s in the source.",

    officialsTitle: "Down the ballot",
    officialsText: `The share of seats each side won in the offices below governor. Each grid is 100 squares. The DPK went from ${fixed(f.officials.head2018)}% of the heads of cities, counties and districts in 2018 to ${fixed(f.officials.head2022)}% in 2022, and from ${fixed(f.officials.council2018)}% of the seats on metropolitan and provincial councils to ${fixed(f.officials.council2022)}%.`,
    office: (id) => ({ municipal_head: "City, county and district heads", provincial_council: "Metropolitan and provincial councils", municipal_council: "City, county and district councils" })[id],
    blocShort: { democratic: "DPK", conservative: "LKP or PPP", other: "Other" },
    year: (date) => String(parseDate(date)[0]),

    madeTitle: "How this page is made",
    madeText: "The analysis is an R project with tidy data, tests, and a script that redraws every figure. This page reads the same CSV files. A small Node script with no dependencies turns them into the map and the charts, and its tests check every number against the R results before the page is published.",
    links: {
      repo: "Source code and figures",
      data: "Data dictionary and caveats",
      method: "Methods",
    },
    readme: "README.md",
    footer: "Election results from the National Election Commission. Province boundaries from the 2022 shapefile, simplified. Code under the MIT License.",
  };
};

const ko = (model, f) => {
  const province = (code) => KO_PROVINCE[code];
  const party = (id) => KO_PARTY[id] ?? model.parties[id].nameKo;
  const sexKo = (sex) => (sex === "male" ? "남성" : "여성");
  const ageKo = (age) => age.replace("s", "대");
  const groupList = (gs) => {
    const sexes = [...new Set(gs.map((g) => g.sex))];
    return sexes.map((sex) => `${listKo(gs.filter((g) => g.sex === sex).map((g) => ageKo(g.age)))} ${sexKo(sex)}`).join(", ");
  };
  const winnerKo = (margin) => (margin < 0 ? "더불어민주당" : "국민의힘");
  return {
    lang: "ko",
    title: "픽셀로 보는 2022 지방선거",
    description: "2018년과 2022년 지방선거, 2022년 대선 결과를 시도별 픽셀 지도와 차트로 보여 주는 인터랙티브 페이지입니다.",
    skip: "지도로 건너뛰기",
    github: "GitHub에서 소스 보기",
    langLabel: "언어",
    h1: "4년 만에 지도의 색이 뒤집혔습니다.",
    lede: `2018년 6월 지방선거에서 더불어민주당은 ${f.provinces}개 광역단체장 선거 중 ${f.won("local_2018", "dpk")}곳을 이겼습니다. 대선을 치르고 석 달 뒤인 2022년 6월에는 국민의힘이 ${f.won("local_2022", "ppp")}곳을 가져갔습니다.`,
    howTo: `한 칸은 약 ${fixed(model.grid.cellKm)} km입니다. 시도를 가리키거나 목록에서 고르면 세 선거의 결과를 함께 볼 수 있습니다.`,
    electionLabel: "선거",
    month: (date) => { const [y, m] = parseDate(date); return `${y}년 ${m}월`; },
    shortMonth: (date) => { const [y, m] = parseDate(date); return `${y}.${String(m).padStart(2, "0")}`; },
    race: (race) => (race === "president" ? "대통령선거" : "지방선거"),
    party,
    partyLong: (id) => model.parties[id].nameKo,
    province,
    provinceSub: (code) => model.provinces.find((p) => p.code === code).label,
    tally: (rows) => rows.map(([p, n]) => `${party(p)} ${n}`).join(", "),
    modeLabel: "색칠 방식",
    modes: { margin: "득표 차", winner: "승자" },
    legendMargin: "색이 고르게 섞일수록 접전입니다. 48%p 이상 앞서면 한 가지 색으로 채웁니다.",
    legendWinner: "모든 칸을 이긴 정당의 색으로 칠했습니다.",
    leadUnit: "격차(%p)",
    key: {
      democratic: "더불어민주당",
      conservative: "자유한국당, 이후 국민의힘",
      other: "기타 정당, 무소속",
    },
    provincesLabel: "시도",
    readoutHint: "시도를 가리키면 세 선거 결과를 비교할 수 있습니다.",
    readoutLead: "격차",
    clear: "선택 해제",
    mapLabel: (date, race, tally) => `${date} ${race} 결과로 칠한 17개 시도 지도. ${tally}.`,
    pointsShort: (x) => `${lead(x)}`,

    marginsTitle: "시도별 승부의 격차",
    marginsText: `2022년 6월 선거에서 국민의힘 득표율에서 더불어민주당 득표율을 뺀 값입니다. ${josa(province(f.closest.code), "은", "는")} ${fixed(Math.abs(f.closest.margin), 2)}%p 차이로 ${josa(winnerKo(f.closest.margin), "이", "가")}, ${josa(province(f.second.code), "은", "는")} ${fixed(Math.abs(f.second.margin), 2)}%p 차이로 ${josa(winnerKo(f.second.margin), "이", "가")} 이겼습니다. 5%p 안의 접전은 ${f.within5}곳뿐이었고, 가장 크게 벌어진 곳은 국민의힘이 ${fixed(f.largestPpp.margin)}%p 앞선 ${josa(province(f.largestPpp.code), "과", "와")} 더불어민주당이 ${fixed(-f.largestDpk.margin)}%p 앞선 ${josa(province(f.largestDpk.code), "이었습니다", "였습니다")}.`,
    dpkAhead: "민주당 우세",
    pppAhead: "국민의힘 우세",

    swingTitle: "4년 사이 움직인 표",
    swingText: `2018년과 2022년 광역단체장 선거의 진영별 득표율입니다. 더불어민주당은 ${f.dpkSwing.compared}곳 중 ${f.dpkSwing.compared - f.dpkSwing.up}곳에서 득표율이 떨어졌고, 오른 곳은 ${listKo(f.dpkSwing.upCodes.map(province))}뿐이었습니다. 중앙값으로는 ${fixed(-f.dpkSwing.median)}%p 하락입니다. 보수 정당은 두 번 모두 후보를 낸 ${f.consSwing.up}곳 전부에서 올랐고, 오른 폭은 ${province(f.consSwing.min.code)} ${fixed(f.consSwing.min.value)}%p부터 ${province(f.consSwing.max.code)} ${fixed(f.consSwing.max.value)}%p까지였습니다.`,
    swingPanels: { democratic: "더불어민주당", conservative: "2018 자유한국당, 2022 국민의힘" },
    noCandidate: "2018 후보 없음",
    swingNote: `2018년 ${josa(listKo(f.independent2018.map(province)), "은", "는")} 무소속 후보가 이겼기 때문에 보수 정당의 변화 폭을 다른 곳과 똑같이 비교하기는 어렵습니다. ${listKo(f.noConservative2018.map(province))}에는 2018년 자유한국당 후보가 없었습니다.`,

    presTitle: "석 달 전 대선과 거의 같은 지도",
    presText: `네모 하나가 시도 하나입니다. 가로는 2022년 3월 대선, 세로는 6월 광역단체장 선거의 득표율입니다. 두 선거의 득표율은 거의 그대로 겹쳐서, 상관계수 r은 더불어민주당 ${fixed(f.pres.dpkR, 2)}, 국민의힘 ${fixed(f.pres.consR, 2)}입니다. 평균으로 보면 국민의힘 후보는 대선 득표율보다 ${fixed(f.pres.consDiff)}%p 높았고, 더불어민주당 후보는 ${fixed(-f.pres.dpkDiff)}%p 낮았습니다.`,
    presPanels: { democratic: "더불어민주당", conservative: "국민의힘" },
    presAxisX: "대통령선거, 2022년 3월",
    presAxisY: "광역단체장 선거, 2022년 6월",
    presSame: "두 선거의 득표율이 같은 선",
    presHint: "네모를 가리키면 어느 시도인지 보여 줍니다.",
    presPoint: (code, x, y) => `${province(code)}: 3월 ${fixed(x)}%, 6월 ${fixed(y)}%`,

    exitTitle: "성별, 연령대별 표심",
    exitText: `2022년 6월 출구조사 결과입니다. ${ageKo(f.exit.age)} 남성은 국민의힘에 ${fixed(f.exit.menPpp)}%, ${ageKo(f.exit.age)} 여성은 더불어민주당에 ${fixed(f.exit.womenDpk)}%를 줘서 남녀 차이가 가장 컸습니다. ${f.exit.groups}개 집단 중 더불어민주당이 앞선 곳은 ${f.exit.dpkGroups}개입니다. 투표율은 ${groupList(f.exit.minGroups)} ${fixed(f.exit.turnoutMin)}%부터 ${groupList(f.exit.maxGroups)} ${fixed(f.exit.turnoutMax)}%까지 벌어졌습니다.`,
    exitCaveat: "방송 3사 공동 출구조사로 알려진 수치이지만 원자료에 출처가 적혀 있지 않으니 참고용으로 봐 주세요.",
    sexes: { male: "남성", female: "여성" },
    age: ageKo,
    turnout: "투표율",
    turnoutRepeated: "원자료에서 60대와 70대의 투표율은 같은 값입니다.",

    officialsTitle: "광역단체장 아래의 선거",
    officialsText: `기초단체장과 지방의회에서 각 진영이 차지한 의석 비율입니다. 격자 하나가 100칸입니다. 더불어민주당의 기초단체장 비율은 2018년 ${fixed(f.officials.head2018)}%에서 2022년 ${fixed(f.officials.head2022)}%로, 광역의회 의석 비율은 ${fixed(f.officials.council2018)}%에서 ${fixed(f.officials.council2022)}%로 줄었습니다.`,
    office: (id) => model.offices.find((o) => o.id === id).nameKo,
    blocShort: { democratic: "민주당", conservative: "자유한국당, 국민의힘", other: "기타" },
    year: (date) => `${parseDate(date)[0]}년`,

    madeTitle: "이 페이지를 만든 방법",
    madeText: "분석은 정돈된 데이터와 테스트, 모든 그림을 다시 그리는 스크립트로 이루어진 R 프로젝트입니다. 이 페이지도 같은 CSV 파일을 읽습니다. 의존성 없는 작은 Node 스크립트가 지도와 차트를 만들고, 배포 전에 테스트가 모든 수치를 R 결과와 대조합니다.",
    links: {
      repo: "소스 코드와 그림",
      data: "데이터 설명과 주의 사항",
      method: "분석 방법",
    },
    readme: "README.ko.md",
    footer: "선거 결과는 중앙선거관리위원회 자료, 시도 경계는 2022년 행정구역 파일을 단순화한 것입니다. 코드는 MIT 라이선스로 공개합니다.",
  };
};

// Shown when data.json does not load, so it cannot depend on the data.
export const LOAD_ERROR = {
  en: "The data for this page did not load. Reload to try again, or read the analysis on GitHub.",
  ko: "데이터를 불러오지 못했습니다. 새로 고침하거나 GitHub에서 분석을 확인해 주세요.",
};

export function texts(lang, model, f) {
  return lang === "ko" ? ko(model, f) : en(model, f);
}
