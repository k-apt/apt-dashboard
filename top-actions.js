/* METRO 83 상세 페이지용 상단 3버튼 주입 — 위젯 설정하기 · 홈 화면에 추가 · 링크 공유하기
   메인(index.html)은 같은 마크업을 직접 넣었고, 이 스크립트는 지표 상세 7개·포지셔닝 페이지 상단에
   같은 3버튼을 붙인다. 기존 차트·필터·표 코드는 건드리지 않는다. */
(function () {
  if (window.__m83TopActions) return;
  window.__m83TopActions = true;

  var SHARE_URL = "https://k-apt.github.io/apt-dashboard/";
  var APP_NAME = "METRO 83 · 부동산 데이터 랩";
  function abs(p) { return new URL(p, document.baseURI).href; }

  /* 상세 페이지에는 없으므로 홈 화면 추가·PWA가 되도록 아이콘·매니페스트만 연결 */
  if (!document.querySelector('link[rel="manifest"]')) {
    var lm = document.createElement("link");
    lm.rel = "manifest"; lm.href = abs("manifest.webmanifest");
    document.head.appendChild(lm);
  }
  if (!document.querySelector('link[rel="apple-touch-icon"]')) {
    var la = document.createElement("link");
    la.rel = "apple-touch-icon"; la.sizes = "180x180"; la.href = abs("apple-touch-icon.png");
    document.head.appendChild(la);
  }

  var css = [
    "body{padding-top:max(12px, env(safe-area-inset-top))}",
    ".top-actions{display:flex;align-items:center;gap:12px;margin:12px 0 4px;background:var(--panel,var(--card,#fff));",
    "  border:1px solid var(--line,#e3e7ee);border-radius:14px;padding:10px 12px;box-shadow:0 1px 2px rgba(16,24,40,.04)}",
    ".top-actions .top-btns{display:flex;align-items:center;gap:8px;margin-left:auto}",
    ".top-actions .act{display:inline-flex;align-items:center;justify-content:center;gap:6px;cursor:pointer;",
    "  border:1px solid transparent;border-radius:999px;background:var(--soft,#eef2f8);color:var(--ink,#1b2230);",
    "  font-family:inherit;font-size:13.5px;font-weight:700;letter-spacing:-.01em;padding:0 14px;min-height:44px;white-space:nowrap;",
    "  appearance:none;-webkit-appearance:none;transition:filter .15s ease,transform .15s ease}",
    ".top-actions .act svg{flex:none}",
    ".top-actions .act:hover{filter:brightness(.97)}",
    ".top-actions .act:active{transform:scale(.97)}",
    ".top-actions .act-widget{background:#4E77BC;color:#fff}",
    ".top-actions .act-install{background:rgba(78,119,188,.14);color:#3A62A6}",
    ".top-actions .act-install.done{background:var(--soft,#eef2f8);color:var(--sub,#66707f)}",
    ".top-actions .act-share{background:var(--panel,var(--card,#fff));color:var(--ink,#1b2230);border-color:var(--line,#e3e7ee)}",
    "html[data-theme=\"dark\"] .top-actions{background:#1E293B;border-color:#334155}",
    "html[data-theme=\"dark\"] .top-actions .act-widget{background:#A9C6EE;color:#0F172A}",
    "html[data-theme=\"dark\"] .top-actions .act-install{background:#24405F;color:#A9C6EE}",
    "html[data-theme=\"dark\"] .top-actions .act-share{background:#1E293B;color:#F1F5F9;border-color:#334155}",
    "@media(max-width:820px){.top-actions{padding:10px 10px}",
    "  .top-actions .top-btns{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;width:100%}",
    "  .top-actions .act{flex-direction:column;gap:4px;padding:9px 3px 8px;min-height:62px;font-size:12.5px;line-height:1.2;border-radius:12px}}",
    "@media(max-width:340px){.top-actions .act{font-size:11px}.top-actions .act svg{width:14px;height:14px}}",
    "/* 위젯·홈 화면 안내 시트 (테마와 무관하게 밝은 판) */",
    "dialog.install-sheet{border:1px solid #E5E7EB;background:#fff;color:#0F172A;border-radius:22px;padding:0;width:min(480px,calc(100vw - 28px));",
    "  max-height:calc(100dvh - 40px);box-shadow:0 28px 64px -24px rgba(20,20,24,.5)}",
    "dialog.install-sheet::backdrop{background:rgba(15,23,42,.52);backdrop-filter:blur(3px)}",
    ".install-sheet-in{padding:22px 22px 20px;overflow-y:auto;max-height:calc(100dvh - 40px)}",
    ".install-sheet-head{display:flex;align-items:flex-start;gap:13px}",
    ".install-sheet-head img{width:54px;height:54px;border-radius:14px;flex:none}",
    ".install-sheet h2{margin:2px 0 0;font-size:19px;font-weight:800;letter-spacing:-.02em;line-height:1.3;color:#0F172A}",
    ".install-sheet .lede{margin:4px 0 0;color:#475569;font-size:13.5px;line-height:1.55;word-break:keep-all}",
    ".install-close{flex:none;margin-left:auto;width:38px;height:38px;border-radius:50%;cursor:pointer;border:1px solid #E5E7EB;",
    "  background:#F3F5F9;color:#475569;display:flex;align-items:center;justify-content:center;font-size:15px}",
    ".install-steps{list-style:none;margin:18px 0 0;padding:0;display:grid;gap:10px;counter-reset:step}",
    ".install-steps li{counter-increment:step;display:flex;gap:12px;align-items:flex-start;background:#F3F5F9;border-radius:14px;",
    "  padding:13px 15px;font-size:14.5px;line-height:1.55;word-break:keep-all;overflow-wrap:anywhere;color:#0F172A}",
    ".install-steps li::before{content:counter(step);flex:none;width:25px;height:25px;border-radius:50%;background:#4E77BC;color:#fff;",
    "  font-size:13px;font-weight:800;display:flex;align-items:center;justify-content:center;margin-top:1px}",
    ".install-steps b{font-weight:800}",
    ".install-steps code,.w-code-label{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.9em}",
    ".install-steps code{background:#fff;border:1px solid #E5E7EB;border-radius:6px;padding:1px 5px}",
    ".install-note{margin:14px 2px 0;color:#475569;font-size:13px;line-height:1.6}",
    ".install-other{margin-top:16px;border-top:1px solid #E5E7EB;padding-top:6px}",
    ".install-other summary{cursor:pointer;font-size:14px;font-weight:700;padding:10px 2px;min-height:40px}",
    ".install-other h3{margin:12px 2px 0;font-size:14px;font-weight:800}",
    ".install-other .install-steps{margin-top:9px}",
    ".install-other .install-steps li{font-size:13.5px;padding:11px 13px}",
    ".w-code-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:18px}",
    ".w-code-label{font-size:12.5px;font-weight:700;color:#475569}",
    ".w-copy{flex:none;border:0;border-radius:999px;background:#4E77BC;color:#fff;font-size:13px;font-weight:700;padding:8px 14px;min-height:36px;cursor:pointer}",
    ".w-code{margin:8px 0 0;background:#1c1a22;color:#f3eef8;border:1px solid rgba(255,255,255,.08);border-radius:16px;padding:13px 14px;",
    "  font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;line-height:1.55;max-height:220px;overflow:auto;white-space:pre;tab-size:2}",
    ".w-links{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px}",
    ".w-link{display:inline-flex;align-items:center;min-height:36px;padding:0 13px;border-radius:999px;border:1px solid #E5E7EB;background:#F3F5F9;",
    "  color:#0F172A;text-decoration:none;font-size:13px;font-weight:700;cursor:pointer}",
    ".w-chip{display:inline-flex;align-items:center;min-height:30px;padding:0 11px;border-radius:999px;font-size:12px;font-weight:700;color:#475569;background:#F3F5F9}",
    ".w-chip.ok{color:#15803D}.w-chip.err{color:#b0563a}",
    ".w-inline{border:0;background:none;color:#4E77BC;font-weight:700;font-size:13.5px;cursor:pointer;padding:4px 2px;text-decoration:underline;text-underline-offset:2px}",
    ".ta-toast{position:fixed;left:50%;bottom:max(24px, calc(env(safe-area-inset-bottom) + 14px));transform:translate(-50%,14px);",
    "  background:#0F172A;color:#fff;font-size:12.5px;font-weight:700;padding:10px 15px;border-radius:999px;opacity:0;",
    "  pointer-events:none;transition:.2s;z-index:320;max-width:88vw;text-align:center}",
    ".ta-toast.on{opacity:1;transform:translate(-50%,0)}",
    "@media print{.top-actions{display:none!important}}",
    ".top-actions.ta-bleed{margin-left:12px;margin-right:12px}"
  ].join("\n");
  var st = document.createElement("style");
  st.id = "m83TopActionsCss"; st.textContent = css;
  document.head.appendChild(st);

  var IC = {
    widget: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.8"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.8"/></svg>',
    install: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 21h16"/></svg>',
    share: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3"/><path d="m8 7 4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>'
  };

  var sec = document.createElement("section");
  sec.className = "top-actions ta-bare"; sec.id = "topActions"; sec.setAttribute("aria-label", "위젯·홈 화면·공유");
  sec.innerHTML = '<div class="top-btns" role="group" aria-label="빠른 실행">'
    + '<button class="act act-widget" id="taWidgetBtn" type="button" aria-haspopup="dialog">' + IC.widget + '<span>위젯 설정하기</span></button>'
    + '<button class="act act-install" id="taInstallBtn" type="button" aria-haspopup="dialog">' + IC.install + '<span id="taInstallBtnLabel">홈 화면에 추가</span></button>'
    + '<button class="act act-share" id="taShareBtn" type="button">' + IC.share + '<span>링크 공유하기</span></button>'
    + '</div>';

  var header = document.querySelector("header");
  if (header && header.parentNode) {
    if (header.parentElement === document.body) sec.classList.add("ta-bleed");
    header.parentNode.insertBefore(sec, header.nextSibling);
  } else (document.querySelector(".wrap") || document.body).insertBefore(sec, (document.querySelector(".wrap") || document.body).firstChild);

  var iconSrc = abs("icon-192.png");
  var box = document.createElement("div");
  box.id = "taSheets";
  box.innerHTML = ''
    + '<dialog class="install-sheet" id="taInstallSheet" aria-labelledby="taInstallSheetTitle"><div class="install-sheet-in">'
    + '<div class="install-sheet-head"><img src="' + iconSrc + '" alt=""><div><h2 id="taInstallSheetTitle">홈 화면에 추가하기</h2>'
    + '<p class="lede" id="taInstallLede">아래 순서대로 하면 홈 화면에 METRO 83 아이콘이 생겨요</p></div>'
    + '<button class="install-close" id="taInstallClose" type="button" aria-label="닫기">✕</button></div>'
    + '<ol class="install-steps" id="taInstallSteps"></ol><p class="install-note" id="taInstallNote"></p>'
    + '<details class="install-other" id="taInstallOther"><summary>다른 기기에서는?</summary><div id="taInstallOtherBody"></div></details></div></dialog>'
    + '<dialog class="install-sheet widget-sheet" id="taWidgetSheet" aria-labelledby="taWidgetSheetTitle"><div class="install-sheet-in">'
    + '<div class="install-sheet-head"><img src="' + iconSrc + '" alt=""><div><h2 id="taWidgetSheetTitle">홈 화면 위젯 설정</h2>'
    + '<p class="lede">Scriptable 앱(무료)으로 <b>지역·단지·레코드 수치</b>를 아이폰 홈 화면 위젯에 띄워요</p></div>'
    + '<button class="install-close" id="taWidgetClose" type="button" aria-label="닫기">✕</button></div>'
    + '<ol class="install-steps">'
    + '<li><span>App Store에서 <b>Scriptable</b> 앱을 설치해요 (무료)</span></li>'
    + '<li><span>Scriptable → 오른쪽 위 <b>+</b> → 아래 코드를 <b>전부 붙여넣기</b> → 이름 <code>METRO 83</code>으로 저장해요</span></li>'
    + '<li><span>홈 화면을 길게 눌러 <b>+</b> → <b>Scriptable</b> → 크기 <b>Medium</b>(또는 Small) → 위젯 편집에서 스크립트 <code>METRO 83</code>을 골라요</span></li>'
    + '<li><span>위젯 편집의 <b>Parameter</b>에 <code>areas</code>를 넣으면 서울·경기·인천 지역 수를 보여줘요</span></li></ol>'
    + '<div class="w-code-head"><span class="w-code-label">scriptable_widget.js</span><button class="w-copy" id="taWidgetCopy" type="button">전체 복사</button></div>'
    + '<pre class="w-code" id="taWidgetCode" tabindex="0">불러오는 중…</pre>'
    + '<div class="w-links"><a class="w-link" href="' + abs("scriptable_widget.js") + '" download="Metro83.js">.js 파일 다운로드</a>'
    + '<span class="w-chip" id="taWidgetJsonState">위젯 데이터 확인 중…</span></div>'
    + '<p class="install-note">홈 화면 앱으로도 바로 열 수 있어요. <button class="w-inline" id="taWidgetToInstall" type="button">홈 화면에 추가 안내 보기</button></p>'
    + '</div></dialog><div class="ta-toast" id="taToast" role="status" aria-live="polite"></div>';
  document.body.appendChild(box);

  function $(id) { return document.getElementById(id); }
  var toastEl = $("taToast"), toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg; toastEl.classList.add("on");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove("on"); }, 2400);
  }
  function openDialog(d) { if (typeof d.showModal === "function") { if (!d.open) d.showModal(); } else d.setAttribute("open", ""); }
  function closeDialog(d) { if (typeof d.close === "function" && d.open) d.close(); else d.removeAttribute("open"); }
  function legacyCopy(text) {
    var ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", "");
    ta.style.position = "fixed"; ta.style.top = "-1000px"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select(); var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta); return ok;
  }
  function copyText(text) {
    return new Promise(function (resolve) {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { resolve(true); }).catch(function () { resolve(legacyCopy(text)); });
      } else resolve(legacyCopy(text));
    });
  }

  /* 홈 화면에 추가 */
  var installBtn = $("taInstallBtn"), installSheet = $("taInstallSheet");
  var stepsEl = $("taInstallSteps"), noteEl = $("taInstallNote"), otherBody = $("taInstallOtherBody");
  var deferredPrompt = null;
  var GUIDES = {
    ios: { label: "아이폰·아이패드 (Safari)", steps: [
      "Safari 아래쪽(또는 위쪽)의 <b>공유 버튼</b>을 눌러요",
      "메뉴를 아래로 내려 <b>‘홈 화면에 추가’</b>를 눌러요",
      "이름을 확인하고 오른쪽 위 <b>‘추가’</b>를 눌러요"],
      note: "카카오톡·인스타그램 같은 앱 안에서 열었다면, 먼저 Safari로 열어주세요. 앱 안 브라우저에서는 홈 화면에 추가할 수 없어요." },
    android: { label: "안드로이드 (Chrome)", steps: [
      "Chrome 오른쪽 위 <b>⋮ 메뉴</b>를 눌러요",
      "<b>‘홈 화면에 추가’</b> 또는 <b>‘앱 설치’</b>를 눌러요",
      "<b>‘추가’</b> 또는 <b>‘설치’</b>를 눌러요"],
      note: "삼성 인터넷에서는 아래 메뉴(≡) → ‘현재 페이지 추가’ → ‘홈 화면’ 순서예요. 앱 안에서 열었다면 Chrome으로 먼저 열어주세요." },
    desktop: { label: "컴퓨터 (Chrome·Edge)", steps: [
      "주소창 오른쪽의 <b>설치 아이콘</b>을 눌러요. 안 보이면 오른쪽 위 <b>⋮ 메뉴</b>를 눌러요",
      "<b>‘앱 설치’</b> 또는 <b>‘바로가기 만들기’</b>를 눌러요",
      "<b>‘설치’</b> 또는 <b>‘만들기’</b>를 눌러요"],
      note: "설치하면 바탕화면·작업 표시줄에서 " + APP_NAME + "을 앱처럼 바로 열 수 있어요." }
  };
  function platform() {
    var ua = navigator.userAgent || "";
    if (/iphone|ipad|ipod/i.test(ua)) return "ios";
    if (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1) return "ios";
    if (/android/i.test(ua)) return "android";
    return "desktop";
  }
  function stepsHtml(steps) { return steps.map(function (s) { return "<li><span>" + s + "</span></li>"; }).join(""); }
  var standalone = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
  function fillGuide() {
    var mine = platform();
    stepsEl.innerHTML = stepsHtml(GUIDES[mine].steps);
    noteEl.textContent = (standalone ? "이미 홈 화면 앱으로 열고 있어요. 다른 기기에도 추가해 보세요. " : "") + GUIDES[mine].note;
    otherBody.innerHTML = Object.keys(GUIDES).filter(function (k) { return k !== mine; }).map(function (k) {
      return "<h3>" + GUIDES[k].label + "</h3><ol class=\"install-steps\">" + stepsHtml(GUIDES[k].steps) + "</ol>";
    }).join("");
  }
  function openSheet() { fillGuide(); openDialog(installSheet); }
  function closeSheet() { closeDialog(installSheet); }
  function markInstalled() {
    installBtn.classList.add("done");
    var lbl = $("taInstallBtnLabel"); if (lbl) lbl.textContent = "홈 화면에 추가됨";
  }
  if (standalone) markInstalled();
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferredPrompt = e; });
  window.addEventListener("appinstalled", function () { deferredPrompt = null; closeSheet(); markInstalled(); toast("홈 화면에 추가됐어요"); });
  installBtn.addEventListener("click", function () {
    if (!deferredPrompt) { openSheet(); return; }
    var ev = deferredPrompt; deferredPrompt = null; ev.prompt();
    ev.userChoice.then(function (c) { if (c && c.outcome === "accepted") { markInstalled(); toast("홈 화면에 추가됐어요"); } else openSheet(); }).catch(function () { openSheet(); });
  });
  $("taInstallClose").addEventListener("click", closeSheet);
  installSheet.addEventListener("click", function (e) {
    var r = installSheet.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeSheet();
  });

  /* 위젯 설정하기 */
  var widgetSheet = $("taWidgetSheet"), widgetCodeEl = $("taWidgetCode"), widgetJsonState = $("taWidgetJsonState"), codeCache = null;
  function loadWidgetCode() {
    if (codeCache) return Promise.resolve(codeCache);
    return fetch(abs("scriptable_widget.js"), { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status); return r.text();
    }).then(function (t) { codeCache = t; widgetCodeEl.textContent = t; return t; });
  }
  function loadWidgetJson() {
    widgetJsonState.classList.remove("ok", "err"); widgetJsonState.textContent = "위젯 데이터 확인 중…";
    fetch(abs("widget.json"), { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status); return r.json();
    }).then(function (j) { widgetJsonState.textContent = "위젯 데이터 정상 · " + (j.updated_kst || ""); widgetJsonState.classList.add("ok"); })
      .catch(function () { widgetJsonState.textContent = "위젯 데이터 확인 실패"; widgetJsonState.classList.add("err"); });
  }
  $("taWidgetBtn").addEventListener("click", function () {
    openDialog(widgetSheet);
    loadWidgetCode().catch(function () { widgetCodeEl.textContent = "코드를 불러오지 못했어요. 아래 '.js 파일 다운로드'를 눌러주세요."; });
    loadWidgetJson();
  });
  $("taWidgetClose").addEventListener("click", function () { closeDialog(widgetSheet); });
  widgetSheet.addEventListener("click", function (e) {
    var r = widgetSheet.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeDialog(widgetSheet);
  });
  $("taWidgetCopy").addEventListener("click", function () {
    loadWidgetCode().then(function (code) { return copyText(code).then(function (ok) { toast(ok ? "위젯 코드가 복사됐어요" : "복사에 실패했어요. 코드 상자를 길게 눌러 복사해 주세요"); }); })
      .catch(function () { toast("코드를 불러오지 못했어요"); });
  });
  $("taWidgetToInstall").addEventListener("click", function () { closeDialog(widgetSheet); openSheet(); });

  /* 링크 공유하기 */
  $("taShareBtn").addEventListener("click", function () {
    var data = { title: APP_NAME, text: "서울·경기·인천 83개 지역 · 23,575단지 · 지표 70선", url: SHARE_URL };
    if (navigator.share) {
      navigator.share(data).then(function () {}).catch(function (err) {
        if (err && err.name === "AbortError") return;
        copyText(SHARE_URL).then(function () { toast("링크가 복사됐어요"); });
      });
    } else copyText(SHARE_URL).then(function () { toast("링크가 복사됐어요"); });
  });
})();
