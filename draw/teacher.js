{
const app=$('app');let P='',E='',B=null,T=0,tab='rooms',open={},G=null;try{P=sessionStorage.getItem('draw-pass')||''}catch{}
const keep=()=>{try{sessionStorage.setItem('draw-pass',P)}catch{}};
const adm=(f,a={},n=0)=>rpc('draw_admin_'+f,{p:P,...a},n);
const start=()=>{const h=location.hash.slice(1).toUpperCase();return/^[A-HJ-KM-NP-Z2-9]{6}$/.test(h)?enter(h):events()};
const PH={wait:'시작 전',pick:'제시어 고르는 중',draw:'그리는 중',res:'결과 보는 중',fin:'끝남'};
const sure=(b,f)=>{if(b.dataset.y)return busy(b,f);const t=b.textContent;b.dataset.y=1;b.textContent='한 번 더 누르면 실행돼요';setTimeout(()=>{if(b.isConnected){delete b.dataset.y;b.textContent=t}},3500)};
async function login(){clearTimeout(T);
 if(P){try{return await start()}catch(e){if(e.code!='bad_password')say(e);P='';keep()}}
 let ready=true;try{ready=await rpc('monster_admin_ready',{},2)}catch(e){say(e)}
 app.innerHTML=`<h1>선생님 화면</h1><form id="lf" style="display:grid;gap:12px;max-width:420px"><p>${ready?'몬스터 감정카드 진행자 화면과 같은 비밀번호예요.':'아직 비밀번호가 없어요. 처음 정하는 사람이 관리자가 되니 지금 바로 정해 주세요. 몬스터 감정카드와 함께 쓰는 비밀번호예요.'}</p><label class="l" for="pw">${ready?'비밀번호':'새 비밀번호 (8자 이상)'}</label><input type="password" id="pw" autocomplete="${ready?'current':'new'}-password"><button class="go" id="lb">${ready?'들어가기':'비밀번호 정하기'}</button></form>`;
 $('lf').onsubmit=e=>{e.preventDefault();busy($('lb'),async()=>{const v=$('pw').value;if(!ready){if(v.length<8){toast('여덟 글자 이상으로 정해 주세요.');return}await rpc('monster_admin_setup',{p:v},0);ready=true}P=v;try{await start();keep()}catch(e){P='';throw e}})};
}
const setHash=h=>{try{history.replaceState(null,'',location.pathname+location.search+(h?'#'+h:''))}catch{}};
const home=()=>location.href.split('#')[0].replace(/[^/]*$/,'');
const qrSvg=c=>{const q=qrcode(0,'M');q.addData(home()+'#'+c);q.make();return q.createSvgTag({cellSize:4,margin:2,scalable:true})};
// "미술 1반", "미술 2반"처럼 같은 날 같은 이름으로 만든 반을 한 묶음으로 본다
const groups=l=>{const m=new Map();for(const x of l){const n=/^(.*?)\s*(\d+)반$/.exec(x.title),d=new Date(x.created).toLocaleDateString('ko-KR'),k=n?n[1]+'|'+d:x.code;if(!m.has(k))m.set(k,{name:n?n[1]:x.title,date:d,list:[]});m.get(k).list.push({...x,no:n?+n[2]:0})}
 return[...m.values()].map(g=>({...g,list:g.list.sort((a,b)=>a.no-b.no)}))};
async function events(){clearTimeout(T);const l=await adm('events');E='';B=null;setHash('');const gs=groups(l);
 app.innerHTML=`<h1>선생님 화면</h1><form id="nf" style="display:grid;gap:12px;max-width:460px"><h2>새 수업 만들기</h2><div><label class="l" for="ti">수업 이름</label><input type="text" id="ti" maxlength="30" placeholder="예: 12월 28일 미술"></div>
 <div><label class="l" for="cn">반 수</label><div class="row" style="align-items:center"><button type="button" id="cm" aria-label="반 줄이기">−</button><input type="text" id="cn" inputmode="numeric" maxlength="2" value="8" style="text-align:center;flex:0 0 80px;font-size:22px"><button type="button" id="cp" aria-label="반 늘리기">+</button><span>반마다 QR이 따로 나와요</span></div></div>
 <label class="c"><input type="checkbox" id="ask" checked>학생에게 확인용 번호 받기 (선생님만 볼 수 있어요)</label><button class="go" id="nb"></button></form>
 <h2>만든 수업</h2>${gs.map((g,i)=>g.list.length>1?`<section style="display:grid;gap:12px"><div class="acts" style="align-items:center"><h3 style="font-size:24px">${esc(g.name||'제목 없음')}</h3><span>${esc(g.date)}, ${g.list.length}개 반</span><button class="main" data-q="${i}">QR 모두 보기, 인쇄</button><button data-dg="${i}">묶음 모두 삭제</button></div><div class="cls">${g.list.map(x=>`<div class="card"><b style="font:400 24px/1.2 Jua,sans-serif">${x.no}반</b><span>${esc(x.code)}, ${+x.n}명</span><button data-o="${esc(x.code)}">열기</button></div>`).join('')}</div></section>`:`<div class="cls"><div class="card"><b>${esc(g.list[0].title||'제목 없음')}</b><span>${esc(g.list[0].code)}, ${+g.list[0].n}명, ${esc(g.date)}</span><button data-o="${esc(g.list[0].code)}">열기</button></div></div>`).join('')||'<p>아직 없어요.</p>'}`;
 const cnt=()=>Math.max(1,Math.min(20,parseInt($('cn').value)||1)),lab=()=>{$('nb').textContent=cnt()>1?`1반부터 ${cnt()}반까지 만들기`:'수업 한 개 만들기'},set=n=>{$('cn').value=Math.max(1,Math.min(20,n));lab()};lab();
 $('cn').oninput=lab;$('cn').onblur=()=>set(cnt());$('cm').onclick=()=>set(cnt()-1);$('cp').onclick=()=>set(cnt()+1);
 $('nf').onsubmit=e=>{e.preventDefault();busy($('nb'),async()=>{const n=cnt(),t=$('ti').value.trim(),ask=$('ask').checked;if(n==1)return enter(await adm('create',{title:t,ask}));
  const made=[];try{for(let i=1;i<=n;i++){$('nb').textContent=`${i}반 만드는 중`;const title=`${t} ${i}반`.trim();made.push({code:await adm('create',{title,ask}),title,no:i})}}catch(e){if(made.length){toast(`${made.length}개 반만 만들어졌어요. 목록을 확인해 주세요.`);return events()}throw e}finally{if($('nb'))lab()}
  sheet({name:t,list:made})})};
 app.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>busy(b,()=>enter(b.dataset.o)));
 app.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>sheet(gs[b.dataset.q]));
 app.querySelectorAll('[data-dg]').forEach(b=>b.onclick=()=>sure(b,async()=>{for(const x of gs[b.dataset.dg].list)await adm('delete',{e:x.code});toast('삭제했어요.');await events()}));
}
function sheet(g){clearTimeout(T);E='';setHash('');scrollTo(0,0);
 app.innerHTML=`<div class="acts np"><button id="bk">수업 목록</button><button class="main" id="pr">인쇄하기 (반마다 한 장)</button></div><div class="np"><h1 style="font-size:34px">${esc(g.name||'그림 전달 게임')}</h1><p style="margin-top:8px">반마다 QR이 달라요. 각 반 교실에 맞는 QR을 보여주세요.</p></div>
 <div class="qs">${g.list.map(x=>`<section class="qc"><h2>${+x.no}반</h2><p class="nm">${esc(g.name||'그림 전달 게임')}</p><div class="qr">${qrSvg(x.code)}</div><p>입장 코드</p><p class="cd">${esc(x.code)}</p><p class="ad">${esc(home())}</p><button class="np" data-o="${esc(x.code)}">${+x.no}반 진행 화면 열기</button></section>`).join('')}</div>`;
 $('bk').onclick=()=>busy($('bk'),events);$('pr').onclick=()=>print();app.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>busy(b,()=>enter(b.dataset.o)));
}
const url=()=>home()+'#'+E;
async function enter(c){clearTimeout(T);const nb=await adm('board',{e:c});if(nb.none){toast('없는 수업이에요.');return events()}E=c;B=nb;tab='rooms';open={};G=null;setHash(E);scrollTo(0,0);
 app.innerHTML=`<div class="acts"><button id="bk">수업 목록</button></div><h1 style="font-size:34px">${esc(B.event.title||'그림 전달 게임')}</h1><div class="big"><div><p>입장 코드</p><p class="code">${esc(E)}</p><p style="overflow-wrap:anywhere;margin-top:10px">${esc(url())}</p></div><div class="qr">${qrSvg(E)}</div></div>
 <h2 id="cnt" aria-live="polite"></h2><div class="acts"><button class="main" id="mix">조 무작위로 나누기</button><button class="main" id="go">전체 시작</button><button id="stop">전체 끝내기</button></div>
 <div class="acts" id="tabs"><button data-tab="rooms">조별 상황</button><button data-tab="gal">그림 모아 보기</button><button data-tab="top">제시어</button></div><div id="body"></div><div><button id="del">이 수업과 기록 모두 삭제</button></div>`;
 $('bk').onclick=()=>busy($('bk'),events);
 $('mix').onclick=()=>{const f=async()=>{const k=await adm('shuffle',{e:E});toast(k+'개 조로 나눴어요.');await load()};B.event.mixed?sure($('mix'),f):busy($('mix'),f)};
 $('go').onclick=()=>busy($('go'),async()=>{const k=await adm('start',{e:E});toast(k?k+'개 조가 시작했어요.':'시작할 조가 없어요. 먼저 조를 나눠 주세요.');await load()});
 $('stop').onclick=()=>sure($('stop'),async()=>{await adm('stop',{e:E});await load()});
 $('del').onclick=()=>sure($('del'),async()=>{await adm('delete',{e:E});toast('삭제했어요.');await events()});
 document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;show()});show();loop();
}
async function load(){const e=E,b=await adm('board',{e});if(e!=E)return;if(b.none)return events();B=b;for(const r in open)open[r]=await adm('room',{e,rm:+r});if(e==E)draw()}
function loop(){clearTimeout(T);if(!E)return;T=setTimeout(async()=>{if(!document.hidden&&E)try{await load()}catch(e){if(e.code)say(e)}if(E)loop()},3000)}
function show(){document.querySelectorAll('[data-tab]').forEach(b=>{const on=b.dataset.tab==tab;b.style.background=on?'var(--pick)':'';b.style.color=on?'#2a1033':'';b.setAttribute('aria-pressed',on)});$('body').innerHTML='';draw();if(tab=='gal')gallery();if(tab=='top')topics()}
const person=q=>`<li class="${q.on?'':'off'}"><span>${esc(q.name)}${q.tag?` (${esc(q.tag)})`:''}${q.role=='d'?', 그림':q.role=='g'?', 제시어':''}${q.on?'':', 연결 끊김'}</span><span>${q.pts==null?'':+q.pts+'점 '}<button data-rm="${esc(q.id)}">내보내기</button></span></li>`;
function draw(){const all=[...B.lobby,...B.rooms.flatMap(r=>r.people)];$('cnt').textContent=`${all.length}명 입장${B.event.mixed?`, ${B.rooms.filter(r=>r.people.length).length}개 조`:''}`;
 if(tab!='rooms'||document.querySelector('#body [data-y]'))return;
 $('body').innerHTML=`<div class="rooms">${B.lobby.length?`<div class="card"><b>대기실 ${B.lobby.length}명</b><ul>${B.lobby.map(person).join('')}</ul></div>`:''}${B.rooms.map(r=>`<div class="card"><b>${+r.room}조: ${PH[r.ph]}${r.r&&r.ph!='fin'?`, ${+r.r} / ${+r.of} 라운드`:''}</b>${r.word&&r.ph!='wait'&&r.ph!='fin'?`<span>제시어: ${esc(r.word)}${r.left?` (${Math.ceil(r.left)}초)`:''}</span>`:''}<ul>${r.people.map(person).join('')}</ul>${['pick','draw','res'].includes(r.ph)?`<div class="acts"><button data-look="${+r.room}">${open[r.room]?'그림 닫기':'그림과 답 보기'}</button><button data-skip="${+r.room}">다음으로 넘기기</button></div>`:''}${open[r.room]?.s?art(open[r.room].s,r.r)+`<span>${open[r.room].feed.map(m=>esc(m.n)+': '+esc(m.x)).join('<br>')}</span>`:''}</div>`).join('')||(B.lobby.length?'':'<p>학생들이 QR을 찍거나 코드로 들어오면 여기에 보여요.</p>')}</div>`;
 document.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>sure(b,async()=>{await adm('remove',{e:E,id:b.dataset.rm});delete b.dataset.y;await load()}));
 document.querySelectorAll('[data-skip]').forEach(b=>b.onclick=()=>busy(b,async()=>{await adm('skip',{e:E,rm:+b.dataset.skip});await load()}));
 document.querySelectorAll('[data-look]').forEach(b=>b.onclick=()=>busy(b,async()=>{const r=b.dataset.look;if(open[r])delete open[r];else open[r]=await adm('room',{e:E,rm:+r});draw()}));
}
async function gallery(){try{const l=await adm('gallery',{e:E});if(tab!='gal')return;$('body').innerHTML=`<div class="gal">${l.map(q=>`<div class="note"><div class="${q.hid?'off':''}">${art(q.s,q.r)}</div><span>${esc(q.w)}<br>${+q.room}조, ${esc(q.n)}${q.stars?`<br><b>명장면 ${+q.stars}표</b>`:''}</span><span><button data-hide="${+q.id}" data-h="${q.hid?1:''}" style="background:#2a103314;color:#2a1033;font-size:15px;min-height:44px">${q.hid?'다시 보이기':'가리기'}</button></span></div>`).join('')||'<p>아직 그린 그림이 없어요.</p>'}</div>`;
 document.querySelectorAll('[data-hide]').forEach(b=>b.onclick=()=>busy(b,async()=>{await adm('hide',{e:E,i:+b.dataset.hide,h:!b.dataset.h});await gallery()}))}catch(e){say(e)}}
async function topics(){try{const x=await adm('topics',{e:E});if(tab!='top')return;$('body').innerHTML=`<div style="display:grid;gap:12px;max-width:560px"><p>준비된 제시어가 ${+x.base}개 있어요. 직접 추가하면 이 수업에서 먼저 나와요.</p><form id="tf" style="display:grid;gap:8px"><label class="l" for="tx">제시어 추가</label><div class="row"><input type="text" id="tx" maxlength="40" autocomplete="off" placeholder="[급식] 먹으러 뛰는 [펭귄]"><button id="tb">추가</button></div><p style="font-size:14px">학생이 맞힐 말을 대괄호로 묶어 주세요.</p></form>${x.mine.map(t=>`<div class="card" style="grid-template-columns:1fr auto;align-items:center"><span>${esc(t.p)}<br><small>맞힐 말: ${t.k.map(k=>esc(k[0])).join(', ')}</small></span><button data-ut="${+t.id}">빼기</button></div>`).join('')}</div>`;
 $('tf').onsubmit=e=>{e.preventDefault();busy($('tb'),async()=>{await adm('topic',{e:E,x:$('tx').value});await topics();$('tx').focus()})};
 document.querySelectorAll('[data-ut]').forEach(b=>b.onclick=()=>busy(b,async()=>{await adm('untopic',{e:E,i:+b.dataset.ut});await topics()}))}catch(e){say(e)}}
login();
}
