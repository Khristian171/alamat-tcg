/* Alamat TCG - game engine: state, turns, combat, spells, triggers and the AI. No DOM code except through render(). */
const $=id=>document.getElementById(id),rnd=n=>Math.floor(Math.random()*n),sl=async ms=>{await new Promise(r=>setTimeout(r,ms*SPD));while(paused)await new Promise(r=>setTimeout(r,150))};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const MAXAL=10; /* highest Alay a player can reach */
const PHN={al:"Alay",sum:"Mantala at Pagtawag",atk:"Atake"}; /* phase names: rename here */
const HV=typeof matchMedia!=="undefined"&&matchMedia("(hover:hover)").matches;
const KAL=5; /* Kalasag per player: tune here */
let dg=null,dgEnd=0,lp=0,zt=0,tz,G,sel=null,pend=null,busy=false,uid=0,SPD=1,HUMAN=[true,false],resolver=null,paused=false,GID=0;
const mk=k=>({...CARDS[k],k,id:++uid,dm:0,tmp:0,th:0,eq:[],sick:true,att:false});
const nm=i=>i?"Opponent":"You",log=s=>{G.log.unshift(s);G.log.length=Math.min(G.log.length,40)};
const pers=c=>G.day?c.d:c.ni;
function eff(c){const p=pers(c)||{},pa=(c.ign&&(p.a||0)<0)?0:(p.a||0);let a=c.a+pa+c.tmp,h=c.h+(p.h||0)+c.th,ph=p.ph||c.ph||0,sa=p.sa||c.sa||0,nt=!!p.nt;const sk=new Set([...c.s,...(p.s||[]),...(c.ts||[])]);
 for(const q of c.eq){const z=(G.day?q.d:q.n)||{};a+=q.a+(z.a||0);h+=q.h+(z.h||0);(z.s||[]).forEach(s=>sk.add(s));(q.s||[]).forEach(s=>sk.add(s));ph=Math.max(ph,z.ph||0);if(z.nt)nt=true}
 const ix=G.P.findIndex(P=>P.f.includes(c));if(ix>=0&&!G.day&&sk.has("Sinag")&&G.P[1-ix].f.some(x=>x.k==="laho"))a-=1;
 if(c.ns>0){sk.clear();ph=0;sa=0}
 if(ix>=0){const my=G.P[ix],L=G.lugar;
  if(my.f.some(x=>x.k==="anitolakas")){if(G.day){if(sk.has("Panangga"))a+=1}else a+=1}
  if(L&&L.owner===ix){const k=L.c.k;
   if(k==="banahaw"&&!G.day)a+=1;
   if(k==="gubatdiwata"&&sk.has("Sinag")){if(G.day)a+=1;else if(!c.ign&&(p.a||0)<0)a-=p.a}
   if(k==="punso"&&G.day&&sk.has("Panangga"))h+=1}}
 return{a:Math.max(0,a),h,sk,ph,sa,nt}}
const left=c=>eff(c).h-c.dm,cost=c=>Math.max(0,(c.fx==="wasak"?(G.day?6:4):c.c)+(c.cpt>0?1:0)-(c.cd||0)+((c.t==="O"&&G.lugar&&G.lugar.c.k==="ilog"&&!G.day&&G.P[1-G.lugar.owner].hand.includes(c))?1:0));
function newGame(o={}){uid=0;sel=pend=null;busy=false;paused=false;if(!o.idle&&typeof clearSave==="function")clearSave();G={id:++GID,began:false,idle:!!o.idle,t:0,first:0,round:1,day:true,lugar:null,dn:1,ph:"al",left:2,over:false,log:[],
 P:[0,1].map(()=>({hp:20,kal:[],hand:[],deck:[],f:[],max:0,al:0,dis:[]}))};
 for(const[i,p]of G.P.entries()){p.deck=shuffle(deckKeys(i).map(mk));p.kal=p.deck.splice(0,KAL);p.hand=p.deck.splice(0,5)}
 G.first=G.t=rnd(2);
 log(`Coin toss: ${G.first?"the opponent goes":"you go"} first. Each turn: ${PHN.al}, then ${PHN.sum}, then ${PHN.atk}. Max 6 Nilalang in play.`);
 render();
 if(o.idle){G.over=true;return}
 if(HUMAN.some(Boolean)){$("md").hidden=false;$("md").innerHTML=`<div><h2>Coin toss</h2><p>${G.first?"Tails: the opponent goes first.":"Heads: you go first."}</p><button onclick="begin()">Start</button></div>`}else begin()}
function begin(){G.began=true;$("md").hidden=true;startTurn(G.t);render();if(HUMAN[G.t]===false)runAI(G.t)}
function draw(i){const p=G.P[i];if(p.deck.length)p.hand.push(p.deck.pop());else{G.over=true;log(nm(i)+" cannot draw.");end(1-i)}}
function startTurn(i){const p=G.P[i];p.f.forEach(c=>{c.sick=false;c.att=false;c.sau=false});{const L=G.lugar;if(L&&L.owner===i&&L.c.k==="banahaw"&&G.day){p.f.forEach(c=>c.dm=Math.max(0,c.dm-1));log("Bundok Banahaw restores 1 HP to each of "+nm(i)+" Nilalang.")}}G.ph="al";log(`${nm(i)} start turn ${G.round}: ${PHN.al} phase.`)}
function collect(i){const p=G.P[i];p.max=Math.min(MAXAL,p.max+1);p.al=p.max;if(!(i===G.first&&G.round===1))draw(i);G.ph="sum";log(`${nm(i)} gather Alay (${p.al}/${p.max}). Now ${PHN.sum}.`)}
function setDay(v){if(G.day!==v){if(v)G.dn=(G.dn||1)+1;G.day=v;log(v?"Araw: it is Day.":"Gabi: it is Night.");for(const p of G.P)p.f.forEach(c=>{const m=eff(c).h;if(c.dm>=m)c.dm=m-1})}G.left=2}
function canAtk(c){const e=eff(c);return!c.att&&!(c.nx>0)&&(!c.sick||e.sk.has("Mabilis"))&&e.a>0&&(!G.day||e.sk.has("Sinag")||e.sk.has("Walang-Takot"))}
const PANANGGA_ONLY=false; /* true = only Panangga creatures may defend, at Day AND Night */
function canBlock(b,a){const e=eff(b);return!(b.nb>0)&&((!G.day&&!PANANGGA_ONLY)||e.sk.has("Panangga"))&&(!eff(a).sk.has("Lipad")||e.sk.has("Lipad"))}
function dmg(c,x){let d=Math.max(0,x-(eff(c).sk.has("Tibay")?1:0));{const o=own(c);if(!G.day&&o>=0&&G.P[o].f.some(x=>x.k==="anitoproteksyon"))d=Math.max(0,d-1)}if(c.sh>0){const s=Math.min(c.sh,d);c.sh-=s;d-=s}c.dm+=d}
function sweep(){let again=true;while(again){again=false;for(const[i,p]of G.P.entries()){const dead=p.f.filter(c=>left(c)<=0);
 for(const c of dead){p.f=p.f.filter(x=>x!==c);p.dis.push(c);log(c.n+" is destroyed.");again=true;const t=TR[c.k],f=t&&t.die&&(t.die[G.day?"d":"n"]||t.die.a);if(f)f(c,i);for(const x of p.f){const y=TR[x.k],g=y&&y.fdie&&(y.fdie[G.day?"d":"n"]||y.fdie.a);if(g)g(x,i,c)}}}}}
function end(w){G.over=true;busy=false;if(!G.tut&&typeof clearSave==="function")clearSave();render();$("md").hidden=false;$("md").innerHTML=`<div><h2>${w===0?"You win!":"You lose"}</h2><button onclick="newGame()">Play again</button><button onclick="dbOpen()">Deck builder</button><button onclick="mmOpen('main')">Main menu</button></div>`}
function hitK(j,atk){const d=G.P[j];if(d.kal.length){const c=d.kal.splice(rnd(d.kal.length),1)[0];d.hand.push(c);log(`${nm(j)}: a Kalasag breaks${j===0?" ("+c.n+" to Kamay)":""}.`)}
 else{let a=atk;if(G.day&&d.f.some(x=>x.k==="anitoproteksyon"))a=Math.max(0,a-1);if(d.sh>0){const s=Math.min(d.sh,a);d.sh-=s;a-=s}d.hp-=a;log(`${nm(j)} take ${a} damage (${Math.max(0,d.hp)} HP left).`);if(d.hp<=0)end(1-j)}}
async function doAttack(i,c,t){const gid=G.id,j=1-i,d=G.P[j];c.att=true;
 if(!t){const T=targets(i,c);if(!T.k)t=T.f[0]}
 log(t?`${nm(i)}: ${c.n} attacks ${t.n}.`:`${nm(i)}: ${c.n} attacks the Katalonan (ATK ${eff(c).a}).`);
 hook(c,"atk",t||null);sweep();
 const alive=()=>G.P[i].f.includes(c)&&(!t||d.f.includes(t));
 if(t&&alive()){hook(t,"hit",c);const L=G.lugar;if(L&&L.c.k==="punso"&&!G.day&&L.owner===j){dmg(c,1);log(`Punso ng Nuno: ${c.n} takes 1 damage.`)}sweep()}
 if(!alive()){log("The attack fizzles.");sel=null;render();return}
 if(t){const gd=d.f.filter(b=>b!==t&&eff(b).sk.has("Panangga")&&canBlock(b,c));let g=null;
  if(gd.length)g=HUMAN[j]?await askBlock(c,gd,t):aiGuard(j,c,t,gd);
  if(G.id!==gid)return;
  if(g){log(`${g.n} (Panangga) defends ${t.n}.`);hook(g,"blk",c);fight(c,g)}else fight(c,t)}
 else{const bl=d.f.filter(b=>canBlock(b,c));let b=null;if(bl.length)b=HUMAN[j]?await askBlock(c,bl):aiBlock(j,c,bl);
  if(G.id!==gid)return;
  if(b){log(b.n+" defends.");hook(b,"blk",c);fight(c,b)}else hitK(j,eff(c).a)}
 sweep();sel=null;render()}
function targets(i,c){const o=G.P[1-i],ea=eff(c),reach=x=>!eff(x).sk.has("Lipad")||ea.sk.has("Lipad");
 const ham=ea.sk.has("Lipad")?[]:o.f.filter(x=>eff(x).sk.has("Hamon")&&reach(x));
 return ham.length?{k:false,f:ham}:{k:true,f:o.f.filter(reach)}}
function fight(a,b){const x=eff(a).a,y=eff(b).a;dmg(b,x);dmg(a,y);
 if(x>0)hook(a,"dmg",b);if(y>0)hook(b,"dmg",a);
 if(left(b)<=0)hook(a,"kill",b);if(left(a)<=0)hook(b,"kill",a)}
function askBlock(a,bl,t){return new Promise(r=>{resolver=r;$("md").hidden=false;
 $("md").innerHTML=`<div><p>${PHN.atk}: ${t?`${a.n} (ATK ${eff(a).a}) attacks your ${t.n}. Defend it with a Panangga creature?`:`${a.n} attacks with ${eff(a).a} ATK. Defend${G.day||PANANGGA_ONLY?" with a Panangga creature":""}?`}</p>${bl.map(b=>`<button onclick="ans(${b.id})">${b.n} (${eff(b).a}/${left(b)})</button>`).join("")}<br><button onclick="ans(0)">No block</button></div>`})}
function ans(id){$("md").hidden=true;const b=G.P[0].f.find(x=>x.id===id)||null;const r=resolver;resolver=null;r(b)}
function aiGuard(j,a,t,gd){const ea=eff(a).a,dies=ea-(eff(t).sk.has("Tibay")?1:0)>=left(t);let best=null,bs=0;
 for(const b of gd){const surv=ea-(eff(b).sk.has("Tibay")?1:0)<left(b),kill=eff(b).a-(eff(a).sk.has("Tibay")?1:0)>=left(a);
  const s=kill&&surv?3:surv&&dies?2.5:kill&&dies?1.5:kill?1:0;if(s>bs){bs=s;best=b}}return best}
function aiBlock(j,a,bl){const ea=eff(a).a;let best=null,bs=0;for(const b of bl){const surv=ea-(eff(b).sk.has("Tibay")?1:0)<left(b),kill=eff(b).a-(eff(a).sk.has("Tibay")?1:0)>=left(a);
 const s=kill&&surv?3:surv?2:kill?1.5:(G.P[j].kal.length===0&&G.P[j].hp<=ea?1:0);if(s>bs){bs=s;best=b}}return best}
function pay(i,c){const p=G.P[i];p.al-=cost(c);p.hand=p.hand.filter(x=>x!==c)}
function playN(i,c,ep,victim){const p=G.P[i],e=c.e,sac=ep===true&&e&&e.k==="sac";if(cost(c)>p.al||p.f.length-(sac?1:0)>=6)return false;pay(i,c);delete c.cd;c.cpt=0;
 if(ep===undefined){if(e&&HUMAN[i]&&canEmp(i,e)&&confirm(`Empower ${c.n}? Cost: ${e.x}.`))emp(i,c,e)}else if(ep===true&&e)emp(i,c,e,victim);
 p.f.push(c);c.sick=true;log(`${nm(i)} play ${c.n}.`);hook(c,"ent");{const L=G.lugar;if(L&&L.owner===i&&L.c.k==="ilog"&&G.day){p.hp=Math.min(20,p.hp+1);log("Ilog ng mga Engkanto restores 1 HP to "+nm(i)+" Katalonan.")}}return true}
function canEmp(i,e){const p=G.P[i];return e.k==="alay"?p.al>=3:e.k==="hp"?p.hp>3:e.k==="kal"?p.kal.length>0:e.k==="disc"?p.hand.length>1:p.f.length>0}
function canEmpPre(i,c,e){const p=G.P[i];return e.k==="alay"?p.al-cost(c)>=3:e.k==="hp"?p.hp>3:e.k==="kal"?p.kal.length>0:e.k==="disc"?p.hand.length>1:p.f.length>0}
function emp(i,c,e,victim){const p=G.P[i];if(e.k==="hp")p.hp-=3;
 else if(e.k==="alay")p.al-=3;
 else if(e.k==="kal")p.hand.push(p.kal.pop());
 else if(e.k==="disc"){const d=p.hand.filter(x=>x!==c).sort((a,b)=>a.c-b.c)[0];p.hand=p.hand.filter(x=>x!==d);p.dis.push(d)}
 else{const v=victim||p.f.slice().sort((a,b)=>eff(a).a+left(a)-eff(b).a-left(b))[0];v.dm=999;sweep()}
 c.a+=e.a;c.h+=e.h;log(`${c.n} is empowered.`)}
const ty=c=>c.t==="A"?"ally":({lakas:"ally",pagh:"any",apoy:"foe",wasak:"foe",proteksyon:"any",bilis:"ally",hangin:"cr",lupa:"ally",liwanag:"ally",dilim:"foe",pagpapala:"ally",pagpapahina:"foe",pagpigil:"foe",pagpapalakas:"ally",paglipat:"mv1",pagpapatawag:"sh"})[c.fx]||"none";
function okT(pd,i,c){const t=pd.ty;return t==="sac"?i===0:t==="ally"||t==="any"?i===0&&!(pd.c&&pd.c.t==="A"&&c.eq.length>0):t==="foe"?i===1&&!eff(c).nt:t==="cr"?i===0||!eff(c).nt:t==="mv1"?i===0&&c.dm>0:t==="mv2"?c!==pd.src&&(i===0||!eff(c).nt):t==="salin"?i===0&&c!==pd.sal:false}
function fizz(i,c){const p=G.P[i],o=G.P[1-i],t=ty(c),vis=o.f.filter(x=>!eff(x).nt);
 if(c.t==="A"&&!p.f.some(x=>!x.eq.length))return p.f.length?"All your Nilalang already have an Anting-anting.":"You have no Nilalang.";
 if(c.fx==="pagbawi")return p.dis.some(x=>x.t==="N")?"":"You have no Nilalang in your discard pile.";
 if(t==="sh"){const l=G.day?4:3;return p.f.length<6&&p.hand.some(x=>x.t==="N"&&x.c<=l)?"":`No Nilalang with Alay cost ${l} or less in your Kamay (or your field is full).`}
 if(t==="mv1")return p.f.some(x=>x.dm>0)&&p.f.length+vis.length>1?"":"None of your Nilalang is damaged, or there is no other Nilalang to move it to.";
 if(t==="foe"&&!vis.length)return"No enemy Nilalang can be targeted.";
 if(t==="cr"&&!p.f.length&&!vis.length)return"No Nilalang can be targeted.";
 if(t==="ally"&&!p.f.length)return"You have no Nilalang.";
 return""}
function reset(c){const b=CARDS[c.k];Object.assign(c,{a:b.a,h:b.h,dm:0,tmp:0,th:0,eq:[],sick:true,att:false,nx:0,nb:0,ns:0,sh:0,ts:[],ign:false,sau:false})}
function bounce(i,t){const k=own(t);if(k<0)return;const o=G.P[k];
 if(!G.day){dmg(t,1);if(left(t)<=0){log(`${t.n} is destroyed by the wind.`);return}}
 o.f=o.f.filter(x=>x!==t);reset(t);if(G.day)t.cpt=(k===G.t)?2:1;o.hand.push(t);log(`${t.n} returns to ${nm(k)} Kamay.`)}
function summon(i,c){const p=G.P[i];p.hand=p.hand.filter(x=>x!==c);p.f.push(c);c.sick=G.day;delete c.cd;c.cpt=0;log(`${nm(i)} put ${c.n} into play for free.`);hook(c,"ent")}
function cast(i,c,t,u){const p=G.P[i];if(cost(c)>p.al)return false;pay(i,c);if(t&&t.id!==undefined&&G.P[1-i].f.includes(t))t=retarget(i,t,"orasyon");if(u&&G.P[1-i].f.includes(u))u=retarget(i,u,"orasyon");
 if(c.t==="L"){const o=G.lugar;if(o)G.P[o.owner].dis.push(o.c);G.lugar={c,owner:i};log(`${nm(i)} play ${c.n} (Sagradong Lugar).`)}
 else if(c.t==="A")t.eq.push({...c.q});
 else{const f=c.fx;log(`${nm(i)} cast ${c.n}.`);
  if(f==="lakas"){t.tmp+=G.day?2:3;if(G.day)t.th+=1}
  else if(f==="pagh"){const n=G.day?4:3;if(t.kat!==undefined)G.P[t.kat].hp=Math.min(20,G.P[t.kat].hp+n);else t.dm=Math.max(0,t.dm-n)}
  else if(f==="apoy")dmg(t,G.day?3:4);
  else if(f==="wasak")t.dm=999;
  else if(f==="umaga"){if(G.day)draw(i);else setDay(true)}
  else if(f==="gabi"){if(!G.day)draw(i);else setDay(false)}
  else if(f==="proteksyon"){const n=G.day?4:3;if(t.kat!==undefined)G.P[t.kat].sh=(G.P[t.kat].sh||0)+n;else t.sh=(t.sh||0)+n}
  else if(f==="bilis"){(t.ts=t.ts||[]).push("Mabilis");if(G.day)draw(i);else t.tmp+=1}
  else if(f==="hangin")bounce(i,t);
  else if(f==="tubig"){const n=G.day?3:2;p.f.forEach(x=>x.dm=Math.max(0,x.dm-n));if(!G.day)draw(i)}
  else if(f==="lupa"){t.h+=G.day?4:3;if(!G.day)(t.ts=t.ts||[]).push("Tibay")}
  else if(f==="liwanag"){t.dm=Math.max(0,t.dm-2);if(G.day)t.tmp+=2;else if(eff(t).sk.has("Sinag"))t.ign=true}
  else if(f==="dilim")t.tmp-=G.day?1:3;
  else if(f==="pagpapala"){t.a+=G.day?1:2;t.h+=G.day?2:1}
  else if(f==="pagpapahina"){t.a=Math.max(0,t.a-(G.day?1:2));t.h-=G.day?2:1}
  else if(f==="pagpigil"){t.nx=1;if(G.day)t.nb=1;else t.ns=1}
  else if(f==="pagpapalakas"){t.a+=G.day?2:3;if(G.day)t.h+=1}
  else if(f==="pagbawi"){const r=p.dis.filter(x=>x.t==="N").sort((a,b)=>b.c-a.c)[0];if(r){p.dis=p.dis.filter(x=>x!==r);reset(r);if(G.day)r.cd=1;p.hand.push(r);log(`${r.n} returns to ${nm(i)} Kamay.`)}if(!G.day)p.hp=Math.min(20,p.hp+2)}
  else if(f==="paglipat"){const m=Math.min(G.day?3:2,t.dm);t.dm-=m;u.dm+=m+(G.day?0:1);log(`${m} damage moves from ${t.n} to ${u.n}.`)}
  else if(f==="pagpapatawag")summon(i,t)}
 if(c.t==="O")p.dis.push(c);sweep();return true}
function endTurn(i){const p=G.P[i];p.f.forEach(c=>{if(c.nx>0)c.nx--;if(c.nb>0)c.nb--;if(c.ns>0)c.ns--});p.hand.forEach(c=>{if(c.cpt>0)c.cpt--});
 const w=p.f.filter(c=>eff(c).ph>0).reduce((m,c)=>Math.max(m,eff(c).ph),0);
 if(w){const t=p.f.filter(c=>c.dm>0).sort((a,b)=>b.dm-a.dm)[0];if(t){t.dm=Math.max(0,t.dm-w);log(`Paghilom heals ${t.n}.`)}else if(p.hp<20){p.hp=Math.min(20,p.hp+w);log(`Paghilom heals ${nm(i)}.`)}}
 for(const q of G.P){q.sh=0;q.f.forEach(c=>{c.tmp=0;c.th=0;c.sh=0;c.ts=[];c.ign=false;const m=eff(c).h;if(c.dm>=m)c.dm=m-1})}
 if(i!==G.first){G.left--;G.round++;if(G.left<=0)setDay(!G.day)}
 G.t=1-i;startTurn(G.t);render();if(HUMAN[G.t]===false)runAI(G.t)}
async function runAI(i){const gid=G.id;busy=true;render();await sl(700);if(G.id!==gid)return;const p=G.P[i],o=G.P[1-i];collect(i);render();await sl(500);if(G.id!==gid)return;
 for(let n=0;n<10&&!G.over;n++){if(G.id!==gid)return;let did=false;
  for(const c of p.hand.filter(c=>cost(c)<=p.al).sort((a,b)=>cost(b)-cost(a))){if(aiPlay(i,c)){did=true;break}}
  if(!did)break;sel=null;render();await sl(650)}
 for(const c of p.f){if(eff(c).sa&&!c.sau){const tg=p.f.filter(x=>x!==c&&canAtk(x)).sort((a,b)=>eff(b).a-eff(a).a)[0];if(tg)useSal(i,c,tg)}}
 G.ph="atk";log(`${nm(i)} enter ${PHN.atk}.`);render();await sl(500);if(G.id!==gid)return;
 for(const c of [...p.f]){if(G.over||G.id!==gid)break;if(!p.f.includes(c)||!canAtk(c))continue;
  const T=targets(i,c);let bt=null,bv=-1;for(const t of T.f){const ke=eff(c).a-(eff(t).sk.has("Tibay")?1:0)>=left(t),sv=eff(t).a-(eff(c).sk.has("Tibay")?1:0)<left(c);if(ke&&sv&&eff(t).a+left(t)>bv){bv=eff(t).a+left(t);bt=t}}
  const bl=o.f.filter(b=>canBlock(b,c)),mx=Math.max(0,...bl.map(b=>eff(b).a));
  if(bt&&!(T.k&&!bl.length)){await doAttack(i,c,bt);await sl(700);if(G.id!==gid)return;continue}if(!T.k)continue;
  if(!bl.length||(eff(c).a>mx&&left(c)>mx)||(eff(c).a>=mx&&Math.random()<0.5)||(o.kal.length===0&&Math.random()<0.6)){await doAttack(i,c);await sl(700)}}
 if(G.id!==gid)return;busy=false;if(!G.over)endTurn(i)}
function aiPlay(i,c){const p=G.P[i],o=G.P[1-i];const best=p.f.slice().sort((a,b)=>eff(b).a-eff(a).a)[0];
 if(c.t==="N")return playN(i,c);
 if(c.t==="A"){const t=p.f.filter(x=>!x.eq.length).sort((a,b)=>eff(b).a-eff(a).a)[0];return t?cast(i,c,t):false}
 if(c.t==="L")return(!G.lugar||G.lugar.owner!==i)?cast(i,c,null):false;
 const f=c.fx;
 if(f==="lakas"){const t=p.f.find(canAtk);return t?cast(i,c,t):false}
 if(f==="pagh"){const t=p.f.filter(x=>x.dm>2)[0];return t?cast(i,c,t):(p.hp<=12?cast(i,c,{kat:i}):false)}
 if(f==="apoy"||f==="wasak"){const t=o.f.filter(x=>!eff(x).nt).sort((a,b)=>eff(b).a+left(b)-eff(a).a-left(a))[0];
  if(!t||(f==="wasak"&&eff(t).a+left(t)<8)||(f==="apoy"&&left(t)>(G.day?3:4)&&eff(t).a<4))return false;return cast(i,c,t)}
 if(f==="proteksyon")return false;
 if(f==="bilis"){const t=p.f.find(x=>x.sick&&!eff(x).sk.has("Mabilis")&&eff(x).a>0&&(!G.day||eff(x).sk.has("Sinag")||eff(x).sk.has("Walang-Takot")));return t?cast(i,c,t):false}
 if(f==="hangin"){const t=foe(i,x=>!eff(x).nt);return t&&strong(t)>=9?cast(i,c,t):false}
 if(f==="tubig"){const m=p.f.reduce((s,x)=>s+Math.min(x.dm,G.day?3:2),0);return m>=3?cast(i,c,null):false}
 if(f==="lupa"||f==="pagpapala"||f==="pagpapalakas")return best?cast(i,c,best):false;
 if(f==="liwanag"){const t=p.f.filter(x=>x.dm>0).sort((a,b)=>b.dm-a.dm)[0];return t?cast(i,c,t):false}
 if(f==="dilim"||f==="pagpapahina"||f==="pagpigil"){const t=foe(i,x=>!eff(x).nt);return t&&strong(t)>=6?cast(i,c,t):false}
 if(f==="pagbawi")return p.dis.some(x=>x.t==="N")?cast(i,c,null):false;
 if(f==="paglipat"){const s=p.f.filter(x=>x.dm>=2).sort((a,b)=>b.dm-a.dm)[0],m=G.day?3:2;const tg=s&&G.P[1-i].f.filter(x=>!eff(x).nt&&left(x)<=Math.min(m,s.dm)+(G.day?0:1)).sort((a,b)=>strong(b)-strong(a))[0];return s&&tg?cast(i,c,s,tg):false}
 if(f==="pagpapatawag"){const l=G.day?4:3,r=p.hand.filter(x=>x.t==="N"&&x.c<=l).sort((a,b)=>b.c-a.c)[0];return r&&p.f.length<6?cast(i,c,r):false}
 const dayers=x=>eff(x).sk.has("Sinag")||eff(x).sk.has("Walang-Takot");
 if(f==="gabi")return G.day&&p.f.some(x=>!dayers(x))&&!o.f.some(dayers)?cast(i,c,null):false;
 if(f==="umaga")return!G.day&&p.f.some(dayers)&&!o.f.some(x=>!dayers(x))?cast(i,c,null):false;
 return false}
function find(id){for(const i of[0,1]){const c=G.P[i].f.find(x=>x.id===id);if(c)return{c,i}}}

/* ---- helpers used by card triggers (the triggers themselves live in the set files) ---- */
const own=c=>G.P[0].f.includes(c)?0:G.P[1].f.includes(c)?1:-1;
function hook(c,n,a){const t=TR[c.k];if(!t||!t[n])return;const f=t[n][G.day?"d":"n"]||t[n].a,i=own(c);if(f&&i>=0)f(c,i,a)}
const strong=x=>eff(x).a+left(x);
function foe(i,ok){return G.P[1-i].f.filter(x=>!ok||ok(x)).sort((a,b)=>strong(b)-strong(a))[0]}
function retarget(i,t,src,ok){const j=1-i,o=G.P[j];if(!o.f.includes(t))return t;
 const bs=o.f.filter(b=>b!==t&&eff(b).sk.has("Bantay")&&!(src==="orasyon"&&eff(b).nt)&&(!ok||ok(b)));if(!bs.length)return t;const b=bs[0];
 const yes=HUMAN[j]?confirm(`Bantay: ${nm(i)} targets your ${t.n}. Redirect it to ${b.n}?`):strong(t)>=strong(b);
 if(yes){log(`${b.n} (Bantay) takes the effect meant for ${t.n}.`);return b}return t}
function dsc(j){const p=G.P[j];if(!p.hand.length)return;const c=p.hand.slice().sort((a,b)=>cost(a)-cost(b))[0];p.hand=p.hand.filter(x=>x!==c);p.dis.push(c);log(`${nm(j)} discard ${c.n} (lowest cost).`)}
function useSal(i,c,t){const x=eff(c).sa;t.tmp+=x;c.tmp-=x;c.sau=true;log(`${nm(i)}: ${c.n} gives ${t.n} +${x} ATK (Salinlakas).`)}
