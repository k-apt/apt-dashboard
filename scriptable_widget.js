// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: blue; icon-glyph: chart-bar

// METRO 83 · 부동산 데이터 랩 — iOS 홈 화면 위젯 (Scriptable 앱, 무료)
// 1) App Store에서 Scriptable 설치
// 2) Scriptable → 오른쪽 위 + → 이 코드를 전부 붙여넣기 → 이름 "METRO 83"으로 저장
// 3) 홈 화면을 길게 눌러 + → Scriptable → Medium(또는 Small) → 위젯 편집에서 스크립트 선택
//    · 그냥 두면 핵심 5개 수치(지역·단지·평형·법정동·레코드)
//    · Parameter 에 areas 를 넣으면 서울·경기·인천 지역 수
// 데이터: https://k-apt.github.io/apt-dashboard/widget.json  ·  사이트: https://k-apt.github.io/apt-dashboard/
const WIDGET_URL = "https://k-apt.github.io/apt-dashboard/widget.json";
const SITE = "https://k-apt.github.io/apt-dashboard/";

const FALLBACK = {
  title: "METRO 83",
  updated_kst: "",
  counts: { regions: 83, dongs: 947, complexes: 23575, clusters: 34653, records: 8299656 },
  areas: [{ name: "서울", n: 25 }, { name: "경기", n: 47 }, { name: "인천", n: 11 }],
  indicators: 70
};

const INK = "#0F172A";
const MUTED = "#64748B";
const INK2 = "#334155";
const BLUE = "#4E77BC";
const BLUE_D = "#35598F";

async function loadJson() {
  try {
    const r = new Request(WIDGET_URL);
    r.timeoutInterval = 8;
    r.headers = { "Cache-Control": "no-cache" };
    const j = await r.loadJSON();
    if (j && j.counts && j.counts.regions) return j;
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

function header(w, data) {
  const h = row(w, 6);
  txt(h, "METRO 83", 12, INK, "heavy");
  txt(h, "부동산 데이터 랩", 9.5, BLUE, "bold");
  h.addSpacer();
  txt(h, data.updated_kst || "83개 지역", 9, MUTED, "medium");
}

function summary(w, data) {
  const s = data.counts;
  const pairs = [
    [man(s.records), "건 레코드", [man(s.clusters), "평형 클러스터"]],
    [num(s.complexes), "개 단지", [num(s.dongs), "개 법정동"]]
  ];
  w.addSpacer(5);
  pairs.forEach(function (p, i) {
    const r = row(w, 8);
    const c1 = colStack(r, 1);
    txt(c1, p[0], 19, i === 0 ? BLUE_D : INK, "heavy");
    txt(c1, p[1], 9.5, MUTED, "medium");
    r.addSpacer();
    const c2 = colStack(r, 1);
    txt(c2, p[2], 19, i === 0 ? BLUE_D : INK, "heavy");
    txt(c2, p[3], 9.5, MUTED, "medium");
    if (i === 0) w.addSpacer(7);
  });
  w.addSpacer();
  const foot = row(w, 4);
  txt(foot, num(s.regions) + "개 지역 · 지표 " + (data.indicators || 70) + "선", 9.5, MUTED, "medium");
  foot.addSpacer();
  txt(foot, "지역 탐색", 9.5, BLUE, "bold");
}

function areas(w, data) {
  const base = row(w, 4);
  txt(base, "수도권 83개 지역", 10.5, INK2, "bold");
  base.addSpacer();
  txt(base, "실시간 데이터 랩", 9, MUTED, "medium");
  w.addSpacer(6);
  const cards = row(w, 6);
  (data.areas || FALLBACK.areas).forEach(function (a, i) {
    if (i > 0) cards.addSpacer(6);
    const c = colStack(cards, 1);
    txt(c, a.name, 10, i === 1 ? BLUE_D : MUTED, "bold");
    txt(c, num(a.n), 20, INK, "heavy");
  });
  w.addSpacer();
  const s = data.counts;
  const foot = row(w, 4);
  txt(foot, "단지 " + num(s.complexes) + " · 평형 " + num(s.clusters), 9.5, MUTED, "medium");
  foot.addSpacer();
  txt(foot, "열기", 9.5, BLUE, "bold");
}

async function build() {
  const data = await loadJson();
  const param = String(args.widgetParameter || "summary").trim().toLowerCase().split(" ")[0] || "summary";
  const w = new ListWidget();
  w.url = SITE;
  w.refreshAfterDate = new Date(Date.now() + 1000 * 60 * 60 * 6);

  const g = new LinearGradient();
  g.colors = [new Color("#FFFFFF", 1), new Color("#EEF3FB", 1)];
  g.locations = [0, 1];
  g.startPoint = new Point(0, 0);
  g.endPoint = new Point(1, 1);
  w.backgroundGradient = g;
  w.setPadding(14, 16, 14, 16);

  header(w, data);
  w.addSpacer(8);
  if (param === "areas" || param === "area") areas(w, data);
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
