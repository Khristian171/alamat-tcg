/* Alamat TCG - interactive tutorial: a scripted duel with fixed cards. Edit the text in TSTEPS. */
let TUT=null;
const tq=s=>document.querySelector(s), mine=()=>G.P[0].f.find(c=>c.k==="duwende"), mySlot=()=>tq("#s0 .sl .fc");
const collected=()=>G.ph==="sum", inAtake=()=>G.ph==="atk", myRound=n=>()=>G.round===n&&G.t===0;
/* each step: [target, title, text, done]. With done: the player must do it. Without: they press Next. */
const TSTEPS=[
[()=>tq("#s1 .hpn"),"Welcome, Katalonan","This is your opponent’s Katalonan. Bring its Buhay (life) to 0 to win the duel."],
[()=>tq("#s0 .hpn"),"Kalasag","Your 5 Kalasag are your shields. An attack that reaches you breaks one, and that card goes to your hand."],
[()=>tq("#hand"),"Your Kamay","These are the cards in your hand. The number at the top left of each card is its Alay cost."],
[()=>tq("#ph"),"Collect Alay","Alay is the offering that pays for your cards. You gain 1 more every turn. Press Collect Alay.",collected],
[()=>tq(`#hand .fc[data-id="${TUT.duwende}"]`),"Summon Duwende","Duwende costs 1 Alay, and you have 1. Tap it to summon it.",()=>!!mine()],
[()=>tq("#daypill"),"Araw and Gabi","It is Day (Araw). Day and Night switch every 2 rounds. At Day, only Sinag and Walang-Takot creatures can attack."],
[mySlot,"Two personas","Every card has an Araw and a Gabi panel. The lit one is active. At Day, Duwende gains Tibay and takes 1 less damage. Press and hold, or hover, to read a card."],
[mySlot,"Why can’t it attack?","A creature cannot attack on the turn it is summoned unless it has Mabilis. It is also Day, and Duwende has no Sinag. It can still defend, thanks to Panangga."],
[()=>tq("#end"),"End your turn","Press End Turn and let your opponent play.",myRound(2)],
[()=>tq("#ph"),"A new turn","Collect Alay again. You draw a card and now have 2 Alay.",collected],
[()=>tq("#ph"),"Three phases","A turn goes Alay, then Mantala at Pagtawag (summon), then Atake. Press Go to Atake.",inAtake],
[mySlot,"Still Day","Duwende is ready, but it is still Day, so it cannot attack. Night is coming."],
[()=>tq("#end"),"Pass the turn","Press End Turn.",myRound(3)],
[()=>tq("#daypill"),"Gabi has fallen","It is Night. Everyone can attack and defend, and Duwende’s Gabi panel gives it +1 Atake."],
[()=>tq("#ph"),"Collect Alay","Collect your Alay to begin the turn.",collected],
[()=>tq("#ph"),"To battle","Press Go to Atake.",inAtake],
[mySlot,"Choose your attacker","Tap your Duwende.",()=>!!sel],
[()=>tq("#s1 .hpn"),"Attack","Now tap the opponent’s Katalonan.",()=>G.P[1].kal.length<5],
[()=>tq("#s1 .hpn"),"A Kalasag broke","One of their shields broke and the card went to their hand. With no Kalasag left, attacks take Buhay."],
[()=>tq("#end"),"End your turn","Watch out: their Duwende can attack at Night.",()=>!$("md").hidden],
[()=>tq("#md>div"),"Defend","Block with your Duwende and both creatures fall. Choose No block and you lose a Kalasag but keep Duwende. Your choice.",()=>$("md").hidden],
[null,"You are ready","You learned Alay, summoning, Day and Night, attacking and defending. Orasyon, Anting-anting, Sagradong Lugar and Gabay add more tricks. Build your deck in Collection."]];

function tutStart(){mmClose();if(TUT)tutStop();
 const many=(k,n)=>Array.from({length:n},()=>mk(k));
 const side=(hand)=>({hp:20,kal:many("duwende",5),hand,deck:many("kapre",10),f:[],max:0,al:0,dis:[]});
 uid=0;sel=pend=null;busy=false;
 const hand=["duwende","kapre","tikbalang","aswang","bakunawa"].map(mk);
 G={id:++GID,tut:true,began:true,idle:false,t:0,first:0,round:1,day:true,lugar:null,dn:1,ph:"al",left:2,over:false,log:[],P:[side(hand),side(many("duwende",2))]};
 TUT={i:0,duwende:hand[0].id,runAI,aiBlock,els:[]};runAI=tutAI;aiBlock=()=>null;
 for(let n=0;n<5;n++){const d=document.createElement("div");d.className="tdim";document.body.appendChild(d);TUT.els.push(d)}
 const tip=document.createElement("div");tip.id="ttip";document.body.appendChild(tip);TUT.tip=tip;
 document.body.classList.add("tut");startTurn(0);render();TUT.timer=setInterval(tutTick,150);tutTick()}
async function tutAI(i){const id=G.id,p=G.P[1];busy=true;render();await sl(900);if(G.id!==id)return;
 collect(1);
 if(G.round===2){const c=p.hand.find(x=>x.k==="duwende");if(c)playN(1,c,false)}
 render();await sl(900);if(G.id!==id)return;
 if(G.round===3&&p.f[0]){G.ph="atk";await doAttack(1,p.f[0]);await sl(600);if(G.id!==id)return}
 busy=false;endTurn(1)}
function tutStop(){if(!TUT)return;clearInterval(TUT.timer);runAI=TUT.runAI;aiBlock=TUT.aiBlock;TUT.els.forEach(e=>e.remove());TUT.tip.remove();document.body.classList.remove("tut");TUT=null}
function tutExit(){tutStop();$("md").hidden=true;newGame({idle:true});mmOpen("main")}
function tutNext(){if(TUT.i>=TSTEPS.length-1)return tutExit();TUT.i++;tutTick()}
function tutTick(){if(!TUT)return;if(!G.tut)return tutStop();
 let s=TSTEPS[TUT.i];
 if(s[3]&&s[3]()){TUT.i++;s=TSTEPS[TUT.i]}
 const waiting=G.t===1&&$("md").hidden;
 const el=waiting||!s[0]?null:s[0](),r=el&&el.getBoundingClientRect(),W=innerWidth,H=innerHeight;
 const x=r?Math.max(0,r.left-6):0,y=r?Math.max(0,r.top-6):0,x2=r?Math.min(W,r.right+6):0,y2=r?Math.min(H,r.bottom+6):0;
 const box=r?[[0,0,W,y],[0,y2,W,H-y2],[0,y,x,y2-y],[x2,y,W-x2,y2-y],[x,y,x2-x,y2-y]]:[[0,0,W,H],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]];
 TUT.els.forEach((d,n)=>{const[a,b,c,e]=box[n];d.style.cssText=`left:${a}px;top:${b}px;width:${c}px;height:${e}px`;
  if(n===4){d.classList.add("ring");d.style.pointerEvents=s[3]?"none":"auto"}});
 const html=waiting?`<b>Opponent’s turn</b><p>Watch what they do.</p>`:`<b>${s[1]}</b><p>${s[2]}</p>${s[3]?"":`<button onclick="tutNext()">${TUT.i===TSTEPS.length-1?"Finish":"Next"}</button>`}`;
 const full=html+`<a onclick="tutExit()">Skip tutorial</a>`,tip=TUT.tip;if(TUT.html!==full){TUT.html=full;tip.innerHTML=full}
 const tw=tip.offsetWidth,th=tip.offsetHeight;let tx=(W-tw)/2,ty=(H-th)/2;
 if(r){tx=Math.min(W-tw-8,Math.max(8,(x+x2-tw)/2));
  if(y2+th+10<H)ty=y2+10;else if(y-th-10>0)ty=y-th-10;else{ty=Math.max(8,(H-th)/2);tx=x>W-x2?Math.max(8,x-tw-10):Math.min(W-tw-8,x2+10)}}
 tip.style.left=tx+"px";tip.style.top=ty+"px"}
