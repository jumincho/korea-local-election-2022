// Number formats shared by the page's text and charts.

const MINUS = "−";

export function fixed(x, digits = 1) {
  const text = Math.abs(x).toFixed(digits);
  return x < 0 && Number(text) !== 0 ? MINUS + text : text;
}

// A change or a lead with an explicit sign: "+19.8", "−13.1".
export function signed(x, digits = 1) {
  const text = Math.abs(x).toFixed(digits);
  if (Number(text) === 0) return text;
  return (x > 0 ? "+" : MINUS) + text;
}

// Leads under one point get two decimals, so that a close race does not
// round to zero.
export function lead(x) {
  return Math.abs(x).toFixed(Math.abs(x) < 1 ? 2 : 1);
}

// Does a Korean word end in a final consonant (batchim)? Decides between
// particles such as 은/는 and 이/가.
export function hasBatchim(word) {
  const last = word.trim().slice(-1);
  const code = last.charCodeAt(0);
  if (code >= 0xac00 && code <= 0xd7a3) return (code - 0xac00) % 28 !== 0;
  // Digits read in Korean: 0 영, 1 일, 3 삼, 6 육, 7 칠, 8 팔 and 10 십 end in a consonant.
  return /[0136789]$/.test(last);
}

export function josa(word, withBatchim, without) {
  return word + (hasBatchim(word) ? withBatchim : without);
}
