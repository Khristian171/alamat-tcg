/* Alamat TCG - menus: main menu, pause menu, play setup, settings, how to play, credits, and saved games. */
const MM={ret:null,screen:"main",base:"main",how:0};
let SET={fil:true,speed:"normal",vol:80,mute:false,opp:-1};
const SPEEDS={slow:2.3,normal:1.5,fast:.6},SAVEKEY="alamat.save.v1",SETKEY="alamat.settings.v1";
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const live=()=>!!(G&&!G.over&&!G.idle&&G.began);
const ls=()=>{try{return typeof localStorage!=="undefined"?localStorage:null}catch(e){return null}};

/* ---------- settings ---------- */
function loadSettings(){try{const s=ls()&&ls().getItem(SETKEY);if(s)Object.assign(SET,JSON.parse(s))}catch(e){}applySettings()}
function saveSettings(){try{ls()&&ls().setItem(SETKEY,JSON.stringify(SET))}catch(e){}}
function applySettings(){FIL=!!SET.fil;SPD=SPEEDS[SET.speed]||1}
function setOpt(k,v){SET[k]=v;saveSettings();applySettings();if(k==="fil"&&G)render()}

/* ---------- saved game (auto-saved on your turn, cleared when a game ends) ---------- */
const DYN=["id","a","h","dm","tmp","th","sick","att","nx","nb","ns","sh","ign","sau","cd","cpt","ud"];
const sc=c=>{const d={};for(const x of DYN)if(c[x]!==undefined)d[x]=c[x];if(c.eq&&c.eq.length)d.eq=c.eq;if(c.ts&&c.ts.length)d.ts=c.ts;return{k:c.k,d}};
const uc=s=>{const c=mk(s.k);Object.assign(c,s.d);return c};
const hasSave=()=>{try{return!!(ls()&&ls().getItem(SAVEKEY))}catch(e){return false}};
function saveGame(){if(!G||G.tut||G.over||G.idle||!G.began||!ls())return;
 try{const P=G.P.map(p=>({...p,deck:p.deck.map(sc),kal:p.kal.map(sc),hand:p.hand.map(sc),f:p.f.map(sc),dis:p.dis.map(sc)}));
  ls().setItem(SAVEKEY,JSON.stringify({v:1,uid,g:{t:G.t,first:G.first,round:G.round,day:G.day,dn:G.dn,ph:G.ph,left:G.left,log:G.log,lugar:G.lugar?{c:sc(G.lugar.c),owner:G.lugar.owner}:null},P}))}catch(e){}}
function clearSave(){try{ls()&&ls().removeItem(SAVEKEY)}catch(e){}}
function loadGame(){let s=null;try{s=JSON.parse(ls().getItem(SAVEKEY))}catch(e){}
 if(!s||s.v!==1||!s.g||!s.P){clearSave();return false}
 try{const P=s.P.map(p=>({...p,deck:p.deck.map(uc),kal:p.kal.map(uc),hand:p.hand.map(uc),f:p.f.map(uc),dis:p.dis.map(uc)}));
  const L=s.g.lugar?{c:uc(s.g.lugar.c),owner:s.g.lugar.owner}:null;
  uid=Math.max(uid,s.uid||0);
  G={...s.g,P,lugar:L,over:false,idle:false,began:true,id:++GID};sel=pend=null;busy=false;paused=false;$("md").hidden=true;render();return true}
 catch(e){clearSave();return false}}

/* ---------- screens ---------- */
function mmOpen(name){paused=live();$("mm").hidden=false;mmScreen(name||"main")}
function mmClose(){$("mm").hidden=true;paused=false}
function mmReturn(){if(MM.ret){const r=MM.ret;MM.ret=null;$("mm").hidden=false;mmScreen(r)}}
function mmBack(){mmScreen(MM.base||"main")}
function mmScreen(n){MM.screen=n;if(n==="main"||n==="pause")MM.base=n;
 const f={main:mmMain,pause:mmPause,play:mmPlay,settings:mmSettings,credits:mmCredits,kat:mmKat}[n]||mmMain;
 $("mm").className=n==="pause"?"pz":n==="main"?"hm":"";$("mm").innerHTML=f();if(typeof katPaint==="function")katPaint()}
const mmBtn=(label,act,cls="",dis=false,note="")=>`<button class="${cls}"${dis?" disabled":""} onclick="${act}">${label}${note?`<small>${note}</small>`:""}</button>`;
function mmMain(){const lv=live(),sv=!lv&&hasSave(),nm=typeof KAT!=="undefined"&&KAT.name?esc(KAT.name):"Katalonan";
 return`<div class="home"><button class="hprof" onclick="mmScreen('kat')"><canvas data-kat="head" width="128" height="128"></canvas><span>${nm}</span></button>
<div class="htitle mmlogo">ALAMAT<small>TCG</small></div><canvas class="hchar" data-kat="full" width="700" height="900"></canvas>
<div class="hplay">${lv?mmBtn("Resume game","mmClose()","pri"):sv?mmBtn("Continue saved game","mmContinue()","pri"):""}${mmBtn(lv?"New game":"Play","mmScreen('play')",lv||sv?"":"pri big")}</div>
<div class="hbar">${mmBtn("Collection","mmDecks()")}${mmBtn("Character","mmScreen('kat')")}${mmBtn("How to Play","tutStart()")}${mmBtn("Settings","mmScreen('settings')")}${mmBtn("Credits","mmScreen('credits')")}</div></div>`}
function mmPause(){return`<div class="mmw mmsm"><div class="mmh">Paused</div><div class="mmbtns">
${mmBtn("Resume","mmClose()","pri")}${mmBtn("Game log","mmLog()")}${mmBtn("Settings","mmScreen('settings')")}
${mmBtn("Concede","mmConcede()")}${mmBtn("Main menu","mmScreen('main')")}</div></div>`}
function mmPlay(){const d=DB.slots[DB.sel],legal=d&&dcheck(d.c).ok;
 const rows=DB.slots.map((s,i)=>{const r=dcheck(s.c);return`<label class="mmrow${r.ok?"":" bad"}"><input type="radio" name="dk"${i===DB.sel?" checked":""}${r.ok?"":" disabled"} onchange="DB.sel=${i};dsave();mmScreen('play')"><b>${esc(s.name)}</b><span>${r.n}/40${r.ok?"":" - not legal"}</span></label>`}).join("");
 const opp=`<select onchange="SET.opp=+this.value;saveSettings()"><option value="-1">Random starter deck</option>${STARTERS.map((s,i)=>`<option value="${i}"${SET.opp===i?" selected":""}>${esc(s.name)}</option>`).join("")}</select>`;
 return`<div class="mmw"><div class="mmh">Play</div><div class="mmp"><div class="mml">Your deck</div>${rows}
${legal?"":`<div class="mmnote">The selected deck is not legal, so a random starter deck will be used. Fix it in Decks.</div>`}
<div class="mml">Opponent</div>${opp}</div><div class="mmbtns">${mmBtn("Start game","mmStart()","pri")}${mmBtn("Edit decks","mmDecks()")}${mmBtn("Back","mmBack()")}</div></div>`}
function mmSettings(){return`<div class="mmw"><div class="mmh">Settings</div><div class="mmp">
<label class="mmrow"><input type="checkbox"${SET.fil?" checked":""} onchange="setOpt('fil',this.checked)"><b>Filipino terms</b><span>Atake / Buhay instead of ATK / HP</span></label>
<div class="mml">AI speed</div><select onchange="setOpt('speed',this.value)">${["slow","normal","fast"].map(s=>`<option value="${s}"${SET.speed===s?" selected":""}>${s[0].toUpperCase()+s.slice(1)}</option>`).join("")}</select>
<div class="mml">Sound</div><label class="mmrow"><input type="checkbox"${SET.mute?" checked":""} onchange="setOpt('mute',this.checked)"><b>Mute</b><span>sound effects are coming soon</span></label>
<input type="range" min="0" max="100" value="${+SET.vol||0}" oninput="setOpt('vol',+this.value)">
<div class="mml">Saved data (this device)</div><div class="mmrowb"><button onclick="mmResetDecks()">Reset decks</button><button onclick="mmDeleteSave()">Delete saved game</button></div></div>
<div class="mmbtns">${mmBtn("Back","mmBack()","pri")}</div></div>`}
const CREDITS="Alamat TCG is a fictional fantasy card game inspired by Philippine mythology, folklore, and indigenous traditions.<br><br>While some characters, creatures, and locations are drawn from traditional beliefs and recorded folklore, others are original creations or fictional reinterpretations developed for the game.<br><br>Certain figures may hold sacred significance or be honored as ancestral spirits within their respective communities. Their inclusion is intended to acknowledge and celebrate cultural heritage, not to redefine, misrepresent, or diminish their spiritual significance.We respectfully acknowledge the cultural and spiritual significance of ancestral figures and sacred traditions. No ownership or authoritative interpretation of these traditions is claimed.<br><br><b>Design, art and development:</b> Khristian, J.I.N., and RAQUAIA<br><b>Sound and music:</b> coming soon<br><br>Baybayin, Kalasag, Alay, Atake and the other game terms are used for flavor and are being checked with Filipino speakers.";
function mmCredits(){return`<div class="mmw"><div class="mmh">Credits</div><div class="mmp mmhb">${CREDITS}</div><div class="mmbtns">${mmBtn("Back","mmBack()","pri")}</div></div>`}

/* ---------- actions ---------- */
function mmStart(){if(live()&&!confirm("Abandon the current game and start a new one?"))return;mmClose();newGame()}
function mmContinue(){if(loadGame())mmClose();else{clearSave();mmScreen("main")}}
function mmDecks(){MM.ret=MM.base||"main";$("mm").hidden=true;dbOpen()}
function mmLog(){mmClose();tg()}
function mmConcede(){if(!confirm("Concede this game?"))return;mmClose();end(1)}
function mmResetDecks(){if(!confirm("Reset all deck slots to the starter decks?"))return;try{ls()&&ls().removeItem("alamat.decks.v1")}catch(e){}DB=loadDB();mmScreen("settings")}
function mmDeleteSave(){if(!confirm("Delete the saved game?"))return;clearSave();mmScreen("settings")}
function initMenu(){loadSettings();
 document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;
  if(!$("mm").hidden){if(MM.screen==="main"||MM.screen==="pause"){if(live())mmClose()}else mmBack()}
  else if(!$("db").hidden)dbClose();else if(live())mmOpen("pause")})}
