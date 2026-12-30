/* Alamat TCG - drag and drop (mouse and touch) for cards and attackers. */
const ck=(...a)=>{if(Date.now()-dgEnd<200)return;return clk(...a)};
function dropRule(d,t){const p=G.P[0];
 if(d.kind==="f"){const c=p.f.find(x=>x.id===d.id);if(!c)return null;
  if(pend&&pend.ty==="sac")return t.kind==="sac"?()=>clk("f",c.id):null;
  if(pend)return null;
  if(G.ph==="atk"&&canAtk(c)){const T=targets(0,c);
   if(t.kind==="c"&&t.side===1){const v=G.P[1].f.find(x=>x.id===t.id);return v&&T.f.includes(v)?()=>{sel=c;return clk("f",t.id)}:null}
   if(t.kind==="k"&&t.side===1)return T.k?()=>{sel=c;return clk("k",1)}:null;
   return null}
  if(G.ph==="sum"&&eff(c).sa&&!c.sau&&t.kind==="c"&&t.side===0&&t.id!==c.id)return async()=>{await clk("f",c.id);if(pend&&pend.sal===c)await clk("f",t.id)};
  return null}
 if(d.kind==="h"){const c=p.hand.find(x=>x.id===d.id);if(!c||pend||G.ph!=="sum")return null;
  const play=async nx=>{await clk("h",c.id);if(nx&&pend&&pend.c===c)await nx()};
  const cr=t.kind==="c"?G.P[t.side].f.find(x=>x.id===t.id):null;
  if(c.t==="N")return t.kind==="z"&&t.side===0?()=>play():null;
  if(c.t==="L")return t.kind==="lug"||t.kind==="mid"?()=>play():null;
  const y=ty(c);
  if(y==="none")return(t.kind==="z"&&t.side===0)||t.kind==="mid"||t.kind==="lug"?()=>play():null;
  if(y==="sh")return t.kind==="z"&&t.side===0?()=>play():null;
  if(y==="any"&&t.kind==="k"&&t.side===0)return()=>play(()=>clk("k",0));
  if(cr&&okT({ty:y,c},t.side,cr))return()=>play(()=>clk("f",cr.id));
  return null}
 return null}
function tgtAt(u){const q=s=>u&&u.closest?u.closest(s):null;let x;
 if(x=q(".fc[data-s]"))return{kind:"c",id:+x.dataset.id,side:+x.dataset.s};
 if(x=q(".hpn"))return{kind:"k",side:+x.dataset.i};
 if(q("#lug"))return{kind:"lug"};if(q("#sac"))return{kind:"sac"};
 if(x=q(".zn")){const s=x.closest(".sd");return{kind:"z",side:s&&s.id==="s0"?0:1}}
 if(q("#mid"))return{kind:"mid"};return{kind:"none"}}
function markDZ(d){const m=(el,t)=>{if(el&&dropRule(d,t))el.classList.add("dz")};
 document.querySelectorAll(".fc[data-s]").forEach(el=>m(el,{kind:"c",id:+el.dataset.id,side:+el.dataset.s}));
 document.querySelectorAll(".hpn").forEach(el=>m(el,{kind:"k",side:+el.dataset.i}));
 m(document.querySelector("#s0 .zn"),{kind:"z",side:0});m($("lug"),{kind:"lug"});m($("mid"),{kind:"mid"});if(!$("sac").hidden)m($("sac"),{kind:"sac"})}
const CLN=["onclick","onmouseenter","onmouseleave","ontouchstart","ontouchend","ontouchmove","oncontextmenu","data-d","data-s","data-id"];
function dgStart(){const d=dg,r=d.el.getBoundingClientRect(),g=d.el.cloneNode(true);CLN.forEach(a=>g.removeAttribute(a));
 g.className=g.className.replace(/\b(ok|sel|tgt|sick|cant|dz|dzh)\b/g,"")+" ghost";g.style.cssText=`--cw:${r.width}px;width:${r.width}px`;
 document.body.appendChild(g);d.g=g;d.w=r.width;d.h=r.height;d.on=true;d.el.classList.add("dragging");clearTimeout(tz);zm(0);markDZ(d)}
function dgMove(e){const d=dg;d.g.style.transform=`translate(${e.clientX-d.w/2}px,${e.clientY-d.h*0.4}px)`;
 const u=document.elementFromPoint(e.clientX,e.clientY),z=u&&u.closest?u.closest(".dz"):null;document.querySelectorAll(".dzh").forEach(x=>x.classList.remove("dzh"));if(z)z.classList.add("dzh")}
function dgDone(d){if(d.g)d.g.remove();d.el.classList.remove("dragging");document.querySelectorAll(".dz,.dzh").forEach(x=>x.classList.remove("dz","dzh"))}
async function dropOn(d,u){const rule=dropRule(d,tgtAt(u));
 if(!rule){render();$("hint").textContent=d.kind==="h"&&G.ph!=="sum"?`Cards are played in ${PHN.sum}.`:d.kind==="f"&&G.ph!=="atk"&&!(pend&&pend.ty==="sac")?`Attacks happen in ${PHN.atk}.`:"You cannot drop that there.";return}
 await rule()}
function initDnD(){
 document.addEventListener("pointerdown",e=>{if(e.button>0||dg)return;const el=e.target.closest?e.target.closest(".fc[data-d]"):null;if(!el||!G||G.tut||G.over||busy||G.t!==0||resolver)return;
  dg={el,id:+el.dataset.id,kind:el.dataset.d,x:e.clientX,y:e.clientY,on:false,pid:e.pointerId}});
 document.addEventListener("pointermove",e=>{if(!dg||e.pointerId!==dg.pid)return;
  if(!dg.on){const dx=e.clientX-dg.x,dy=e.clientY-dg.y;if(Math.hypot(dx,dy)<10)return;
   if(e.pointerType==="touch"&&dg.kind==="h"&&document.body.dataset.m==="p"&&Math.abs(dx)>Math.abs(dy)){dg=null;return}dgStart()}
  dgMove(e)});
 document.addEventListener("pointerup",e=>{if(!dg||e.pointerId!==dg.pid)return;const d=dg;dg=null;if(!d.on)return;d.g.style.display="none";
  const u=document.elementFromPoint(e.clientX,e.clientY);dgDone(d);dgEnd=Date.now();dropOn(d,u)});
 document.addEventListener("pointercancel",e=>{if(!dg||e.pointerId!==dg.pid)return;const d=dg;dg=null;if(d.on)dgDone(d)})}
