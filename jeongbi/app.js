/* 정비사업 통합 대시보드 — app.js */
(function(){
'use strict';
const D = window.JEONGBI;
const $ = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
const esc = s => String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf = n => (n==null||!isFinite(n)) ? '–' : Math.round(n).toLocaleString('ko-KR');
const one = n => (n==null||!isFinite(n)) ? '–' : (Math.round(n*10)/10).toLocaleString('ko-KR');
const m2p = a => a==null ? null : a/3.3058;
const short = (n,u) => {
  if(n==null) return '–';
  if(n>=10000) return (Math.round(n/1000)/10).toLocaleString('ko-KR')+'만'+u;
  return Math.round(n).toLocaleString('ko-KR')+u;
};
const shortName = s => String(s||'').replace(/\s*\(.*?\)\s*/g,'').trim() || String(s||'');
const POLY_N = D.redev.filter(x=>x.g&&x.g.poly).length;

const T = {
  redev:{
    label:'재개발', full:'재개발 정비사업', accent:'#A3E635',
    colors:['#D9F99D','#BEF264','#A3E635','#84CC16','#65A30D','#4D7C0F'],
    stage:['초기·구역지정','추진위·조합설립','사업시행인가','관리처분·이주','착공·공사중','준공·이전고시'],
    stageShort:['초기·지정','추진위·조합','사업시행','관리처분','착공','준공'],
    sizeKey:'a', sizeLabel:'구역면적', unit:'㎡',
    desc:'정비구역 지정부터 준공까지 861곳. 583곳은 구역면적, '+POLY_N+'곳은 서울시 고시 경계(실제 폴리곤)를 갖고 있습니다.',
    sorts:[['a','면적 큰 순'],['a2','면적 작은 순'],['hh','계획세대수 순'],['tier','급지 티어 순'],['st','단계 순'],['n','이름 순']]
  },
  reb:{
    label:'재건축', full:'재건축 정비사업', accent:'#38BDF8',
    colors:['#A5F3FC','#67E8F9','#22D3EE','#38BDF8','#0EA5E9','#0284C7'],
    stage:['안전진단·구역지정','추진위·조합설립','사업시행인가','관리처분·이주','착공·공사중','준공 완료'],
    stageShort:['준비','조합','사업시행','관리처분','공사중','준공'],
    sizeKey:'hh', sizeLabel:'계획세대수', unit:'세대',
    desc:'단지 단위 재건축 737곳. 642곳의 세대수와 449곳의 계획세대수, 단계별 고시일을 담았습니다.',
    sorts:[['hh','계획세대수 순'],['up','세대수 증가율 순'],['hho','기존세대수 순'],['y','준공연도 순'],['st','단계 순'],['n','이름 순']]
  },
  rem:{
    label:'리모델링', full:'공동주택 리모델링', accent:'#A78BFA',
    colors:['#DDD6FE','#C4B5FD','#A78BFA','#8B5CF6','#7C3AED','#6D28D9'],
    stage:['초기·안전진단','추진위·조합·심의','사업시행·행위허가','관리처분·이주','착공·공사중','준공 완료'],
    stageShort:['초기','심의','사업승인','이주','공사중','준공'],
    sizeKey:'hh', sizeLabel:'세대수', unit:'세대',
    desc:'수도권 리모델링 148곳. 131곳의 세대수와 134곳의 추정 분담금·마진, 단지별 참고 링크를 함께 담았습니다.',
    sorts:[['hh','세대수 순'],['margin','예상 마진 순'],['mrate','마진율 순'],['dd','분담금 순'],['st','단계 순'],['n','이름 순']]
  }
};

/* ---------- index ---------- */
['redev','reb','rem'].forEach(t=>{
  D[t].forEach((it,i)=>{
    it._i = i; it._t = t; it.id = t+':'+i;
    it.sz = t==='redev' ? it.a : it.hh;
    it.slabel = (it.sr || T[t].stage[it.st-1] || '');
  });
});

const STATE = {
  tab:'home',
  f:{
    redev:{view:'list',st:0,rg:'',gu:'',q:'',sort:'a',limit:60,polyOnly:false},
    reb:{view:'list',st:0,rg:'',gu:'',q:'',sort:'hh',limit:60},
    rem:{view:'list',st:0,rg:'',gu:'',q:'',sort:'hh',limit:60}
  },
  hq:'',
  cmp:{st:0,rg:'',view:'stage',v:'redev_stage'}
};

/* ---------- helpers ---------- */
function regionsOf(t){
  const codes = Array.from(new Set(D[t].map(x=>x.rg).filter(Boolean)));
  const reg = D.reg[t] || {};
  return codes.sort().map(c=>({c, name:(reg[c]&&reg[c][0])||c}));
}
function guList(t){
  return Array.from(new Set(D[t].map(x=>x.gu).filter(Boolean))).sort((a,b)=>a.localeCompare(b,'ko'));
}
function stageCounts(arr){
  const c=[0,0,0,0,0,0];
  arr.forEach(x=>{ if(x.st>=1&&x.st<=6) c[x.st-1]++; });
  return c;
}
function filtered(t){
  const f=STATE.f[t], arr=D[t], q=f.q.trim().toLowerCase();
  let out = arr.filter(x=>{
    if(f.st && x.st!==f.st) return false;
    if(f.rg && x.rg!==f.rg) return false;
    if(f.gu && x.gu!==f.gu) return false;
    if(q){
      const hay = (x.n+' '+(x.f||'')+' '+(x.gu||'')+' '+(x.dong||'')+' '+(x.loc||'')+' '+(x.b||'')+' '+(x.note||'')).toLowerCase();
      if(hay.indexOf(q)<0) return false;
    }
    return true;
  });
  const cmp = {
    a:(x,y)=>(y.a||-1)-(x.a||-1),
    a2:(x,y)=>(x.a||1e18)-(y.a||1e18),
    hh:(x,y)=>(y.hh||-1)-(x.hh||-1),
    hho:(x,y)=>(y.hho||-1)-(x.hho||-1),
    up:(x,y)=>((y.hhn&&y.hho)?y.hhn/y.hho:0)-((x.hhn&&x.hho)?x.hhn/x.hho:0),
    y:(x,y)=>(y.y||0)-(x.y||0),
    st:(x,y)=>x.st-y.st || (y.sz||0)-(x.sz||0),
    tier:(x,y)=>(x.tier||99)-(y.tier||99) || (y.score||0)-(x.score||0),
    margin:(x,y)=>(y.margin==null?-99:y.margin)-(x.margin==null?-99:x.margin),
    mrate:(x,y)=>(y.mrate==null?-99:y.mrate)-(x.mrate==null?-99:x.mrate),
    dd:(x,y)=>(y.dd==null?-99:y.dd)-(x.dd==null?-99:x.dd),
    n:(x,y)=>String(x.n).localeCompare(String(y.n),'ko')
  }[f.sort] || ((x,y)=>(y.sz||0)-(x.sz||0));
  return out.sort(cmp);
}
function sizeTxt(t,it){
  if(t==='redev'){
    if(it.a==null) return {v:'–', u:'면적 미공개'};
    return {v:nf(it.a), u:'㎡ · '+nf(m2p(it.a))+'평'};
  }
  if(it.hh==null) return {v:'–', u:'세대수 미공개'};
  return {v:nf(it.hh), u:'세대'};
}
function stageColor(t,st){ return T[t].colors[Math.max(0,Math.min(5,(st||1)-1))]; }
function pill(t,it){
  return '<span class="st" style="background:'+stageColor(t,it.st)+';color:#101216">'+esc(it.slabel)+'</span>';
}
function mapLink(it){
  return 'https://map.naver.com/p/search/'+encodeURIComponent(it.n+' '+(it.gu||''));
}
function newsLink(t,it){
  const kw = it.n+' '+(t==='redev'?'재개발':t==='reb'?'재건축':'리모델링');
  return 'https://search.naver.com/search.naver?where=news&query='+encodeURIComponent(kw);
}
function kakaoLink(it){
  return 'https://map.kakao.com/?q='+encodeURIComponent(it.n+' '+(it.gu||''));
}
function docLinks(it){
  const out=[];
  if(it.url && it.url!=='https://cleanup.seoul.go.kr/') out.push({t:'원문',u:it.url});
  (it.links||[]).forEach(l=>{ if(l.k==='doc') out.push({t:String(l.t).split('·')[0].trim().slice(0,16),u:l.u,full:l.t}); });
  return out;
}

/* ---------- router ---------- */
const TABS=['home','compare','redev','reb','rem'];
const normTab=t=>TABS.indexOf(t)>=0?t:'home';
function go(tab, opt){
  tab=normTab(tab);
  if(!$('#sheet').hidden) closeSheet();
  STATE.tab=tab;
  if(opt && opt.st!=null){ const t=opt.t||tab; if(STATE.f[t]) STATE.f[t].st=opt.st; }
  if(opt && opt.rg!=null){ const t=opt.t||tab; if(STATE.f[t]) STATE.f[t].rg=opt.rg; }
  const h='#/'+tab;
  if(location.hash!==h) history.replaceState(null,'',h);
  $$('#tabs a').forEach(a=>a.classList.toggle('on', a.dataset.tab===tab));
  $('#homeBtn').classList.toggle('on', tab==='home');
  render();
  window.scrollTo(0,0);
}

function render(){
  const m=$('#main');
  if(STATE.tab==='home') m.innerHTML=homeHTML();
  else if(STATE.tab==='compare') m.innerHTML=compareHTML();
  else m.innerHTML=tabHTML(STATE.tab);
  if(STATE.tab==='compare'){ paintPanels(); setTimeout(paintCompare,20); }
  else if(STATE.tab!=='home'){
    const t=STATE.tab, f=STATE.f[t];
    if(f.view==='map') setTimeout(()=>drawMap(t),30);
    if(f.view==='chart') setTimeout(()=>drawChart(t),30);
  }
  bindMain();
}

function refreshView(){
  const t=STATE.tab, f=STATE.f[t], arr=filtered(t), cfg=T[t];
  const v=$('#view'); if(!v) return;
  v.innerHTML = f.view==='list'?listHTML(t,arr):f.view==='map'?mapHTML(t):chartHTML(t,arr);
  const c=$('#cntline');
  if(c) c.innerHTML = `<span><b>${nf(arr.length)}</b>곳${arr.length!==D[t].length?` <span style="color:var(--light)">/ 전체 ${nf(D[t].length)}</span>`:''}${f.st?` · ${esc(cfg.stage[f.st-1])}`:''}${f.rg?` · ${esc((D.reg[t][f.rg]||[])[0]||f.rg)}`:''}${t==='redev'&&f.polyOnly?' · 경계 보유 '+POLY_N+'곳만':''}</span><span>${f.view==='list'?'목록':f.view==='map'?'지도':'규모 분포'}</span>`;
  if(f.view==='map') setTimeout(()=>drawMap(t),20);
  if(f.view==='chart') setTimeout(()=>drawChart(t),20);
}

/* ---------- HOME ---------- */
function avg(arr,key){
  const v=arr.map(x=>x[key]).filter(x=>x!=null&&isFinite(x));
  return v.length? v.reduce((a,b)=>a+b,0)/v.length : null;
}
function homeHTML(){
  const M=D.meta;
  const rv=D.redev, rb=D.reb, rm=D.rem;
  const sc=[stageCounts(rv),stageCounts(rb),stageCounts(rm)];
  const maxC=Math.max(...sc.flat());
  const sido=['서울','경기','인천'];
  const guTot={};
  ['redev','reb','rem'].forEach(t=>D[t].forEach(x=>{
    if(!x.gu) return;
    guTot[x.gu]=guTot[x.gu]||{redev:0,reb:0,rem:0};
    guTot[x.gu][t]++;
  }));
  const topGu=Object.entries(guTot).sort((a,b)=>(b[1].redev+b[1].reb+b[1].rem)-(a[1].redev+a[1].reb+a[1].rem)).slice(0,14);

  const topList=(t,key,n)=>{
    const arr=D[t].filter(x=>x[key]!=null).sort((a,b)=>b[key]-a[key]).slice(0,n);
    const mx=arr.length?arr[0][key]:1;
    return arr.map((x,i)=>{
      const v = t==='redev' ? short(x.a,'㎡') : short(x.hh,'세대');
      return '<li data-open="'+x.id+'"><span class="rk">'+(i+1)+'</span><span class="nm">'+esc(shortName(x.n))+'</span>'+
        '<span class="mini"><i style="width:'+Math.round(x[key]/mx*100)+'%;background:'+T[t].accent+'"></i></span>'+
        '<span class="vv">'+v+'</span></li>';
    }).join('');
  };

  return `
<div class="wrap">
  <section class="hero">
    <span class="eyebrow">수도권 · 2026.12 기준</span>
    <h2>수도권 정비사업 규모 분석</h2>
    <p>재개발 861곳, 재건축 737곳, 리모델링 148곳 — 모두 1,746곳을 단계·규모·지역으로 나눠 한 화면에 담았습니다.
    사업 유형을 넘나들며 단계별 분포를 비교하고, 단지별 상세와 지도까지 바로 확인할 수 있습니다.</p>
    <div class="meta">재개발 2026-12-03 · 재건축 2026-12-01 · 리모델링 2026-11-28 기준</div>
  </section>

  <section class="kpis">
    <a class="kpi" data-t="redev" href="#/redev">
      <span class="t"><i class="dot" style="background:var(--redev)"></i>재개발</span>
      <span class="go">›</span>
      <div class="big">${nf(M.redev_total)}<small>곳</small></div>
      <div class="sub">면적 보유 <b>${nf(M.redev_area)}곳</b> · 고시 경계 ${nf(Object.keys(D.poly).length)}곳<br>평균 ${nf(avg(rv,'a'))}㎡ · 중앙 ${nf(median(rv,'a'))}㎡</div>
    </a>
    <a class="kpi" data-t="reb" href="#/reb">
      <span class="t"><i class="dot" style="background:var(--reb)"></i>재건축</span>
      <span class="go">›</span>
      <div class="big">${nf(M.reb_total)}<small>곳</small></div>
      <div class="sub">세대수 보유 <b>${nf(M.reb_hh)}곳</b> · 계획세대수 ${nf(rb.filter(x=>x.hhn).length)}곳<br>평균 ${nf(avg(rb,'hh'))}세대 · 중앙 ${nf(median(rb,'hh'))}세대</div>
    </a>
    <a class="kpi" data-t="rem" href="#/rem">
      <span class="t"><i class="dot" style="background:var(--rem)"></i>리모델링</span>
      <span class="go">›</span>
      <div class="big">${nf(M.rem_total)}<small>곳</small></div>
      <div class="sub">세대수 보유 <b>${nf(M.rem_hh)}곳</b> · 마진 분석 ${nf(rm.filter(x=>x.margin!=null).length)}곳<br>평균 ${nf(avg(rm,'hh'))}세대 · 중앙 ${nf(median(rm,'hh'))}세대</div>
    </a>
  </section>

  <div class="wrap" style="padding:0">
    <a class="cmpcta" href="#/compare">
      <div class="cl">
        <span class="ct">규모 비교</span>
        <span class="cs">재개발 면적 · 재건축·리모델링 세대수 비교</span>
      </div>
      <span class="cr">한눈에 보기 <i>→</i></span>
    </a>
    <div class="search" style="margin:14px 0 0">
      <svg viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>
      <input id="homeq" type="search" placeholder="전체 통합 검색 — 단지·구역명, 자치구 (예: 잠실, 개포, 부평)" autocomplete="off" value="${esc(STATE.hq)}">
    </div>
    <div id="hqres"></div>
  </div>

  <section class="sec">
    <div class="sec-h"><h2>단계별 분포 비교</h2><p>막대를 누르면 해당 유형·단계로 이동</p></div>
    <div class="card panel">
      <div class="legend">
        <span><i style="background:var(--redev)"></i>재개발 ${nf(rv.length)}</span>
        <span><i style="background:var(--reb)"></i>재건축 ${nf(rb.length)}</span>
        <span><i style="background:var(--rem)"></i>리모델링 ${nf(rm.length)}</span>
      </div>
      ${D.stage.map((s,i)=>{
        return `<div class="srow"><div class="lab">${esc(s)}<small>${['S1','S2','S3','S4','S5','S6'][i]}</small></div>
        <div class="bars">${['redev','reb','rem'].map((t,k)=>{
          const c=sc[k][i];
          return `<div class="sbar" data-stage="${i+1}" data-type="${t}" style="cursor:pointer">
            <span class="track"><span class="fill" style="width:${Math.max(c/maxC*100,c?1.5:0)}%;background:${T[t].accent};opacity:${t==='redev'?.9:t==='reb'?.85:.9}"></span></span>
            <span class="v">${c?nf(c):'–'}</span></div>`;
        }).join('')}</div></div>`;
      }).join('')}
    </div>
  </section>

  <section class="sec">
    <div class="sec-h"><h2>지역 분포</h2><p>시도 · 자치구</p></div>
    <div class="grid2">
      <div class="card panel">
        <div class="sido">${sido.map(s=>{
          const a=rv.filter(x=>x.sido===s).length, b=rb.filter(x=>x.sido===s).length, c=rm.filter(x=>x.sido===s).length;
          const tot=a+b+c||1;
          return `<div class="s"><div class="n">${s}</div><div class="v">${nf(tot)}</div>
          <div class="d"><span class="sd"><i style="background:var(--redev)"></i>재개발 ${a}</span><span class="sd"><i style="background:var(--reb)"></i>재건축 ${b}</span><span class="sd"><i style="background:var(--rem)"></i>리모델링 ${c}</span></div>
          <div class="dbar"><i style="width:${a/tot*100}%;background:var(--redev)"></i><i style="width:${b/tot*100}%;background:var(--reb)"></i><i style="width:${c/tot*100}%;background:var(--rem)"></i></div></div>`;
        }).join('')}</div>
      </div>
      <div class="card panel">
        <table class="tt"><thead><tr><th>자치구</th><th>재개발</th><th>재건축</th><th>리모델링</th><th>합계</th></tr></thead>
        <tbody>${topGu.map(([gu,v])=>`<tr data-gu="${esc(gu)}"><td>${esc(gu)}</td><td>${v.redev||'–'}</td><td>${v.reb||'–'}</td><td>${v.rem||'–'}</td><td><b>${v.redev+v.reb+v.rem}</b></td></tr>`).join('')}</tbody></table>
      </div>
    </div>
  </section>

  <section class="sec">
    <div class="sec-h"><h2>규모 상위</h2><p>면적 · 세대수 기준</p></div>
    <div class="tops">
      <div class="card top"><h3><i class="dot" style="background:var(--redev)"></i>재개발 구역면적</h3><ol>${topList('redev','a',8)}</ol></div>
      <div class="card top"><h3><i class="dot" style="background:var(--reb)"></i>재건축 세대수</h3><ol>${topList('reb','hh',8)}</ol></div>
      <div class="card top"><h3><i class="dot" style="background:var(--rem)"></i>리모델링 세대수</h3><ol>${topList('rem','hh',8)}</ol></div>
    </div>
  </section>

  <section class="sec">
    <div class="sec-h"><h2>자료실</h2><p>원자료 엑셀 3종 · 규모 비교 리포트 7장</p></div>
    <div class="card panel">
      <div class="dlbar">${dlBar()}</div>
      <div class="repgrid" style="margin-top:12px">${reportGrid()}</div>
      <div class="note" style="margin-top:9px">재개발 고시 경계(실측 폴리곤) ${POLY_N}곳은 <b style="color:var(--ink2)">재개발</b> 탭의 지도에서 도형으로 보입니다.
      화면에서 내려받는 파일은 모두 원본 그대로입니다 — 엑셀 3종(xlsx)과 PNG 7장(1920×2400).</div>
    </div>
  </section>

  <footer class="ft">
    자료 · 서울시 정비사업 정보몽땅 · 경기도 정비사업 통계 · 인천광역시 도시정비사업 추진현황 · 국토교통부 1기 신도시 선도지구 ·
    한국리모델링협회 월별 추진현황 · 지자체 고시·보도 · 국토부 실거래가<br>
    재개발 구역 경계 · 서울 열린데이터광장 도시계획사업 공간정보(서울플랜+ 2026.09) ${POLY_N}곳 · 좌표·역세권 · 수도권 23,575단지 DB<br>
    화면의 규모·단계는 원자료 공개분 기준이며, 미공개 항목은 ‘–’로 표시했습니다. 추정 지표(분담금·마진)는 리모델링 148곳 분석 모델값입니다.
  </footer>
</div>`;
}
function median(arr,key){
  const v=arr.map(x=>x[key]).filter(x=>x!=null&&isFinite(x)).sort((a,b)=>a-b);
  if(!v.length) return null;
  const m=Math.floor(v.length/2);
  return v.length%2?v[m]:(v[m-1]+v[m])/2;
}

/* ---------- TAB ---------- */
function tabHTML(t){
  const f=STATE.f[t], cfg=T[t], all=D[t], arr=filtered(t);
  const sized=all.filter(x=>x.sz!=null);
  const totalSize = t==='redev' ? sized.reduce((a,b)=>a+(b.a||0),0) : sized.reduce((a,b)=>a+(b.hh||0),0);
  const regs=regionsOf(t);
  const cnt=stageCounts(arr);
  return `
<div class="wrap">
  <section class="thead ${f.view!=='list'?'compact':''}">
    <div class="row"><span class="pill" style="color:${cfg.accent};border-color:${cfg.accent}33;background:${cfg.accent}0F">${cfg.full}</span>
      <span>${t==='redev'?'2026-12-03':t==='reb'?'2026-12-01':'2026-11-28'} 기준</span></div>
    <h2>${cfg.label} ${nf(all.length)}곳</h2>
    <p>${cfg.desc}</p>
    <div class="tstats">
      <div class="tstat"><b>${nf(all.length)}</b><span>전체</span></div>
      <div class="tstat"><b>${nf(sized.length)}</b><span>${t==='redev'?'면적 보유':'세대수 보유'}</span></div>
      <div class="tstat"><b>${nf(avg(sized,'sz'))}</b><span>평균 ${cfg.unit}</span></div>
      <div class="tstat"><b>${nf(median(sized,'sz'))}</b><span>중앙값 ${cfg.unit}</span></div>
      <div class="tstat"><b>${nf(Math.max(...sized.map(x=>x.sz||0)))}</b><span>최대 ${cfg.unit}</span></div>
      <div class="tstat"><b>${t==='redev'?nf(totalSize/1e4)+'만㎡':nf(totalSize)}</b><span>${t==='redev'?'면적 합계':'세대 합계'}</span></div>
    </div>
  </section>

  <div class="tools">
    <div class="line1">
      <div class="search">
        <svg viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>
        <input id="q" type="search" placeholder="${t==='redev'?'구역·동 이름 검색 (예: 천호3-1, 둔촌동)':t==='reb'?'단지명 검색 (예: 개포주공, 압구정)':'단지명 검색 (예: 밤섬, 가락쌍용)'}" value="${esc(f.q)}" autocomplete="off">
      </div>
      <div class="seg" id="seg">
        <button data-v="list" class="${f.view==='list'?'on':''}">목록</button>
        <button data-v="map" class="${f.view==='map'?'on':''}">지도</button>
        <button data-v="chart" class="${f.view==='chart'?'on':''}">분포</button>
      </div>
    </div>
    <div class="frow" id="fst"><span class="lab">단계</span>
      <button class="chip ${!f.st?'on':''}" data-st="0">전체<span class="c">${all.length}</span></button>
      ${cfg.stageShort.map((s,i)=>`<button class="chip ${f.st===i+1?'on':''}" data-st="${i+1}">${s}<span class="c">${stageCounts(all)[i]}</span></button>`).join('')}
    </div>
    <div class="frow" id="frg"><span class="lab">권역</span>
      <button class="chip ${!f.rg?'on':''}" data-rg="">전체</button>
      ${regs.map(r=>`<button class="chip ${f.rg===r.c?'on':''}" data-rg="${r.c}">${esc(r.name)}</button>`).join('')}
    </div>
    <div class="frow" id="fgu"><span class="lab">지역</span>
      <select class="sel" id="gusel"><option value="">자치구 전체</option>${guList(t).map(g=>`<option value="${esc(g)}" ${f.gu===g?'selected':''}>${esc(g)}</option>`).join('')}</select>
      <select class="sel" id="sortsel">${cfg.sorts.map(([v,l])=>`<option value="${v}" ${f.sort===v?'selected':''}>${l}</option>`).join('')}</select>
    </div>
  </div>

  <div class="count" id="cntline"><span><b>${nf(arr.length)}</b>곳${arr.length!==all.length?` <span style="color:var(--light)">/ 전체 ${nf(all.length)}</span>`:''}
    ${f.st?` · ${esc(cfg.stage[f.st-1])}`:''}${f.rg?` · ${esc((D.reg[t][f.rg]||[])[0]||f.rg)}`:''}</span>
    <span id="cnt2">${f.view==='list'?'목록':f.view==='map'?'지도':'규모 분포'}</span></div>

  <div id="view">${f.view==='list'?listHTML(t,arr):f.view==='map'?mapHTML(t):chartHTML(t,arr)}</div>
  ${refBlock(t)}
</div>`;
}

function refBlock(t){
  const R={
    redev:[
      ['엑셀 원자료 내려받기', './files/redev_2026-12.xlsx','doc'],
      ['서울시 정비사업 정보몽땅','https://cleanup.seoul.go.kr/',''],
      ['서울 열린데이터광장 · 도시계획사업','https://data.seoul.go.kr/',''],
      ['경기도 정비사업 통계','https://www.gg.go.kr/','']
    ],
    reb:[
      ['엑셀 원자료 내려받기','./files/reb_2026-12.xlsx','doc'],
      ['서울시 정비사업 정보몽땅','https://cleanup.seoul.go.kr/',''],
      ['국토교통부 1기 신도시 선도지구','https://www.molit.go.kr/',''],
      ['인천광역시 도시정비사업 추진현황','https://renewal.incheon.go.kr/','']
    ],
    rem:[
      ['엑셀 원자료 내려받기','./files/rem_2026-11.xlsx','doc'],
      ['지도 카드 15장 보기','../remodeling/maps.html',''],
      ['한국리모델링협회 월별 추진현황','https://www.remodeling.or.kr/board/?ncode=a0007',''],
      ['전국 리모델링 추진단지 아카이브','https://unjena.com/1292',''],
      ['인천광역시 리모델링 추진현황','https://www.incheon.go.kr/open/OPEN010201/beffatInfoPublictDetail?bbsNo=3004661','']
    ]
  }[t];
  return `<section class="sec" style="margin-top:22px">
    <div class="card panel" style="padding:14px 16px">
      <div style="font-size:11.5px;color:var(--muted);font-weight:800;margin-bottom:8px">원자료 · 참고 링크</div>
      <div class="lks">${R.map(([label,u,k])=>`<a href="${u}" ${u.startsWith('http')?'target="_blank" rel="noopener"':''} class="${k}">${esc(label)}</a>`).join('')}</div>
      <div class="note" style="margin-top:9px">기준일 ${t==='redev'?'2026-12-03':t==='reb'?'2026-12-01':'2026-11-28'} · 규모·단계는 공개된 원자료 기준이고, 미공개 항목은 ‘–’로 표시했습니다.</div>
    </div>
  </section>`;
}

function listHTML(t,arr){
  const f=STATE.f[t];
  if(!arr.length) return '<div class="empty">조건에 맞는 사업이 없습니다. 필터를 바꿔 보세요.</div>';
  const show=arr.slice(0,f.limit);
  return '<div class="list">'+show.map(it=>itemHTML(t,it)).join('')+'</div>'+
    (arr.length>f.limit?`<button class="more-btn" id="morebtn">더 보기 · 남은 ${nf(arr.length-f.limit)}곳</button>`:'');
}

function itemHTML(t,it){
  const s=sizeTxt(t,it);
  let metrics='';
  if(t==='redev'){
    metrics = `<span><span class="k">면적</span><b>${s.v}</b>${s.u}</span>`+
      (it.hh?`<span><span class="k">계획</span><b>${nf(it.hh)}</b>세대</span>`:'')+
      (it.far?`<span><span class="k">용적률</span><b>${esc(it.far)}</b>%</span>`:'')+
      (it.tier?`<span><span class="k">급지</span><b>${it.tier}</b>티어</span>`:'');
  }else if(t==='reb'){
    metrics = `<span><span class="k">세대</span><b>${it.hho?nf(it.hho)+' → ':''}${nf(it.hh)}</b>${it.hhn&&it.hho?` <span style="color:var(--muted)">+${Math.round((it.hhn/it.hho-1)*100)}%</span>`:''}</span>`+
      (it.b?`<span><span class="k">시공</span>${esc(shortBuilder(it.b))}</span>`:'')+
      (it.y?`<span><span class="k">준공</span><b>${it.y}</b></span>`:'');
  }else{
    metrics = `<span><span class="k">세대</span><b>${s.v}</b>세대</span>`+
      (it.built?`<span><span class="k">준공</span>${esc(it.built)}</span>`:'')+
      (it.dd!=null?`<span><span class="k">분담금</span><b>${one(it.dd)}</b>억</span>`:'')+
      (it.margin!=null?`<span><span class="k">마진</span><b style="color:${it.margin>=0?'#2E6B45':'#A34A3A'}">${it.margin>0?'+':''}${one(it.margin)}</b>억</span>`:'');
  }
  const docs=docLinks(it);
  return `<div class="item" data-open="${it.id}">
    <div class="r1"><span class="nm">${esc(it.n)}</span>${pill(t,it)}<span class="rg">${esc(it.gu||'')}</span></div>
    <div class="r2">${metrics}</div>
    ${it.note?`<div class="r3">${esc(it.note)}</div>`:''}
    <div class="r4">
      <a class="lbtn" href="${mapLink(it)}" target="_blank" rel="noopener" data-stop>지도</a>
      <a class="lbtn" href="${newsLink(t,it)}" target="_blank" rel="noopener" data-stop>뉴스</a>
      ${docs.length?`<a class="lbtn doc" href="${docs[0].u}" target="_blank" rel="noopener" data-stop>${esc(docs[0].t)}</a>`:''}
      ${it.enr&&it.enr.stn?`<span class="lbtn" style="cursor:default;color:var(--muted)">${esc(it.enr.stn)} ${nf(it.enr.dist)}m</span>`:''}
    </div>
  </div>`;
}
function shortBuilder(b){
  const parts=String(b).replace(/주식회사|\(주\)|㈜/g,' ').split(/[,/·\s]+/).filter(Boolean);
  const uniq=[]; parts.forEach(p=>{ if(!uniq.some(q=>q===p||q.indexOf(p)===0||p.indexOf(q)===0)) uniq.push(p); });
  return uniq.slice(0,2).join('·').slice(0,20);
}

/* ---------- MAP ---------- */
function mapHTML(t){
  return `<div class="mapwrap">
    <div id="map"></div>
    <button class="mapfit" id="mapfit">전체 보기</button>
    ${t==='redev'?`<button class="mapfit" id="mapoly" style="right:10px;top:46px;${STATE.f.redev.polyOnly?'background:rgba(163,230,53,.9);color:#101216;border-color:transparent':''}">${STATE.f.redev.polyOnly?'경계만 ✓':'경계만'}</button>`:''}
    <div class="mapleg"><div class="lgs">${T[t].stageShort.map((s,i)=>`<span class="ln"><i style="background:${T[t].colors[i]}"></i>${s}</span>`).join('')}</div>
      <div class="lg2">● 원 크기 = ${T[t].sizeLabel} · 점선 원 = 자치구·법정동 중심${t==='redev'?' · 실선 도형 = 고시 경계':''}</div>
    </div>
  </div>
  <div class="card panel" style="margin-top:10px;padding:11px 12px">
    <div style="font-size:11.5px;color:var(--muted);font-weight:800;margin-bottom:7px">지도 자료 내려받기 · 엑셀 3종 · 규모 비교 리포트 7장</div>
    <div class="dlbar">${dlBar()}</div>
    <div class="note" style="margin-top:7px">${t==='redev'
      ? '지도의 실선 도형은 서울시 도시계획사업 공간정보(서울플랜+ 2026.09) 고시 경계 ${POLY_N}곳입니다. 나머지 구역은 좌표 점으로 표시했습니다.'
      : '단지 위치는 주소·좌표 기반이며 점선 원은 자치구·법정동 중심 표시입니다.'}</div>
  </div>`;
}
let MAP=null, LG=null, MAP_T=null;
const ESRI_DARK='https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}';
const ESRI_DARK_REF='https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}';
function addBase(m){
  // 다크 차콜 베이스 — 스타일과 같은 계열, 도형·원크기 마커가 살도록
  L.tileLayer(ESRI_DARK,{maxNativeZoom:16,maxZoom:19,detectRetina:true,
    attribution:'&copy; Esri, HERE, Garmin'}).addTo(m);
  L.tileLayer(ESRI_DARK_REF,{maxNativeZoom:16,maxZoom:19,opacity:.85,detectRetina:true}).addTo(m);
}
function ensureMap(){
  const el=$('#map');
  if(MAP && el && MAP.getContainer()!==el){ try{ MAP.remove(); }catch(e){} MAP=null; LG=null; }
  if(MAP) return MAP;
  if(!window.L||!el) return null;
  MAP=L.map('map',{scrollWheelZoom:true,zoomControl:true,attributionControl:true,preferCanvas:true});
  if(MAP.attributionControl) MAP.attributionControl.setPrefix(false);
  addBase(MAP);
  LG=L.layerGroup().addTo(MAP);
  return MAP;
}
function drawMap(t){
  const mEl=$('#map');
  if(!mEl) return;
  const top=mEl.getBoundingClientRect().top;
  mEl.style.height=Math.max(340, window.innerHeight-top-14)+'px';
  const m=ensureMap();
  if(!m){ mEl.innerHTML='<div class="empty">지도를 불러오지 못했습니다.</div>'; return; }
  m.invalidateSize();
  LG.clearLayers();
  let arr=filtered(t);
  if(t==='redev'&&STATE.f.redev.polyOnly) arr=arr.filter(x=>x.g&&x.g.poly);
  const sized=arr.filter(x=>x.sz!=null);
  const maxSz=Math.max(1,...sized.map(x=>x.sz));
  const pts=[];
  arr.forEach(it=>{
    if(!it.g) return;
    const col=stageColor(t,it.st);
    // ① 고시 경계 폴리곤이 있으면 도형 그 자체를 지도에 올린다
    if(it.g.poly && D.poly[it.g.poly]){
      const pg=L.polygon(D.poly[it.g.poly].map(rg=>rg.map(p=>[p[0],p[1]])),{
        color:col, weight:1.6, opacity:.95, fillColor:col, fillOpacity:.22, interactive:true
      });
      pg.bindPopup(popupHTML(t,it));
      pg.addTo(LG);
      const bb=pg.getBounds();
      pts.push([bb.getCenter().lat, bb.getCenter().lng]);
      return;
    }
    if(it.g.y==null||it.g.x==null) return;
    const r=it.sz!=null?Math.max(2.6,Math.min(9.5,2.6+Math.sqrt(it.sz/maxSz)*7.5)):3.4;
    const ring = it.g.ap===2;
    const mk=L.circleMarker([it.g.y,it.g.x],{
      radius:r, color:ring?col:'#0B0D10', weight:ring?1.1:1.4, opacity:ring?.85:1,
      fillColor:col, fillOpacity:ring?.16:.92, dashArray:ring?'2,3':null
    });
    mk.bindPopup(popupHTML(t,it));
    mk.addTo(LG);
    pts.push([it.g.y,it.g.x]);
  });
  const fit=()=>{
    if(!pts.length){ m.setView([37.54,127.0],10); return; }
    let bb=pts;
    if(pts.length>60){ // 극단값 몇 곳이 화면을 넓히지 않도록 5~95% 구간으로 맞춤
      const la=pts.map(p=>p[0]).sort((a,b)=>a-b), ln=pts.map(p=>p[1]).sort((a,b)=>a-b);
      const q=(arr,f)=>arr[Math.max(0,Math.min(arr.length-1,Math.floor(arr.length*f)))];
      const s0=q(la,.04), s1=q(la,.96), n0=q(ln,.04), n1=q(ln,.96);
      bb=pts.filter(p=>p[0]>=s0&&p[0]<=s1&&p[1]>=n0&&p[1]<=n1);
    }
    m.fitBounds(L.latLngBounds(bb),{padding:[16,16],maxZoom:t==='redev'?12:13});
  };
  fit();
  MAP_T=t;
  setTimeout(()=>{ m.invalidateSize(); fit(); },220);
}
function popupHTML(t,it){
  const s=sizeTxt(t,it);
  return `<b>${esc(it.n)}</b><br>
    <span style="color:${T[t].accent};font-weight:700">${esc(it.slabel)}</span> · ${esc(it.gu||'')}<br>
    ${T[t].sizeLabel} ${s.v}${s.u}<br>
    ${it.g&&it.g.ap===2?'<span style="color:#94A3B8">자치구·법정동 중심 표시</span><br>':''}
    <button class="pop-btn" data-open="${it.id}">상세 보기</button>`;
}

/* ---------- CHART ---------- */
function chartHTML(t,arr){
  return `<div class="card chartbox">
    <canvas id="strip"></canvas>
    <div class="chartnote">가로축은 ${T[t].sizeLabel}(${T[t].unit}) 로그 스케일 · 세로는 단계 · 점 하나가 사업 1곳 · 점을 누르면 상세가 열립니다.<br>아래 표는 ${T[t].sizeLabel}${josa(T[t].sizeLabel,'이','가')} 확인된 ${nf(arr.filter(x=>x.sz!=null).length)}곳 기준입니다.</div>
    <table class="sum"><thead><tr><th>단계</th><th>곳수</th><th>평균</th><th>중앙값</th><th>합계</th><th>최대</th></tr></thead>
    <tbody>${[1,2,3,4,5,6].map(st=>{
      const sub=arr.filter(x=>x.st===st&&x.sz!=null);
      if(!sub.length) return `<tr><td>${esc(T[t].stageShort[st-1])}</td><td>0</td><td colspan="4" style="color:var(--light)">–</td></tr>`;
      const sum=sub.reduce((a,b)=>a+b.sz,0);
      return `<tr><td>${esc(T[t].stageShort[st-1])}</td><td>${sub.length}</td><td>${nf(avg(sub,'sz'))}</td><td>${nf(median(sub,'sz'))}</td><td>${nf(sum)}</td><td>${nf(Math.max(...sub.map(x=>x.sz)))}</td></tr>`;
    }).join('')}</tbody></table>
    <div class="blk" style="margin-top:18px">
      <h4 style="font-size:11.5px;color:var(--muted);font-weight:800;margin-bottom:8px">권역별 요약</h4>
      ${regRows(t,arr)}
    </div>
  </div>`;
}
function regRows(t,arr){
  const regs=regionsOf(t);
  const rows=regs.map(r=>{
    const sub=arr.filter(x=>x.rg===r.c), sz=sub.filter(x=>x.sz!=null);
    return {name:r.name, n:sub.length, avg:sz.length?sz.reduce((a,b)=>a+b.sz,0)/sz.length:null,
            sum:sz.reduce((a,b)=>a+b.sz,0), max:sz.length?Math.max(...sz.map(x=>x.sz)):null};
  }).filter(r=>r.n).sort((a,b)=>b.n-a.n);
  const mx=Math.max(1,...rows.map(r=>r.n));
  return rows.map(r=>`<div class="rrow">
    <span class="rn">${esc(r.name)}</span>
    <span class="rb"><i style="width:${r.n/mx*100}%;background:${T[t].accent}"></i></span>
    <span class="rv"><b>${r.n}</b>곳</span>
    <span class="ra">${r.avg!=null?nf(r.avg)+T[t].unit:'–'}</span>
  </div>`).join('');
}
let CHART_PTS=[];
function drawChart(t){
  const cvs=$('#strip'); if(!cvs) return;
  const arr=filtered(t).filter(x=>x.sz!=null);
  const dpr=Math.min(2,window.devicePixelRatio||1);
  const W=cvs.clientWidth, H=cvs.clientHeight||360;
  cvs.width=W*dpr; cvs.height=H*dpr;
  const g=cvs.getContext('2d'); g.setTransform(dpr,0,0,dpr,0,0);
  g.clearRect(0,0,W,H);
  const padL=W<520?58:76, padR=14, padT=14, padB=34;
  const rowH=(H-padT-padB)/6;
  const vals=arr.map(x=>x.sz).filter(v=>v>0);
  if(!vals.length){ g.fillStyle='#64748B'; g.font='13px sans-serif'; g.fillText('표시할 데이터가 없습니다',padL,H/2); return; }
  const vmin=Math.max(1,Math.min(...vals)*0.8), vmax=Math.max(...vals)*1.25;
  const lx=v=>Math.log10(v);
  const X=v=>padL+(lx(v)-lx(vmin))/(lx(vmax)-lx(vmin))*(W-padL-padR);
  const rowY=st=>padT+(st-1)*rowH+rowH/2;

  // grid + labels
  g.strokeStyle='#2A2F38'; g.lineWidth=1;
  g.font='10px -apple-system,sans-serif'; g.fillStyle='#64748B';
  const ticks = t==='redev' ? [1000,3000,10000,30000,100000,300000] : [50,100,300,1000,3000,10000];
  ticks.filter(v=>v>=vmin&&v<=vmax).forEach(v=>{
    const x=X(v);
    g.beginPath(); g.moveTo(x,padT-2); g.lineTo(x,H-padB+2); g.stroke();
    g.textAlign='center';
    g.fillText(v>=10000?(v/10000)+'만':nf(v), x, H-padB+15);
  });
  // rows
  [1,2,3,4,5,6].forEach(st=>{
    g.fillStyle='#94A3B8'; g.font='600 10.5px -apple-system,sans-serif'; g.textAlign='right';
    g.fillText(T[t].stageShort[st-1], padL-8, rowY(st)+3.5);
    g.strokeStyle='#23272F'; g.beginPath(); g.moveTo(padL, rowY(st)+rowH/2-2); g.lineTo(W-padR, rowY(st)+rowH/2-2); g.stroke();
  });

  // dots
  CHART_PTS=[];
  arr.forEach((it,i)=>{
    const x=X(Math.max(it.sz,vmin)), st=it.st;
    const seed=((it._i*2654435761)>>>0)%1000/1000;
    const y=rowY(st)+(seed-.5)*rowH*0.62;
    CHART_PTS.push({x,y,it});
    g.beginPath(); g.arc(x,y,2.6,0,6.2832);
    g.fillStyle=stageColor(t,st); g.globalAlpha=.82; g.fill(); g.globalAlpha=1;
  });
  // top labels per stage
  g.font='600 10px -apple-system,sans-serif'; g.textAlign='left';
  [1,2,3,4,5,6].forEach(st=>{
    const sub=arr.filter(x=>x.st===st&&x.sz!=null).sort((a,b)=>b.sz-a.sz).slice(0,1);
    sub.forEach(it=>{
      const p=CHART_PTS.find(p=>p.it===it); if(!p) return;
      const label=it.n.length>10?it.n.slice(0,10)+'…':it.n;
      const w=g.measureText(label).width;
      const lxp = Math.min(W-padR-w-2, Math.max(padL+2, p.x-w/2));
      const lyp = p.y-10;
      g.textAlign='left';
      g.strokeStyle='rgba(20,22,25,.95)'; g.lineWidth=3.4; g.lineJoin='round';
      g.strokeText(label,lxp,lyp);
      g.fillStyle='#E2E8F0';
      g.fillText(label,lxp,lyp);
    });
  });
  cvs._t=t;
}

/* ---------- SHEET ---------- */
function openSheet(id){
  const [t,i]=id.split(':'); const it=D[t][+i]; if(!it) return;
  const cfg=T[t];
  const s=sizeTxt(t,it);
  let mg='', extra='', tl='';
  if(t==='redev'){
    mg=[
      ['구역면적', it.a!=null?nf(it.a)+'<small>㎡</small>':'–'],
      ['면적(평)', it.a!=null?nf(m2p(it.a))+'<small>평</small>':'–'],
      ['계획세대수', it.hh?nf(it.hh)+'<small>세대</small>':'–'],
      ['분양·임대', (it.hs||it.hr)?`${nf(it.hs)} / ${nf(it.hr)}`:'–'],
      ['용적률', it.far?esc(it.far)+'<small>%</small>':'–'],
      ['층수', it.fl?esc(String(it.fl).replace(/:\s*/g,' ').replace('\/',' · ')):'–'],
      ['급지 티어', it.tier?it.tier+'<small>티어</small>':'–'],
      ['종합점수', it.score!=null?one(it.score):'–'],
      ['시행자', it.exec?esc(it.exec):'–']
    ];
    if(it.ax && it.ax.some(v=>v!=null)){
      const names=['주변 신축','핵심 접근','생활 입지','사업성','진행 속도','주거 동질성'];
      extra=`<div class="blk"><h4>입지 6축 점수</h4>${it.ax.map((v,i)=>v==null?'':`<div class="ax"><span>${names[i]}</span><span class="tr"><span class="fl" style="width:${v}%;background:${cfg.accent}"></span></span><span class="vv">${one(v)}</span></div>`).join('')}</div>`;
    }
  }else if(t==='reb'){
    const up=(it.hhn&&it.hho)?Math.round((it.hhn/it.hho-1)*100):null;
    mg=[
      ['기존세대수', it.hho?nf(it.hho)+'<small>세대</small>':'–'],
      ['계획세대수', it.hhn?nf(it.hhn)+'<small>세대</small>':'–'],
      ['세대수 증가', up!=null?(up>0?'+':'')+up+'<small>%</small>':'–'],
      ['준공연도', it.y?it.y:'–'],
      ['사업유형', esc(it.kind||'–')],
      ['자치구', esc(it.gu||'–')]
    ];
    const rows=[['구역지정',it.dz],['조합설립',it.du],['사업시행',it.di],['관리처분',it.dm],['착공',it.ds],['준공·이전',it.dd]];
    if(rows.some(r=>r[1])) tl=`<div class="blk"><h4>단계별 고시일</h4><div class="tl">${rows.map(([k,v])=>`<div class="e ${v?'done':''}"><b>${k}</b>${v?esc(v):'<span style="color:var(--light)">미공개</span>'}</div>`).join('')}</div></div>`;
  }else{
    mg=[
      ['세대수', it.hh?nf(it.hh)+'<small>세대</small>':'–'],
      ['준공', it.built?esc(it.built):(it.y?it.y:'–')],
      ['추정 분담금', it.dd!=null?one(it.dd)+'<small>억</small>':'–'],
      ['현재가 마진', it.margin!=null?(it.margin>0?'+':'')+one(it.margin)+'<small>억</small>':'–'],
      ['3% 상승 마진', it.margin3!=null?(it.margin3>0?'+':'')+one(it.margin3)+'<small>억</small>':'–'],
      ['마진율', it.mrate!=null?one(it.mrate)+'<small>%</small>':'–'],
      ['현재 시세', it.p0!=null?one(it.p0)+'<small>억</small>':'–'],
      ['평균 전용', it.avgA!=null?one(it.avgA)+'<small>㎡</small>':'–'],
      ['잔여기간', it.ny!=null?one(it.ny)+'<small>년</small>':'–']
    ];
  }
  const enr=it.enr||{};
  const env=[];
  if(enr.stn) env.push([ '최근접역', esc(enr.stn)+(enr.dist!=null?' <small>'+nf(enr.dist)+'m</small>':'')]);
  if(enr.grade) env.push(['역세권', esc(enr.grade)]);
  if(enr.mart) env.push(['대형마트', esc(enr.mart)+(enr.martd!=null?' <small>'+nf(enr.martd)+'m</small>':'')]);
  if(enr.park) env.push(['공원', esc(enr.park)+(enr.parkd!=null?' <small>'+nf(enr.parkd)+'m</small>':'')]);
  const envH = env.length?`<div class="blk"><h4>입지·생활</h4><div class="mgrid" style="grid-template-columns:repeat(2,1fr)">${env.map(([k,v])=>`<div class="m"><div class="k">${k}</div><div class="v" style="font-size:13px">${v}</div></div>`).join('')}</div></div>`:'';

  const docs=docLinks(it);
  const links=[
    `<a href="${mapLink(it)}" target="_blank" rel="noopener">네이버 지도</a>`,
    `<a href="${kakaoLink(it)}" target="_blank" rel="noopener">카카오맵</a>`,
    `<a href="${newsLink(t,it)}" target="_blank" rel="noopener">뉴스 검색</a>`,
    ...docs.map(d=>`<a class="doc" href="${d.u}" target="_blank" rel="noopener">${esc(d.t)}</a>`)
  ].join('');

  const pg=it.g&&it.g.poly?polyGeom(it.g.poly):null;
  const ctr=(it.g&&it.g.y!=null&&it.g.x!=null)?{y:it.g.y,x:it.g.x,ap:(it.g.ap==null?0:it.g.ap)}
    :(pg?{y:pg.lat,x:pg.lng,ap:0,polyOnly:true}:null);
  const locTxt = it.loc || ('서울 ' + (it.gu||''));
  $('#sheetPanel').innerHTML = `
    <div class="sh-h">
      <div class="grab"></div>
      <div class="r1"><h3>${esc(it.n)}</h3><button class="x" data-close>✕</button></div>
      <div class="sub">${pill(t,it)} ${it.f && it.f!==it.n?' · '+esc(it.f):''}<br>${esc(it.gu||'')} ${it.dong?esc(it.dong):''} · ${esc(locTxt)}</div>
    </div>
    <div class="sh-b">
      <div class="mgrid">${mg.map(([k,v],i)=>`<div class="m${mg.length%2&&i===mg.length-1?' wide':''}"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('')}</div>
      ${it.note?`<div class="blk"><h4>메모</h4><div class="note">${esc(it.note)}</div></div>`:''}
      ${tl}${extra}${envH}
      <div class="blk"><h4>위치</h4>
        ${ctr?`<div id="smap"></div><div class="note" style="margin-top:5px">${ctr.polyOnly?'고시 경계(실측 폴리곤) 위치':ctr.ap===0?'실제 위치(단지·구역 경계 기준)':ctr.ap===1?'주소 기반 추정 위치':'법정동 중심 표시 — 정확한 위치는 원문 확인'} · 지도 © OpenStreetMap</div>`
        :`<div class="note">좌표 미확보 — 아래 지도 링크에서 위치를 확인하세요.</div><div class="lks" style="margin-top:7px"><a href="${mapLink(it)}" target="_blank" rel="noopener">네이버 지도에서 찾기</a></div>`}
      </div>
      <div class="blk"><h4>참고 링크</h4><div class="lks">${links}</div></div>
      <div class="blk"><div class="note">출처 · ${esc(it.src||'')}${it.url?` · <a href="${it.url}" target="_blank" rel="noopener" style="text-decoration:underline">원문</a>`:''}</div></div>
    </div>`;
  const sh=$('#sheet'); sh.hidden=false;
  requestAnimationFrame(()=>sh.classList.add('in'));
  document.body.style.overflow='hidden';
  // mini map
  if(window.L && ctr){
    setTimeout(()=>{
      const mm=L.map('smap',{scrollWheelZoom:false,zoomControl:false,attributionControl:false});
      addBase(mm);
      L.circleMarker([ctr.y,ctr.x],{radius:9,color:'#101216',weight:2,fillColor:stageColor(t,it.st),fillOpacity:.95}).addTo(mm);
      if(it.g && it.g.poly && D.poly[it.g.poly]){
        L.polygon(D.poly[it.g.poly].map(rg=>rg.map(p=>[p[0],p[1]])),{color:stageColor(t,it.st),weight:1.8,opacity:.95,fillOpacity:.18}).addTo(mm);
      }
      mm.setView([ctr.y,ctr.x], 15);
      setTimeout(()=>mm.invalidateSize(),50);
    },20);
  }
}
function closeSheet(){
  const sh=$('#sheet'); sh.classList.remove('in');
  document.body.style.overflow='';
  setTimeout(()=>{ sh.hidden=true; $('#sheetPanel').innerHTML=''; },200);
}

/* ---------- global search ---------- */
function renderHQ(){
  const box=$('#hqres'); if(!box) return;
  const q=STATE.hq.trim().toLowerCase();
  if(q.length<1){ box.innerHTML=''; return; }
  const hits=[];
  ['redev','reb','rem'].forEach(t=>{
    D[t].forEach(it=>{
      const hay=(it.n+' '+(it.f||'')+' '+(it.gu||'')+' '+(it.dong||'')+' '+(it.loc||'')).toLowerCase();
      if(hay.indexOf(q)>=0) hits.push({t,it});
    });
  });
  const show=hits.slice(0,24);
  box.innerHTML = `<div class="card panel" style="margin-top:10px;padding:12px 14px">
    <div style="font-size:11.5px;color:var(--muted);margin-bottom:6px">전체 ${nf(hits.length)}건${hits.length>24?' · 상위 24건':''}</div>
    ${show.map(({t,it})=>`<div style="display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid var(--soft);cursor:pointer" data-open="${it.id}">
      <span style="flex:0 0 auto;font-size:9.5px;font-weight:800;color:#fff;background:${T[t].accent};border-radius:5px;padding:2px 5px">${T[t].label}</span>
      <span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:13px;font-weight:650">${esc(it.n)}</span>
      <span style="flex:0 0 auto;font-size:10.5px;color:var(--light)">${esc(it.gu||'')}</span>
    </div>`).join('')}
    ${hits.length>24?`<div style="font-size:11px;color:var(--light);padding-top:8px">검색어를 더 구체적으로 입력하거나 유형 탭에서 필터를 사용하세요.</div>`:''}
  </div>`;
}

/* ================= COMPARE (#/compare) ================= */
const CMPK={redev:{k:'a',u:'㎡'},reb:{k:'hh',u:'세대'},rem:{k:'hh',u:'세대'}};
const CMPLAB={redev:'구역면적',reb:'단지 세대수',rem:'단지 세대수'};
const CMPT=['redev','reb','rem'];
const GURG={'강남구':'gA','서초구':'gA','송파구':'gB','강동구':'gB','용산구':'gC','중구':'gC','종로구':'gC','성동구':'gC','광진구':'gC','동대문구':'gD','중랑구':'gD','성북구':'gD','강북구':'gD','도봉구':'gD','노원구':'gD','은평구':'gE','서대문구':'gE','마포구':'gE','영등포구':'gF','구로구':'gF','금천구':'gF','양천구':'gF','강서구':'gF','동작구':'gG','관악구':'gG'};
const RGG=[['gA','강남·서초'],['gB','송파·강동'],['gC','용산·도심'],['gD','동북'],['gE','서북'],['gF','서남'],['gG','동남'],['gH','경기'],['gI','인천']];
const RGN={}; RGG.forEach(r=>{ RGN[r[0]]=r[1]; });
function grpOf(x){
  if(x.sido==='경기') return 'gH';
  if(x.sido==='인천') return 'gI';
  return GURG[x.gu]||'gG';
}
const DOM={};
(function(){
  const a=D.redev.map(x=>x.a).filter(v=>v>0).sort((p,q)=>p-q);
  DOM.redev=[a[0]*0.8,a[a.length-1]*1.12];
  const b=D.reb.map(x=>x.hh).concat(D.rem.map(x=>x.hh)).filter(v=>v>0).sort((p,q)=>p-q);
  DOM.hh=[b[0]*0.8,b[b.length-1]*1.12];
  DOM.reb=DOM.hh; DOM.rem=DOM.hh;
})();
const sx=(v,dom,x0,x1)=>{
  const a=Math.log10(dom[0]), b=Math.log10(dom[1]);
  const t=(Math.log10(Math.max(dom[0],Math.min(dom[1],v)))-a)/(b-a);
  return x0+t*(x1-x0);
};
const sv=(t,v)=>(v==null||!isFinite(v))?'–':(t==='redev'?short(v,''):nf(v));
const svu=(t,v)=>(v==null||!isFinite(v))?'–':(t==='redev'?short(v,'㎡'):nf(v));
function medOf(v){ const a=v.slice().sort((p,q)=>p-q), n=a.length; return n%2?a[(n-1)/2]:(a[n/2-1]+a[n/2])/2; }
function ticksFor(dom){
  const out=[], a=Math.log10(dom[0]), b=Math.log10(dom[1]);
  for(let e=Math.floor(a);e<=Math.ceil(b);e++){
    [1,3].forEach(m=>{ const v=m*Math.pow(10,e); if(v>=dom[0]*0.98 && v<=dom[1]*1.02) out.push(v); });
  }
  return out;
}
const tlab=v=>v>=10000?(v/10000)+'만':nf(v);

function cmpRows(t){
  const f=STATE.cmp, k=CMPK[t].k;
  let a=D[t].filter(x=>x[k]!=null);
  if(f.st) a=a.filter(x=>x.st===f.st);
  if(f.rg) a=a.filter(x=>grpOf(x)===f.rg);
  return a;
}
function cmpCount(t,pred){ return D[t].filter(x=>x[CMPK[t].k]!=null && pred(x)).length; }
function statOf(arr,t){
  const k=CMPK[t].k, v=arr.map(x=>x[k]).filter(x=>x!=null).sort((a,b)=>a-b), n=v.length;
  if(!n) return {n:0};
  const sum=v.reduce((a,b)=>a+b,0);
  return {n,sum,mean:sum/n,med:n%2?v[(n-1)/2]:(v[n/2-1]+v[n/2])/2,max:v[n-1],min:v[0]};
}

const CAT={redev:'#A3E635',reb:'#38BDF8',rem:'#A78BFA'};
const GOLD='#F59E0B';
const REPORTS=[
  {f:'00_overview.png',   n:'00', t:'한눈에 보기 — 세 카테고리 규모', d:'00_한눈에_세카테고리.png'},
  {f:'01_redev_stage.png',n:'01', t:'재개발 구역 단계별 크기', d:'01_재개발_단계별_구역크기.png'},
  {f:'02_redev_region.png',n:'02',t:'재개발 구역 권역별 크기', d:'02_재개발_권역별_구역크기.png'},
  {f:'03_reb_stage.png',  n:'03', t:'재건축 단지 단계별 세대수', d:'03_재건축_단계별_세대수_원크기.png'},
  {f:'04_reb_region.png', n:'04', t:'재건축 단지 권역별 세대수', d:'04_재건축_권역별_세대수_원크기.png'},
  {f:'05_rem_stage.png',  n:'05', t:'리모델링 단지 단계별 세대수', d:'05_리모델링_단계별_세대수_원크기.png'},
  {f:'06_rem_region.png', n:'06', t:'리모델링 단지 권역별 세대수', d:'06_리모델링_권역별_세대수_원크기.png'}
];
const VIEWS=[
  {id:'redev_stage', t:'redev', by:'stage'},
  {id:'redev_region',t:'redev', by:'region'},
  {id:'reb_stage',   t:'reb',   by:'stage'},
  {id:'reb_region',  t:'reb',   by:'region'},
  {id:'rem_stage',   t:'rem',   by:'stage'},
  {id:'rem_region',  t:'rem',   by:'region'}
];
const PW=400, PH=256, PAD=9;

function szTxt(t,v){
  if(v==null||!isFinite(v)) return '–';
  if(t==='redev') return v>=10000 ? (Math.round(v/1000)/10)+'만㎡' : nf(v)+'㎡';
  return nf(v)+'세대';
}
function josa(word,a,b){
  const w=String(word||'').trim(); if(!w) return b;
  const c=w.charCodeAt(w.length-1);
  if(c>=0xAC00&&c<=0xD7A3) return ((c-0xAC00)%28)?a:b;
  return b;
}
function sumTxt2(t,v){
  if(v==null||!isFinite(v)) return '–';
  if(t==='redev'){ const m=v/1e4; return (m>=1000?nf(m):(Math.round(m*10)/10).toLocaleString('ko-KR'))+'만㎡'; }
  return nf(v)+'세대';
}
function tw(s,size){
  let w=0; const str=String(s);
  for(let i=0;i<str.length;i++){
    const c=str.charCodeAt(i);
    if(c>0x1100&&(c<=0x115F||(c>=0x2E80&&c<=0xD7A3)||(c>=0xAC00&&c<=0xD7A3))) w+=size*1.0;
    else if(c===32) w+=size*0.3;
    else if(c>=48&&c<=57) w+=size*0.56;
    else if(c>=65&&c<=90) w+=size*0.62;
    else w+=size*0.5;
  }
  return w;
}

/* ---------- 00 한눈에 보기 ---------- */
function ovData(t){
  const key=CMPK[t].k, all=D[t], arr=all.filter(x=>x[key]!=null);
  const sc=[0,0,0,0,0,0], sums=[0,0,0,0,0,0];
  arr.forEach(x=>{ if(x.st>=1&&x.st<=6){ sc[x.st-1]++; sums[x.st-1]+=x[key]; } });
  const vals=arr.map(x=>x[key]).filter(v=>v>0);
  const bySize=arr.filter(x=>x[key]>0).sort((a,b)=>b[key]-a[key]);
  const means=sc.map((c,i)=>c?sums[i]/c:null);
  let hi=-1,lo=-1;
  means.forEach((m,i)=>{ if(m==null||sc[i]<3) return;
    if(hi<0||m>means[hi]) hi=i;
    if(lo<0||m<means[lo]) lo=i; });
  return {t,key,n:arr.length,all:all.length,sc,means,
    maxItem:bySize[0], max:vals.length?Math.max(...vals):null,
    mean:vals.length?vals.reduce((a,b)=>a+b,0)/vals.length:null,
    med:vals.length?medOf(vals):null, hi, lo, missing:all.length-arr.length};
}
function ovCard(o){
  const t=o.t, C=CAT[t], cfg=T[t];
  const mx=Math.max(1,...o.sc);
  const bars=o.sc.map((c,i)=>{
    const p=o.n?Math.round(c/o.n*100):0;
    return '<div class="stgrow"><span class="n">'+esc(cfg.stageShort[i])+'</span>'+
      '<span class="tr"><span class="fl" style="width:'+Math.max(c?c/mx*100:0,c?2:0)+'%;background:'+C+';opacity:'+(1-i*0.11)+'"></span></span>'+
      '<span class="v">'+nf(c)+'</span><span class="p">'+p+'%</span></div>';
  }).join('');
  const uLab=t==='redev'?'구역 면적':'단지 세대수';
  let ins='';
  if(o.hi>=0&&o.lo>=0&&o.hi!==o.lo){
    const a=o.means[o.hi], b=o.means[o.lo];
    ins='<div class="ovins"><b>'+esc(cfg.stage[o.hi])+'</b> 단계가 가장 크다 — 평균 '+szTxt(t,a)+
      ' · '+esc(cfg.stageShort[o.lo])+' 단계 '+szTxt(t,b)+'의 '+(Math.round(a/b*10)/10)+'배</div>';
  }else if(o.maxItem){
    ins='<div class="ovins"><b>'+esc(shortName(o.maxItem.n))+'</b>'+josa(shortName(o.maxItem.n),'이','가')+' 가장 크다 — '+szTxt(t,o.max)+'</div>';
  }
  const top3=D[t].filter(x=>x[o.key]>0).sort((a,b)=>b[o.key]-a[o.key]).slice(0,3)
    .map(x=>esc(shortName(x.n))).join(' · ');
  return '<div class="ovcard" data-t="'+t+'">'+
    '<div class="hd"><span class="tag" style="background:'+C+'">'+cfg.label+'</span>'+
      '<span class="u">'+uLab+'</span><span class="cnt">전체 '+nf(o.all)+'곳 중 '+nf(o.n)+'곳</span></div>'+
    '<div class="num">'+nf(o.n)+'<small>곳</small></div>'+
    '<div class="sub">평균 <b>'+szTxt(t,o.mean)+'</b> · 중앙값 <b>'+szTxt(t,o.med)+'</b> · 최대 <b>'+szTxt(t,o.max)+'</b></div>'+
    '<div class="cap">'+(t==='redev'
      ? '최대 '+esc(shortName(o.maxItem?o.maxItem.n:''))+' · 면적 미공개 '+o.missing+'곳은 제외(경기 141곳 등)'
      : (t==='reb'?'계획세대수 우선, 없으면 기존세대수 · '+o.missing+'곳 미공개 제외'
                  : '148곳 중 세대수 확인 '+o.n+'곳 · '+o.missing+'곳 미공개 제외'))+'</div>'+
    '<div class="stgbars">'+bars+'</div>'+ins+
    '<div class="cap" style="margin-top:9px">상위 · '+top3+'</div>'+
  '</div>';
}

/* ---------- 도형·원크기 ---------- */
const GEOC={};
function shoelace(pts){
  let a=0;
  for(let i=0,n=pts.length;i<n;i++){
    const p=pts[i], q=pts[(i+1)%n];
    a+=p[0]*q[1]-q[0]*p[1];
  }
  return a/2;
}
function polyGeom(key){
  if(GEOC[key]!==undefined) return GEOC[key];
  const rings=D.poly[key];
  if(!rings||!rings.length||!rings[0].length){ GEOC[key]=null; return null; }
  let la=0,ln=0,c=0;
  rings.forEach(rg=>rg.forEach(p=>{ la+=p[0]; ln+=p[1]; c++; }));
  la/=c; ln/=c;
  const kx=111320*Math.cos(la*Math.PI/180), ky=110574;
  const out=rings.map(rg=>rg.map(p=>[(p[1]-ln)*kx,(p[0]-la)*ky]));
  const g={rings:out,area:Math.abs(shoelace(out[0])),lat:la,lng:ln};
  GEOC[key]=g; return g;
}
function blobPts(area,seed){
  const R=Math.sqrt(Math.max(area,1)/Math.PI);
  let x=seed*9301%233280||7;
  const rnd=()=>{ x=(x*9301+49297)%233280; return x/233280; };
  const n=11, pts=[];
  for(let i=0;i<n;i++){
    const a=(i/n)*Math.PI*2 + seed*0.37;
    const r=R*(0.72+0.52*rnd());
    pts.push([Math.cos(a)*r,Math.sin(a)*r]);
  }
  const ar=Math.abs(shoelace(pts))||1;
  const k=Math.sqrt(area/ar);
  return pts.map(p=>[p[0]*k,p[1]*k]);
}
function bboxOf(rings){
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  rings.forEach(rg=>rg.forEach(p=>{
    if(p[0]<x0)x0=p[0]; if(p[0]>x1)x1=p[0];
    if(p[1]<y0)y0=p[1]; if(p[1]>y1)y1=p[1];
  }));
  return {x0,y0,x1,y1};
}
function shapeOf(t,it){
  const key=CMPK[t].k, v=it[key];
  if(t==='redev'){
    let rings=null;
    if(it.g&&it.g.poly){ const g=polyGeom(it.g.poly); if(g) rings=g.rings; }
    if(!rings) rings=[blobPts(it.a||v||1e4,(it._i+1)*13.7)];
    const bb=bboxOf(rings), cx=(bb.x0+bb.x1)/2, cy=(bb.y0+bb.y1)/2;
    const moved=rings.map(rg=>rg.map(p=>[p[0]-cx,p[1]-cy]));
    const mbb=bboxOf(moved);
    let rb=0;
    moved.forEach(rg=>rg.forEach(p=>{ rb=Math.max(rb,Math.hypot(p[0],p[1])); }));
    const ar=Math.abs(shoelace(moved[0]))||(v||1);
    return {kind:'poly',rings:moved,bb:mbb,rb:rb,val:v,area:ar};
  }
  const r=Math.sqrt(Math.max(v,1));
  return {kind:'circle',r:r,rb:r,val:v};
}
function scaleShape(s,S){
  const o={kind:s.kind,val:s.val,rb:s.rb*S,it:s.it,area:s.area};
  if(s.kind==='circle'){ o.r=s.r*S; return o; }
  o.rings=s.rings.map(rg=>rg.map(p=>[p[0]*S,-p[1]*S]));
  o.bb={x0:s.bb.x0*S,y0:-s.bb.y1*S,x1:s.bb.x1*S,y1:-s.bb.y0*S};
  o.hull=hullOf(o.rings[0]);
  o.box={x0:o.bb.x0,x1:o.bb.x1,y0:o.bb.y0,y1:o.bb.y1};
  return o;
}
let OFFCACHE=null;
function offsetsFor(PW,PH){
  if(OFFCACHE&&OFFCACHE.w===PW&&OFFCACHE.h===PH) return OFFCACHE.list;
  const list=[];
  for(let dy=-PH;dy<=PH;dy+=4) for(let dx=-PW;dx<=PW;dx+=4) list.push([dx,dy]);
  list.sort((p,q)=>(p[0]*p[0]+p[1]*p[1]*1.3)-(q[0]*q[0]+q[1]*q[1]*1.3));
  OFFCACHE={w:PW,h:PH,list:list};
  return list;
}
function hullOf(pts){
  const p=pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  if(p.length<3) return p;
  const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
  const lo=[];
  for(const q of p){ while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],q)<=0) lo.pop(); lo.push(q); }
  const up=[];
  for(let i=p.length-1;i>=0;i--){ const q=p[i]; while(up.length>=2&&cr(up[up.length-2],up[up.length-1],q)<=0) up.pop(); up.push(q); }
  lo.pop(); up.pop();
  return lo.concat(up);
}
function satOverlap(A,ax,ay,B,bx,by,pad){
  const polys=[A,B];
  for(let pi=0;pi<2;pi++){
    const poly=polys[pi];
    for(let i=0;i<poly.length;i++){
      const a=poly[i], b=poly[(i+1)%poly.length];
      const nx=-(b[1]-a[1]), ny=(b[0]-a[0]);
      const len=Math.hypot(nx,ny)||1;
      const ux=nx/len, uy=ny/len;
      let minA=1e18,maxA=-1e18,minB=1e18,maxB=-1e18;
      for(const p of A){ const d=(p[0]+ax)*ux+(p[1]+ay)*uy; if(d<minA)minA=d; if(d>maxA)maxA=d; }
      for(const p of B){ const d=(p[0]+bx)*ux+(p[1]+by)*uy; if(d<minB)minB=d; if(d>maxB)maxB=d; }
      if(maxA < minB+pad || maxB < minA+pad) return false;
    }
  }
  return true;
}
function packPanel(sh,PW,PH,pad){
  const cx=PW/2, cy=PH/2, placed=[];
  let ok=true;
  const anyCircle=sh.some(s=>s.kind==='circle');
  if(anyCircle){
    sh.forEach((s,i)=>{
      if(i===0){ s.px=cx; s.py=cy; placed.push(s);
        if(s.rb*2>PW-2*pad||s.rb*2>PH-2*pad) ok=false; return; }
      const rb=s.rb;
      let best=null,bestD=1e12;
      for(let y=pad+rb;y<=PH-pad-rb;y+=3){
        for(let x=pad+rb;x<=PW-pad-rb;x+=3){
          let clear=true;
          for(let j=0;j<placed.length;j++){
            const p=placed[j];
            const sep=(s.kind==='circle'||p.kind==='circle')?1.05:0.99;
            const dx=x-p.px, dy=y-p.py;
            if(dx*dx+dy*dy < Math.pow((rb+p.rb)*sep,2)){ clear=false; break; }
          }
          if(!clear) continue;
          const d=Math.hypot(x-cx,(y-cy)*1.18);
          if(d<bestD){ bestD=d; best={x:x,y:y}; }
        }
      }
      if(!best){ ok=false; best={x:cx,y:cy}; }
      s.px=best.x; s.py=best.y; placed.push(s);
    });
    return ok;
  }
  const OFF=offsetsFor(PW,PH);
  sh.forEach((s,i)=>{
    const w=s.bb.x1-s.bb.x0, h=s.bb.y1-s.bb.y0, hw=w/2, hh=h/2;
    let found=null;
    if(i===0){
      found={x:cx,y:cy};
      if(w>PW-2*pad||h>PH-2*pad) ok=false;
    }else{
      for(let k=0;k<OFF.length;k++){
        const x=cx+OFF[k][0], y=cy+OFF[k][1];
        const bx0=x-hw,bx1=x+hw,by0=y-hh,by1=y+hh;
        if(bx0<pad||by0<pad||bx1>PW-pad||by1>PH-pad) continue;
        let hit=false;
        for(let j=0;j<placed.length;j++){
          const p=placed[j];
          if(bx1<p.box.x0-2||bx0>p.box.x1+2||by1<p.box.y0-2||by0>p.box.y1+2) continue;
          if(satOverlap(s.hull,0,0,p.hull,x-p.px,y-p.py,2)){ hit=true; break; }
        }
        if(!hit){ found={x:x,y:y}; break; }
      }
    }
    if(!found){ ok=false; found={x:cx,y:cy}; }
    s.px=found.x; s.py=found.y;
    s.box={x0:s.px-hw,x1:s.px+hw,y0:s.py-hh,y1:s.py+hh};
    placed.push(s);
  });
  return ok;
}
function rectOverlap(a,b){
  const w=Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0);
  const h=Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0);
  return (w>0&&h>0)?w*h:0;
}
function shapeBox(s){
  if(s.bb) return {x0:s.bb.x0+s.px,x1:s.bb.x1+s.px,y0:s.bb.y0+s.py,y1:s.bb.y1+s.py};
  return {x0:s.px-s.r,x1:s.px+s.r,y0:s.py-s.r,y1:s.py+s.r};
}
function labelRects(sh,PW,PH,pad,t){
  const rects=[];
  const maxVal=Math.max(...sh.map(s=>s.val));
  const boxes=sh.map(shapeBox);
  sh.forEach((s,i)=>{
    const name=shortName(s.it? s.it.n : '');
    const valTxt=szTxt(t,s.val);
    const w=Math.max(tw(name,9.6),tw(valTxt,8.6))+12, h=22;
    const b=boxes[i], bw=b.x1-b.x0, bh=b.y1-b.y0;
    const gold=s.val===maxVal;
    const inside = s.kind==='circle'
      ? (s.r*1.9>w && bh>28)
      : (bw>w*1.5 && bh>36 && s.rb*1.5>w);
    if(inside){
      rects.push({inside:true,x:(b.x0+b.x1)/2,y:(b.y0+b.y1)/2,w:w,h:h,name:name,val:valTxt,gold:gold,sh:s,box:b});
      return;
    }
    const midy=(b.y0+b.y1)/2-h/2;
    const cands=[
      {x:(b.x0+b.x1)/2, y:b.y1+3},
      {x:(b.x0+b.x1)/2, y:b.y0-h-3},
      {x:b.x1+w/2+4, y:midy},
      {x:b.x0-w/2-4, y:midy},
      {x:b.x1+w/2-2, y:b.y1-h},
      {x:b.x0-w/2+2, y:b.y1-h},
      {x:pad+w/2, y:midy},
      {x:PW-pad-w/2, y:midy},
      {x:Math.min(PW-pad-w/2,Math.max(pad+w/2,(b.x0+b.x1)/2)), y:pad},
      {x:Math.min(PW-pad-w/2,Math.max(pad+w/2,(b.x0+b.x1)/2)), y:PH-pad-h},
      {x:pad+w/2, y:b.y0},
      {x:PW-pad-w/2, y:b.y0}
    ];
    let best=null, bestSc=1e12;
    cands.forEach((c,k)=>{
      const x=Math.min(PW-pad-w/2,Math.max(pad+w/2,c.x));
      const y=Math.min(PH-pad-h,Math.max(pad,c.y));
      const r={x0:x-w/2,x1:x+w/2,y0:y,y1:y+h};
      let sc=0;
      boxes.forEach((bb,j)=>{ if(j!==i) sc+=rectOverlap(r,bb)*7; });
      rects.forEach(q=>{ if(q.inside) return; sc+=rectOverlap(r,{x0:q.x-q.w/2,x1:q.x+q.w/2,y0:q.y,y1:q.y+q.h})*10; });
      sc+=Math.hypot(x-(b.x0+b.x1)/2,(y-midy))*0.05;
      if(k>=6) sc+=12;
      if(sc<bestSc){ bestSc=sc; best={x:x,y:y}; }
    });
    rects.push({inside:false,x:best.x,y:best.y,w:w,h:h,name:name,val:valTxt,gold:gold,sh:s,box:b});
  });
  return rects;
}
function panelSVG(p,t,S){
  const C=CAT[t];
  let s='<svg viewBox="0 0 '+PW+' '+PH+'" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">';
  const rects=labelRects(p.sh,PW,PH,PAD,t);
  // shapes
  p.sh.forEach(sh=>{
    const col=sh.gold?GOLD:C;
    const op=sh.gold?'.2':'.16';
    const attrs=' fill="'+col+'" fill-opacity="'+op+'" stroke="'+col+'" stroke-width="'+(sh.gold?2:1.5)+'" stroke-opacity=".95"'+
      ' data-open="'+sh.it.id+'" style="cursor:pointer"';
    const tip='<title>'+esc(sh.it.n+' · '+szTxt(t,sh.val)+' · '+sh.it.slabel)+'</title>';
    if(sh.kind==='circle'){
      s+='<circle cx="'+sh.px.toFixed(1)+'" cy="'+sh.py.toFixed(1)+'" r="'+sh.r.toFixed(1)+'"'+attrs+'>'+tip+'</circle>';
    }else{
      const d=sh.rings.map(rg=>'M'+rg.map(pt=>(pt[0]+sh.px).toFixed(1)+' '+(pt[1]+sh.py).toFixed(1)).join('L')+'Z').join('');
      s+='<path d="'+d+'" fill-rule="evenodd"'+attrs+'>'+tip+'</path>';
    }
  });
  // leader lines — 도형 경계에서 라벨까지(도형 안은 지나지 않게)
  rects.forEach(r=>{
    if(r.inside) return;
    const b=r.box, cx=r.x, cy=r.y+r.h/2;
    const sx=Math.min(Math.max(cx,b.x0),b.x1), sy=Math.min(Math.max(cy,b.y0),b.y1);
    if(Math.hypot(cx-sx,cy-sy)<3) return;
    s+='<line x1="'+sx.toFixed(1)+'" y1="'+sy.toFixed(1)+'" x2="'+cx.toFixed(1)+'" y2="'+cy.toFixed(1)+
      '" stroke="#6B7688" stroke-width=".7" opacity=".55"/>';
  });
  // labels
  rects.forEach(r=>{
    const col=r.gold?GOLD:C;
    if(r.inside){
      s+='<g data-open="'+r.sh.it.id+'" style="cursor:pointer">'+
        '<text class="lbl" x="'+r.x.toFixed(1)+'" y="'+(r.y-0.5).toFixed(1)+'" text-anchor="middle" fill="#F1F5F9" stroke="#141619" stroke-width="2.6" paint-order="stroke" stroke-linejoin="round">'+esc(r.name)+'</text>'+
        '<text class="lb2" x="'+r.x.toFixed(1)+'" y="'+(r.y+9.5).toFixed(1)+'" text-anchor="middle" fill="'+col+'" stroke="#141619" stroke-width="2.4" paint-order="stroke" stroke-linejoin="round">'+esc(r.val)+'</text>'+
      '</g>';
      return;
    }
    s+='<g data-open="'+r.sh.it.id+'" style="cursor:pointer">'+
      '<rect x="'+(r.x-r.w/2).toFixed(1)+'" y="'+r.y.toFixed(1)+'" width="'+r.w.toFixed(1)+'" height="'+r.h+
        '" rx="4" fill="#141619" fill-opacity=".92" stroke="'+col+'" stroke-opacity=".34"/>'+
      '<text class="lbl" x="'+r.x.toFixed(1)+'" y="'+(r.y+9.8).toFixed(1)+'" text-anchor="middle" fill="#F1F5F9">'+esc(r.name)+'</text>'+
      '<text class="lb2" x="'+r.x.toFixed(1)+'" y="'+(r.y+19).toFixed(1)+'" text-anchor="middle" fill="'+col+'">'+esc(r.val)+'</text>'+
    '</g>';
  });
  return s+'</svg>';
}
function panelDefs(v){
  const t=v.t, key=CMPK[t].k;
  const arr=D[t].filter(x=>x[key]!=null&&x[key]>0);
  const n=5;
  let out;
  if(v.by==='stage'){
    out=[1,2,3,4,5,6].map(st=>{
      const sub=arr.filter(x=>x.st===st).sort((a,b)=>b[key]-a[key]);
      return {badge:'S'+st,title:T[t].stage[st-1],all:sub,items:sub.slice(0,n),big:false};
    });
  }else{
    const codes=Object.keys(D.reg[t]);
    out=codes.map(c=>{
      const sub=arr.filter(x=>x.rg===c).sort((a,b)=>b[key]-a[key]);
      return {badge:c,title:(D.reg[t][c]||[c])[0],all:sub,items:sub.slice(0,n),big:false};
    });
  }
  return out.filter(p=>p.all.length);
}
function buildFigure(v){
  const t=v.t, defs=panelDefs(v);
  defs.forEach(p=>{
    p.t=t;
    p.sh=p.items.map(it=>{ const s=shapeOf(t,it); s.it=it; s.val=it[CMPK[t].k]; return s; });
  });
  const Rmax=Math.max(...defs.map(p=>Math.max(...p.sh.map(s=>s.rb))));
  let sumA=0, maxDim=1;
  defs.forEach(p=>p.sh.forEach(s=>{
    sumA+=s.kind==='circle'?Math.PI*s.r*s.r:(s.area||1);
    if(s.kind!=='circle') maxDim=Math.max(maxDim,s.bb.x1-s.bb.x0,s.bb.y1-s.bb.y0);
  }));
  const avail=(PW-2*PAD)*(PH-2*PAD);
  const Sarea=sumA>0?Math.sqrt(0.72*avail/sumA):1;
  const Smax=(Math.min(PW,PH)-2*PAD)/maxDim;
  const Smax2=0.98*(Math.min(PW,PH)-2*PAD)/(2*Rmax);
  let S=Math.min(Sarea,Math.min(Smax,Smax2)), layouts=null;
  for(let att=0;att<12;att++){
    layouts=defs.map(p=>{
      const sh=p.sh.map(s=>scaleShape(s,S));
      const maxVal=Math.max(...sh.map(s=>s.val));
      sh.forEach(s=>{ s.gold=s.val===maxVal; });
      const ok=packPanel(sh,PW,PH,PAD);
      return {sh:sh,ok:ok};
    });
    if(layouts.every(l=>l.ok)) break;
    S*=0.9;
  }
  defs.forEach((p,i)=>{ p.sh=layouts[i].sh; });
  return {t:t,defs:defs,S:S};
}
function figureInsight(fig){
  const t=fig.t;
  const rows=fig.defs.map(p=>{
    const v=p.all.map(x=>x[CMPK[t].k]);
    return {p:p,n:v.length,mean:v.length?v.reduce((a,b)=>a+b,0)/v.length:null,
      med:v.length?medOf(v):null,sum:v.reduce((a,b)=>a+b,0)};
  });
  const good=rows.filter(r=>r.n>=3&&r.mean!=null).sort((a,b)=>b.mean-a.mean);
  if(!good.length) return '';
  const hi=good[0], lo=good[good.length-1];
  const ratio=lo.mean>0?(Math.round(hi.mean/lo.mean*10)/10):null;
  return '<b>'+esc(hi.p.title)+'</b>'+josa(hi.p.title,'이','가')+' 가장 크다 — 평균 '+szTxt(t,hi.mean)+
    (ratio?' · '+esc(lo.p.title)+' '+szTxt(t,lo.mean)+'의 '+ratio+'배':'');
}
function legendHTML(fig){
  const t=fig.t, C=CAT[t];
  const svg=document.querySelector('#pgrid svg');
  const k=svg&&svg.clientWidth?svg.clientWidth/PW:0.95;
  if(t==='redev'){
    const side=Math.max(12,Math.min(112,Math.sqrt(1e5)*fig.S*k));
    return '<div class="plegend"><span class="k"><span class="sq" style="width:'+side.toFixed(0)+'px;height:'+side.toFixed(0)+
      'px;border-color:'+C+';background:rgba(163,230,53,.16)"></span>10만㎡</span>'+
      '<span class="k"><span class="sq" style="border-color:'+GOLD+';background:rgba(245,158,11,.18)"></span>이 그림에서 가장 큰 구역</span>'+
      '<span>도형 = 정비구역 고시 경계 (실측 폴리곤 '+POLY_N+'곳 · 나머지는 면적이 같은 도형)</span></div>';
  }
  const circ=v=>{ const d=Math.max(7,Math.min(78,Math.sqrt(v)*fig.S*2*k));
    return '<span class="cc" style="width:'+d.toFixed(0)+'px;height:'+d.toFixed(0)+'px;border-color:'+C+';background:rgba(56,189,248,.14)"></span>'; };
  return '<div class="plegend"><span class="k">'+circ(500)+'500세대</span><span class="k">'+circ(1000)+'1,000세대</span>'+
    '<span class="k">'+circ(2000)+'2,000세대</span><span class="k">'+circ(3000)+'3,000세대</span>'+
    '<span class="k"><span class="cc" style="border-color:'+GOLD+';background:rgba(245,158,11,.18)"></span>이 그림에서 가장 큰 단지</span>'+
    '<span>원 면적 = 세대수 비례 (반지름 ∝ √세대수)</span></div>';
}
function paintPanels(){
  const box=$('#pgrid'); if(!box) return;
  const v=VIEWS.find(x=>x.id===(STATE.cmp.v||'redev_stage'))||VIEWS[0];
  const t=v.t, C=CAT[t], cfg=T[t];
  const fig=buildFigure(v);
  box.innerHTML=fig.defs.map(p=>{
    const vals=p.all.map(x=>x[CMPK[t].k]);
    const mean=vals.length?vals.reduce((a,b)=>a+b,0)/vals.length:null;
    const sum=vals.reduce((a,b)=>a+b,0);
    return '<div class="pcard">'+
      '<div class="phead"><span class="badge" style="background:'+C+'">'+esc(p.badge)+'</span>'+
      '<div class="tt"><b>'+esc(p.title)+'</b><span>'+nf(p.all.length)+'곳 · 평균 '+szTxt(t,mean)+' · 중앙 '+szTxt(t,vals.length?medOf(vals):null)+'</span></div>'+
      '<span class="rt" style="color:'+C+'">합계<br>'+sumTxt2(t,sum)+'</span></div>'+
      '<div class="pbody">'+panelSVG(p,t,fig.S)+'</div></div>';
  }).join('');
  const lab=$('#vsub'); if(lab) lab.innerHTML=figureInsight(fig);
  const lg=$('#plegend'); if(lg) lg.innerHTML=legendHTML(fig);
}
function vnavHTML(){
  const cur=STATE.cmp.v||'redev_stage';
  return VIEWS.map(v=>{
    const C=CAT[v.t], cfg=T[v.t];
    return '<button class="vn '+(v.id===cur?'on':'')+'" data-cat="'+v.t+'" data-vw="'+v.id+'">'+
      '<i style="background:'+C+'"></i>'+cfg.label+' · '+(v.by==='stage'?'단계별':'권역별')+'</button>';
  }).join('');
}
function reportGrid(){
  return REPORTS.map((r,i)=>
    '<div class="rep" data-rep="'+i+'" role="button" tabindex="0" aria-label="'+esc(r.t)+' 확대">'+
      '<img class="th" src="./files/report/'+r.f+'" alt="'+esc(r.t)+'" loading="lazy">'+
      '<div class="meta"><span class="no">'+r.n+'</span><span class="ti">'+esc(r.t)+'</span>'+
        '<a class="dl" href="./files/report/'+r.f+'" download="'+r.d+'" data-stop aria-label="PNG 저장">'+
          '<svg viewBox="0 0 24 24" fill="none" stroke="#CBD5E1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11"/><path d="M7.5 11.5 12 16l4.5-4.5"/><path d="M5 19.5h14"/></svg>'+
        '</a></div></div>').join('');
}
function dlBar(){
  const docs=[['재개발 엑셀','./files/redev_2026-12.xlsx','redev_2026-12.xlsx'],
    ['재건축 엑셀','./files/reb_2026-12.xlsx','reb_2026-12.xlsx'],
    ['리모델링 엑셀','./files/rem_2026-11.xlsx','rem_2026-11.xlsx']];
  return docs.map(d=>'<a class="dlbtn doc" href="'+d[1]+'" download="'+d[2]+'">'+
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11"/><path d="M7.5 11.5 12 16l4.5-4.5"/><path d="M5 19.5h14"/></svg>'+d[0]+'</a>').join('')+
    '<button class="dlbtn" id="dlAllRep" type="button">리포트 7장 크게 보기</button>';
}

function compareHTML(){
  const f=STATE.cmp;
  const A={}, S={};
  CMPT.forEach(t=>{ A[t]=cmpRows(t); S[t]=statOf(A[t],t); });
  const allN=CMPT.reduce((a,t)=>a+cmpCount(t,()=>true),0);
  const ov=CMPT.map(ovData);
  const v=VIEWS.find(x=>x.id===(f.v||'redev_stage'))||VIEWS[0];
  const cfg=T[v.t];
  const vTitle=v.by==='stage'?cfg.label+' — 단계별 '+(v.t==='redev'?'구역 크기':'세대수')
                            :cfg.label+' — 권역별 '+(v.t==='redev'?'구역 크기':'세대수');
  const vNote=v.by==='stage'
    ?'패널 머리 = 그 단계 전체 곳수·평균·중앙값, 오른쪽 = 합계. 모든 패널이 같은 축척입니다.'
    :'패널 머리 = 그 권역 전체 곳수·평균·중앙값, 오른쪽 = 합계. 모든 패널이 같은 축척입니다.';

  return `
<div class="wrap">
  <section class="cmphead">
    <div class="row"><span class="pill">규모 비교</span><span>2026.12 기준 · 같은 눈금으로 본 크기</span></div>
    <h2>정비사업 규모 비교</h2>
    <p>재개발 구역면적 583곳 · 재건축 세대수 642곳 · 리모델링 세대수 131곳 — 단위가 다르므로 각 유형의 눈금 안에서 봅니다.
    도형은 실제 고시 경계, 원은 세대수에 비례하며, 모든 패널이 같은 축척이라 패널 사이에서도 크기를 견줄 수 있습니다.</p>
    <div class="tstats">
      <div class="tstat"><b>${nf(S.redev.n)}</b><span>재개발 곳수</span></div>
      <div class="tstat"><b>${szTxt('redev',S.redev.med)}</b><span>재개발 중앙</span></div>
      <div class="tstat"><b>${nf(S.reb.n)}</b><span>재건축 곳수</span></div>
      <div class="tstat"><b>${szTxt('reb',S.reb.med)}</b><span>재건축 중앙</span></div>
      <div class="tstat"><b>${nf(S.rem.n)}</b><span>리모델링 곳수</span></div>
      <div class="tstat"><b>${szTxt('rem',S.rem.med)}</b><span>리모델링 중앙</span></div>
    </div>
  </section>

  <section class="sec">
    <div class="sec-h"><h2>한눈에 보기</h2><p>곳수 · 평균 · 단계별 구성</p></div>
    <div class="ov3">${ov.map(ovCard).join('')}</div>
  </section>

  <section class="sec">
    <div class="sec-h"><h2>단계·권역별 크기 비교</h2><p>도형 면적·원 면적 = 실제 크기 · 누르면 상세</p></div>
    <div class="vnav" id="vnav">${vnavHTML()}</div>
    <div class="vncap">
      <div><h3>${esc(vTitle)}</h3><p id="vsub">${figureInsight(buildFigure(v))}</p></div>
      <div class="scale">${v.by==='stage'?'단계별 상위 5곳':'권역별 상위 5곳'}<br>같은 축척</div>
    </div>
    <div class="pgrid" id="pgrid"></div>
    <div id="plegend"></div>
    <div class="cmpnote">${vNote} 막대·도형을 누르면 해당 구역·단지 상세가 열립니다.
    재개발은 면적(㎡), 재건축·리모델링은 세대수 — 척도가 달라 유형 사이의 직접 비교는 하지 않습니다.</div>
  </section>

  <section class="sec">
    <div class="sec-h"><h2>규모 비교 리포트</h2><p>원본 7장 · 눌러서 크게 보기 · PNG 저장</p></div>
    <div class="repgrid">${reportGrid()}</div>
    <div class="dlbar" style="margin-top:12px">${dlBar()}</div>
    <div class="note" style="margin-top:9px">그림은 2026-12-07 제작한 다크 톤 원본(1920×2400)입니다. 위 인터랙티브 비교와 같은 데이터·같은 축척 규칙을 씁니다.</div>
  </section>

  <section class="sec">
    <div class="sec-h"><h2>세 유형 같은 눈금</h2><p>겹쳐보기 · 나란히 · 통계표</p></div>
    <div class="tools" style="position:static;margin:0 0 12px;padding:9px 0;background:transparent">
      <div class="frow" id="crg"><span class="lab">권역</span>
        <button class="chip ${!f.rg?'on':''}" data-rg="">전체<span class="c">${nf(allN)}</span></button>
        ${RGG.map(r=>`<button class="chip ${f.rg===r[0]?'on':''}" data-rg="${r[0]}">${esc(r[1])}</button>`).join('')}
      </div>
      <div class="frow" id="cst"><span class="lab">단계</span>
        <button class="chip ${!f.st?'on':''}" data-st="0">전체</button>
        ${[1,2,3,4,5,6].map(i=>`<button class="chip ${f.st===i?'on':''}" data-st="${i}">${esc(T.redev.stageShort[i-1])}</button>`).join('')}
      </div>
    </div>
    <div class="card panel">
      <div class="legend">
        <span><i style="background:var(--reb)"></i>재건축 ${nf(S.reb.n)}곳</span>
        <span><i style="background:var(--rem)"></i>리모델링 ${nf(S.rem.n)}곳</span>
      </div>
      <div class="ovrow">
        <div class="ovcap"><b style="color:var(--reb)">재건축</b><span>${S.reb.n?`${nf(S.reb.n)}곳 · 중앙 ${nf(S.reb.med)}세대 · 평균 ${nf(S.reb.mean)}세대 · 최대 ${nf(S.reb.max)}세대`:'조건에 맞는 단지 없음'}</span></div>
        <div id="ov-reb"></div>
      </div>
      <div class="ovrow">
        <div class="ovcap"><b style="color:var(--rem)">리모델링</b><span>${S.rem.n?`${nf(S.rem.n)}곳 · 중앙 ${nf(S.rem.med)}세대 · 평균 ${nf(S.rem.mean)}세대 · 최대 ${nf(S.rem.max)}세대`:'조건에 맞는 단지 없음'}</span></div>
        <div id="ov-rem"></div>
      </div>
      <div id="ov-axis" class="cmpaxis"></div>
      <div class="cmpnote">가로축 세대수(로그) — 재건축·리모델링이 같은 축입니다. 실선은 중앙값, 점선은 평균, 점을 누르면 상세가 열립니다.</div>
    </div>
    <div class="cmp3" style="margin-top:12px">${CMPT.map(t=>card3(t,A[t])).join('')}</div>
    <div style="margin-top:12px">${cmpTables()}</div>
    <div class="cmpnote">재개발 구역면적은 861곳 중 583곳만 원자료에 공개돼 있고, 경기 141곳은 면적이 없어 이 비교에서 빠집니다.
    재건축·리모델링 세대수는 계획세대수 우선, 없으면 기존세대수입니다.</div>
  </section>

  <footer class="ft">
    재개발 구역면적 · 서울시 정비사업 정보몽땅(2026.12) + 서울플랜+ 도시계획사업 공간정보(2026.09) ${POLY_N}곳 실측 경계<br>
    재건축·리모델링 세대수 · 지자체 고시·정비사업 통계(2026.12) · 한국리모델링협회 월별 추진현황 — 세대수는 계획세대수 우선, 없으면 기존세대수<br>
    화면의 규모는 공개된 원자료 기준이며 미공개 항목은 ‘–’로 표시했습니다. 재개발(㎡)과 세대수는 단위가 달라 유형 안에서만 직접 비교할 수 있습니다.
  </footer>
</div>`;
}

function card3(t,A){
  const s=statOf(A,t), cfg=T[t], acc=cfg.accent;
  const top=A.filter(x=>x[CMPK[t].k]>0).sort((a,b)=>b[CMPK[t].k]-a[CMPK[t].k]).slice(0,3);
  return `<div class="card c3">
    <div class="c3h"><i class="dt" style="background:${acc}"></i><b>${cfg.label}</b><span class="u">${CMPLAB[t]}${t==='redev'?' ㎡':''}</span><a class="go2" href="#/${t}">목록 →</a></div>
    <div class="c3n">${nf(s.n)}<small>곳</small></div>
    <div class="c3s">평균 <b>${s.n?sv(t,s.mean)+CMPK[t].u:'–'}</b> · 중앙 <b>${s.n?sv(t,s.med)+CMPK[t].u:'–'}</b> · 최대 <b>${s.n?sv(t,s.max)+CMPK[t].u:'–'}</b></div>
    <div class="c3chart" id="c3-${t}"></div>
    <div class="c3top">상위 · ${top.map(x=>esc(x.n)).join(' · ')||'–'}</div>
  </div>`;
}

function sumTxt(v){
  const m=v/1e4;
  return (m>=1000?nf(m):(Math.round(m*10)/10).toLocaleString('ko-KR'))+'만';
}
function cmpTables(){
  const rows=CMPT.map(t=>{ const s=statOf(cmpRows(t),t); return {t,s}; });
  const sum1=`<div class="card panel">
    <table class="sum cmpsum"><thead><tr><th>유형</th><th>곳수</th><th>평균</th><th>중앙값</th><th>최대</th><th>합계</th></tr></thead>
    <tbody>${rows.map(r=>`<tr><td><i class="d" style="background:${T[r.t].accent}"></i>${T[r.t].label}<span class="u2">${CMPK[r.t].u}</span></td>
      <td><b>${nf(r.s.n)}</b></td><td>${sv(r.t,r.s.mean)}</td><td>${sv(r.t,r.s.med)}</td><td>${sv(r.t,r.s.max)}</td>
      <td>${r.s.n?(sumTxt(r.s.sum)+'<span class="u2">'+CMPK[r.t].u+'</span>'):'–'}</td></tr>`).join('')}</tbody></table>
  </div>`;
  const perStage=CMPT.map(t=>{
    const arr=cmpRows(t), s=statOf(arr,t), acc=T[t].accent;
    const line=(lab,sub)=>{
      const st=statOf(sub,t);
      return `<tr><td>${lab}</td><td>${st.n||0}</td><td>${st.n?sv(t,st.mean):'–'}</td><td>${st.n?sv(t,st.med):'–'}</td><td>${st.n?sv(t,st.max):'–'}</td></tr>`;
    };
    return `<div class="card panel">
      <div class="c3h"><i class="dt" style="background:${acc}"></i><b>${T[t].label}</b><span class="u">${CMPK[t].u}</span></div>
      <table class="sum"><thead><tr><th>단계</th><th>곳수</th><th>평균</th><th>중앙값</th><th>최대</th></tr></thead>
      <tbody>${line('전체',arr)}${[1,2,3,4,5,6].map(i=>line(esc(T.redev.stageShort[i-1]),arr.filter(x=>x.st===i))).join('')}</tbody></table>
    </div>`;
  }).join('');
  return sum1+`<div class="cmpgrid">${perStage}</div>`;
}

/* --- ① 겹쳐 보기 --- */
function overlayBand(t,arr,W){
  const H=76, l=8, r=10, pt=6;
  const dom=DOM.hh, acc=T[t].accent, cy=H/2, amp=H/2-pt;
  let s='<svg class="cmpsvg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'">';
  s+='<rect x="0" y="0" width="'+W+'" height="'+H+'" rx="9" fill="#191C22"/>';
  ticksFor(dom).forEach(v=>{ const x=sx(v,dom,l,W-r).toFixed(1);
    s+='<line x1="'+x+'" x2="'+x+'" y1="3" y2="'+(H-3)+'" stroke="#2A2F38"/>'; });
  s+='<line x1="'+l+'" x2="'+(W-r)+'" y1="'+cy+'" y2="'+cy+'" stroke="#2F353F"/>';
  if(!arr.length){
    s+='<text x="'+(W/2)+'" y="'+(cy+4)+'" text-anchor="middle" font-size="10" fill="#64748B">조건에 맞는 단지가 없습니다</text>';
    return s+'</svg>';
  }
  const st0=statOf(arr,t);
  if(st0.med!=null){ const x=sx(st0.med,dom,l,W-r).toFixed(1);
    s+='<line x1="'+x+'" x2="'+x+'" y1="3" y2="'+(H-3)+'" stroke="'+acc+'" stroke-width="1.7"/>'; }
  if(st0.mean!=null){ const x=sx(st0.mean,dom,l,W-r).toFixed(1);
    s+='<line x1="'+x+'" x2="'+x+'" y1="3" y2="'+(H-3)+'" stroke="'+acc+'" stroke-width="1.2" stroke-dasharray="3 3" opacity=".75"/>'; }
  arr.forEach(it=>{
    const v=it.hh; if(!(v>0)) return;
    const x=sx(v,dom,l,W-r);
    const j=((it._i*2654435761)>>>0)%1000/1000;
    const y=cy+(j-.5)*2*amp;
    s+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="2.4" fill="'+acc+'" fill-opacity=".42" stroke="transparent" stroke-width="6" data-open="'+it.id+'"><title>'+esc(it.n)+' · '+nf(v)+'세대</title></circle>';
  });
  const top=arr.filter(x=>x.hh>0).sort((a,b)=>b.hh-a.hh)[0];
  if(top){
    const x=sx(top.hh,dom,l,W-r);
    const right= x-7>W*0.45;
    const txt=top.n.length>10?top.n.slice(0,10)+'…':top.n;
    s+='<text x="'+(right?x-7:x+7)+'" y="14" text-anchor="'+(right?'end':'start')+'" font-size="9" font-weight="700" fill="#E2E8F0" stroke="#141619" stroke-width="2.6" paint-order="stroke" stroke-linejoin="round">'+esc(txt)+'</text>';
  }
  return s+'</svg>';
}
function axisSVG(W){
  const H=20, l=8, r=10;
  let s='<svg class="cmpsvg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'">';
  ticksFor(DOM.hh).forEach(v=>{
    const x=sx(v,DOM.hh,l,W-r).toFixed(1);
    s+='<line x1="'+x+'" x2="'+x+'" y1="0" y2="4" stroke="#3A414D"/>';
    s+='<text x="'+x+'" y="14" text-anchor="middle" font-size="9" fill="#64748B">'+tlab(v)+'</text>';
  });
  return s+'</svg>';
}
function paintOverlay(){
  const box=$('#ov-reb'); if(!box) return;
  const W=Math.max(240,Math.round(box.clientWidth));
  ['reb','rem'].forEach(t=>{
    const el=$('#ov-'+t); if(!el) return;
    el.innerHTML=overlayBand(t,cmpRows(t),W);
  });
  const ax=$('#ov-axis');
  if(ax) ax.innerHTML=axisSVG(Math.max(240,Math.round(ax.clientWidth)));
}

/* --- ② 3유형 스트립 --- */
function stripSVG(t,rows,W){
  const region=STATE.cmp.view==='region';
  const RH=30, PT=2, PB=2, H=PT+rows.length*RH+PB;
  const L=62, R=40, bL=L, bR=W-R;
  const dom=DOM[t], acc=T[t].accent, k=CMPK[t].k;
  let s='<svg class="cmpsvg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'">';
  rows.forEach((row,ri)=>{
    const y0=PT+ri*RH, cy=y0+RH/2+1;
    if(ri%2===1) s+='<rect x="0" y="'+y0+'" width="'+W+'" height="'+RH+'" fill="#1A1D23"/>';
    s+='<text x="'+(L-5)+'" y="'+(y0+13)+'" text-anchor="end" font-size="9" font-weight="700" fill="#CBD5E1">'+esc(row.name)+'</text>';
    const vals=row.items.map(x=>x[k]).filter(v=>v>0);
    if(vals.length){
      const rMax=Math.max.apply(null,vals);
      const mi=row.items.filter(x=>x[k]===rMax)[0];
      if(mi){ const nm=mi.n.length>7?mi.n.slice(0,7)+'\u2026':mi.n;
        s+='<text x="'+(L-5)+'" y="'+(y0+24)+'" text-anchor="end" font-size="8" fill="#64748B">'+esc(nm)+'</text>'; }
    }
    s+='<line x1="'+bL+'" x2="'+bR+'" y1="'+cy+'" y2="'+cy+'" stroke="#2A2F38"/>';
    s+='<text x="'+(W-3)+'" y="'+(cy+3.2)+'" text-anchor="end" font-size="9" fill="#64748B">'+(row.items.length||'0')+'</text>';
    if(!vals.length) return;
    const mx=sx(medOf(vals),dom,bL,bR).toFixed(1);
    s+='<line x1="'+mx+'" x2="'+mx+'" y1="'+(y0+4)+'" y2="'+(y0+RH-4)+'" stroke="'+acc+'" stroke-width="1.2" opacity=".5"/>';
    const rowMax=Math.max.apply(null,vals), amp=RH/2-8;
    row.items.forEach(it=>{
      const v=it[k]; if(!(v>0)) return;
      const x=sx(v,dom,bL,bR);
      const j=((it._i*2654435761)>>>0)%1000/1000;
      const y=cy+(j-.5)*2*amp;
      const big=(v===rowMax);
      const col=region?acc:stageColor(t,it.st);
      const ttl=it.n+' \u00b7 '+it.slabel+' \u00b7 '+(t==='redev'?short(v,'\u33a1'):nf(v)+'\uc138\ub300');
      s+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(big?4.8:1.9)+'" fill="'+col+'" fill-opacity="'+(big?'.95':'.5')+'" stroke="transparent" stroke-width="6" data-open="'+it.id+'"><title>'+esc(ttl)+'</title></circle>';
    });
  });
  return s+'</svg>';
}
function paintCards(){
  const region=STATE.cmp.view==='region';
  CMPT.forEach(t=>{
    const box=$('#c3-'+t); if(!box) return;
    const W=Math.max(200,Math.round(box.clientWidth));
    const arr=cmpRows(t);
    const rows = region
      ? RGG.map(r=>({name:r[1],items:arr.filter(x=>grpOf(x)===r[0])}))
      : [1,2,3,4,5,6].map(i=>({name:T.redev.stageShort[i-1],items:arr.filter(x=>x.st===i)}));
    box.innerHTML=stripSVG(t,rows,W);
  });
}
function paintCompare(){ paintOverlay(); paintCards(); }

/* ---------- 리포트 라이트박스 ---------- */
let LBI=0;
function openLB(i){
  LBI=Math.max(0,Math.min(REPORTS.length-1,i));
  const r=REPORTS[LBI], lb=$('#lb');
  $('#lbTitle').textContent=(r.n+' · '+r.t);
  $('#lbImg').src='./files/report/'+r.f;
  $('#lbImg').alt=r.t;
  $('#lbDl').setAttribute('href','./files/report/'+r.f);
  $('#lbDl').setAttribute('download',r.d);
  $('#lbPgn').textContent=(LBI+1)+' / '+REPORTS.length;
  lb.hidden=false;
  document.body.style.overflow='hidden';
}
function closeLB(){
  $('#lb').hidden=true;
  $('#lbImg').src='';
  if($('#sheet').hidden) document.body.style.overflow='';
}
function lbStep(d){ openLB((LBI+d+REPORTS.length)%REPORTS.length); }

/* ---------- events ---------- */
function bindMain(){
  const main=$('#main');
  main.onclick = (e)=>{
    const vw=e.target.closest('#vnav .vn');
    if(vw){ STATE.cmp.v=vw.dataset.vw; render(); return; }
    const rep=e.target.closest('[data-rep]');
    if(rep && !e.target.closest('[data-stop]')){ openLB(+rep.dataset.rep); return; }
    const dlAll=e.target.closest('#dlAllRep');
    if(dlAll){ openLB(0); return; }
    const crg=e.target.closest('#crg .chip');
    if(crg){ STATE.cmp.rg=crg.dataset.rg; render(); return; }
    const cst=e.target.closest('#cst .chip');
    if(cst){ STATE.cmp.st=+cst.dataset.st; render(); return; }
    const cseg=e.target.closest('#cseg button');
    if(cseg){ STATE.cmp.view=cseg.dataset.v; render(); return; }
    const st=e.target.closest('[data-stage]');
    if(st){ go(st.dataset.type,{st:+st.dataset.st,t:st.dataset.type}); return; }
    const fit=e.target.closest('#mapfit');
    if(fit){ drawMap(STATE.tab); return; }
    const po=e.target.closest('#mapoly');
    if(po){ STATE.f.redev.polyOnly=!STATE.f.redev.polyOnly; refreshView(); return; }
    const open=e.target.closest('[data-open]');
    if(open && !e.target.closest('[data-stop]')){ e.preventDefault(); openSheet(open.dataset.open); return; }
    const gu=e.target.closest('[data-gu]');
    if(gu){ const g=gu.dataset.gu; const t=['redev','reb','rem'].map(t=>({t,n:D[t].filter(x=>x.gu===g).length})).sort((a,b)=>b.n-a.n)[0].t;
      STATE.f[t].gu=g; go(t); setTimeout(()=>{ const el=$('#gusel'); if(el) el.value=g; },0); return; }
    const seg=e.target.closest('#seg button');
    if(seg){ const t=STATE.tab; STATE.f[t].view=seg.dataset.v; render(); return; }
    const chip=e.target.closest('#fst .chip');
    if(chip){ STATE.f[STATE.tab].st=+chip.dataset.st; STATE.f[STATE.tab].limit=60; render(); return; }
    const rg=e.target.closest('#frg .chip');
    if(rg){ STATE.f[STATE.tab].rg=rg.dataset.rg; STATE.f[STATE.tab].limit=60; render(); return; }
    const more=e.target.closest('#morebtn');
    if(more){ STATE.f[STATE.tab].limit+=120; refreshView(); return; }
  };
  main.oninput = (e)=>{
    if(e.target.id==='q'){
      STATE.f[STATE.tab].q=e.target.value; STATE.f[STATE.tab].limit=60;
      refreshView();
    }
    if(e.target.id==='homeq'){ STATE.hq=e.target.value; renderHQ(); }
  };
  main.onchange = (e)=>{
    if(e.target.id==='gusel'){ STATE.f[STATE.tab].gu=e.target.value; STATE.f[STATE.tab].limit=60; render(); }
    if(e.target.id==='sortsel'){ STATE.f[STATE.tab].sort=e.target.value; STATE.f[STATE.tab].limit=60; render(); }
  };
  if($('#strip')){
    const c=$('#strip');
    c.onclick=(e)=>{
      const r=c.getBoundingClientRect();
      const x=(e.clientX||0)-r.left, y=(e.clientY||0)-r.top;
      let best=null,bd=400;
      CHART_PTS.forEach(p=>{ const d=(p.x-x)**2+(p.y-y)**2; if(d<bd){bd=d;best=p;} });
      if(best && bd<400) openSheet(best.it.id);
    };
  }
  if($('#map')){
    const m=$('#map');
    m.addEventListener('click',ev=>{
      const b=ev.target.closest('[data-open]');
      if(b){ openSheet(b.dataset.open); }
    });
  }
  renderHQ();
}

/* ---------- boot ---------- */
$('#tabs').addEventListener('click',e=>{
  const a=e.target.closest('a[data-tab]'); if(!a) return;
  e.preventDefault(); go(a.dataset.tab);
});
$('#homeBtn').addEventListener('click',e=>{ e.preventDefault(); go('home'); });
$('#sheet').addEventListener('click',e=>{
  if(e.target.closest('[data-close]')) closeSheet();
  const open=e.target.closest('[data-open]');
  if(open){ closeSheet(); setTimeout(()=>openSheet(open.dataset.open),220); }
});
document.addEventListener('keydown',e=>{ if(e.key==='Escape'){ closeSheet(); closeLB(); }
  else if(!$('#lb').hidden && e.key==='ArrowRight') lbStep(1);
  else if(!$('#lb').hidden && e.key==='ArrowLeft') lbStep(-1); });
$('#lbClose').addEventListener('click',closeLB);
$('#lbPrev').addEventListener('click',()=>lbStep(-1));
$('#lbNext').addEventListener('click',()=>lbStep(1));
$('#lb').addEventListener('click',e=>{ if(e.target.id==='lb') closeLB(); });
let ltouchX=null;
$('#lb').addEventListener('touchstart',e=>{ ltouchX=e.touches[0].clientX; },{passive:true});
$('#lb').addEventListener('touchend',e=>{
  if(ltouchX==null||!e.changedTouches.length) return;
  const dx=e.changedTouches[0].clientX-ltouchX; ltouchX=null;
  if(Math.abs(dx)>50){ lbStep(dx<0?1:-1); }
},{passive:true});
let rt;
window.addEventListener('resize',()=>{
  if(STATE.tab!=='home' && STATE.f[STATE.tab] && STATE.f[STATE.tab].view==='chart'){ clearTimeout(rt); rt=setTimeout(()=>drawChart(STATE.tab),150); }
  if(STATE.tab==='compare'){ clearTimeout(rt); rt=setTimeout(paintCompare,150); }
  if(MAP) setTimeout(()=>MAP.invalidateSize(),120);
});
window.addEventListener('hashchange',()=>{
  const t=(location.hash||'#/home').replace('#/','').split('?')[0];
  go(normTab(t));
});

function setHeaderH(){
  const h=document.querySelector('header.top');
  if(h) document.documentElement.style.setProperty('--hh', h.offsetHeight+'px');
}
function boot(){
  setHeaderH();
  const t=(location.hash||'#/home').replace('#/','').split('?')[0];
  go(normTab(t));
  window.addEventListener('resize',setHeaderH);
}
boot();
})();
