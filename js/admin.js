/* 관리자 대시보드 (화면 데모: 데이터는 이 브라우저에만 저장) */
(function(){
const YS=window.YS,{$,$$,esc}=YS, root=$('#adminRoot'), me=YS.me();
if(!me||me.role!=='admin'){
  root.innerHTML=`<div class="section container formwrap"><p class="eyebrow">Admin</p><h1>관리자 페이지</h1><p class="lead">${me?'관리자 권한이 없는 계정입니다.':'관리자 계정으로 로그인해 주세요.'}</p><p class="cta" style="margin-top:28px"><a class="btn btn-red" href="login.html">로그인</a><a class="btn btn-line" href="index.html">홈으로</a></p></div>`;
  return;
}
const TABS=[['dash','대시보드'],['inq','문의 관리'],['members','회원 관리'],['notices','공지·뉴스'],['products','제품 사진'],['resources','자료실'],['data','데이터 백업']];
root.innerHTML=`<div class="app"><nav class="side-nav" aria-label="관리자 메뉴">${TABS.map(t=>`<button data-tab="${t[0]}">${t[1]}</button>`).join('')}</nav><div class="main-area" id="view"></div></div>`;
const view=$('#view'), STATUS=['접수','처리중','완료'];
const inq=()=>YS.load('inquiries',[]);
const table=(h,rows)=>rows.length?`<div class="tablewrap"><table class="stacktable"><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td data-th="${h[i]}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'<p>등록된 데이터가 없습니다.</p>';
const bars=data=>{const max=Math.max(1,...data.map(d=>d[1]));return `<div class="bars">${data.map(d=>`<div class="bar-row"><span>${esc(d[0])}</span><span class="track"><i style="width:${d[1]/max*100}%"></i></span><b>${d[1]}</b></div>`).join('')}</div>`};
const download=(name,text,type)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
const head=(t,extra='')=>`<div class="toolbar"><h1 style="font-size:1.7rem">${t}</h1><div>${extra}</div></div>`;

const V={
dash(){
  const q=inq(), users=YS.users(), visits=YS.load('visits',{});
  const days=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');return [k.slice(5),visits[k]||0]});
  view.innerHTML=head('대시보드')+`<p class="note">이 화면의 문의·회원·방문 수는 현재 브라우저에 저장된 데이터만 집계합니다. 실제 운영 통계는 서버 연동 후 제공됩니다.</p>
  <div class="grid g4" style="margin-top:16px">${[['전체 문의',q.length],['미처리 문의',q.filter(x=>x.status!=='완료').length],['회원 수',users.length],['게시물',YS.notices().length],['등록 제품',YS.PRODUCTS.length],['제품 사진',Object.keys(YS.load('photos',{})).length],['전기차 대응 실적',YS.FIRE.filter(r=>r.ev).length],['공개 실적 전체',YS.FIRE.length+YS.HEAT.length+YS.SUPPLY.length]].map((k,i)=>`<div class="card kpi ${i<2?'hl':''}"><span>${k[0]}</span><strong>${k[1]}</strong></div>`).join('')}</div>
  <div class="grid g2"><div class="panel-box"><h3>사업 유형별 문의</h3>${bars(['견적','전기차·솔루션','시공','제품 기술','해외사업','기타'].map(t=>[t,q.filter(x=>x.type===t).length]))}</div>
  <div class="panel-box"><h3>처리 현황</h3>${bars(STATUS.map(s=>[s,q.filter(x=>x.status===s).length]))}<h3 style="margin-top:28px">최근 7일 페이지 조회</h3>${bars(days)}</div></div>
  <div class="panel-box"><h3>최근 문의</h3>${table(['일자','유형','회사','상태'],q.slice(0,5).map(x=>[esc(x.date),esc(x.type),esc(x.company),esc(x.status)]))}</div>`;
},
inq(){
  const q=inq();
  view.innerHTML=head('문의 관리','<button class="btn btn-line btn-sm" id="csv">CSV 내려받기</button>')+`<div class="panel-box">${table(['접수','유형','회사·담당자','내용','상태','관리'],q.map(x=>[`${esc(x.date)}<br><small>${esc(x.id)}</small>`,esc(x.type),`${esc(x.company)}<br>${esc(x.person)} · ${esc(x.contact)}`,`<b>${esc(x.topic)}</b><br><span style="white-space:pre-wrap">${esc(x.message)}</span>`,`<select class="input" data-status="${esc(x.id)}" aria-label="처리 상태">${STATUS.map(s=>`<option ${s===x.status?'selected':''}>${s}</option>`).join('')}</select>`,`<button class="btn btn-line btn-sm" data-del="${esc(x.id)}">삭제</button>`]))}</div>`;
  $$('[data-status]').forEach(s=>s.onchange=()=>{const l=inq();l.find(x=>x.id===s.dataset.status).status=s.value;YS.save('inquiries',l)});
  $$('[data-del]').forEach(b=>b.onclick=()=>{if(confirm('이 문의를 삭제할까요?')){YS.save('inquiries',inq().filter(x=>x.id!==b.dataset.del));V.inq()}});
  $('#csv').onclick=()=>{const cell=v=>{v=String(v??'');if(/^[=+\-@\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
    const rows=[['접수번호','일자','상태','유형','회사','담당자','연락처','제품·현장','내용'],...q.map(x=>[x.id,x.date,x.status,x.type,x.company,x.person,x.contact,x.topic,x.message])];
    download('yooksong_inquiries.csv','\ufeff'+rows.map(r=>r.map(cell).join(',')).join('\r\n'),'text/csv')};
},
members(){
  const u=YS.users();
  view.innerHTML=head('회원 관리')+`<div class="panel-box">${table(['가입일','이름','회사','이메일','권한','관리'],u.map((x,i)=>[esc(x.created),esc(x.name),esc(x.company),esc(x.email),x.email===me.email?'<span class="badge red">관리자 (본인)</span>':`<select class="input" data-role="${i}" aria-label="권한"><option value="member" ${x.role==='member'?'selected':''}>일반회원</option><option value="admin" ${x.role==='admin'?'selected':''}>관리자</option></select>`,x.email===me.email?'-':`<button class="btn btn-line btn-sm" data-rm="${i}">삭제</button>`]))}</div>`;
  $$('[data-role]').forEach(s=>s.onchange=()=>{u[s.dataset.role].role=s.value;YS.save('users',u)});
  $$('[data-rm]').forEach(b=>b.onclick=()=>{if(confirm('이 회원을 삭제할까요?')){u.splice(+b.dataset.rm,1);YS.save('users',u);V.members()}});
},
notices(){
  const l=YS.notices();
  view.innerHTML=head('공지·뉴스')+`<form class="panel-box form" id="nf"><div class="field"><label for="nt">유형</label><select id="nt" name="type"><option>공지</option><option>뉴스</option></select></div><div class="field"><label for="nd">날짜</label><input id="nd" name="date" type="date" value="${YS.today()}" required></div><div class="field full"><label for="ntt">제목</label><input id="ntt" name="title" required maxlength="100"></div><div class="field full"><label for="nb">내용 (선택)</label><textarea id="nb" name="body"></textarea></div><div class="full"><button class="btn btn-red">게시하기</button></div></form>
  <div class="panel-box">${table(['날짜','유형','제목','관리'],l.map(n=>[esc(n.date),esc(n.type),esc(n.title),`<button class="btn btn-line btn-sm" data-del="${esc(n.id)}">삭제</button>`]))}</div>`;
  $('#nf').onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));if(!d.title.trim())return;YS.save('notices',[{id:'n'+Date.now(),...d},...l]);V.notices()};
  $$('[data-del]').forEach(b=>b.onclick=()=>{if(confirm('게시물을 삭제할까요?')){YS.save('notices',l.filter(n=>n.id!==b.dataset.del));V.notices()}});
},
products(){
  view.innerHTML=head('제품 사진 등록')+`<p class="note">승인된 실제 제품 사진만 등록해 주세요. 사진은 자동 축소되어 이 브라우저에 저장됩니다.</p><div class="grid g4 products" style="margin-top:16px">${YS.PRODUCTS.map(p=>`<div class="card pcard"><div class="ph">${YS.media(p)}</div><div class="body"><h3>${p.name}</h3><label class="btn btn-line btn-sm" style="margin-top:10px">사진 선택<input class="sr" type="file" accept="image/png,image/jpeg,image/webp" data-up="${p.id}"></label>${YS.photo(p.id)?` <button class="btn btn-sm" data-clear="${p.id}">삭제</button>`:''}</div></div>`).join('')}</div>`;
  $$('[data-up]').forEach(i=>i.onchange=()=>{const file=i.files[0];if(!file)return;const img=new Image(),url=URL.createObjectURL(file);
    img.onload=()=>{const k=Math.min(1,800/img.width),c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);
      const all=YS.load('photos',{});all[i.dataset.up]=c.toDataURL('image/jpeg',.82);if(!YS.save('photos',all))alert('브라우저 저장 공간이 부족합니다.');V.products()};
    img.onerror=()=>alert('이미지를 읽을 수 없습니다.');img.src=url});
  $$('[data-clear]').forEach(b=>b.onclick=()=>{const all=YS.load('photos',{});delete all[b.dataset.clear];YS.save('photos',all);V.products()});
},
resources(){
  const l=YS.resources();
  view.innerHTML=head('자료실')+`<form class="panel-box form" id="rf"><div class="field"><label for="rt">분류</label><select id="rt" name="type"><option>카탈로그</option><option>자재승인원</option><option>형식승인</option><option>검사결과</option><option>기술자료</option></select></div><div class="field"><label for="rn">자료명</label><input id="rn" name="title" required></div><div class="field full"><label for="ru">다운로드 주소 (https://)</label><input id="ru" name="url" type="url" required pattern="https?://.*"></div><div class="full"><button class="btn btn-red">자료 추가</button></div></form>
  <div class="panel-box">${table(['분류','자료명','관리'],l.map((r,i)=>[esc(r.type),esc(r.title),`<button class="btn btn-line btn-sm" data-del="${i}">삭제</button>`]))}</div>`;
  $('#rf').onsubmit=e=>{e.preventDefault();YS.save('resources',[Object.fromEntries(new FormData(e.target)),...l]);V.resources()};
  $$('[data-del]').forEach(b=>b.onclick=()=>{if(confirm('자료를 삭제할까요?')){l.splice(+b.dataset.del,1);YS.save('resources',l);V.resources()}});
},
data(){
  view.innerHTML=head('데이터 백업')+`<div class="panel-box"><p>문의·공지·자료·제품 사진을 JSON 파일로 저장합니다. 비밀번호 정보는 포함하지 않습니다.</p><p class="cta" style="margin-top:16px"><button class="btn btn-red" id="exp">백업 내려받기</button><label class="btn btn-line">백업 불러오기<input class="sr" type="file" accept=".json,application/json" id="imp"></label></p></div>`;
  $('#exp').onclick=()=>download('yooksong_backup_'+YS.today()+'.json',JSON.stringify({inquiries:inq(),notices:YS.notices(),resources:YS.resources(),photos:YS.load('photos',{})}),'application/json');
  $('#imp').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());['inquiries','notices','resources'].forEach(k=>Array.isArray(d[k])&&YS.save(k,d[k]));if(d.photos&&typeof d.photos==='object')YS.save('photos',d.photos);alert('불러왔습니다.')}catch(x){alert('올바른 백업 파일이 아닙니다.')}};
}
};
const go=t=>{$$('[data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===t));V[t]()};
$$('[data-tab]').forEach(b=>b.onclick=()=>go(b.dataset.tab));
go('dash');
})();
