/* Alamat TCG - interface: click handling, card faces, zoom, board rendering and layout scaling. */
async function clk(k,id){if(lp){lp=0;return}if(G.over||busy||G.t!==0)return;const p=G.P[0];
 if(k==="e"){sel=pend=null;return endTurn(0)}
 if(k==="p"){sel=pend=null;if(G.ph==="al"){collect(0);render()}else if(G.ph==="sum"){G.ph="atk";log(`You enter ${PHN.atk}.`);render()}return}
 if(k==="h"){if(G.ph!=="sum"){$("hint").textContent=`Cards are played in ${PHN.sum}.`;return}const c=p.hand.find(x=>x.id===id);if(pend&&pend.c===c){pend=null;return render()}
  if(pend&&pend.ty==="sh"){if(c.t==="N"&&c.c<=pend.lim&&p.f.length<6){cast(0,pend.c,c);pend=null;return render()}render();$("hint").textContent="Choose a Nilalang card in your Kamay to put into play for free.";return}
  if(cost(c)>p.al){$("hint").textContent="Not enough Alay.";return}
  {const z=c.t==="N"?"":fizz(0,c);if(z){$("hint").textContent=z;return}}
  pend=null;if(c.t==="N"){const e=c.e;let ep=false;
   if(e&&canEmpPre(0,c,e)){ep=confirm(`Empower ${c.n}? Cost: ${fil(e.x)}.`);if(ep&&e.k==="sac"){pend={c,ty:"sac"};sel=null;return render()}}
   const ok=playN(0,c,ep);render();if(!ok)$("hint").textContent="Your field is full (max 6 Nilalang).";return}
  if(ty(c)==="none"){cast(0,c,null);return render()}
  pend={c,ty:ty(c),lim:G.day?4:3};sel=null;return render()}
 if(k==="f"){const r=find(id);if(!r)return;
  if(pend){if(pend.sal){if(r.i===0&&r.c===pend.sal)pend=null;else if(r.i===0){useSal(0,pend.sal,r.c);pend=null}return render()}
   if(pend.ty==="sac"){if(r.i===0){const cc=pend.c;pend=null;playN(0,cc,true,r.c)}return render()}
   if(pend.ty==="sh")return;
   if(pend.c&&pend.c.t==="A"&&r.i===0&&r.c.eq.length){$("hint").textContent=r.c.n+" already has an Anting-anting.";return}
   if(r.i===1&&eff(r.c).nt&&/foe|cr|mv2/.test(pend.ty)){$("hint").textContent=r.c.n+" cannot be targeted by Orasyon right now.";return}
   if(okT(pend,r.i,r.c)){if(pend.ty==="mv1"){pend.src=r.c;pend.ty="mv2"}else if(pend.ty==="mv2"){cast(0,pend.c,pend.src,r.c);pend=null}else{cast(0,pend.c,r.c);pend=null}}return render()}
  if(r.i===0&&G.ph==="sum"&&eff(r.c).sa&&!r.c.sau){pend={c:null,sal:r.c,ty:"salin"};sel=null;return render()}
  if(r.i===1&&sel&&G.ph==="atk"){if(targets(0,sel).f.includes(r.c))return doAttack(0,sel,r.c);$("hint").textContent=sel.n+" cannot attack that creature (Hamon or Lipad).";return}
  if(r.i===0&&G.ph==="atk"&&canAtk(r.c))sel=sel===r.c?null:r.c;return render()}
 if(k==="k"){if(pend&&pend.ty==="any"&&id===0){cast(0,pend.c,{kat:0});pend=null;return render()}
  if(id===1&&sel&&G.ph==="atk"){if(targets(0,sel).k)await doAttack(0,sel,null);else $("hint").textContent="Hamon: you must attack the Hamon creature."}}}
const BK='<img class="bk" alt="" src="assets/card-back.webp" onerror="this.className=\'pip\'">';
const LAHI={"Lamang-Lupa":"#557747",Engkanto:"#C47A9B",Halimaw:"#A83D32",Espiritu:"#F2F2F2",Hayop:"#C49A42",Dagat:"#286C91",Higante:"#986044",Mahika:"#563D75"}; /* add lahi:"Higante" to a card to show its gem and name. None assigned in Set 01 yet. */
const SHADES={itim:{c:"#000000",a:.94},uling:{c:"#6b5030",a:.7},abo:{c:"#c0c0c0",a:.4},tinta:{c:"#1c3a9a",a:.78}}; /* black shades for Orasyon borders: c = tint, a = how dark (0-1) */
let FIL=true; /* true: show Atake/Buhay instead of ATK/HP */
const lm=h=>{const n=parseInt(h.slice(1),16);return((n>>16)*299+((n>>8)&255)*587+(n&255)*114)/1000},ink=h=>lm(h)>150?"#2a1608":"#fff";
const fil=s=>FIL?String(s).replace(/\bATK\b/g,"Atake").replace(/\bHP\b/g,"Buhay"):String(s);
function card(c,o={}){const f=o.f,e=f?eff(c):null,pe=x=>fil(typeof x==="string"?x:x.x),N=c.t==="N",on=G.day;
 const sk=f?[...e.sk]:(c.s||[]);
 const sp=(N?sk.join(" \u00b7 ").toUpperCase():c.t==="O"?"ORASYON":c.t==="L"?"SAGRADONG LUGAR":"ANTING-ANTING").replace(/-/g,"\u2011");
 const ef=fil(N?sk.map(s=>SK[s]||"").join(" "):c.x);
 const lw=Math.max(...sp.split(" ").map(w=>w.length)),one=Math.min(4.8,28/(sp.length*.78));
 const nfs=Math.max(2.6,Math.min(5.4,41/(c.n.length*.77))),sfs=one>=3?one:Math.min(3.4,27/(lw*.78)),efs=ef.length>95?2.7:3.2;
 let st="";if(N){if(f)st=(e.sa&&!c.sau&&G.ph==="sum"&&own(c)===0)?"Salinlakas: tap to use":c.sick&&!e.sk.has("Mabilis")?"Summoned: waits a turn":c.att?"Has attacked":canAtk(c)?"Ready to attack":G.day?"Waits for Night":"Cannot attack";else st=c.e?"Empower: "+fil(c.e.x):`Cost ${cost(c)} Alay`}
 const lc=LAHI[c.lahi],lh=lc?`<span class="x lh" style="background:${lc};color:${ink(lc)}">${c.lahi}</span>`:"",gem=lc?`<em class="gm" style="background:${lc}"></em>`:"";
 return`<div class="fc ${N?"N":"X"} ${c.t} ${o.cls||""}" style="${lc?"--lahi:"+lc+";":""}${o.st||""}" data-id="${c.id}"${o.dd?` data-d="${o.dd}"`:""}${o.s!==undefined?` data-s="${o.s}"`:""} ${o.nc?"":`onclick="ck('${o.k}',${c.id})"`} oncontextmenu="return false" onmouseenter="HV&&zm(${c.id})" onmouseleave="HV&&zm(0)" ontouchstart="lp=0;clearTimeout(tz);tz=setTimeout(()=>{lp=1;zm(${c.id})},450)" ontouchend="clearTimeout(tz)" ontouchmove="clearTimeout(tz)">
${N?'<i class="x noart">ART</i>':'<img class="bg" alt="" src="assets/bg-o.webp">'}<img class="art" alt="" src="assets/art/${c.k}.webp" onerror="this.remove()"><img class="fr" alt="" src="assets/frame-${N?"n":"o"}.webp">${lc?`<i class="x tint" style="background:${lc}"></i>${lm(lc)>215?`<i class="x tint lift"></i>`:""}`:SHADES[c.shade]?`<i class="x tint" style="background:${SHADES[c.shade].c}"></i><i class="x tint dk" style="opacity:${SHADES[c.shade].a}"></i>`:""}
${lh}<b class="x cost">${cost(c)}</b><b class="x nm" style="font-size:${nfs}cqw">${c.n}</b>
<span class="x ty"><b>${gem}${c.an?"GABAY":N?"NILALANG":c.t==="O"?"ORASYON":c.t==="L"?"LUGAR":"ANTING"}</b><i>${c.an?"Spirit":N?"Creature":c.t==="O"?"Spell":c.t==="L"?"Sacred Place":"Amulet"}</i></span>
<b class="x sp" style="font-size:${sfs}cqw">${sp}</b><div class="x ef" style="font-size:${efs}cqw">${ef}</div>
<span class="x ph dh">ARAW</span><div class="x pb db">${pe(c.d)}</div><span class="x ph nh">GABI</span><div class="x pb nb">${pe(c.ni)}</div>
<i class="x pn pd ${on?"on":"off"}"></i><i class="x pn pg ${on?"off":"on"}"></i>
${N?`<b class="x orb atk">${f?e.a:c.a}<small>${FIL?"ATAKE":"ATK"}</small></b><b class="x orb hpv">${f?left(c):c.h}<small>${FIL?"BUHAY":"HP"}</small></b><div class="x st">${st}</div>`:""}</div>`}
function zm(id){const z=$("zm");if(!id){z.hidden=true;lp=0;return}if(dg&&dg.on)return;let c=null,fl=false;
 for(const p of G.P){const a=p.f.find(x=>x.id===id);if(a){c=a;fl=true;break}}
 if(!c)c=G.P[0].hand.find(x=>x.id===id);if(!c&&G.lugar&&G.lugar.c.id===id)c=G.lugar.c;if(!c)c=Object.values(PV).find(x=>x.id===id);if(!c)return;z.className=HV?"hv":"tc";z.onclick=HV?null:()=>{if(Date.now()-zt>500)zm(0)};zt=Date.now();z.innerHTML=card(c,{f:fl,k:"z"});z.hidden=false}
function half(i){const p=G.P[i];
 const tg=(pend&&pend.ty==="any"&&i===0)||(sel&&i===1&&G.ph==="atk"&&targets(0,sel).k);
 const cs=p.f.map(c=>{let x="";
  if(i===0&&sel===c)x="sel";else if(i===0&&G.t===0&&G.ph==="atk"&&!pend&&canAtk(c))x="ok";
  else if(pend&&pend.ty!=="sh"&&okT(pend,i,c))x="tgt";
  else if(sel&&i===1&&G.ph==="atk"&&targets(0,sel).f.includes(c))x="tgt";else if(c.sick&&i===0)x="sick";
  return card(c,{f:1,k:"f",cls:x,dd:i===0?"f":"",s:i})});
 while(cs.length<6)cs.push('<div class="slot"></div>');
 const hp=Math.max(0,p.hp);
 return`<div class="dk"><img src="assets/card-back.webp" alt=""><b>Deck</b><span>${p.deck.length} cards</span></div>
<div class="ip">${i===0?'<canvas class="kav" data-kat="head" width="128" height="128"></canvas>':""}<b>${i===0&&typeof KAT!=="undefined"&&KAT.name?esc(KAT.name):nm(i)}</b> <i>Katalonan</i><span class="hv">&#10084; ${hp}</span><small>Kalasag: ${p.kal.length} &bull; Alay: ${p.al}/${p.max} &bull; Kamay: ${p.hand.length} &bull; Deck: ${p.deck.length}</small></div>
<div class="zn"><b class="zt">NILALANG ZONE</b><div class="sl">${cs.join("")}</div></div>
<div class="hpn${tg?" tgt":""}" onclick="ck('k',${i})" data-i="${i}"><b>KATALONAN</b><span class="hpt">${fil("HP")}: ${hp}</span><div class="ks">${BK.repeat(p.kal.length)||"<small>No Kalasag</small>"}</div></div>`}
function fit(){if(typeof innerWidth==="undefined")return;const st=$("stage");if(!st||!st.style)return;
 const pt=innerHeight>innerWidth*1.1;document.body.dataset.m=pt?"p":"l";
 if(pt){const s=innerWidth/720;st.style.cssText=`width:720px;height:${innerHeight/s}px;transform:scale(${s});left:0;top:0`}
 else{const s=Math.min(innerWidth/1672,innerHeight/941);st.style.cssText=`width:1672px;height:941px;transform:scale(${s});left:${(innerWidth-1672*s)/2}px;top:${(innerHeight-941*s)/2}px`}}
function tg(){const l=$("lg");l.hidden=!l.hidden}
function render(){fit();$("sac").hidden=!(pend&&pend.ty==="sac");$("lug").innerHTML=G.lugar?card(G.lugar.c,{k:"l",cls:"lug"+G.lugar.owner}):'<div class="slot"></div>';$("zm").hidden=true;document.body.className=G.day?"day":"night";
 const p0=G.P[0],ph=["al","sum","atk"].map(k=>k===G.ph?"<b>"+PHN[k]+"</b>":PHN[k]).join(" &bull; ");
 $("daypill").innerHTML=G.day?"&#9728; Day":"&#9790; Night";
 $("info").innerHTML=`&#9733; ${G.day?"ARAW (Day)":"GABI (Night)"} &ndash; Round ${G.round} <small>(flips in ${G.left})</small><br><small>${nm(G.t)}: ${ph}</small>`;
 $("s1").innerHTML=half(1);$("s0").innerHTML=half(0);if(typeof katPaint==="function")katPaint();
 const hd=p0.hand,n=hd.length,ov=n>1?Math.max(0,(n*150-830)/(n-1)):0;
 $("hand").innerHTML=hd.map((c,i)=>{const k=i-(n-1)/2;return card(c,{k:"h",dd:"h",cls:c===(pend&&pend.c)?"sel":(pend&&pend.ty==="sh"&&c.t==="N"&&c.c<=pend.lim)?"ok":(cost(c)>p0.al||G.ph!=="sum")?"cant":"",st:`--r:${(k*3).toFixed(1)}deg;--y:${(Math.abs(k)*7).toFixed(0)}px;margin-left:${i?-ov:0}px`})}).join("");
 $("alay").innerHTML=`<svg viewBox="0 0 24 32"><path d="M12 0C12 8 3 12 3 22a9 9 0 0018 0c0-5-3-8-4-12-2 3-3 4-5 4 1-5 1-9 0-14z" fill="#f3a21d"/></svg>Alay<br><span>${p0.al}/${p0.max}</span>`;
 $("hint").textContent=(G.over?"":busy||G.t!==0?"Opponent is playing...":pend?(pend.ty==="sac"?"Sacrifice: choose one of your Nilalang to destroy (click it, or drag it onto the Sacrifice zone). Click the card in your Kamay again to cancel.":pend.ty==="sh"?"Choose a Nilalang card in your Kamay to put into play for free.":pend.ty==="mv1"?"Choose your damaged Nilalang to move damage from.":pend.ty==="mv2"?"Choose the Nilalang that takes the damage.":"Choose a target (click the card again to cancel)."):G.ph==="al"?`${PHN.al}: press Collect ${PHN.al} to draw a card and gain Alay.`:G.ph==="sum"?`${PHN.sum}: play your cards, then press Go to ${PHN.atk}.`:sel?"Click the opponent's Katalonan or a highlighted creature to attack.":`${PHN.atk}: click a glowing creature to attack, or End Turn.`).replace(/click/g,HV?"click":"tap").replace(/Click/g,HV?"Click":"Tap");
 $("rule").textContent=(G.day?"Day: only Sinag and Walang-Takot attack. Only Panangga defend.":PANANGGA_ONLY?"Night: everyone attacks. Only Panangga defend.":"Night: everyone attacks and defends.")+(HV?"":" Press and hold a card to zoom.");
 $("end").disabled=busy||G.t!==0||G.over;$("ph").disabled=busy||G.t!==0||G.over||G.ph==="atk";$("ph").textContent=G.ph==="al"?"Collect "+PHN.al:"Go to "+PHN.atk;
 $("lg").innerHTML=G.log.map(s=>"<div>"+s+"</div>").join("");if(G.t===0&&!busy&&typeof saveGame==="function")saveGame()}
