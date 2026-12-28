{
const NICK=[['졸린','뛰는','파란','용감한','수상한','배고픈','느긋한','반짝이는','엉뚱한','조용한','동그란','신난','빨간','춤추는','수줍은'],['문어','식빵','고래','콩','다람쥐','만두','선풍기','구름','감자','너구리','양말','호떡','펭귄','단추','달팽이','주전자']];
const nick=()=>{let n;do n=any(NICK[0])+' '+any(NICK[1]);while(n.length>8);return n};
const get=(st,k)=>{try{return JSON.parse(st.getItem(k))}catch{return null}},put=(st,k,v)=>{try{v?st.setItem(k,JSON.stringify(v)):st.removeItem(k)}catch{}};
// 탭마다 다른 참가자가 될 수 있게 세션에 두고, 창을 닫았다 다시 와도 이어 하도록 로컬에도 남긴다
let me=get(sessionStorage,'draw-me'),S=null,D=[],sent=[],undo=[],col=K,wid=8,tool='pen',key='',at=0,left0=0,T=0,gen=0,bad=0,gal=null,mine=0,infoAsk={};
const cred=()=>({e:me.e,p:me.p,t:me.t}),left=()=>S?.left==null?0:Math.max(0,Math.ceil(left0-(performance.now()-at)/1000));
const role=()=>S.drawer==me.p?'그림':S.giver==me.p?'제시어':'맞히기';
const keepMe=v=>{me=v;put(sessionStorage,'draw-me',v);if(v)put(localStorage,'draw-last',v)};
const fresh=()=>{S=null;D=[];sent=[];undo=[];key='';gal=null;mine=0};
function take(d){ // 늦게 도착한 옛 응답은 버린다
 if(!d||!me)return;
 if(d.ph=='lobby'){S=d;return paint()}
 if(S&&S.ph!='lobby'&&S.room==d.room&&d.v<S.v)return;
 const same=S&&S.rk===d.rk&&S.room===d.room;
 if(!same){D=[];sent=[];undo=[];mine=0}
 const old=S||{};S=d.full?{...d,ln:same?old.ln||0:0,lep:same?old.lep??-1:-1}:{...old,...d};
 at=performance.now();left0=+d.left||0;
 const drawing=S.ph=='draw'&&S.drawer==me.p;
 if(d.s&&!(drawing&&mine)){
  if(d.from==0&&d.ep>=S.lep){D=d.s.map(unpack);S.ln=D.length;S.lep=d.ep}
  else if(d.ep==S.lep&&d.from==S.ln){D=[...D,...d.s.map(unpack)];S.ln=D.length}
  if(drawing)sent=[...D]}
 if(drawing)mine=1;
 paint();
}
const args=()=>({...cred(),v:S?.v||0,ve:S?.lep??-1,n:S?.ln||0});
async function poll(){
 clearTimeout(T);if(!me)return;const g=++gen;
 try{const drawing=S?.ph=='draw'&&S.drawer==me.p&&mine;
  if(drawing)await push();else{const d=await rpc('draw_get',args(),0);if(g!=gen)return;take(d)}
  if(bad>2)toast('다시 연결됐어요.');bad=0;
 }catch(e){if(g!=gen)return;if(e.code=='forbidden'){toast('활동이 끝났거나 조에서 나왔어요.');return out()}if(++bad==3)toast('연결이 불안정해요. 계속 다시 시도하고 있어요.')}
 if(g!=gen)return;
 const b=S?.ph=='draw'?1200:S?.ph=='pick'||S?.ph=='res'?1500:S?.ph=='fin'?5000:3000,l=left();
 let w=b*(1+Math.min(bad,4)*.6)+Math.random()*300;if(l>0&&S.ph!='draw')w=Math.min(w,l*1000+300);T=setTimeout(poll,w);
}
let pushing=0,again=0,lt=0;
async function push(){ // 바뀐 획만 보낸다
 if(pushing){again=1;return}pushing=1;
 try{const now=[...D],rk=S.rk;let f=0;while(f<now.length&&f<sent.length&&now[f]===sent[f])f++;
  let d;try{d=await rpc('draw_push',{...cred(),k:rk,f,s:now.slice(f).map(pack),v:S.v},0)}catch(e){if(e.code=='gap'){sent=[];return}if(e.code=='too_big')say(e);throw e}
  if(S?.rk===rk){sent=now}take(d)}finally{pushing=0;if(again){again=0;later()}}
}
const later=()=>{clearTimeout(lt);lt=setTimeout(()=>{if(S?.ph=='draw'&&S.drawer==me?.p)push().catch(()=>{})},250)};
const act=(b,fn,a)=>busy(b,async()=>{gen++;clearTimeout(T);try{take(await rpc(fn,{...cred(),...a},0))}finally{T=setTimeout(poll,900)}});
function out(){gen++;clearTimeout(T);keepMe(null);put(localStorage,'draw-last',null);fresh();home()}
const ppl=()=>`<div class="ppl">${S.people.map(q=>`<div class="${q.id==me.p?'me':''}"><small>${S.ph=='pick'||S.ph=='draw'?(q.id==S.drawer?'그림':q.id==S.giver?'제시어':'맞히기'):q.id==me.p?'나':''}</small><span>${esc(q.name)}</span><span>${+q.pts}점</span></div>`).join('')}</div>`;
const bar=()=>`<div class="bar"><span>${S.r} / ${S.of} 라운드</span><span id="sec"></span></div><div class="clock"><i id="fill"></i></div>`;
const nm=i=>`<b>${esc(S.people.find(q=>q.id==i)?.name||'친구')}</b>`;
const live=()=>`<div class="note"><svg id="live" viewBox="0 0 300 300" style="background:${CARD[S.r%5]}" role="img" aria-label="지금 그려지는 그림"></svg></div>`;
function paint(){
 if(!me)return;$('home').hidden=true;$('play').hidden=false;const v=$('view'),r=S.ph=='lobby'?'':role(),k=[S.ph,S.room,S.game,S.rk,r,S.ph=='pick'?S.word:''].join();
 if(k!=key){key=k;scrollTo(0,0);
  if(S.ph=='lobby'||S.ph=='wait')v.innerHTML=`<h2 style="margin-top:20px">${S.ph=='lobby'?'잘 들어왔어요':S.room+'조가 되었어요'}</h2><p>${S.ph=='lobby'?'모두 모이면 선생님이 조를 무작위로 나눠요. 이 화면을 켜 두세요.':'선생님이 시작하면 바로 게임이 열려요. 이 화면을 켜 두세요.'}</p><div id="wl" style="display:grid;gap:12px"></div><button id="lv">나가기</button>`;
  else if(S.ph=='pick')v.innerHTML=`<div id="pp"></div>${bar()}${r=='제시어'?`<h2>이번 제시어예요</h2><div class="note"><p class="word">${esc(S.word)}</p></div><p>${nm(S.drawer)} 친구에게만 보여요.</p><button class="go" id="snd">알려주기</button><button id="sw"${S.swapped?' disabled':''}>${S.swapped?'이미 한 번 바꿨어요':'다른 제시어로 바꾸기 (한 번)'}</button>`:`<div class="note"><p class="word" style="padding:56px 20px">${r=='그림'?'이번에는 내가 그려요':'이번에는 내가 맞혀요'}</p></div><p style="text-align:center">${nm(S.giver)} 친구가 제시어를 ${r=='그림'?'보내는':'정하는'} 중이에요.</p>`}`;
  else if(S.ph=='draw')v.innerHTML=`<div id="pp"></div>${bar()}`+(r=='그림'?`<div class="note"><p class="word" style="padding:12px 16px">${esc(S.word)}</p></div><div class="note"><svg id="pad" viewBox="0 0 300 300" style="background:${CARD[S.r%5]}" role="img" aria-label="여기에 손가락으로 그리세요"></svg></div>
   <div class="cols">${COLS.map(([c,n])=>`<button data-c="${c}" style="--c:${c}" aria-label="${n}"></button>`).join('')}</div><div class="tools"><button data-t="pen">선</button><button data-t="fill">색칠한 모양</button><button data-t="rub">지우개</button><button data-w="1">굵기 바꾸기</button><button id="undo">되돌리기</button><button id="clear">모두 지우기</button></div><p style="font-size:14px">글자와 숫자는 쓰지 않아요.</p><ul id="feed"></ul>`
   :r=='제시어'?`<p class="blank" id="blank"></p>${live()}<p>제시어: <b>${esc(S.word)}</b></p><div class="tools" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">${S.open.map((_,j)=>`<button data-hint="${j}"></button>`).join('')}</div><ul id="feed"></ul>`
   :`<p class="blank" id="blank"></p>${live()}<form class="row" id="gf"><input type="text" id="gi" maxlength="15" autocomplete="off" enterkeyhint="send" aria-label="답 쓰기" placeholder="빈칸에 들어갈 말"><button id="gb" style="background:var(--deep);color:var(--on)">보내기</button></form><ul id="feed"></ul>`);
  else if(S.ph=='res')v.innerHTML=`<div id="pp"></div><h2>${S.open.every(Boolean)?'맞혔어요!':'시간이 다 됐어요'}</h2>${live()}<div class="note"><p class="word" style="padding:16px">${esc(S.word)}</p></div><p>그린 친구: ${nm(S.drawer)}</p><p id="sec" style="font-weight:600"></p>`;
  else{v.innerHTML=`<div id="pp"></div><h2>우리 조 그림</h2><p id="top"></p><p style="font-weight:600">마음에 드는 명장면을 하나 골라요.</p><div class="gal" id="gal"><p>그림을 불러오는 중이에요.</p></div><p style="font-size:14px">선생님이 다시 시작하면 새 게임이 바로 열려요.</p><button id="lv">나가기</button>`;gal=null;loadGal()}
  bind();
 }
 soft();
}
async function loadGal(){const g=S.game;try{const x=await rpc('draw_gallery',cred(),3);if(S?.ph=='fin'&&S.game==g){gal=x;$('gal').innerHTML=gal.length?gal.map(q=>`<button class="note" data-g="${+q.r}">${q.hid?'<p class="word">가린 그림</p>':art(q.s,q.r)}<span>${esc(q.w)}<br>${esc(q.n)}<br><b data-st="${+q.r}"></b></span></button>`).join(''):'<p>아직 그린 그림이 없어요.</p>';document.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>act(b,'draw_star',{r:+b.dataset.g}));soft()}}catch{if(S?.ph=='fin')T=setTimeout(loadGal,4000)}}
function bind(){
 if($('pad'))pad();
 if($('snd')){$('snd').onclick=()=>act($('snd'),'draw_send',{k:S.rk});$('sw').onclick=()=>act($('sw'),'draw_send',{k:S.rk,swap:true})}
 if($('gf'))$('gf').onsubmit=e=>{e.preventDefault();const x=$('gi').value.trim();if(!x||$('gb').disabled)return;$('gi').value='';act($('gb'),'draw_guess',{k:S.rk,x})};
 document.querySelectorAll('[data-hint]').forEach(b=>b.onclick=()=>act(b,'draw_hint',{k:S.rk,j:+b.dataset.hint+1}));
 if($('lv'))$('lv').onclick=()=>{const b=$('lv');if(!b.dataset.y){b.dataset.y=1;b.textContent='정말 나갈까요?';return}rpc('draw_leave',cred()).catch(()=>{});out()};
}
function clockTick(){if(!S)return;const l=left();
 if($('sec'))$('sec').textContent=S.ph=='res'?(l?l+'초 뒤에 다음으로 넘어가요':'다음으로 넘어가는 중이에요'):l+'초';
 if($('fill'))$('fill').style.width=100*Math.min(1,l/(S.ph=='pick'?20:75))+'%';
 document.querySelectorAll('[data-hint]').forEach(b=>{const j=+b.dataset.hint,w=l-55,off=S.open[j]||S.hint[j]||w>0;if(!off&&b.disabled&&b.dataset.off)b.disabled=false;if(off)b.disabled=true;b.dataset.off=off?1:'';b.textContent=S.open[j]?'맞혔어요':S.hint[j]?'초성 열림':w>0?`${j+1}번째 말 초성 (${w}초 뒤)`:`${j+1}번째 말 초성 열기`})}
function soft(){
 if($('pp'))$('pp').innerHTML=ppl();
 if($('blank'))$('blank').innerHTML=blankHtml(S.blank);
 if($('live'))$('live').innerHTML=inner(D);
 if($('wl'))$('wl').innerHTML=S.ph=='lobby'?`<div class="note"><p class="word">${+S.n}명이 모였어요</p></div>`:S.people.map((q,i)=>`<div class="note word" style="padding:16px;box-shadow:none;background:${CARD[i%5]}">${esc(q.name)}${q.id==me.p?' (나)':''}</div>`).join('');
 if($('feed'))$('feed').innerHTML=S.feed?.length?S.feed.map(m=>`<li class="${m.h?'hit':''}">${esc(m.n)}: ${esc(m.x)}${m.h?' (정답!)':''}</li>`).join(''):'<li>아직 보낸 답이 없어요</li>';
 if($('top')){const m=Math.max(...S.people.map(q=>q.pts));$('top').innerHTML=`가장 많이 모은 닉네임: <b>${S.people.filter(q=>q.pts==m).map(q=>esc(q.name)).join(', ')}</b> (${+m}점)`}
 document.querySelectorAll('[data-g]').forEach(b=>b.setAttribute('aria-pressed',S.star==b.dataset.g));
 document.querySelectorAll('[data-st]').forEach(b=>{const n=S.stars?.[b.dataset.st];b.textContent=n?`명장면 ${+n}표`:''});
 clockTick();
}
function pad(){
 const p=$('pad');let cur=null,id=null,had=false;
 const paint=()=>{p.innerHTML=inner(D);$('undo').disabled=!undo.length;$('clear').disabled=!D.length};
 const ui=()=>{document.querySelectorAll('[data-c]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c==col));document.querySelectorAll('[data-t]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t==tool));document.querySelector('[data-w]').textContent='굵기: '+({4:'얇게',8:'보통',16:'굵게'})[wid]};
 const at=e=>{const r=p.getBoundingClientRect(),q=v=>Math.round(Math.max(0,Math.min(300,v))*10)/10;return[q((e.clientX-r.left)*300/r.width),q((e.clientY-r.top)*300/r.height)]};
 const keep=()=>{undo.push(D.slice());if(undo.length>60)undo.shift()};
 const rub=([x,y])=>{const l=D.filter(o=>!o.p.some((a,i)=>{const b=o.p[i+1]||a,dx=b[0]-a[0],dy=b[1]-a[1],k=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a[0]-k*dx,y-a[1]-k*dy)<o.w/2+8}));if(l.length<D.length){if(!had){keep();had=true}D=l;paint()}};
 p.onpointerdown=e=>{if(id!==null||e.button)return;id=e.pointerId;try{p.setPointerCapture(id)}catch{}had=false;const a=at(e);if(tool=='rub')return rub(a);keep();cur={c:col,w:tool=='fill'?6:wid,p:[a],f:tool=='fill'?1:0};D.push(cur);paint()};
 p.onpointermove=e=>{if(e.pointerId!==id)return;for(const q of(e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e])){const a=at(q);if(!cur)rub(a);else{const l=cur.p.at(-1);if(Math.hypot(a[0]-l[0],a[1]-l[1])>3)cur.p.push(a)}}
  if(cur){const n=D.length;p.children[n-1].setAttribute('d',dd(cur));p.children[2*n-1].setAttribute('d',dd(cur))}};
 p.onpointerup=p.onpointercancel=e=>{if(e.pointerId!==id)return;id=cur=null;paint();later()};
 document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{col=b.dataset.c;if(tool=='rub')tool='pen';ui()});
 document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tool=b.dataset.t;ui()});
 document.querySelector('[data-w]').onclick=()=>{wid={4:8,8:16,16:4}[wid];ui()};
 $('undo').onclick=()=>{if(undo.length)D=undo.pop();paint();later()};$('clear').onclick=()=>{keep();D=[];paint();later()};
 ui();paint();
}

const codeOk=c=>/^[A-HJ-KM-NP-Z2-9]{6}$/.test(c),hashCode=()=>{const c=location.hash.slice(1).toUpperCase();return codeOk(c)?c:''};
async function info(c){if(infoAsk[c])return infoAsk[c];const x=await rpc('draw_info',{e:c},2);if(x.none)throw Object.assign(new Error('none'),{code:'none'});$('tbox').hidden=!x.ask;$('ev').textContent=x.title||'';$('ev').hidden=!x.title;return infoAsk[c]=x}
function home(){$('home').hidden=false;$('play').hidden=true;const h=hashCode();$('cbox').hidden=!!h;if(h)$('code').value=h;if(!$('nick').value)$('nick').value=nick();
 if(h)info(h).catch(e=>{if(e.code=='none')$('cbox').hidden=false;say(e)});
 const l=get(localStorage,'draw-last'),b=$('back');b.hidden=!(l&&(!h||h==l.e));if(!b.hidden){b.textContent=`${l.nick} 닉네임으로 이어서 하기`;b.onclick=()=>{keepMe(l);fresh();poll()}}}
$('scene').innerHTML=`<div class="note">${pic(D1,CARD[0])}</div><span class="bub" style="left:0;top:8%">까마귀?</span><span class="bub" style="right:0;top:52%">배달 기사님</span><span class="bub hit" style="left:8%;bottom:0">펭귄!</span>`;
$('dice').onclick=()=>{$('nick').value=nick()};
$('code').oninput=()=>{const c=$('code').value.trim().toUpperCase();if(codeOk(c))info(c).catch(say)};
$('enter').onsubmit=e=>{e.preventDefault();busy($('in'),async()=>{const c=$('code').value.trim().toUpperCase(),n=$('nick').value.trim()||nick();
 if(!codeOk(c)){toast('입장 코드 여섯 자리를 적어 주세요.');return}const x=await info(c),tag=$('tag').value.trim();if(x.ask&&!tag){toast(ERR.need_tag);$('tag').focus();return}
 const id=[...crypto.getRandomValues(new Uint8Array(12))].map(b=>(b%36).toString(36)).join(''),t=[...crypto.getRandomValues(new Uint8Array(20))].map(b=>b.toString(16).padStart(2,'0')).join('');
 await rpc('draw_join',{e:c,p:id,t,name:n,tag},2);keepMe({e:c,p:id,t,nick:n});fresh();poll()})};
addEventListener('hashchange',()=>{if(!me)home()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&me)poll()});
setInterval(clockTick,500);
if(me&&hashCode()&&hashCode()!=me.e){me=null;put(sessionStorage,'draw-me',null)}
if(me)poll();else home();
}
