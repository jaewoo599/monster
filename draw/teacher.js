{
const app=$('app');let P='',E='',B=null,T=0,tab='rooms',open={},G=null;try{P=sessionStorage.getItem('draw-pass')||''}catch{}
const keep=()=>{try{sessionStorage.setItem('draw-pass',P)}catch{}};
const adm=(f,a={},n=0)=>rpc('draw_admin_'+f,{p:P,...a},n);
const PH={wait:'시작 전',pick:'제시어 고르는 중',draw:'그리는 중',res:'결과 보는 중',fin:'끝남'};
const sure=(b,f)=>{if(b.dataset.y)return busy(b,f);const t=b.textContent;b.dataset.y=1;b.textContent='한 번 더 누르면 실행돼요';setTimeout(()=>{if(b.isConnected){delete b.dataset.y;b.textContent=t}},3500)};
async function login(){clearTimeout(T);
 if(P){try{return await events()}catch(e){if(e.code!='bad_password')say(e);P='';keep()}}
 let ready=true;try{ready=await rpc('monster_admin_ready',{},2)}catch(e){say(e)}
 app.innerHTML=`<h1>선생님 화면</h1><form id="lf" style="display:grid;gap:12px;max-width:420px"><p>${ready?'몬스터 감정카드 진행자 화면과 같은 비밀번호예요.':'아직 비밀번호가 없어요. 처음 정하는 사람이 관리자가 되니 지금 바로 정해 주세요. 몬스터 감정카드와 함께 쓰는 비밀번호예요.'}</p><label class="l" for="pw">${ready?'비밀번호':'새 비밀번호 (8자 이상)'}</label><input type="password" id="pw" autocomplete="${ready?'current':'new'}-password"><button class="go" id="lb">${ready?'들어가기':'비밀번호 정하기'}</button></form>`;
 $('lf').onsubmit=e=>{e.preventDefault();busy($('lb'),async()=>{const v=$('pw').value;if(!ready){if(v.length<8){toast('여덟 글자 이상으로 정해 주세요.');return}await rpc('monster_admin_setup',{p:v},0);ready=true}P=v;try{await events();keep()}catch(e){P='';throw e}})};
}
async function events(){clearTimeout(T);const l=await adm('events');E='';B=null;
 app.innerHTML=`<h1>선생님 화면</h1><form id="nf" style="display:grid;gap:10px;max-width:460px"><label class="l" for="ti">새 수업 만들기</label><input type="text" id="ti" maxlength="40" placeholder="예: 12월 28일 3교시 미술"><label class="c"><input type="checkbox" id="ask" checked>학생에게 확인용 번호 받기 (선생님만 볼 수 있어요)</label><button class="go" id="nb">만들기</button></form>
 <h2>만든 수업</h2><div class="rooms">${l.map(x=>`<div class="card"><b>${esc(x.title||'제목 없음')}</b><span>${esc(x.code)}, ${+x.n}명, ${new Date(x.created).toLocaleDateString('ko-KR')}</span><button data-o="${esc(x.code)}">열기</button></div>`).join('')||'<p>아직 없어요.</p>'}</div>`;
 $('nf').onsubmit=e=>{e.preventDefault();busy($('nb'),async()=>enter(await adm('create',{title:$('ti').value,ask:$('ask').checked})))};
 app.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>busy(b,()=>enter(b.dataset.o)));
}
const url=()=>location.href.split('#')[0].replace(/[^/]*$/,'')+'#'+E;
async function enter(c){E=c;tab='rooms';open={};B=await adm('board',{e:E});const q=qrcode(0,'M');q.addData(url());q.make();
 app.innerHTML=`<div class="acts"><button id="bk">수업 목록</button></div><h1 style="font-size:34px">${esc(B.event.title||'그림 전달 게임')}</h1><div class="big"><div><p>입장 코드</p><p class="code">${esc(E)}</p><p style="overflow-wrap:anywhere;margin-top:10px">${esc(url())}</p></div><div class="qr">${q.createSvgTag({cellSize:4,margin:2,scalable:true})}</div></div>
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
