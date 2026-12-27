// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: orange; icon-glyph: map-location-dot

// REGIONAL 42 · 지방 부동산 데이터 랩 — iOS 홈 화면 위젯 (Scriptable 앱, 무료)
// 1) App Store에서 Scriptable 설치
// 2) Scriptable → 오른쪽 위 + → 이 코드를 전부 붙여넣기 → 이름 "REGIONAL 42"로 저장
// 3) 홈 화면을 길게 눌러 + → Scriptable → Medium(또는 Small) → 위젯 편집에서 스크립트 선택
//    · 그냥 두면 42개 구·군 · 호가·실거래 · 전세가율 · 매매 중위가
//    · Parameter 에 cities 를 넣으면 7개 시도 이름
// 데이터: https://k-apt.github.io/apt-dashboard/regional/widget.json  ·  사이트: https://k-apt.github.io/apt-dashboard/regional/
const WIDGET_URL = "https://k-apt.github.io/apt-dashboard/regional/widget.json";
const SITE = "https://k-apt.github.io/apt-dashboard/regional/";

const FALLBACK = {
  title: "REGIONAL 42",
  updated_kst: "",
  asof: "2026-11-30",
  counts: { sgg: 42, cities: 7, hogaCx: 12340, txTotal: 3183754, txMae: 1294262, txJeon: 1111642, masterHh: 2857156 },
  ratio: 72.0,
  gap: 8.8,
  summary: { mmed: 33000, jmed: 25000, wolseShare: 52.4, deals2026: 97566 },
  cities: ["부산", "대구", "대전", "울산", "청주", "천안", "세종"]
};

const INK = "#0F1728";
const MUTED = "#667085";
const INK2 = "#475467";
const ACC = "#BE8A3D";
const ACC_D = "#946824";

async function loadJson() {
  try {
    const r = new Request(WIDGET_URL);
    r.timeoutInterval = 8;
    r.headers = { "Cache-Control": "no-cache" };
    const j = await r.loadJSON();
    if (j && j.counts && j.counts.sgg) return j;
  } catch (e) {}
  return FALLBACK;
}

function col(hex, alpha) {
  try { return new Color(hex, alpha === undefined ? 1 : alpha); }
  catch (e) { return new Color(INK, alpha === undefined ? 1 : alpha); }
}

function txt(parent, str, size, color, weight) {
  const t = parent.addText(String(str == null ? "" : str));
  t.font = weight === "heavy" ? Font.heavySystemFont(size)
    : weight === "bold" ? Font.boldSystemFont(size)
    : weight === "medium" ? Font.mediumSystemFont(size)
    : Font.regularSystemFont(size);
  t.textColor = col(color);
  t.lineLimit = 1;
  t.minimumScaleFactor = 0.6;
  return t;
}

function row(parent, gap) {
  const s = parent.addStack();
  s.layoutHorizontally();
  s.centerAlignContent();
  if (gap != null) s.spacing = gap;
  return s;
}

function colStack(parent, gap) {
  const s = parent.addStack();
  s.layoutVertically();
  if (gap != null) s.spacing = gap;
  return s;
}

function num(v) { return Number(v || 0).toLocaleString("en-US"); }
function man(v) { return Math.round(Number(v || 0) / 10000).toLocaleString("en-US") + "만"; }
function eok(v) { return (Number(v || 0) / 10000).toFixed(1) + "억"; }

function header(w, data) {
  const h = row(w, 6);
  txt(h, "REGIONAL 42", 12, INK, "heavy");
  txt(h, "지방 부동산", 9.5, ACC_D, "bold");
  h.addSpacer();
  txt(h, data.asof || data.updated_kst || "", 9, MUTED, "medium");
}

function summary(w, data) {
  const s = data.counts;
  w.addSpacer(5);
  const r1 = row(w, 8);
  const a = colStack(r1, 1);
  txt(a, num(s.sgg), 20, ACC_D, "heavy");
  txt(a, "개 구·군 (" + num(s.cities) + "개 시도)", 9.5, MUTED, "medium");
  r1.addSpacer();
  const b = colStack(r1, 1);
  txt(b, num(s.hogaCx), 20, INK, "heavy");
  txt(b, "단지 호가", 9.5, MUTED, "medium");

  w.addSpacer(6);
  const r2 = row(w, 8);
  const c = colStack(r2, 1);
  txt(c, man(s.txTotal), 17, INK, "heavy");
  txt(c, "실거래 2016~2026", 9.5, MUTED, "medium");
  r2.addSpacer();
  const d = colStack(r2, 1);
  txt(d, (data.ratio || 0).toFixed(1) + "%", 17, INK, "heavy");
  txt(d, "전세가율 중위", 9.5, MUTED, "medium");

  w.addSpacer();
  const sum = data.summary || FALLBACK.summary;
  const foot = row(w, 4);
  txt(foot, "매매 중위 " + eok(sum.mmed) + " · 괴리율 +" + (data.gap || 0).toFixed(1) + "%", 9.5, MUTED, "medium");
  foot.addSpacer();
  txt(foot, "열기", 9.5, ACC_D, "bold");
}

function cities(w, data) {
  const cap = row(w, 4);
  txt(cap, "지방 7개 시도", 10.5, INK2, "bold");
  cap.addSpacer();
  txt(cap, "42개 구·군", 9, MUTED, "medium");
  w.addSpacer(8);
  const list = data.cities || FALLBACK.cities;
  const r1 = row(w, 6);
  list.slice(0, 4).forEach(function (c, i) {
    if (i > 0) r1.addSpacer(6);
    const st = colStack(r1, 1);
    txt(st, c, 16, i === 0 ? ACC_D : INK, "heavy");
  });
  w.addSpacer(6);
  const r2 = row(w, 6);
  list.slice(4).forEach(function (c, i) {
    if (i > 0) r2.addSpacer(6);
    const st = colStack(r2, 1);
    txt(st, c, 16, INK, "heavy");
  });
  w.addSpacer();
  const foot = row(w, 4);
  txt(foot, "호가 " + num(data.counts.hogaCx) + "단지 · 실거래 " + man(data.counts.txTotal), 9.5, MUTED, "medium");
  foot.addSpacer();
  txt(foot, "열기", 9.5, ACC_D, "bold");
}

async function build() {
  const data = await loadJson();
  const param = String(args.widgetParameter || "summary").trim().toLowerCase().split(" ")[0] || "summary";
  const w = new ListWidget();
  w.url = SITE;
  w.refreshAfterDate = new Date(Date.now() + 1000 * 60 * 60 * 6);

  const g = new LinearGradient();
  g.colors = [new Color("#FFFFFF", 1), new Color("#FBF4E8", 1)];
  g.locations = [0, 1];
  g.startPoint = new Point(0, 0);
  g.endPoint = new Point(1, 1);
  w.backgroundGradient = g;
  w.setPadding(14, 16, 14, 16);

  header(w, data);
  w.addSpacer(8);
  if (param === "cities" || param === "city") cities(w, data);
  else summary(w, data);
  return w;
}

const widget = await build();
if (config.runsInWidget) {
  Script.setWidget(widget);
} else {
  if (config.widgetFamily === "small") await widget.presentSmall();
  else await widget.presentMedium();
}
Script.complete();
