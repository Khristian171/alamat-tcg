/* Alamat TCG - deck rules, saved decks and the deck builder. */
const maxN=k=>CARDS[k].an?1:3;
const dcount=c=>Object.values(c).reduce((a,b)=>a+b,0);
function dcheck(c){const n=dcount(c),m=[],w=[];let ok=true;
 if(n!==40){ok=false;m.push(`Needs exactly 40 cards (has ${n}).`)}
 for(const k in c){if(!CARDS[k]){ok=false;m.push("Unknown card: "+k)}else if(c[k]>maxN(k)){ok=false;m.push(`${CARDS[k].n}: at most ${maxN(k)} cop${maxN(k)>1?"ies":"y"}.`)}}
 const nl=Object.keys(c).filter(k=>CARDS[k]&&CARDS[k].t==="N").reduce((a,k)=>a+c[k],0);
 if(n===40&&nl<14)w.push("Fewer than 14 Nilalang: you may struggle to build a board.");
 if(n===40&&nl>32)w.push("More than 32 Nilalang: very few spells to support them.");
 return{ok,m,w,n,nl}}
function loadDB(){try{const s=typeof localStorage!=="undefined"&&localStorage.getItem("alamat.decks.v1");
 if(s){const d=JSON.parse(s);if(d&&Array.isArray(d.slots)&&d.slots.length){const sel=Math.min(+d.sel||0,d.slots.length-1);return{slots:d.slots,sel,cur:sel}}}}catch(e){}
 return{slots:[...STARTERS.map(s=>({name:s.name,c:{...s.c}})),{name:"My deck",c:{}}],sel:0,cur:0}}
let DB=loadDB();
function dsave(){try{if(typeof localStorage!=="undefined")localStorage.setItem("alamat.decks.v1",JSON.stringify({slots:DB.slots,sel:DB.sel}))}catch(e){}}
const dexp=c=>Object.entries(c).flatMap(([k,n])=>CARDS[k]?Array(n).fill(k):[]);
function deckKeys(i){const d=DB.slots[DB.sel];if(i===0&&d&&dcheck(d.c).ok)return dexp(d.c);
 const o=(typeof SET!=="undefined"&&i===1&&STARTERS[SET.opp])?STARTERS[SET.opp]:STARTERS[Math.floor(Math.random()*STARTERS.length)];return dexp(o.c)}
const dcode=d=>"ALM1:"+d.name.replace(/[:,|]/g," ")+":"+Object.entries(d.c).filter(e=>e[1]>0).map(([k,n])=>k+"x"+n).join(",");
function dparse(s){const p=String(s||"").trim().split(":");if(p[0]!=="ALM1"||p.length<3)return null;const c={},bad=[];
 for(const t of p.slice(2).join(":").split(",")){const m=t.trim().match(/^(\w+)x(\d+)$/);if(!m)continue;if(!CARDS[m[1]]){bad.push(m[1]);continue}c[m[1]]=Math.min(+m[2],maxN(m[1]))}
 return{name:p[1].trim()||"Imported",c,bad}}
const PV={};let DF={q:"",t:"",l:"",c:""};
function dpv(){if(Object.keys(PV).length)return;Object.keys(CARDS).forEach((k,i)=>{const c=mk(k);c.id=100000+i;PV[k]=c})}
function dbHtml(){return`<div class="dbh"><b class="dbt">DECK BUILDER</b><span id="dbslots"></span><input id="dbname" maxlength="24" oninput="dbName(this.value)"><span id="dbcount"></span>
<button onclick="dbClose()">Close</button><button id="dbplay" onclick="dbUse(true)">Use deck &amp; play</button></div>
<div class="dbb"><div class="dbl"><div class="dbf"><input id="fq" placeholder="Search name" oninput="DF.q=this.value.toLowerCase();dbPool()">
<select onchange="DF.t=this.value;dbPool()"><option value="">All types</option><option value="N">Nilalang</option><option value="X">Anito</option><option value="O">Orasyon</option><option value="A">Anting-anting</option><option value="L">Sagradong Lugar</option></select>
<select onchange="DF.l=this.value;dbPool()"><option value="">All Lahi</option>${Object.keys(LAHI).map(l=>`<option>${l}</option>`).join("")}<option value="-">No Lahi</option></select>
<select onchange="DF.c=this.value;dbPool()"><option value="">Any cost</option>${[1,2,3,4,5,6].map(i=>`<option>${i}</option>`).join("")}<option value="7">7+</option></select></div><div id="dbpool"></div></div>
<div class="dbr"><div id="dbsum"></div><div id="dblist"></div><div class="dbtools"><button onclick="dbFill()">Auto-fill</button><button onclick="dbClear()">Clear</button><button onclick="dbExport()">Export</button><button onclick="dbImport()">Import</button>
<select onchange="dbStarter(this.value);this.value=''"><option value="">Load a starter deck...</option>${STARTERS.map((s,i)=>`<option value="${i}">${s.name}</option>`).join("")}</select></div></div></div>`}
function dbOpen(){dpv();DB.cur=DB.sel;DF={q:"",t:"",l:"",c:""};$("db").hidden=false;$("db").innerHTML=dbHtml();dbHead();dbPool();dbSide()}
function dbClose(){$("db").hidden=true;zm(0);if(typeof mmReturn==="function")mmReturn()}
function dbHead(){const d=DB.slots[DB.cur],r=dcheck(d.c);
 $("dbslots").innerHTML=DB.slots.map((s,i)=>`<button class="sb${i===DB.cur?" on":""}" onclick="dbCur(${i})">${i+1}${i===DB.sel?" &#9733;":""}</button>`).join("");
 const nm=$("dbname");if(nm&&document.activeElement!==nm)nm.value=d.name;
 $("dbcount").textContent=r.n+"/40"+(r.ok?" - legal":"");$("dbplay").disabled=!r.ok}
function dbCur(i){DB.cur=i;dbHead();dbPool();dbSide()}
function dbName(v){DB.slots[DB.cur].name=v||"Deck";dsave()}
function dbPool(){const c=DB.slots[DB.cur].c,q=DF.q;
 const ks=Object.keys(CARDS).filter(k=>{const x=CARDS[k];
  if(q&&!x.n.toLowerCase().includes(q))return false;
  if(DF.t==="N"&&!(x.t==="N"&&!x.an))return false;if(DF.t==="X"&&!x.an)return false;if("OAL".includes(DF.t||"-")&&x.t!==DF.t)return false;
  if(DF.l==="-"&&x.lahi)return false;if(DF.l&&DF.l!=="-"&&x.lahi!==DF.l)return false;
  if(DF.c&&(DF.c==="7"?x.c<7:x.c!==+DF.c))return false;return true})
  .sort((a,b)=>CARDS[a].c-CARDS[b].c||CARDS[a].n.localeCompare(CARDS[b].n));
 $("dbpool").innerHTML=ks.map(k=>`<div class="tl${(c[k]||0)>=maxN(k)?" mx":""}" id="tl-${k}" onclick="dbAdd('${k}')"><div class="cw">${card(PV[k],{k:"b",nc:1})}</div><span class="bd">${c[k]||0}/${maxN(k)}</span></div>`).join("")||"<i>No cards match.</i>"}
function dbTile(k){const c=DB.slots[DB.cur].c,e=document.getElementById&&document.getElementById("tl-"+k);if(!e||!e.querySelector)return;
 const b=e.querySelector(".bd");if(b)b.textContent=(c[k]||0)+"/"+maxN(k);e.classList.toggle("mx",(c[k]||0)>=maxN(k))}
function dbAdd(k){if(lp){lp=0;return}const c=DB.slots[DB.cur].c;if(dcount(c)>=40||(c[k]||0)>=maxN(k))return;c[k]=(c[k]||0)+1;dsave();dbTile(k);dbHead();dbSide()}
function dbSub(k){const c=DB.slots[DB.cur].c;if(!(c[k]>0))return;c[k]--;if(!c[k])delete c[k];dsave();dbTile(k);dbHead();dbSide()}
function dbFill(){const c=DB.slots[DB.cur].c,keys=Object.keys(CARDS);let n=dcount(c),g=0;
 while(n<40&&g++<5000){const nl=Object.keys(c).filter(k=>CARDS[k].t==="N").reduce((a,k)=>a+c[k],0),want=nl<24;
  const pool=keys.filter(k=>(c[k]||0)<maxN(k)&&((CARDS[k].t==="N")===want));const k=pool[rnd(pool.length)];if(!k)break;c[k]=(c[k]||0)+1;n++}
 dsave();dbPool();dbHead();dbSide()}
function dbClear(){DB.slots[DB.cur].c={};dsave();dbPool();dbHead();dbSide()}
function dbStarter(i){if(i==="")return;const s=STARTERS[+i];Object.assign(DB.slots[DB.cur],{name:s.name,c:{...s.c}});dsave();dbPool();dbHead();dbSide()}
function dbExport(){const code=dcode(DB.slots[DB.cur]);if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(code).then(()=>alert("Deck code copied to the clipboard."),()=>prompt("Copy your deck code:",code));else prompt("Copy your deck code:",code)}
function dbImport(){const r=dparse(prompt("Paste a deck code:"));if(!r){alert("That is not a valid Alamat deck code.");return}
 Object.assign(DB.slots[DB.cur],{name:r.name,c:r.c});dsave();dbPool();dbHead();dbSide();if(r.bad.length)alert("Ignored unknown cards: "+r.bad.join(", "))}
function dbUse(play){const d=DB.slots[DB.cur],r=dcheck(d.c);if(!r.ok){alert("This deck is not legal yet:\n"+r.m.join("\n"));return}
 DB.sel=DB.cur;dsave();if(play&&typeof MM!=="undefined")MM.ret=null;dbClose();if(play){if(G&&!G.over&&G.round>1&&!confirm("Start a new game with this deck? The current game will be lost."))return;newGame()}}
function dbSide(){const c=DB.slots[DB.cur].c,r=dcheck(c);
 const ks=Object.keys(c).filter(k=>c[k]>0&&CARDS[k]).sort((a,b)=>CARDS[a].c-CARDS[b].c||CARDS[a].n.localeCompare(CARDS[b].n));
 const bt={N:0,O:0,A:0,L:0,X:0},cv=[0,0,0,0,0,0,0,0];
 ks.forEach(k=>{const x=CARDS[k];bt[x.an?"X":x.t]+=c[k];cv[Math.min(7,x.c)]+=c[k]});const mx=Math.max(1,...cv);
 $("dbsum").innerHTML=`<div class="dbn${r.ok?" ok":""}">${r.n}/40</div><div class="dbc">Nilalang ${bt.N} &middot; Anito ${bt.X} &middot; Orasyon ${bt.O} &middot; Anting-anting ${bt.A} &middot; Lugar ${bt.L}</div>
<div class="curve">${[1,2,3,4,5,6,7].map(i=>`<div class="cb"><b>${cv[i]||""}</b><i style="height:${Math.round(cv[i]/mx*40)}px"></i><small>${i===7?"7+":i}</small></div>`).join("")}</div>
${r.m.map(x=>`<div class="bad">${x}</div>`).join("")}${r.w.map(x=>`<div class="warn">${x}</div>`).join("")}`;
 $("dblist").innerHTML=ks.map(k=>{const x=CARDS[k],lc=LAHI[x.lahi];return`<div class="dr" onmouseenter="HV&&zm(${PV[k].id})" onmouseleave="HV&&zm(0)"><b class="dc">${x.c}</b><span class="dg" style="background:${lc||"transparent"}"></span><span class="dn">${x.n}</span><span class="dx">&times;${c[k]}</span><button onclick="dbSub('${k}')">&minus;</button><button onclick="dbAdd('${k}')">+</button></div>`}).join("")||"<i>Tap cards on the left to add them.</i>"}
