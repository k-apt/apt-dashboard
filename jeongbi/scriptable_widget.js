// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: green; icon-glyph: building-2

// 정비사업 통합 대시보드 — iOS 홈 화면 위젯 (Scriptable 앱, 무료)
// 1) App Store에서 Scriptable 설치
// 2) Scriptable → 오른쪽 위 + → 이 코드를 전부 붙여넣기 → 이름 "정비사업"으로 저장
// 3) 홈 화면을 길게 눌러 + → Scriptable → Medium(또는 Small) → 위젯 편집에서 스크립트 선택
//    · 그냥 두면 재개발·재건축·리모델링 곳수
//    · Parameter 에 scale 을 넣으면 유형별 중앙값
//    · Parameter 에 top 을 넣으면 재개발 면적 상위 5곳
//    · Parameter 에 stage 를 넣으면 단계별 분포
// 데이터: https://k-apt.github.io/apt-dashboard/jeongbi/widget.json  ·  사이트: https://k-apt.github.io/apt-dashboard/jeongbi/
const WIDGET_URL = "https://k-apt.github.io/apt-dashboard/jeongbi/widget.json";
const SITE = "https://k-apt.github.io/apt-dashboard/jeongbi/";

const FALLBACK = {
  "title": "정비사업 통합 대시보드",
  "site": "https://k-apt.github.io/apt-dashboard/jeongbi/",
  "data_asof": "2026.12",
  "counts": {
    "total": 1746,
    "redev": 861,
    "reb": 737,
    "rem": 148,
    "poly": 282,
    "redev_area": 583,
    "reb_hh": 642,
    "rem_hh": 131,
    "rem_margin": 134
  },
  "medians": {
    "redev_area": 53971.0,
    "reb_hh": 753.5,
    "rem_hh": 540
  },
  "stages": {
    "redev": [
      290,
      277,
      54,
      63,
      71,
      106
    ],
    "reb": [
      150,
      236,
      44,
      54,
      33,
      220
    ],
    "rem": [
      37,
      50,
      23,
      7,
      8,
      23
    ],
    "labels": [
      "초기·지정",
      "추진위·조합",
      "사업시행",
      "관리처분",
      "착공·공사",
      "준공"
    ]
  },
  "top_redev": [
    {
      "n": "한남3",
      "a": 393729
    },
    {
      "n": "북아현3",
      "a": 263100
    },
    {
      "n": "임학역서측",
      "a": 247803
    },
    {
      "n": "갈현1",
      "a": 238851
    },
    {
      "n": "신림1",
      "a": 223169
    }
  ]
};

const INK = "#F1F5F9";
const INK2 = "#CBD5E1";
const MUTED = "#94A3B8";
const DIM = "#64748B";
const LIME = "#A3E635";
const SKY = "#38BDF8";
const VIOLET = "#A78BFA";

async function loadJson() {
  try {
    const r = new Request(WIDGET_URL);
    r.timeoutInterval = 8;
    r.headers = { "Cache-Control": "no-cache" };
    const j = await r.loadJSON();
    if (j && j.counts && j.medians) return j;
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
function area(v) {
  if (v == null) return "–";
  if (v >= 10000) return (Math.round(v / 1000) / 10).toLocaleString("en-US") + "만㎡";
  return num(Math.round(v)) + "㎡";
}

function header(w, data) {
  const h = row(w, 6);
  txt(h, "정비사업", 12, INK, "heavy");
  txt(h, "수도권 " + (data.data_asof || "2026.12"), 9, LIME, "bold");
  h.addSpacer();
  txt(h, data.updated_kst || "", 9, DIM, "medium");
}

function summaryView(w, data) {
  const c = data.counts;
  const cap = row(w, 4);
  txt(cap, "재개발 · 재건축 · 리모델링", 10.5, INK2, "bold");
  cap.addSpacer();
  txt(cap, "총 " + num(c.total) + "곳", 9.5, MUTED, "medium");
  w.addSpacer(7);
  const cards = row(w, 8);
  const cols = [["재개발", c.redev, LIME], ["재건축", c.reb, SKY], ["리모델링", c.rem, VIOLET]];
  cols.forEach(function (x, i) {
    if (i > 0) cards.addSpacer(6);
    const s = colStack(cards, 1);
    txt(s, x[0], 9.5, x[2], "bold");
    txt(s, num(x[1]), 25, INK, "heavy");
    txt(s, "곳", 9, DIM, "medium");
  });
  w.addSpacer();
  const foot = row(w, 4);
  txt(foot, "고시 경계 " + num(c.poly) + "곳 · 면적 " + num(c.redev_area) + "곳", 9.5, MUTED, "medium");
  foot.addSpacer();
  txt(foot, "열기", 9.5, LIME, "bold");
}

function scaleView(w, data) {
  const m = data.medians || {};
  const c = data.counts || {};
  const cap = row(w, 4);
  txt(cap, "유형별 중앙값", 10.5, INK2, "bold");
  cap.addSpacer();
  txt(cap, "2026.12", 9, DIM, "medium");
  w.addSpacer(5);
  const rows = [
    ["재개발 구역면적", area(m.redev_area), num(c.redev_area) + "곳", LIME],
    ["재건축 세대수", num(Math.round(m.reb_hh || 0)) + "세대", num(c.reb_hh) + "곳", SKY],
    ["리모델링 세대수", num(Math.round(m.rem_hh || 0)) + "세대", num(c.rem_hh) + "곳", VIOLET]
  ];
  rows.forEach(function (r, i) {
    const line = row(w, 4);
    txt(line, r[0], 11, INK, "bold");
    line.addSpacer();
    txt(line, r[1], 14, r[3], "heavy");
    line.addSpacer(6);
    txt(line, r[2], 9.5, MUTED, "medium");
    if (i < 2) w.addSpacer(4);
  });
  w.addSpacer();
  const foot = row(w, 4);
  txt(foot, "분담금·마진 " + num(c.rem_margin) + "곳", 9.5, MUTED, "medium");
  foot.addSpacer();
  txt(foot, "열기", 9.5, LIME, "bold");
}

function topView(w, data) {
  const cap = row(w, 4);
  txt(cap, "재개발 구역면적 상위", 10.5, INK2, "bold");
  cap.addSpacer();
  txt(cap, "면적 보유 " + num(data.counts.redev_area) + "곳", 9, DIM, "medium");
  w.addSpacer(5);
  (data.top_redev || []).slice(0, 5).forEach(function (t, i) {
    const r = row(w, 5);
    txt(r, (i + 1) + "", 10, DIM, "bold");
    txt(r, t.n, 12, i === 0 ? LIME : INK, "bold");
    r.addSpacer();
    txt(r, area(t.a), 12.5, INK, "heavy");
    if (i < 4) w.addSpacer(3);
  });
  w.addSpacer();
  const foot = row(w, 4);
  txt(foot, "재개발 " + num(data.counts.redev) + "곳", 9.5, MUTED, "medium");
  foot.addSpacer();
  txt(foot, "열기", 9.5, LIME, "bold");
}

function stageView(w, data) {
  const st = data.stages || {};
  const labels = st.labels || [];
  const cap = row(w, 4);
  txt(cap, "단계별 분포", 10.5, INK2, "bold");
  cap.addSpacer();
  txt(cap, "재개발 · 재건축 · 리모델링", 9, DIM, "medium");
  w.addSpacer(5);
  labels.forEach(function (lb, i) {
    const r = row(w, 4);
    txt(r, lb, 10.5, INK2, "medium");
    r.addSpacer();
    const a = (st.redev || [])[i] || 0, b = (st.reb || [])[i] || 0, c = (st.rem || [])[i] || 0;
    txt(r, String(a), 12, LIME, "heavy");
    txt(r, String(b), 12, SKY, "heavy");
    txt(r, String(c), 12, VIOLET, "heavy");
    if (i < labels.length - 1) w.addSpacer(2);
  });
  w.addSpacer();
  const foot = row(w, 4);
  txt(foot, "초기 → 준공 6단계", 9.5, MUTED, "medium");
  foot.addSpacer();
  txt(foot, "열기", 9.5, LIME, "bold");
}

async function build() {
  const data = await loadJson();
  const param = String(args.widgetParameter || "").trim().toLowerCase().split(" ")[0] || "summary";
  const w = new ListWidget();
  w.url = SITE;
  w.refreshAfterDate = new Date(Date.now() + 1000 * 60 * 60 * 12);

  const g = new LinearGradient();
  g.colors = [new Color("#141619", 1), new Color("#1E2128", 1)];
  g.locations = [0, 1];
  g.startPoint = new Point(0, 0);
  g.endPoint = new Point(1, 1);
  w.backgroundGradient = g;
  w.setPadding(14, 16, 14, 16);

  header(w, data);
  w.addSpacer(8);
  if (param === "scale" || param === "medians") scaleView(w, data);
  else if (param === "top" || param === "rank") topView(w, data);
  else if (param === "stage" || param === "stages") stageView(w, data);
  else summaryView(w, data);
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
