/* Alamat TCG - visual effects (CSS only). Red = the opponent, gold = you. Wraps render, doAttack, cast and hitK. */
const FX={game:null,marks:[],seen:new Map()};
const fxMark=(sel,cls,ms)=>FX.marks.push({sel,cls,start:Date.now(),until:Date.now()+ms*(SPD||0)});
const fxCard=id=>`.sd .fc[data-id="${id}"]`;
function fxApply(){if(!document.querySelectorAll||!G)return;const now=Date.now();
 if(FX.game!==G.id){FX.game=G.id;FX.marks=[];FX.seen=new Map();G.P.forEach(p=>p.f.forEach(c=>FX.seen.set(c.id,{})))}
 const here=new Set();
 G.P.forEach((p,i)=>p.f.forEach(c=>{here.add(c.id);if(!FX.seen.has(c.id)){FX.seen.set(c.id,{});fxMark(fxCard(c.id),i?"fx-red fx-in":"fx-gold fx-in",1800);if(i)fxSay(`Opponent summons ${c.n}`)}}));
 for(const[id,v]of FX.seen)if(!here.has(id)){if(v.r)fxGhost(v.r,v.html,"fx-die");FX.seen.delete(id)}
 FX.marks=FX.marks.filter(m=>m.until>now);
 for(const m of FX.marks)document.querySelectorAll(m.sel).forEach(e=>{e.classList.add(...m.cls.split(" "));e.style.animationDelay=`-${now-m.start}ms`});
 for(const id of here){const e=document.querySelector(fxCard(id));if(e)FX.seen.set(id,{r:e.getBoundingClientRect(),html:e.outerHTML})}}
function fxGhost(r,html,cls,ms=900){if(!SPD||!document.body.appendChild)return;const d=document.createElement("div");d.className="fx-ghost "+cls;
 d.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;--cw:${r.width}px`;d.innerHTML=html;d.querySelectorAll("[onclick],[data-id]").forEach(e=>{e.removeAttribute("onclick");e.removeAttribute("data-id");e.removeAttribute("data-s");e.removeAttribute("data-d")});
 document.body.appendChild(d);setTimeout(()=>d.remove(),ms)}
function fxSay(text){if(!SPD||!document.body.appendChild)return;let b=document.getElementById("fxsay");if(!b||!b.classList){b=document.createElement("div");b.id="fxsay";document.body.appendChild(b)}
 b.textContent=text;b.className="on";clearTimeout(FX.t);FX.t=setTimeout(()=>b.className="",1800)}

const fxRender=render;render=function(){fxRender();fxApply()};

const fxAttack=doAttack;doAttack=async function(i,c,t){const id=G.id,was=busy;c.att=true;busy=true;const red=i?"fx-red":"fx-gold",ms=i?1300:450;
 fxMark(fxCard(c.id),red+" fx-lunge",ms);
 if(t)fxMark(fxCard(t.id),"fx-red",ms);else{fxMark(`#s${1-i} .hpn`,"fx-red",ms);fxMark(`#s${1-i} .ks .bk:last-child`,"fx-red",ms)}
 if(i)fxSay(`${c.n} attacks ${t?"your "+t.n:"your Katalonan"}!`);render();await sl(ms);
 if(G.id!==id)return;busy=was;return fxAttack(i,c,t)};

const fxCast=cast;cast=function(i,c,t,u){const ok=fxCast(i,c,t,u);if(ok){if(i){fxSay(`Opponent plays ${c.n}`);
  const w=Math.min(220,innerWidth*.4,innerHeight*.5);fxGhost({left:(innerWidth-w)/2,top:(innerHeight-w*1.39)/2,width:w,height:w*1.39},card(c,{nc:1}),"fx-show",1600)}
 for(const x of[t,u])if(x&&x.id!==undefined)fxMark(fxCard(x.id),i?"fx-red":"fx-gold",1600)}return ok};

const fxHit=hitK;hitK=function(j,atk){const d=G.P[j],before=d.kal.length,hp=d.hp;
 const el=document.querySelector&&document.querySelector(`#s${j} .ks .bk:last-child`),r=el&&el.getBoundingClientRect();
 fxHit(j,atk);
 if(d.kal.length<before){fxSay(j?"Opponent’s Kalasag breaks!":"Your Kalasag breaks!");
  if(r)for(const half of["l","r"])fxGhost(r,'<img src="assets/card-back.webp" alt="">',"fx-break-"+half,1400)}
 else if(d.hp<hp)fxSay(`${j?"Opponent takes":"You take"} ${hp-d.hp} damage`);
 fxMark(`#s${j} .hpn`,"fx-red fx-shake",900)};

if(typeof innerWidth!=="undefined"&&innerWidth>innerHeight)document.getElementById("lg").hidden=false;
