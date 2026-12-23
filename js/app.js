/* 공통: 저장소, 인증, 헤더/푸터, 검색 */
(function(){
const YS = window.YS;
const $ = (s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc = v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
Object.assign(YS,{$, $$, esc});

/* ---------- 저장소 (데모: 브라우저 localStorage) ---------- */
const mem={};
YS.load=(k,d)=>{try{const v=localStorage.getItem('ys_'+k);return v?JSON.parse(v):(k in mem?mem[k]:d)}catch(e){return k in mem?mem[k]:d}};
YS.save=(k,v)=>{mem[k]=v;try{localStorage.setItem('ys_'+k,JSON.stringify(v));return true}catch(e){return false}};
YS.notices=()=>YS.load('notices',YS.NOTICES).slice().sort((a,b)=>b.date.localeCompare(a.date));
YS.resources=()=>YS.load('resources',YS.RESOURCES);
YS.today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};

/* ---------- 인증 (화면 데모용. 실서비스는 서버 인증 필요) ---------- */
async function digest(text){
  if(window.crypto&&crypto.subtle){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
  let h=2166136261;for(const c of text){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return 'f'+(h>>>0).toString(16);
}
/* 기본 관리자 (비밀번호는 해시값만 보관). 실서비스에서는 서버 계정으로 교체 */
const ADMIN={email:'kaistweb',name:'관리자',company:'육송',salt:'ys-admin-seed',hash:'ab3653675981eb8be65413e365696d8516e176340865803b4ffa26e32052ec6f',hash2:'f2098fd95',role:'admin',created:'2026-12-23'};
YS.users=()=>{const u=YS.load('users',[]);return u.some(x=>x.email===ADMIN.email)?u:[{...ADMIN},...u]};
YS.me=()=>{const id=YS.load('session',null);return id?YS.users().find(u=>u.email===id)||null:null};
YS.signup=async f=>{
  const users=YS.users(), email=f.email.trim().toLowerCase();
  if(users.some(u=>u.email===email)) throw new Error('이미 가입된 이메일입니다.');
  const salt=Math.random().toString(36).slice(2,12);
  const user={email,name:f.name.trim(),company:f.company.trim(),salt,hash:await digest(salt+f.password),role:'member',created:YS.today()};
  users.push(user);
  if(!YS.save('users',users)) throw new Error('이 브라우저에서는 저장 기능을 사용할 수 없습니다.');
  YS.save('session',email);return user;
};
YS.login=async(email,pw)=>{
  const u=YS.users().find(x=>x.email===email.trim().toLowerCase());
  const d=u&&await digest(u.salt+pw);
  if(!u||(u.hash!==d&&u.hash2!==d)) throw new Error('아이디(이메일) 또는 비밀번호가 일치하지 않습니다.');
  YS.save('session',u.email);return u;
};
YS.logout=()=>{YS.save('session',null);location.href='index.html'};

/* ---------- 아이콘 ---------- */
const P={
 search:'<circle cx="10" cy="10" r="6"/><path d="M15 15l5 5"/>',menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',close:'<path d="M5 5l14 14M19 5L5 19"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/>',
 ev:'<path d="M3 15v-4l2-5h12l2 5v4zM3 11h16"/><circle cx="7" cy="17" r="1.5"/><circle cx="15" cy="17" r="1.5"/><path d="M21 6l-2 4h3l-2 4"/>',
 sensor:'<circle cx="12" cy="13" r="3"/><path d="M7 8a7 7 0 0110 0M4 5a11 11 0 0116 0M12 16v5"/>',box:'<path d="M4 4h16v16H4zM4 9h16M9 14h6"/>',
 blanket:'<path d="M3 17c3-9 15-9 18 0zM3 17v3h18v-3M8 13l-1 7M16 13l1 7"/>',gear:'<circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/>',
 bag:'<rect x="5" y="7" width="14" height="14" rx="3"/><path d="M9 7V4h6v3M8 13h8"/>',nozzle:'<path d="M3 10h8l6-3v10l-6-3H3zM19 9l3-2M19 12h3M19 15l3 2"/>',
 hose:'<circle cx="10" cy="11" r="7"/><circle cx="10" cy="11" r="3"/><path d="M10 18h11"/>',monitor:'<path d="M5 21h10M10 21v-7M7 14h6M10 14l6-7M14 5l5 4M19 4l3-2"/>',
 foam:'<circle cx="8" cy="14" r="4"/><circle cx="15" cy="9" r="5"/><circle cx="17" cy="18" r="3"/>',gauge:'<circle cx="12" cy="12" r="9"/><path d="M12 12l4-4M7 16h10"/>',
 mist:'<path d="M9 3h6v5H9zM12 8v2"/><path d="M8 13l-2 3M12 13v4M16 13l2 3M5 20h.1M12 21h.1M19 20h.1"/>',reel:'<circle cx="11" cy="12" r="8"/><circle cx="11" cy="12" r="2"/><path d="M19 12v8h3"/>',
 cabinet:'<rect x="5" y="3" width="14" height="18"/><circle cx="11" cy="11" r="3"/><path d="M16 10v4"/>',hydrant:'<path d="M8 21V9a4 4 0 018 0v12M5 21h14M5 13h3M16 13h3M10 5V3h4v2"/><circle cx="12" cy="13" r="2"/>',
 valve:'<path d="M3 10l9 4-9 4zM21 10l-9 4 9 4zM12 14V6M8 6h8"/>',pump:'<circle cx="10" cy="13" r="6"/><path d="M10 7V3h10v4h-6M4 21h12"/>',alarm:'<path d="M6 17V11a6 6 0 0112 0v6M4 17h16v4H4zM12 2v1M3 7l2 1M21 7l-2 1"/>',
 extinguisher:'<rect x="8" y="8" width="8" height="13" rx="3"/><path d="M12 8V4h-3M12 5h5M17 5l2 4"/>',rope:'<circle cx="12" cy="5" r="3"/><path d="M12 8v8M9 16h6l-1 5h-4z"/>',
 shield:'<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4"/>',brace:'<path d="M3 4h18M3 20h18M6 4l12 16M18 4L6 20"/>',tag:'<path d="M3 4h9l9 9-8 8-10-10z"/><circle cx="8" cy="9" r="1.5"/>'
};
YS.icon=n=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${P[n]||P.box}</svg>`;

/* 제품 카드 (관리자가 등록한 사진이 있으면 표시) */
YS.photo=id=>{const s=YS.load('photos',{})[id];return typeof s==='string'&&s.startsWith('data:image/')?s:''};
YS.media=p=>YS.photo(p.id)?`<img src="${esc(YS.photo(p.id))}" alt="${esc(p.name)}">`:`${YS.icon(p.icon)}<small>제품 사진 등록 예정</small>`;
YS.productCard=p=>`<a class="card pcard" href="products.html?id=${p.id}"><div class="ph">${YS.media(p)}</div><div class="body"><span class="badge">${esc(YS.GROUPS.find(g=>g.id===p.group).name)}</span><h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p></div></a>`;

/* ---------- 메뉴: 핵심 수익 사업 우선 ---------- */
const NAV=[
 {p:'solutions',t:'전기차·솔루션',u:'solutions.html',key:true,sub:YS.SOLUTIONS.map(s=>[s.name,'solutions.html#'+s.id])},
 {p:'products',t:'제품소개',u:'products.html',sub:[['전체 제품 (27)','products.html'],...YS.GROUPS.map(g=>[g.name,'products.html?group='+g.id])]},
 {p:'construction',t:'시공사업',u:'construction.html',sub:[['소방시공사업','construction.html#fire'],['열선시공사업','construction.html#heat'],['기술·시공 상담','contact.html?type=construction']]},
 {p:'projects',t:'주요실적',u:'projects.html',sub:[['전기차 화재 대응','projects.html?type=ev'],['소방시공실적','projects.html?type=fire'],['열선시공실적','projects.html?type=heat'],['제품납품실적','projects.html?type=supply']]},
 {p:'company',t:'회사소개',u:'company.html',sub:[['기업소개','company.html#overview'],['회사연혁','company.html#history'],['조직구성','company.html#organization'],['인증·수상·특허','company.html#certifications'],['CI 소개','company.html#ci'],['홍보영상','company.html#media'],['찾아오시는 길','company.html#location']]},
 {p:'global',t:'글로벌',u:'global.html',sub:[['해외사업 소개','global.html#overview'],['English Products','global.html#en'],['해외사업 문의','contact.html?type=global']]},
 {p:'support',t:'고객지원',u:'support.html',sub:[['육송소식·뉴스','support.html#news'],['자료실','support.html#resources'],['FAQ','support.html#faq'],['질문과답변·문의','contact.html'],['리뉴얼 개선안','improvement.html']]}
];
const page=document.body.dataset.page, me=YS.me();
const account = me
 ? `<a href="${me.role==='admin'?'admin.html':'mypage.html'}">${me.role==='admin'?'관리자 대시보드':'내 대시보드'}</a><a href="#" data-logout>로그아웃</a>`
 : `<a href="login.html">로그인</a><a href="signup.html">회원가입</a><a href="admin.html">관리자</a>`;

const header=`<a class="skip" href="#main">본문 바로가기</a>
<div class="util"><div class="container"><span>SINCE 1990 · 소방·방재 전문기업 육송</span><nav aria-label="유틸리티">${account}<a href="global.html#en" lang="en">EN</a></nav></div></div>
<header class="header"><div class="bar">
 <a class="logo" href="index.html"><img src="assets/logo.png" alt="YOOKSONG 육송 홈"></a>
 <ul class="gnb">${NAV.map(n=>`<li class="${n.key?'key':''}"><a href="${n.u}" ${n.p===page?'aria-current="page"':''}>${n.t}</a><button class="toggle" aria-expanded="false" aria-label="${n.t} 하위메뉴">▼</button><div class="mega"><div class="inner">${n.sub.map(s=>`<a href="${s[1]}">${s[0]}</a>`).join('')}</div></div></li>`).join('')}</ul>
 <div class="actions">
  <button class="iconbtn" data-search aria-label="통합검색">${YS.icon('search')}</button>
  <a class="iconbtn login" href="${me?(me.role==='admin'?'admin.html':'mypage.html'):'login.html'}" aria-label="${me?'대시보드':'로그인'}">${YS.icon('user')}</a>
  <a class="btn btn-red btn-sm wide" href="contact.html">견적 문의</a>
  <button class="iconbtn burger" data-menu aria-label="전체메뉴 열기" aria-expanded="false">${YS.icon('menu')}</button>
 </div></div></header>`;
const drawer=`<div class="drawer" id="drawer" role="dialog" aria-modal="true" aria-label="전체메뉴" hidden>
 <div class="top"><a class="logo" href="index.html"><img src="assets/logo.png" alt="YOOKSONG"></a><button class="iconbtn" data-close aria-label="메뉴 닫기">${YS.icon('close')}</button></div>
 ${NAV.map(n=>`<details><summary>${n.t}</summary><a href="${n.u}">${n.t} 전체</a>${n.sub.map(s=>`<a href="${s[1]}">${s[0]}</a>`).join('')}</details>`).join('')}
 <div class="foot"><a class="btn btn-red" href="contact.html">견적·기술 문의</a>${account.replace(/<a /g,'<a class="btn btn-line" ')}</div></div>`;
const searchBox=`<div class="search" id="search" role="dialog" aria-modal="true" aria-label="통합검색" hidden><div class="box">
 <div style="display:flex;gap:8px"><label class="sr" for="q">검색어</label><input id="q" type="search" placeholder="제품명·현장명·소식 검색" autocomplete="off"><button class="iconbtn" data-close aria-label="검색 닫기">${YS.icon('close')}</button></div><ul id="qr" aria-live="polite"></ul></div></div>`;
const footer=`<footer class="footer"><div class="container">
 <p class="connect">안전이 필요한 현장,<br><em>YOOKSONG</em>과 연결하세요.</p>
 <div class="grid g4">
  <div><strong>본사·공장</strong>경기도 안성시 죽산면 상구산길 17-26<br><a href="tel:031-672-0051">T 031-672-0051</a><br>F 031-672-9964</div>
  <div><strong>해외사업부</strong>인천 남동구 인주대로623번길 31<br><a href="tel:032-431-0051">T 032-431-0051</a><br>F 032-431-9964</div>
  <div><strong>시공사업부</strong>경기도 용인시 기흥구 구갈로 64 남영프라자 803호<br><a href="tel:031-281-5009">T 031-281-5009</a><br>F 031-281-5024</div>
  <div><strong>문의·업무시간</strong><a href="mailto:sales@yooksong.com">sales@yooksong.com</a><br><a href="mailto:yooksong@yooksong.com">yooksong@yooksong.com</a><br>08:30–12:00 / 13:00–17:30</div>
 </div></div>
 <div class="white"><div class="container"><img src="assets/logo.png" alt="YOOKSONG"><span>© YookSong Co., Ltd. All rights reserved. · <a href="improvement.html">리뉴얼 개선안</a> · <a href="admin.html">관리자</a></span></div></div></footer>`;

document.body.insertAdjacentHTML('afterbegin',header+drawer+searchBox);
if(!['admin','login','signup'].includes(page)){
  document.body.insertAdjacentHTML('beforeend',footer+(page==='contact'?'':'<a class="float" href="contact.html" aria-label="견적 문의"><i>↗</i><span>견적·기술 문의</span></a>'));
}

/* 메가메뉴 */
const items=$$('.gnb>li');
const closeAll=()=>items.forEach(li=>{li.classList.remove('open');$('.toggle',li).setAttribute('aria-expanded','false')});
const open=li=>{closeAll();li.classList.add('open');$('.toggle',li).setAttribute('aria-expanded','true')};
items.forEach(li=>{
  li.addEventListener('mouseenter',()=>open(li));li.addEventListener('mouseleave',closeAll);
  $('.toggle',li).addEventListener('click',()=>li.classList.contains('open')?closeAll():open(li));
  li.addEventListener('focusout',e=>{if(!li.contains(e.relatedTarget))li.classList.remove('open')});
});
/* 드로어·검색 */
let opener=null;
const show=(el,btn)=>{opener=btn;el.hidden=false;document.body.style.overflow='hidden';($('input',el)||$('button',el)).focus()};
const hide=()=>{['#drawer','#search'].forEach(s=>$(s).hidden=true);document.body.style.overflow='';$('[data-menu]').setAttribute('aria-expanded','false');opener&&opener.focus();opener=null};
$('[data-menu]').addEventListener('click',e=>{e.currentTarget.setAttribute('aria-expanded','true');show($('#drawer'),e.currentTarget)});
$('[data-search]').addEventListener('click',e=>show($('#search'),e.currentTarget));
$$('[data-close]').forEach(b=>b.addEventListener('click',hide));
$('#drawer').addEventListener('click',e=>{if(e.target.closest('a[href]:not([data-logout])'))hide()});
$('#search').addEventListener('click',e=>{if(e.target.id==='search'||e.target.closest('a'))hide()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeAll();if(opener)hide()}});
document.addEventListener('click',e=>{if(e.target.closest('[data-logout]')){e.preventDefault();YS.logout()}if(!e.target.closest('.gnb'))closeAll()});

$('#q').addEventListener('input',e=>{
  const q=e.target.value.trim().toLowerCase();if(!q){$('#qr').innerHTML='';return}
  const all=[...YS.PRODUCTS.map(p=>['제품',p.name,'products.html?id='+p.id,p.desc]),
    ...YS.SOLUTIONS.map(s=>['솔루션',s.name,'solutions.html#'+s.id,s.env]),
    ...[...YS.FIRE,...YS.HEAT,...YS.SUPPLY].map(r=>['실적',r.name,'projects.html?q='+encodeURIComponent(r.name),r.client]),
    ...YS.notices().map(n=>['소식',n.title,'support.html#news',''])];
  const hit=all.filter(a=>(a[1]+' '+a[3]).toLowerCase().includes(q)).slice(0,20);
  $('#qr').innerHTML=hit.length?hit.map(a=>`<li><a href="${a[2]}"><span>${esc(a[1])}</span><span class="badge">${a[0]}</span></a></li>`).join(''):'<li style="padding:16px 4px">검색 결과가 없습니다. 다른 검색어를 입력하거나 <a class="more" href="products.html">전체 제품</a>을 확인하세요.</li>';
});

/* 등장 효과 */
YS.reveal=()=>{
  if(!('IntersectionObserver' in window))return;
  const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{rootMargin:'0px 0px -5% 0px'});
  $$('[data-reveal]').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('reveal');io.observe(el)}});
};
/* 방문 수 (이 브라우저 기준) */
if(page!=='admin'){const v=YS.load('visits',{});const d=YS.today();v[d]=(v[d]||0)+1;YS.save('visits',v)}
})();
/* 플로팅 문의 버튼: 첫 화면에서는 숨김 */
(function(){const f=document.querySelector('.float');if(!f||document.body.dataset.page!=='home')return;const t=()=>f.hidden=scrollY<400;addEventListener('scroll',t,{passive:true});t()})();
