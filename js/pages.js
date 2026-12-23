/* 화면별 렌더링 */
(function(){
const YS=window.YS,{$,$$,esc}=YS;
const page=document.body.dataset.page, qs=new URLSearchParams(location.search);
const noticeRow=n=>`<div class="row"><div class="main"><span class="badge ${n.type==='공지'?'red':''}">${esc(n.type)}</span>${n.body?`<details><summary>${esc(n.title)}</summary><p style="white-space:pre-wrap">${esc(n.body)}</p></details>`:`<strong>${esc(n.title)}</strong>`}</div><time>${esc(n.date)}</time></div>`;
const resRow=r=>`<a class="row" href="${/^https?:\/\//i.test(r.url)?esc(r.url):'#'}" target="_blank" rel="noopener"><div class="main"><span class="badge">${esc(r.type)}</span><strong>${esc(r.title)}</strong></div><span>자료실 열기 ↗</span></a>`;
const trs=(heads,rows)=>`<table class="stacktable"><thead><tr>${heads.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td data-th="${heads[i]}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

const PAGES={
home(){
  $('#groupGrid').innerHTML=YS.GROUPS.map(g=>`<a class="card group-card" href="products.html?group=${g.id}">${YS.icon(g.icon)}<h3>${g.name}</h3><p>${YS.PRODUCTS.filter(p=>p.group===g.id).map(p=>p.name).slice(0,3).join(' · ')} 외</p></a>`).join('');
  $('#homeProjects').innerHTML=YS.FIRE.filter(r=>r.ev).slice(0,5).map(r=>`<a class="row" href="projects.html?type=ev"><div class="main"><strong>${esc(r.name)}</strong></div><time>${r.period}</time></a>`).join('');
  $('#homeRes').innerHTML=YS.resources().slice(0,4).map(resRow).join('');
  $('#homeNews').innerHTML=YS.notices().slice(0,3).map(n=>`<a class="card" href="support.html#news"><span class="badge ${n.type==='공지'?'red':''}">${esc(n.type)}</span><h3 style="margin:16px 0 24px">${esc(n.title)}</h3><p>${esc(n.date)}</p></a>`).join('');
  const hero=$('.hero'),btn=$('#motionBtn');
  btn.addEventListener('click',()=>{const p=hero.classList.toggle('pause');btn.textContent=p?'▶ 개념도 움직임 재생':'❚❚ 개념도 움직임 정지'});
},
solutions(){
  $('#solList').innerHTML=YS.SOLUTIONS.map((s,i)=>`<section class="anchor" id="${s.id}" data-reveal><div class="container"><div class="grid g2 split" style="gap:40px"><div><p class="eyebrow">Solution 0${i+1}</p><h2>${s.name}</h2><p class="lead">${s.how}</p><p style="margin-top:28px"><a class="btn btn-red" href="contact.html?type=solution&topic=${encodeURIComponent(s.name)}">이 솔루션 문의</a> <a class="btn btn-line" href="projects.html${s.id==='ev'?'?type=ev':''}">적용 사례</a></p></div>
  <div><div class="card">${YS.icon(s.icon)}<p><b>대상 환경</b><br>${s.env}</p><p><b>고객 과제</b><br>${s.problem}</p></div><h3 style="margin:24px 0 12px">관련 제품</h3><div class="chips">${s.products.map(id=>{const p=YS.PRODUCTS.find(x=>x.id===id);return `<span><a href="products.html?id=${id}">${p.name}</a></span>`}).join('')}</div></div></div></div></section>`).join('');
},
products(){
  const p=YS.PRODUCTS.find(x=>x.id===qs.get('id'));
  if(p){
    const g=YS.GROUPS.find(x=>x.id===p.group);
    document.title=p.name+' | 육송 YOOKSONG';
    $('#ptitle').textContent=p.name; $('#plead').textContent=p.desc; $('#crumb').textContent='HOME > 제품소개 > '+g.name+' > '+p.name;
    $('#plist').innerHTML=`<div class="detail"><div class="ph">${YS.media(p)}</div><div><span class="badge">${g.name}</span><h2 style="margin:12px 0">${p.name}</h2><p>${p.desc}</p><p class="cta" style="margin:28px 0"><a class="btn btn-red" href="contact.html?type=quote&topic=${encodeURIComponent(p.name)}">견적·기술 문의</a><a class="btn btn-line" href="support.html#resources">승인 자료 보기</a></p><p><a class="more" href="${p.legacy}" target="_blank" rel="noopener">기존 사이트 제품 페이지 ↗</a></p></div></div>
    <h3 style="margin:56px 0 16px">제품 정보</h3><div class="tablewrap">${trs(['항목','내용'],[['제품명',p.name],['제품군',g.name],['용도',p.desc],['모델·규격·인증','담당 부서 승인 자료 확인 후 게시 (문의 필요)']])}</div>
    <h3 style="margin:56px 0 16px">같은 제품군</h3><div class="grid g3 products">${YS.PRODUCTS.filter(x=>x.group===p.group&&x.id!==p.id).slice(0,3).map(YS.productCard).join('')}</div>`;
    return;
  }
  let group=YS.GROUPS.some(g=>g.id===qs.get('group'))?qs.get('group'):'', q=qs.get('q')||'';
  $('#plist').innerHTML=`<div class="layout"><div class="filter" role="group" aria-label="제품군 필터">${[{id:'',name:'전체 제품'},...YS.GROUPS].map(g=>`<button data-g="${g.id}">${g.name}<span>${g.id?YS.PRODUCTS.filter(p=>p.group===g.id).length:YS.PRODUCTS.length}</span></button>`).join('')}</div>
  <div style="min-width:0"><div class="toolbar"><div class="searchline"><label class="sr" for="pq">제품 검색</label><input id="pq" type="search" placeholder="제품명·용도 검색" value="${esc(q)}"></div><span id="pcount" aria-live="polite"></span><button class="btn btn-line btn-sm" id="preset">초기화</button></div><div class="grid g3 products" id="pgrid"></div></div></div>`;
  const draw=()=>{
    const list=YS.PRODUCTS.filter(p=>(!group||p.group===group)&&(p.name+p.desc).toLowerCase().includes(q.toLowerCase()));
    $('#pgrid').innerHTML=list.length?list.map(YS.productCard).join(''):'<p>검색 결과가 없습니다. 검색어를 바꾸거나 초기화해 주세요.</p>';
    $('#pcount').textContent=list.length+'개 제품';
    $$('[data-g]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.g===group));
  };
  $$('[data-g]').forEach(b=>b.addEventListener('click',()=>{group=b.dataset.g;draw()}));
  $('#pq').addEventListener('input',e=>{q=e.target.value;draw()});
  $('#preset').addEventListener('click',()=>{group='';q='';$('#pq').value='';draw()});
  draw();
},
projects(){
  const all=[...YS.FIRE,...YS.HEAT,...YS.SUPPLY], label={fire:'소방시공',heat:'열선시공',supply:'제품납품'};
  let type=['ev','fire','heat','supply'].includes(qs.get('type'))?qs.get('type'):'', q=qs.get('q')||'', year='';
  $('#jq').value=q;
  $('#jyear').innerHTML='<option value="">전체 연도</option>'+[...new Set(all.map(r=>r.year).filter(Boolean))].sort().reverse().map(y=>`<option>${y}</option>`).join('');
  $('#jtabs').innerHTML=[['','전체'],['ev','전기차 화재 대응'],['fire','소방시공'],['heat','열선시공'],['supply','제품납품']].map(t=>`<button aria-pressed="false" data-t="${t[0]}">${t[1]}</button>`).join('');
  const draw=()=>{
    const list=all.filter(r=>(!type||(type==='ev'?r.ev:r.type===type))&&(!year||r.year===year)&&(r.name+r.client+(r.extra||'')).toLowerCase().includes(q.toLowerCase()));
    $('#jcount').textContent='총 '+list.length+'건';
    $('#jtable').innerHTML=list.length?trs(['유형','현장·공사명','발주·시공사','기간·규모','투입자재'],list.map(r=>[`<span class="badge ${r.ev?'red':''}">${r.ev?'전기차':label[r.type]}</span>`,`<b>${esc(r.name)}</b>`,esc(r.client),esc(r.period),esc(r.extra||'-')])):'<p style="padding:24px">조건에 맞는 실적이 없습니다.</p>';
    $$('[data-t]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===type));
  };
  $$('[data-t]').forEach(b=>b.addEventListener('click',()=>{type=b.dataset.t;draw()}));
  $('#jq').addEventListener('input',e=>{q=e.target.value;draw()});
  $('#jyear').addEventListener('change',e=>{year=e.target.value;draw()});
  draw();
},
company(){
  const today=YS.today();let cat='';
  const cats=['',...new Set(YS.CERTS.map(c=>c.cat))];
  $('#certTabs').innerHTML=cats.map(c=>`<button data-c="${c}">${c||'전체'}</button>`).join('');
  const draw=()=>{
    $('#certGrid').innerHTML=YS.CERTS.filter(c=>!cat||c.cat===cat).map(c=>`<div class="card"><span class="badge">${c.cat}</span>${c.end?(c.end<today?' <span class="badge red">표기 기간 만료 · 갱신 확인</span>':' <span class="badge ok">유효기간 내</span>'):''}<h3 style="margin-top:14px;font-size:1.05rem">${c.name}</h3></div>`).join('');
    $$('[data-c]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===cat));
  };
  $$('[data-c]').forEach(b=>b.addEventListener('click',()=>{cat=b.dataset.c;draw()}));draw();
},
global(){ $('#enList').innerHTML=YS.EN_PRODUCTS.map(n=>`<span>${esc(n)}</span>`).join('') },
support(){
  let type='';
  const draw=()=>{const l=YS.notices().filter(n=>(!type||n.type===type)&&(n.title+n.body).toLowerCase().includes($('#nq').value.toLowerCase()));
    $('#newsList').innerHTML=l.length?l.map(noticeRow).join(''):'<p class="row">검색 결과가 없습니다.</p>';
    $$('[data-n]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.n===type))};
  $$('[data-n]').forEach(b=>b.addEventListener('click',()=>{type=b.dataset.n;draw()}));
  $('#nq').addEventListener('input',draw);draw();
  $('#resList').innerHTML=YS.resources().map(resRow).join('');
},
contact(){
  const f=$('#inq'), me=YS.me(), types={quote:'견적',product:'제품 기술',solution:'전기차·솔루션',construction:'시공',global:'해외사업'};
  if(types[qs.get('type')]) f.type.value=types[qs.get('type')];
  if(qs.get('topic')) f.topic.value=qs.get('topic').slice(0,80);
  if(me){f.company.value=me.company;f.person.value=me.name;f.contact.value=me.email}
  f.addEventListener('submit',e=>{
    e.preventDefault();const out=$('#inqMsg');
    const d=Object.fromEntries(new FormData(f));
    const bad=['company','person','contact','message'].find(k=>!d[k].trim());
    if(bad||!f.agree.checked){out.innerHTML=`<p class="msg err">${bad?'필수 항목을 모두 입력해 주세요.':'개인정보 수집·이용에 동의해 주세요.'}</p>`;(bad?f[bad]:f.agree).focus();return}
    const list=YS.load('inquiries',[]);
    const item={id:'Q'+Date.now().toString(36).toUpperCase(),date:YS.today(),status:'접수',owner:me?me.email:'',type:d.type,company:d.company.trim(),person:d.person.trim(),contact:d.contact.trim(),topic:d.topic.trim(),message:d.message.trim()};
    list.unshift(item);
    const ok=YS.save('inquiries',list);
    const mail='mailto:sales@yooksong.com?subject='+encodeURIComponent(`[홈페이지 ${item.type} 문의] ${item.company}`)+'&body='+encodeURIComponent(`회사명: ${item.company}\n담당자: ${item.person}\n연락처: ${item.contact}\n제품·현장: ${item.topic}\n\n${item.message}`);
    out.innerHTML=ok?`<div class="msg ok">문의가 이 브라우저에 기록되었습니다. (접수번호 ${item.id})<br>육송 담당자에게 전달하려면 아래 버튼으로 메일을 보내주세요.<br><a class="btn btn-red btn-sm" style="margin-top:10px" href="${esc(mail)}">메일로 보내기</a></div>`:'<p class="msg err">저장하지 못했습니다. 031-672-0051 또는 sales@yooksong.com으로 연락해 주세요.</p>';
    if(ok)f.reset();
  });
},
login(){
  $('#loginForm').addEventListener('submit',async e=>{e.preventDefault();const f=e.target;
    try{const u=await YS.login(f.email.value,f.password.value);location.href=u.role==='admin'?'admin.html':'mypage.html'}
    catch(err){$('#authMsg').innerHTML=`<p class="msg err">${esc(err.message)}</p>`}});
},
signup(){
  $('#signForm').addEventListener('submit',async e=>{e.preventDefault();const f=e.target,say=m=>$('#authMsg').innerHTML=`<p class="msg err">${esc(m)}</p>`;
    const d=Object.fromEntries(new FormData(f));
    if(!d.name.trim())return say('이름을 입력해 주세요.');
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email))return say('이메일 형식을 확인해 주세요.');
    if(d.password.length<8||!/[A-Za-z]/.test(d.password)||!/\d/.test(d.password))return say('비밀번호는 영문·숫자를 포함해 8자 이상이어야 합니다.');
    if(d.password!==d.password2)return say('비밀번호 확인이 일치하지 않습니다.');
    if(!f.agree.checked)return say('개인정보 수집·이용에 동의해 주세요.');
    try{const u=await YS.signup(d);location.href=u.role==='admin'?'admin.html':'mypage.html'}catch(err){say(err.message)}});
},
mypage(){
  const me=YS.me();if(!me){location.replace('login.html');return}
  const mine=YS.load('inquiries',[]).filter(q=>q.owner===me.email);
  $('#hello').textContent=me.name+'님의 대시보드';
  $('#myKpi').innerHTML=[['내 문의',mine.length],['처리 중',mine.filter(q=>q.status!=='완료').length],['답변 완료',mine.filter(q=>q.status==='완료').length]].map(k=>`<div class="card kpi hl"><span>${k[0]}</span><strong>${k[1]}</strong></div>`).join('');
  $('#myList').innerHTML=mine.length?trs(['접수번호','일자','유형','내용','상태'],mine.map(q=>[esc(q.id),esc(q.date),esc(q.type),esc(q.message.slice(0,60)),`<span class="badge ${q.status==='완료'?'ok':'red'}">${esc(q.status)}</span>`])):'<p style="padding:24px">아직 접수한 문의가 없습니다. <a class="more" href="contact.html">문의하기</a></p>';
}
};
PAGES[page]&&PAGES[page]();
YS.reveal();
/* 해시 위치 보정 */
if(location.hash){const t=document.getElementById(location.hash.slice(1));t&&setTimeout(()=>t.scrollIntoView(),60)}
})();
