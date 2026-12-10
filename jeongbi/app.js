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

const T = {
  redev:{
    label:'재개발', full:'재개발 정비사업', accent:'#3E6A7C',
    colors:['#C9D6DC','#A6BFC9','#7FA2B2','#5A8397','#3E6376','#254454'],
    stage:['초기·구역지정','추진위·조합설립','사업시행인가','관리처분·이주','착공·공사중','준공·이전고시'],
    stageShort:['초기·지정','추진위·조합','사업시행','관리처분','착공','준공'],
    sizeKey:'a', sizeLabel:'구역면적', unit:'㎡',
    desc:'정비구역 지정부터 준공까지 861곳. 583곳은 구역면적, 296곳은 서울시 고시 경계(실제 폴리곤)를 갖고 있습니다.',
    sorts:[['a','면적 큰 순'],['a2','면적 작은 순'],['hh','계획세대수 순'],['tier','급지 티어 순'],['st','단계 순'],['n','이름 순']]
  },
  reb:{
    label:'재건축', full:'재건축 정비사업', accent:'#9E6A46',
    colors:['#E6D6C7','#D5B99F','#C0976F','#A4764D','#855A37','#60402A'],
    stage:['안전진단·구역지정','추진위·조합설립','사업시행인가','관리처분·이주','착공·공사중','준공 완료'],
    stageShort:['준비','조합','사업시행','관리처분','공사중','준공'],
    sizeKey:'hh', sizeLabel:'계획세대수', unit:'세대',
    desc:'단지 단위 재건축 737곳. 642곳의 세대수와 449곳의 계획세대수, 단계별 고시일을 담았습니다.',
    sorts:[['hh','계획세대수 순'],['up','세대수 증가율 순'],['hho','기존세대수 순'],['y','준공연도 순'],['st','단계 순'],['n','이름 순']]
  },
  rem:{
    label:'리모델링', full:'공동주택 리모델링', accent:'#5C7A55',
    colors:['#D6DED1','#B9C8B2','#9AAF90','#7B946F','#5E7854','#41563A'],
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
    redev:{view:'list',st:0,rg:'',gu:'',q:'',sort:'a',limit:60},
    reb:{view:'list',st:0,rg:'',gu:'',q:'',sort:'hh',limit:60},
    rem:{view:'list',st:0,rg:'',gu:'',q:'',sort:'hh',limit:60}
  },
  hq:'',
  cmp:{st:0,rg:'',view:'stage'}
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
  return '<span class="st" style="background:'+stageColor(t,it.st)+';color:'+(it.st>=3?'#fff':'#20242A')+'">'+esc(it.slabel)+'</span>';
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
  if(STATE.tab==='compare') setTimeout(paintCompare,20);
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
  if(c) c.innerHTML = `<span><b>${nf(arr.length)}</b>곳${arr.length!==D[t].length?` <span style="color:var(--light)">/ 전체 ${nf(D[t].length)}</span>`:''}${f.st?` · ${esc(cfg.stage[f.st-1])}`:''}${f.rg?` · ${esc((D.reg[t][f.rg]||[])[0]||f.rg)}`:''}</span><span>${f.view==='list'?'목록':f.view==='map'?'지도':'규모 분포'}</span>`;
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
      <svg viewBox="0 0 24 24" fill="none" stroke="#15181C" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>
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

  <footer class="ft">
    자료 · 서울시 정비사업 정보몽땅 · 경기도 정비사업 통계 · 인천광역시 도시정비사업 추진현황 · 국토교통부 1기 신도시 선도지구 ·
    한국리모델링협회 월별 추진현황 · 지자체 고시·보도 · 국토부 실거래가<br>
    재개발 구역 경계 · 서울 열린데이터광장 도시계획사업 공간정보(서울플랜+ 2026.09) 296곳 · 좌표·역세권 · 수도권 23,575단지 DB<br>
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
        <svg viewBox="0 0 24 24" fill="none" stroke="#15181C" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>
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
    <div class="mapleg"><div class="lgs">${T[t].stageShort.map((s,i)=>`<span class="ln"><i style="background:${T[t].colors[i]}"></i>${s}</span>`).join('')}</div>
      <div class="lg2">○ 점선 = 자치구 중심 · ● 원 크기 = ${T[t].sizeLabel}</div>
    </div>
  </div>`;
}
let MAP=null, LG=null, MAP_T=null;
const ESRI='https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
const ESRI_REF='https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}';
function addBase(m){
  // 넓게 볼 때는 Esri 라이트그레이(깔끔), 확대하면 OSM 상세 타일
  L.tileLayer(ESRI,{attribution:'&copy; Esri, HERE, Garmin', maxNativeZoom:13, maxZoom:13, detectRetina:true}).addTo(m);
  L.tileLayer(ESRI_REF,{maxNativeZoom:13, maxZoom:13, opacity:.9, detectRetina:true}).addTo(m);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{minZoom:14, maxZoom:19,
    attribution:'&copy; OpenStreetMap'}).addTo(m);
}
function ensureMap(){
  if(MAP) return MAP;
  if(!window.L) return null;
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
  const arr=filtered(t);
  const sized=arr.filter(x=>x.sz!=null);
  const maxSz=Math.max(1,...sized.map(x=>x.sz));
  const pts=[];
  arr.forEach(it=>{
    if(!it.g) return;
    const col=stageColor(t,it.st);
    const r=it.sz!=null?Math.max(3.2,Math.min(14,3.2+Math.sqrt(it.sz/maxSz)*11.5)):4;
    const ring = it.g.ap===2;
    const mk=L.circleMarker([it.g.y,it.g.x],{
      radius:r, color:ring?col:'#fff', weight:ring?1:1.2, opacity:ring?.75:1,
      fillColor:col, fillOpacity:ring?.18:.75, dashArray:ring?'2,3':null
    });
    mk.bindPopup(popupHTML(t,it));
    mk.addTo(LG);
    pts.push([it.g.y,it.g.x]);
    if(it.g.poly && D.poly[it.g.poly]){
      L.polygon(D.poly[it.g.poly].map(rg=>rg.map(p=>[p[0],p[1]])),{
        color:col, weight:1, opacity:.55, fillColor:col, fillOpacity:.13, interactive:false
      }).addTo(LG).bringToBack();
    }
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
    m.fitBounds(L.latLngBounds(bb),{padding:[16,16],maxZoom:t==='redev'?11:12});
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
    ${it.g&&it.g.ap===2?'<span style="color:#999">자치구·법정동 중심 표시</span><br>':''}
    <button class="pop-btn" data-open="${it.id}">상세 보기</button>`;
}

/* ---------- CHART ---------- */
function chartHTML(t,arr){
  return `<div class="card chartbox">
    <canvas id="strip"></canvas>
    <div class="chartnote">가로축은 ${T[t].sizeLabel}(${T[t].unit}) 로그 스케일 · 세로는 단계 · 점 하나가 사업 1곳 · 점을 누르면 상세가 열립니다.<br>아래 표는 ${T[t].sizeLabel}이(가) 확인된 ${nf(arr.filter(x=>x.sz!=null).length)}곳 기준입니다.</div>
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
  if(!vals.length){ g.fillStyle='#9AA0A8'; g.font='13px sans-serif'; g.fillText('표시할 데이터가 없습니다',padL,H/2); return; }
  const vmin=Math.max(1,Math.min(...vals)*0.8), vmax=Math.max(...vals)*1.25;
  const lx=v=>Math.log10(v);
  const X=v=>padL+(lx(v)-lx(vmin))/(lx(vmax)-lx(vmin))*(W-padL-padR);
  const rowY=st=>padT+(st-1)*rowH+rowH/2;

  // grid + labels
  g.strokeStyle='#EDEAE3'; g.lineWidth=1;
  g.font='10px -apple-system,sans-serif'; g.fillStyle='#9AA0A8';
  const ticks = t==='redev' ? [1000,3000,10000,30000,100000,300000] : [50,100,300,1000,3000,10000];
  ticks.filter(v=>v>=vmin&&v<=vmax).forEach(v=>{
    const x=X(v);
    g.beginPath(); g.moveTo(x,padT-2); g.lineTo(x,H-padB+2); g.stroke();
    g.textAlign='center';
    g.fillText(v>=10000?(v/10000)+'만':nf(v), x, H-padB+15);
  });
  // rows
  [1,2,3,4,5,6].forEach(st=>{
    g.fillStyle='#383E46'; g.font='600 10.5px -apple-system,sans-serif'; g.textAlign='right';
    g.fillText(T[t].stageShort[st-1], padL-8, rowY(st)+3.5);
    g.strokeStyle='#F3F1EC'; g.beginPath(); g.moveTo(padL, rowY(st)+rowH/2-2); g.lineTo(W-padR, rowY(st)+rowH/2-2); g.stroke();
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
      g.strokeStyle='rgba(255,255,255,.95)'; g.lineWidth=3.4; g.lineJoin='round';
      g.strokeText(label,lxp,lyp);
      g.fillStyle='#40474F';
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
        ${it.g?`<div id="smap"></div><div class="note" style="margin-top:5px">${it.g.ap===0?'실제 위치(단지·구역 경계 기준)':it.g.ap===1?'주소 기반 추정 위치':'법정동 중심 표시 — 정확한 위치는 원문 확인'} · 지도 © OpenStreetMap</div>`
        :`<div class="note">좌표 미확보 — 아래 지도 링크에서 위치를 확인하세요.</div><div class="lks" style="margin-top:7px"><a href="${mapLink(it)}" target="_blank" rel="noopener">네이버 지도에서 찾기</a></div>`}
      </div>
      <div class="blk"><h4>참고 링크</h4><div class="lks">${links}</div></div>
      <div class="blk"><div class="note">출처 · ${esc(it.src||'')}${it.url?` · <a href="${it.url}" target="_blank" rel="noopener" style="text-decoration:underline">원문</a>`:''}</div></div>
    </div>`;
  const sh=$('#sheet'); sh.hidden=false;
  requestAnimationFrame(()=>sh.classList.add('in'));
  document.body.style.overflow='hidden';
  // mini map
  if(window.L && it.g){
    setTimeout(()=>{
      const mm=L.map('smap',{scrollWheelZoom:false,zoomControl:false,attributionControl:false});
      addBase(mm);
      L.circleMarker([it.g.y,it.g.x],{radius:9,color:'#fff',weight:2,fillColor:stageColor(t,it.st),fillOpacity:.9}).addTo(mm);
      if(it.g.poly && D.poly[it.g.poly]){
        L.polygon(D.poly[it.g.poly].map(rg=>rg.map(p=>[p[0],p[1]])),{color:stageColor(t,it.st),weight:1.5,fillOpacity:.15}).addTo(mm);
      }
      mm.setView([it.g.y,it.g.x], it.g.poly?15:15);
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

function compareHTML(){
  const f=STATE.cmp;
  const A={}, S={};
  CMPT.forEach(t=>{ A[t]=cmpRows(t); S[t]=statOf(A[t],t); });
  const tot=D.redev.length+D.reb.length+D.rem.length;
  const sel=S.redev.n+S.reb.n+S.rem.n;
  const stC=[0,0,0,0,0,0];
  CMPT.forEach(t=>{ for(let i=1;i<=6;i++) stC[i-1]+=cmpCount(t,x=>x.st===i && (!f.rg||grpOf(x)===f.rg)); });
  const rgC={};
  RGG.forEach(r=>{ rgC[r[0]]=0; });
  CMPT.forEach(t=>{ for(let i=0;i<RGG.length;i++){ const c=RGG[i][0];
    rgC[c]+=cmpCount(t,x=>grpOf(x)===c && (!f.st||x.st===f.st)); } });
  const allN=CMPT.reduce((a,t)=>a+cmpCount(t,()=>true),0);

  return `
<div class="wrap">
  <section class="cmphead">
    <div class="row"><span class="pill">규모 비교</span><span>2026.12 기준 · 같은 눈금으로 본 크기</span></div>
    <h2>정비사업 규모 비교</h2>
    <p>재개발 구역면적 583곳 · 재건축 세대수 642곳 · 리모델링 세대수 131곳 — 단위가 다르므로 각 유형의 눈금 안에서 분포를 봅니다.
    세대수는 재건축과 리모델링이 같은 축을 쓰므로 두 유형은 위치를 그대로 비교할 수 있습니다.</p>
    <div class="tstats">
      <div class="tstat"><b>${nf(S.redev.n)}</b><span>재개발 곳수</span></div>
      <div class="tstat"><b>${sv('redev',S.redev.med)}</b><span>재개발 중앙 ㎡</span></div>
      <div class="tstat"><b>${nf(S.reb.n)}</b><span>재건축 곳수</span></div>
      <div class="tstat"><b>${sv('reb',S.reb.med)}</b><span>재건축 중앙 세대</span></div>
      <div class="tstat"><b>${nf(S.rem.n)}</b><span>리모델링 곳수</span></div>
      <div class="tstat"><b>${sv('rem',S.rem.med)}</b><span>리모델링 중앙 세대</span></div>
    </div>
  </section>

  <div class="tools">
    <div class="frow" id="crg"><span class="lab">권역</span>
      <button class="chip ${!f.rg?'on':''}" data-rg="">전체<span class="c">${nf(allN)}</span></button>
      ${RGG.map(r=>`<button class="chip ${f.rg===r[0]?'on':''}" data-rg="${r[0]}">${esc(r[1])}<span class="c">${rgC[r[0]]||0}</span></button>`).join('')}
    </div>
    <div class="frow" id="cst"><span class="lab">단계</span>
      <button class="chip ${!f.st?'on':''}" data-st="0">전체<span class="c">${nf(allN)}</span></button>
      ${[1,2,3,4,5,6].map(i=>`<button class="chip ${f.st===i?'on':''}" data-st="${i}">${esc(T.redev.stageShort[i-1])}<span class="c">${stC[i-1]||0}</span></button>`).join('')}
    </div>
  </div>

  <div class="count" id="cmpcount">
    <span><b>${nf(sel)}</b>곳${sel!==allN?` <span style="color:var(--light)">/ 전체 ${nf(allN)}</span>`:''}${f.rg?' · '+esc(RGN[f.rg]):''}${f.st?' · '+esc(T.redev.stageShort[f.st-1]):''}</span>
    <span>면적·세대수 보유 기준</span>
  </div>

  <section class="sec" style="padding-top:6px">
    <div class="sec-h"><h2>재건축 vs 리모델링 세대수</h2><p>같은 축 · 점 1개 = 단지 1곳</p></div>
    <div class="card panel">
      <div class="ovrow">
        <div class="ovcap"><b style="color:var(--reb)">재건축</b><span>${S.reb.n?`${nf(S.reb.n)}곳 · 중앙 ${nf(S.reb.med)}세대 · 평균 ${nf(S.reb.mean)}세대 · 최대 ${nf(S.reb.max)}세대`:'0곳 · 조건에 맞는 단지 없음'}</span></div>
        <div id="ov-reb"></div>
      </div>
      <div class="ovrow">
        <div class="ovcap"><b style="color:var(--rem)">리모델링</b><span>${S.rem.n?`${nf(S.rem.n)}곳 · 중앙 ${nf(S.rem.med)}세대 · 평균 ${nf(S.rem.mean)}세대 · 최대 ${nf(S.rem.max)}세대`:'0곳 · 조건에 맞는 단지 없음'}</span></div>
        <div id="ov-rem"></div>
      </div>
      <div id="ov-axis" class="cmpaxis"></div>
      <div class="cmpnote">가로축은 세대수(로그) — 두 유형이 같은 축이라 점의 위치를 그대로 비교할 수 있습니다.
      세로 흔들림은 겹친 점을 푼 것, 실선은 중앙값·점선은 평균, 오른쪽 이름은 그 유형의 최대 단지입니다. 점을 누르면 단지 상세가 열립니다.</div>
    </div>
  </section>

  <section class="sec">
    <div class="sec-h"><h2>3개 유형 나란히</h2><div class="seg" id="cseg">
      <button data-v="stage" class="${f.view==='stage'?'on':''}">단계별</button>
      <button data-v="region" class="${f.view==='region'?'on':''}">권역별</button>
    </div></div>
    <div class="cmp3">${CMPT.map(t=>card3(t,A[t])).join('')}</div>
    <div class="cmpnote">세로줄은 각 줄의 중앙값, 오른쪽 숫자는 그 줄의 곳수입니다. 왼쪽 둘째 줄은 그 줄에서 가장 큰 구역·단지이고 그 점만 크게 찍었습니다.</div>
  </section>

  <section class="sec">
    <div class="sec-h"><h2>규모 통계 비교</h2><p>${f.rg||f.st?'현재 필터 기준':'전체 기준'} · 곳수·평균·중앙값·최대</p></div>
    ${cmpTables()}
    <div class="cmpnote">재개발 구역면적은 861곳 중 583곳만 원자료에 공개돼 있고, 경기 141곳은 면적이 없어 이 비교에서 빠집니다.
    재건축·리모델링 세대수는 계획세대수 우선, 없으면 기존세대수입니다.</div>
  </section>

  <footer class="ft">
    재개발 구역면적 · 서울시 정비사업 정보몽땅(2026.12) + 서울플랜+ 도시계획사업 공간정보(2026.09)<br>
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
  s+='<rect x="0" y="0" width="'+W+'" height="'+H+'" rx="9" fill="#FCFBF8"/>';
  ticksFor(dom).forEach(v=>{ const x=sx(v,dom,l,W-r).toFixed(1);
    s+='<line x1="'+x+'" x2="'+x+'" y1="3" y2="'+(H-3)+'" stroke="#EEEAE1"/>'; });
  s+='<line x1="'+l+'" x2="'+(W-r)+'" y1="'+cy+'" y2="'+cy+'" stroke="#E7E3D9"/>';
  if(!arr.length){
    s+='<text x="'+(W/2)+'" y="'+(cy+4)+'" text-anchor="middle" font-size="10" fill="#9AA0A8">조건에 맞는 단지가 없습니다</text>';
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
    s+='<text x="'+(right?x-7:x+7)+'" y="14" text-anchor="'+(right?'end':'start')+'" font-size="9" font-weight="700" fill="#3A4048" stroke="#fff" stroke-width="2.6" paint-order="stroke" stroke-linejoin="round">'+esc(txt)+'</text>';
  }
  return s+'</svg>';
}
function axisSVG(W){
  const H=20, l=8, r=10;
  let s='<svg class="cmpsvg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'">';
  ticksFor(DOM.hh).forEach(v=>{
    const x=sx(v,DOM.hh,l,W-r).toFixed(1);
    s+='<line x1="'+x+'" x2="'+x+'" y1="0" y2="4" stroke="#D6D1C6"/>';
    s+='<text x="'+x+'" y="14" text-anchor="middle" font-size="9" fill="#9AA0A8">'+tlab(v)+'</text>';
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
    if(ri%2===1) s+='<rect x="0" y="'+y0+'" width="'+W+'" height="'+RH+'" fill="#FBFAF7"/>';
    s+='<text x="'+(L-5)+'" y="'+(y0+13)+'" text-anchor="end" font-size="9" font-weight="700" fill="#383E46">'+esc(row.name)+'</text>';
    const vals=row.items.map(x=>x[k]).filter(v=>v>0);
    if(vals.length){
      const rMax=Math.max.apply(null,vals);
      const mi=row.items.filter(x=>x[k]===rMax)[0];
      if(mi){ const nm=mi.n.length>7?mi.n.slice(0,7)+'\u2026':mi.n;
        s+='<text x="'+(L-5)+'" y="'+(y0+24)+'" text-anchor="end" font-size="8" fill="#A8A493">'+esc(nm)+'</text>'; }
    }
    s+='<line x1="'+bL+'" x2="'+bR+'" y1="'+cy+'" y2="'+cy+'" stroke="#EDEAE3"/>';
    s+='<text x="'+(W-3)+'" y="'+(cy+3.2)+'" text-anchor="end" font-size="9" fill="#9AA0A8">'+(row.items.length||'0')+'</text>';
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

/* ---------- events ---------- */
function bindMain(){
  const main=$('#main');
  main.onclick = (e)=>{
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
document.addEventListener('keydown',e=>{ if(e.key==='Escape') closeSheet(); });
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
