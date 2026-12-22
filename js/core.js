/* Alamat TCG - core. Loaded first: skill glossary, card constructors and the set registry. */
const SK={Mabilis:"Can attack the turn it is played.",Lipad:"Can only be blocked or attacked by Lipad creatures.",Tibay:"Takes 1 less damage.",Panangga:"Can block during Day.",
Paghilom:"End of your turn: heal your most damaged Nilalang, or your Katalonan.",Hamon:"Enemy attackers must attack this creature (unless they have Lipad).",
Bantay:"When an enemy Orasyon or effect targets another of your Nilalang, you may redirect it to this creature.",Salinlakas:"Once per turn, in Mantala at Pagtawag: tap it, then give another of your Nilalang +X ATK this turn. This creature gets -X ATK this turn.",
Sinag:"Can attack during Day. Weak at Night.","Walang-Takot":"Can attack during Day. No Night penalty. May Empower when played."};
const NO={x:"No change."},up=(a)=>({a,x:"+"+a+" ATK."}),hp1={h:1,x:"+1 HP."};
const N=(n,c,a,h,s,d,ni,o={})=>({t:"N",n,c,a,h,s,d,ni,...o});
const O=(n,c,x,fx,d,ni)=>({t:"O",n,c,x,fx,d,ni});

/* ---- registries filled by the set files (sets/*.js) through registerSet() ---- */
const CARDS={},LAHI_OF={},SHADE_OF={},TR={},STARTERS=[],SETS=[];
function registerSet(s){
 for(const k of Object.keys(s.cards))if(CARDS[k])throw new Error("Duplicate card key: "+k+" (set "+s.id+")");   /* check first: a failed set changes nothing */
 SETS.push({id:s.id,name:s.name});
 for(const[k,c]of Object.entries(s.cards)){c.set=s.id;CARDS[k]=c}
 Object.assign(LAHI_OF,s.lahiOf||{});Object.assign(SHADE_OF,s.shadeOf||{});Object.assign(TR,s.triggers||{});
 for(const d of s.starters||[])STARTERS.push({...d,set:s.id});
 for(const c of Object.values(s.cards)){if(LAHI_OF[c.n])c.lahi=LAHI_OF[c.n];if(c.t==="O"&&SHADE_OF[c.fx])c.shade=SHADE_OF[c.fx]}
}
