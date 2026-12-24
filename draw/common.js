// 학생 화면과 선생님 화면이 함께 쓰는 부분
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),any=a=>a[Math.random()*a.length|0];
const K='#2a1033',O='#ff7a1a',R='#e8303f',Y='#ffc91f',B='#2f6bff',W='#ffffff',G='#22a35a',P='#ff8fb3',N='#8a5a35';
const COLS=[[K,'먹색'],[R,'빨강'],[O,'주황'],[Y,'노랑'],[G,'초록'],[B,'파랑'],[P,'분홍'],[N,'갈색']];
const CARD=['#bfe3ff','#ffe27a','#d9ccff','#ffd3b8','#c9f0dc'];
const s=(c,w,d,f)=>({c,w,d,f});
const D1=[s(O,9,'M130 226L112 262L90 258'),s(O,9,'M175 224L200 250L222 238'),s(K,6,'M150 68C205 70 215 140 205 190C196 236 115 240 105 190C95 140 98 68 150 68Z',1),s(W,3,'M152 118C187 120 190 160 182 195C170 222 132 220 126 195C119 160 120 118 152 118Z',1),s(W,13,'M135 98L136 99'),s(W,13,'M167 98L168 99'),s(K,6,'M137 99L138 100'),s(K,6,'M169 99L170 100'),s(O,4,'M141 110L163 111L152 125Z',1),s(K,12,'M203 142C226 136 240 122 250 106'),s(K,12,'M104 150C82 156 70 172 62 190'),s(B,8,'M222 102L288 88'),s(R,5,'M236 94C236 70 270 66 273 88Z',1),s(K,5,'M18 130L62 129'),s(K,5,'M10 164L46 164'),s(K,5,'M24 200L54 199')];
const midpath=p=>{if(p.length<2)return`M${p[0]}L${p[0][0]+.5} ${p[0][1]}`;let d='M'+p[0];for(let i=1;i<p.length-1;i++)d+=`Q${p[i]} ${(p[i][0]+p[i+1][0])/2} ${(p[i][1]+p[i+1][1])/2}`;return d+'L'+p.at(-1)};
const dd=o=>o.d||midpath(o.p)+(o.f?'Z':'');
const path=(o,h)=>`<path d="${dd(o)}" fill="${o.f?(h?W:o.c):'none'}" stroke="${h?W:o.c}" stroke-width="${o.w+(h?15:0)}" stroke-linecap="round" stroke-linejoin="round"/>`;
// 흰 테두리를 먼저 깔아 그림이 스티커처럼 보이게 한다
const inner=l=>l.map(o=>path(o,1)).join('')+l.map(o=>path(o)).join('');
const pic=(l,bg)=>`<svg viewBox="0 0 300 300" role="img" aria-label="그림"${bg?` style="background:${bg}"`:''}>${inner(l)}</svg>`;

// 그림 한 획은 [색 번호, 굵기, 채움, x, y, x, y, ...] 로 주고받는다. 남이 보낸 값은 숫자로만 받아들인다
const pack=o=>[COLS.findIndex(c=>c[0]==o.c),o.w,o.f?1:0,...o.p.flat().map(Math.round)];
const num=(v,a,b)=>Math.max(a,Math.min(b,+v||0));
const unpack=a=>{if(!Array.isArray(a))a=[];const p=[];for(let i=3;i+1<a.length;i+=2)p.push([num(a[i],0,300),num(a[i+1],0,300)]);if(!p.length)p.push([0,0]);return{c:(COLS[a[0]]||COLS[0])[0],w:num(a[1],2,30),f:a[2]?1:0,p}};
const art=(l,i)=>pic((Array.isArray(l)?l:[]).map(unpack),CARD[Math.abs(i|0)%CARD.length]);
const blankHtml=t=>esc(t).replace(/⟦(.*?)⟧/g,'<b>$1</b>');
const CFG=window.MONSTER||{};
const rpc=async(fn,args={},tries=1)=>{for(let i=0;;i++){const ac=new AbortController(),t=setTimeout(()=>ac.abort(),12000);
 try{const r=await fetch(CFG.url+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:CFG.key,'Content-Type':'application/json'},body:JSON.stringify(args),signal:ac.signal}),x=await r.text();let j=null;try{j=x?JSON.parse(x):null}catch{}
  if(r.ok)return j;if(r.status<500&&r.status!=429)throw Object.assign(new Error(j?.message||'error'),{code:j?.message||'error',final:1});throw new Error('http '+r.status)}
 catch(e){if(e.final||i>=tries)throw e;await new Promise(r=>setTimeout(r,600+Math.random()*800))}finally{clearTimeout(t)}}};
const ERR={none:'없는 입장 코드예요. 코드를 다시 확인해 주세요.',taken:'이미 있는 닉네임이에요. 다른 닉네임으로 해 주세요.',bad_name:'쓸 수 없는 닉네임이에요.',need_tag:'선생님 확인용 번호를 적어 주세요.',full:'자리가 다 찼어요. 선생님께 말씀해 주세요.',slow:'조금만 천천히 보내 주세요.',forbidden:'다시 입장해 주세요.',bad_password:'비밀번호가 맞지 않아요.',started:'게임이 끝난 뒤에 할 수 있어요.',few:'세 명 이상 들어와야 조를 나눌 수 있어요.',already:'비밀번호가 이미 정해져 있어요.',too_big:'그림이 너무 커요. 몇 획을 지워 주세요.',bad_topic:'맞힐 말을 [대괄호]로 묶어 주세요. 두 글자 이상, 세 개까지 돼요.',bad_input:'입력한 내용을 다시 확인해 주세요.'};
let toastT;const toast=m=>{const e=$('toast');e.textContent=m;e.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>e.hidden=true,4000)};
const say=e=>toast(ERR[e?.code]||'연결이 불안정해요. 잠시 뒤 다시 눌러 주세요.');
const busy=async(b,f)=>{if(b?.disabled)return;if(b)b.disabled=true;try{return await f()}catch(e){console.warn(e.message);say(e)}finally{if(b?.isConnected)b.disabled=false}};
