/* Alamat TCG - Katalonan appearance. Layered canvas; art goes in assets/katalonan/<id>.png (1400x1800, transparent).
   A missing file is replaced by a drawn placeholder. Optional <id>-mask.png limits tinting to its solid areas. */
const KW=1400,KH=1800,KKEY="alamat.katalonan.v1",AVATAR={x:515,y:55,s:330};
/* [setting, label, file prefix, how many, "none" allowed]. Raise a number when you add art. */
const KPARTS=[["body","Body","body",2],["face","Face","face",3],["eyes","Eyes","eyes",4],["brows","Eyebrows","brows",3],["nose","Nose","nose",3],["mouth","Lips","mouth",3],["hair","Hair","hair",6],["top","Top","top",3],["bottom","Bottom","bottom",3],
 ["beard","Facial hair","beard",2,1],["mark","Markings","mark",2,1],["head","Headdress","head",2,1]];
const KCOLORS={skin:["Skin",["#f3cda4","#e0ac7a","#c68a59","#a96e43","#86522f","#5e3720"]],hairc:["Hair color",["#14100e","#2e1d14","#4d2e1b","#7a4a26","#8c2f1d","#c08a3e","#8f8b88","#e8e2da"]],eyec:["Eye color",["#2b170c","#5a3418","#8a5a22","#4f6b33","#3d5a75","#6d6a66"]]};
const KDEF={name:"",body:1,face:1,eyes:1,brows:1,nose:1,mouth:1,hair:1,top:1,bottom:1,beard:0,mark:0,head:0,skin:"#c68a59",hairc:"#14100e",eyec:"#5a3418"};
let KAT={...KDEF};
try{const s=typeof localStorage!=="undefined"&&localStorage.getItem(KKEY);if(s)Object.assign(KAT,JSON.parse(s))}catch(e){}
function katSave(){try{localStorage.setItem(KKEY,JSON.stringify(KAT))}catch(e){}}

const KIMG={};
function katImg(id){let r=KIMG[id];if(!r){r=KIMG[id]={img:new Image(),state:0};r.img.onload=()=>{r.state=1;katPaint()};r.img.onerror=()=>{r.state=-1;katPaint()};r.img.src=`assets/katalonan/${id}.png`}return r}
const id2=(p,n)=>p==="body"?"body-"+"ab"[n-1]:p+"-"+String(n).padStart(2,"0");

/* placeholders, drawn on the same 1400x1800 canvas as the real art */
function holder(g,part,n,col,back){const E=(x,y,rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()},B=(x,y,w,h,c,r=30)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()},
 L=(c,w,pts)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap="round";g.beginPath();g.moveTo(pts[0],pts[1]);g.quadraticCurveTo(pts[2],pts[3],pts[4],pts[5]);g.stroke()};
 g.save();if(!["body","hair","top","bottom"].includes(part)){g.translate(680,235);g.scale(.5,.5);g.translate(-700,-370)}
 if(part==="body"){const s=n===1?0:30;B(450+s,660,500-2*s,620,col,120);B(360+s,690,110,560,col,55);B(930-s,690,110,560,col,55);B(520,1220,150,520,col,60);B(730,1220,150,520,col,60);B(640,540,120,170,col)}
 else if(part==="face")E(700,370,[165,150,180][n-1],[205,215,195][n-1],col);
 else if(part==="eyes")for(const x of[630,770]){E(x,370,38,[18,24,14,28][n-1],"#fff")}
 else if(part==="iris")for(const x of[630,770])E(x,370,14,14,col);
 else if(part==="brows")for(const[x,d]of[[630,1],[770,-1]])L("#2a1a10",[14,20,9][n-1],[x-45,325,x,[300,318,285][n-1],x+45,325+d*(n===2?8:0)]);
 else if(part==="nose")L("#0006",10,[705,385,[690,665,720][n-1],450,720,455]);
 else if(part==="mouth")L("#8e3b34",[16,26,12][n-1],[650,500,700,[530,515,500][n-1],750,500]);
 else if(part==="hair"){if(back){if(n>2)B(510,260,380,[0,0,420,620,330,520][n-1],col,150)}else{g.fillStyle=col;g.beginPath();g.ellipse(700,290,190,150,0,Math.PI,0);g.fill();if(n===2||n===6)E(700,130,80,70,col);if(n===5)for(let i=0;i<7;i++)E(540+i*53,210+(i%2)*25,55,55,col)}}
 else if(part==="bottom")B(470,1100,460,[330,480,250][n-1],["#3a2418","#6b2a1c","#c99a3a"][n-1]);
 else if(part==="top"){B(450,700,500,460,["#8d2b22","#e9ddc4","#2f4a63"][n-1],70);L("#e0a93b",55,[480,720,700,900,930,1100])}
 else if(part==="beard"){if(n===1)L("#2a1a10",18,[640,475,700,455,760,475]);else E(700,545,85,55,"#2a1a10")}
 else if(part==="mark")for(const x of[590,810]){L("#7a1f14",12,[x-25,420,x,430,x+25,420]);if(n===2)L("#7a1f14",12,[x-25,450,x,460,x+25,450])}
 else if(part==="head"){B(525,225,350,55,n===1?"#a4281c":"#d9a32f");if(n===2)E(700,215,35,55,"#f6d77a")}g.restore()}

/* draw one layer, tinting it when a color is given */
let KBUF=null;
function layer(g,part,n,color,back){const id=id2(part,n)+(part==="hair"?(back?"-back":"-front"):""),r=katImg(id);
 if(r.state===0)return;
 if(r.state<0){holder(g,part,n,color,back);return}
 if(!color){g.drawImage(r.img,0,0,KW,KH);return}
 const m=katImg(id+"-mask");if(m.state===0)return;
 KBUF=KBUF||document.createElement("canvas");KBUF.width=KW;KBUF.height=KH;const b=KBUF.getContext("2d");
 b.drawImage(r.img,0,0,KW,KH);b.globalCompositeOperation="multiply";b.fillStyle=color;b.fillRect(0,0,KW,KH);
 b.globalCompositeOperation="destination-in";b.drawImage(r.img,0,0,KW,KH);if(m.state===1)b.drawImage(m.img,0,0,KW,KH);
 if(m.state===1){g.drawImage(r.img,0,0,KW,KH)}g.drawImage(KBUF,0,0)}
function katDraw(cv,head){const g=cv.getContext("2d"),k=KAT;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);
 if(head)g.setTransform(cv.width/AVATAR.s,0,0,cv.width/AVATAR.s,-AVATAR.x*cv.width/AVATAR.s,-AVATAR.y*cv.width/AVATAR.s);else g.setTransform(cv.width/KW,0,0,cv.height/KH,0,0);
 layer(g,"hair",k.hair,k.hairc,true);layer(g,"body",k.body,k.skin);layer(g,"face",k.face,k.skin);
 if(k.mark)layer(g,"mark",k.mark);
 layer(g,"eyes",k.eyes);layer(g,"iris",k.eyes,k.eyec);layer(g,"brows",k.brows,k.hairc);layer(g,"nose",k.nose,k.skin);layer(g,"mouth",k.mouth,k.skin);
 if(k.beard)layer(g,"beard",k.beard,k.hairc);
 layer(g,"bottom",k.bottom);layer(g,"top",k.top);layer(g,"hair",k.hair,k.hairc,false);
 if(k.head)layer(g,"head",k.head)}
function katPaint(){if(!document.querySelectorAll)return;document.querySelectorAll("canvas[data-kat]").forEach(c=>katDraw(c,c.dataset.kat==="head"))}

/* ---------- screen ---------- */
function mmKat(){const rows=KPARTS.map(([k,label,,max,none])=>`<div class="krow"><span>${label}</span><button onclick="katStep('${k}',-1)">&lsaquo;</button><b id="kv-${k}">${KAT[k]||"None"}</b><button onclick="katStep('${k}',1)">&rsaquo;</button></div>`).join("");
 const cols=Object.entries(KCOLORS).map(([k,[label,list]])=>`<div class="mml">${label}</div><div class="ksw">${list.map(c=>`<button class="${KAT[k]===c?"on":""}" style="background:${c}" aria-label="${label} ${c}" data-k="${k}" data-c="${c}" onclick="katColor(this)"></button>`).join("")}</div>`).join("");
 return`<div class="mmw kat"><div class="mmh">My Katalonan</div><div class="kgrid"><div class="kprev"><canvas data-kat="full" width="700" height="900"></canvas></div>
<div class="mmp"><input class="kname" maxlength="18" placeholder="Name your Katalonan" value="${esc(KAT.name)}" oninput="KAT.name=this.value;katSave()">${cols}${rows}</div></div>
<div class="mmbtns mmnav">${mmBtn("Randomize","katRandom()")}${mmBtn("Reset","katReset()")}${mmBtn("Done","mmBack()","pri")}</div></div>`}
function katStep(k,d){const p=KPARTS.find(x=>x[0]===k),lo=p[4]?0:1,n=p[3]-lo+1;KAT[k]=((KAT[k]-lo+d+n)%n)+lo;katSave();$("kv-"+k).textContent=KAT[k]||"None";katPaint()}
function katColor(el){KAT[el.dataset.k]=el.dataset.c;katSave();el.parentNode.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b===el));katPaint()}
function katRefresh(){katSave();$("mm").innerHTML=mmKat();katPaint()}
function katRandom(){for(const[k,,,max,none]of KPARTS)KAT[k]=Math.floor(Math.random()*(max+(none?1:0)))+(none?0:1);for(const[k,[,l]]of Object.entries(KCOLORS))KAT[k]=l[Math.floor(Math.random()*l.length)];katRefresh()}
function katReset(){KAT={...KDEF,name:KAT.name};katRefresh()}
