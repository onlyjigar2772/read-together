/* ===== READ TOGETHER APP (Zero build step, file:// & HTTPS compatible) ===== */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const AVATARS=['🦊','🐼','🐯','🦁','🐸','🐙','🦄','🐳','🐰','🐻','🦉','🐝'];

const PKEY='readtogether.v1';
const PREVKEY='readtogether.prev.v1';
const CORRUPTKEY='readtogether.corrupt.v1';
const KEEP_COPIES=3;
const VKEY='readtogether.voice.v1';
const SAVE_VERSION=2;
const TRACE_TIPS=['short','full','off'];
const PATIENCE=['relaxed','strict'];
/* My own stickers: pictures the parent adds. Declared here because load() checks their ids. */
const OWN_ID=/^own-[a-z0-9]{1,24}$/;
const OWN_DATA=/^data:image\/(png;base64,iVBOR|jpeg;base64,\/9j\/)[A-Za-z0-9+\/]*={0,2}$/;
const OWN_MAX=40,OWN_DATA_MAX=400000,OWN_PX=256;

/* ---- Local date helpers (never UTC toISOString, so evening sessions stay on today) ---- */
function fmtLocalDate(d){
 const y=d.getFullYear();
 const m=String(d.getMonth()+1).padStart(2,'0');
 const day=String(d.getDate()).padStart(2,'0');
 return `${y}-${m}-${day}`;
}
function todayStr(){return fmtLocalDate(new Date());}
function parseLocalDate(str){
 const m=String(str||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);
 if(!m)return null;
 return new Date(+m[1],+m[2]-1,+m[3]);
}
function daysBetween(aStr,bStr){
 const a=parseLocalDate(aStr),b=parseLocalDate(bStr);
 if(!a||!b)return 999;
 return Math.round((b.getTime()-a.getTime())/86400000);
}
function addDaysStr(str,delta){
 const d=parseLocalDate(str)||new Date();
 d.setDate(d.getDate()+delta);
 return fmtLocalDate(d);
}

/* ---- Progress state & data safety (versioned v2 + snapshot before migrate/restore) ---- */
/* Interactive reading: allowed = parent switch, on = switch on the reading page */
function defListen(){return {allowed:false,on:false,check:false,sentences:0,words:0,right:0,wrong:0};}
function mk(n,a,h){
 const hand=(h==='left'||h==='right')?h:'';
 return {
  // The child's stable id: My world items made only for this child point to it. Made once, never changed.
  wid:newKidId(),
  name:String(n||'Child').trim().slice(0,20)||'Child',
  av:a||'🦊',
  hand,
  handSet:!!hand,
  sounds:{},
  tricky:{},
  sight:{},
  ptNames:worldNoCalls(), // the names used in My world sentences
  sayHidden:{}, // My world pages with "Things I can say" hidden
 general:{}, // My world pages where the parent chose to show (1) or hide (0) the general words
  stories:{},
  found:{},
  greetings:{},
  bedtime:{},
  daytime:{},
  tracing:{},
  traceTips:'short',
  patience:'relaxed',
  numbers:{},
  math:{},
  world:{},
  history:{},
  starLog:{},
  stars:0,
  coins:0,
  coinCap:COIN_DAILY_CAP,
  capV:COIN_CAP_V,
  coinDay:{},
  coinLog:[],
  owned:[],
  copies:{},
  boards:[],
  boardAt:0,
  bgV:BOARD_BG_V,
  listen:defListen()
 };
}
function normObj(v){return (v&&typeof v==='object'&&!Array.isArray(v))?v:{};}
function normKid(k){
 k=normObj(k);
 k.sounds=normObj(k.sounds);
 k.tricky=normObj(k.tricky);
 k.stories=normObj(k.stories);
 k.found=normObj(k.found);
 k.greetings=normObj(k.greetings);
 k.bedtime=normObj(k.bedtime);
 k.daytime=normObj(k.daytime);
 k.tracing=normObj(k.tracing);
 k.traceTips=TRACE_TIPS.includes(k.traceTips)?k.traceTips:'short';
 k.patience=PATIENCE.includes(k.patience)?k.patience:'relaxed';
 k.numbers=normObj(k.numbers);
 k.math=normObj(k.math);
 k.history=normObj(k.history);
 k.starLog=normObj(k.starLog);
 k.stars=Math.min(100000,Math.max(0,Math.floor(+k.stars||0)));
 for(let lv=1;lv<=5;lv++){const n=k.math['L'+lv];if(n!==undefined)k.math['L'+lv]=Math.max(0,Math.floor(+n||0));}
 for(const e of Object.keys(k.found)){if(!Array.isArray(k.found[e]))delete k.found[e];}
 k.name=String(k.name||'Child').slice(0,20)||'Child';
 k.av=(typeof k.av==='string'&&k.av.length<=8&&k.av)||'🦊';
 k.hand=(k.handSet!==false&&(k.hand==='left'||k.hand==='right'))?k.hand:'';
 k.handSet=!!k.hand;
 normCoins(k);
 normBoards(k);
 normCopies(k);
 normSight(k);
 normCallNames(k); // older saves also hold pretend and ptPeople: they are left as they are, and not used
 normWorld(k);
 if(k.wid!==undefined&&!(typeof k.wid==='string'&&WORLD_KID_ID.test(k.wid)))delete k.wid;
 const l=normObj(k.listen),n=v=>toInt(v,0,1000000,0);
 k.listen={allowed:l.allowed===true,on:l.on===true,check:l.check===true,sentences:n(l.sentences),words:n(l.words),right:n(l.right),wrong:n(l.wrong)};
 return k;
}
const toInt=(v,min,max,dflt)=>{const n=Math.floor(Number(v));return Number.isFinite(n)?Math.min(max,Math.max(min,n)):dflt;};
const shortStr=(v,max)=>typeof v==='string'?v.slice(0,max):'';
function normCoins(k){
 k.coins=toInt(k.coins,0,1000000,0);
 k.coinCap=toInt(k.coinCap,0,COIN_CAP_MAX,COIN_DAILY_CAP);
 // Once per save: an old default cap (20 or 100) moves up. capV stops a later parent choice of that number being changed.
 if(k.capV!==COIN_CAP_V){if(COIN_OLD_DAILY_CAPS.includes(k.coinCap))k.coinCap=COIN_DAILY_CAP;k.capV=COIN_CAP_V;}
 const days=normObj(k.coinDay),out={};
 for(const d of Object.keys(days).filter(d=>parseLocalDate(d)).sort().slice(-30)){
  const v=normObj(days[d]);
  out[d]={keys:(Array.isArray(v.keys)?v.keys:[]).filter(x=>typeof x==='string').map(x=>x.slice(0,80)).slice(-250),earned:toInt(v.earned,0,COIN_CAP_MAX,0)};
 }
 k.coinDay=out;
 k.coinLog=(Array.isArray(k.coinLog)?k.coinLog:[]).slice(-100).map(x=>{x=normObj(x);return {d:shortStr(x.d,10),n:toInt(x.n,-1000000,1000000,0),why:shortStr(x.why,80),t:['earn','spend','parent'].includes(x.t)?x.t:'earn'};});
 k.owned=[...new Set((Array.isArray(k.owned)?k.owned:[]).filter(id=>typeof id==='string'&&(OWN_ID.test(id)||SHOP_ITEMS.some(i=>i.id===id))))].slice(0,600);
}
/* Real rewards are set up by a parent and shared by all children */
function normRewards(list){
 return (Array.isArray(list)?list:[]).slice(0,30).map(x=>{x=normObj(x);return {id:shortStr(x.id,24).replace(/[^\w-]/g,''),name:shortStr(x.name,30).trim(),e:shortStr(x.e,8)||'🎁',price:toInt(x.price,1,100000,1)};}).filter(x=>x.id&&x.name);
}
function defState(){return {version:SAVE_VERSION,cur:0,kids:[],rewards:[]};}
/* Lists of raw saves, newest last. A pre-list value (one raw save) reads as a single entry. */
function readCopies(key){
 let s='';
 try{s=localStorage.getItem(key)||'';}catch(e){return [];}
 if(!s)return [];
 try{const a=JSON.parse(s);if(Array.isArray(a))return a.filter(x=>x&&typeof x.raw==='string');}catch(e){}
 return [{at:'',raw:s}];
}
function writeCopies(key,list){
 try{localStorage.setItem(key,JSON.stringify(list.slice(-KEEP_COPIES)));return true;}catch(e){return false;}
}
function saveSnapshot(raw){
 if(!raw||typeof raw!=='string'||raw.length<=2)return;
 const list=readCopies(PREVKEY);
 if(list.length&&list[list.length-1].raw===raw)return;
 list.push({at:new Date().toISOString(),raw});
 // If storage is tight, drop the oldest copies until the newest one fits
 while(list.length&&!writeCopies(PREVKEY,list))list.shift();
}
function getSnapshots(){return readCopies(PREVKEY).reverse();}

/* ---- Unreadable or newer saves: keep the raw text before anything can overwrite it ---- */
let SAVE_LOCK=false; // true = never write PKEY (newer save, or the raw copy could not be stored)
let LOAD_NOTICE='';  // '' | 'corrupt' | 'newer'
function keepRawCopy(raw,reason){
 const list=readCopies(CORRUPTKEY);
 if(list.some(x=>x.raw===raw))return true; // same text on every reload must not push older copies out
 list.push({at:new Date().toISOString(),reason,raw});
 return writeCopies(CORRUPTKEY,list);
}
function hideCopyNotices(){writeCopies(CORRUPTKEY,readCopies(CORRUPTKEY).map(x=>Object.assign(x,{seen:true})));}
function validateBackupObj(j){
 if(!j||typeof j!=='object')return {ok:false,err:'Backup text is not a valid JSON object.'};
 if(!Array.isArray(j.kids))return {ok:false,err:'Backup is missing a kids list.'};
 if(j.kids.length>12)return {ok:false,err:'Backup has too many child profiles.'};
 const kids=j.kids.map(normKid);
 const cur=kids.length?Math.max(0,Math.min(kids.length-1,+j.cur||0)):0;
 return {
  ok:true,
  data:{version:SAVE_VERSION,cur,kids,rewards:normRewards(j.rewards)},
  meta:{
   rewards:normRewards(j.rewards).map(r=>`${r.e} ${r.name} (${r.price})`),
   sourceVersion:Number(j.version)||1,
   exportedAt:j.exportedAt||null,
   kids:kids.map(k=>({
    name:k.name,
    av:k.av,
    stars:k.stars,
    coins:k.coins,
    mic:k.listen.allowed,
    sounds:Object.keys(k.sounds).length,
    tricky:Object.values(k.tricky).filter(x=>x==='k').length,
    stories:Object.keys(k.stories).length,
    sight:Object.values(k.sight).filter(x=>x==='k').length,
    daytime:Object.keys(k.daytime).length,
    bedtime:Object.keys(k.bedtime).length,
    tracing:Object.keys(k.tracing).length,
    numbers:Object.keys(k.numbers).length,
    math:[1,2,3,4,5].reduce((s,lv)=>s+(k.math['L'+lv]||0),0)
   }))
  }
 };
}
function load(){
 SAVE_LOCK=false;LOAD_NOTICE='';
 let raw=null;
 try{raw=localStorage.getItem(PKEY);}catch(e){return defState();}
 if(!raw)return defState();
 let j=null,v={ok:false};
 try{j=JSON.parse(raw);v=validateBackupObj(j);}catch(e){v={ok:false};}
 const newer=!!j&&Number(j.version)>SAVE_VERSION;
 if(newer||!v.ok){
  LOAD_NOTICE=newer?'newer':'corrupt';
  const kept=keepRawCopy(raw,LOAD_NOTICE);
  SAVE_LOCK=newer||!kept;
  return v.ok?v.data:defState();
 }
 // Snapshot older unversioned/v1 saves before migrating to v2
 if((Number(j.version)||1)<SAVE_VERSION){
  saveSnapshot(raw);
  try{localStorage.setItem(PKEY,JSON.stringify(v.data));}catch(e){}
 }
 return v.data;
}
/* ---- Child ids (wid) ----
   My world items made only for one child store that child's wid. Before version 21 a wid was made only the first
   time it was needed and lived only in the main save, so any older copy of the save written over it (a second open
   copy of the app, a restored backup or Undo from before) left the items pointing at an id no child had, and both
   children then saw only the shared items. Now every child gets a wid when the save is read or the child is made,
   and every wid is also listed, with the child's name, under its own key so that a lost one can be found again. */
const KIDIDKEY='readtogether.kidids.v1';
const KIDID_MAX=60;
let KIDID_LAST='';
let KID_REPAIRS=[]; // what was repaired or could not be, shown in Parent area -> My world photos
function newKidId(){
 let id,used=[];
 try{used=P.kids.map(k=>k.wid);}catch(e){} // P is not there yet while the save is read
 do id='k'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);while(used.includes(id));
 return id;
}
/* [{wid,name}], oldest first */
function readKidIds(){
 try{const a=JSON.parse(localStorage.getItem(KIDIDKEY)||'[]');if(Array.isArray(a))return a.filter(x=>x&&typeof x.wid==='string'&&WORLD_KID_ID.test(x.wid)&&typeof x.name==='string');}catch(e){}
 return [];
}
function rememberKidIds(kids){
 const list=readKidIds();
 for(const k of kids){
  if(!k.wid)continue;
  const at=list.findIndex(x=>x.wid===k.wid);
  if(at>=0&&list[at].name===k.name)continue;
  if(at>=0)list.splice(at,1);
  list.push({wid:k.wid,name:k.name});
 }
 const text=JSON.stringify(list.slice(-KIDID_MAX));
 if(text===KIDID_LAST)return;
 try{localStorage.setItem(KIDIDKEY,text);KIDID_LAST=text;}catch(e){}
}
/* wid -> child name, from the id list and from every kept copy of the save on this device */
function knownKidIds(){
 const m=new Map();
 const add=k=>{if(k&&typeof k.wid==='string'&&WORLD_KID_ID.test(k.wid)&&typeof k.name==='string'&&!m.has(k.wid))m.set(k.wid,k.name);};
 readKidIds().slice().reverse().forEach(add);
 for(const key of [PREVKEY,CORRUPTKEY]){
  for(const c of readCopies(key)){try{const j=JSON.parse(c.raw);if(j&&Array.isArray(j.kids))j.kids.forEach(add);}catch(e){}}
 }
 return m;
}
const kidKey=s=>String(s||'').replace(/\s+/g,' ').trim().toLowerCase();
/* Every child gets a wid, and no two share one. A child without one gets back the one last used for that name on
   this device if there is exactly one such name, else a new one. Returns true when anything changed. */
function ensureKidIds(kids){
 let changed=false;
 const known=knownKidIds(),used=new Set();
 kids.forEach((k,i)=>{
  if(k.wid&&used.has(k.wid)){
   KID_REPAIRS.push(`${k.name} had the same id as another child. Items made for that id now show for ${kids.find(c=>c.wid===k.wid).name} only; check them in the list below.`);
   delete k.wid;
  }
  if(!k.wid){
   const same=[...known].filter(([wid,name])=>kidKey(name)===kidKey(k.name)&&!used.has(wid)&&!kids.some(c=>c!==k&&c.wid===wid));
   const sameName=kids.filter(c=>kidKey(c.name)===kidKey(k.name)).length;
   if(same.length&&sameName===1){k.wid=same[0][0];KID_REPAIRS.push(`${k.name}'s id was missing and was found again from an earlier save on this device.`);}
   else{
    let id;do id=newKidId();while(used.has(id)||kids.some(c=>c.wid===id));
    k.wid=id;
   }
   changed=true;
  }
  used.add(k.wid);
 });
 return changed;
}
let P=load();
if(ensureKidIds(P.kids)&&!SAVE_LOCK){try{localStorage.setItem(PKEY,JSON.stringify(Object.assign(P,{version:SAVE_VERSION})));}catch(e){}}
rememberKidIds(P.kids);
function save(){
 rememberKidIds(P.kids);
 if(SAVE_LOCK)return;
 P.version=SAVE_VERSION;
 try{localStorage.setItem(PKEY,JSON.stringify(P));}catch(e){}
}
function downloadText(name,text){
 const blob=new Blob([text],{type:'application/json'});
 const url=URL.createObjectURL(blob);
 const link=document.createElement('a');
 link.href=url;link.download=name;
 document.body.appendChild(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
const hasKid=()=>P.kids.length>0;
const kid=()=>P.kids[P.cur]||mk('Child','🦊','right');
function otherKidName(){
 if(P.kids.length>1){
  const other=P.kids.find((_,i)=>i!==P.cur);
  if(other&&other.name)return other.name;
 }
 return 'a friend';
}

/* ---- Review tracking, streaks ("4 days in a row"), and daily star cap ---- */
function recordPractice(itemKey,bucket){
 if(!hasKid())return;
 const k=kid(),td=todayStr();
 if(!itemKey)return;
 const h=k.history[itemKey]||{dates:[],last:'',count:0};
 h.dates=Array.isArray(h.dates)?h.dates:[];
 if(!h.dates.includes(td)){
  h.dates.push(td);
  if(h.dates.length>60)h.dates=h.dates.slice(-60);
 }
 h.last=td;
 h.count=(h.count||0)+1;
 if(bucket)h.b=bucket;
 k.history[itemKey]=h;
 // Track daily session bucket completions for Today screen
 if(bucket){
  const bk='daily:'+bucket;
  const dh=k.history[bk]||{dates:[],last:'',count:0};
  dh.dates=Array.isArray(dh.dates)?dh.dates:[];
  if(!dh.dates.includes(td)){dh.dates.push(td);if(dh.dates.length>30)dh.dates=dh.dates.slice(-30);}
  dh.last=td;dh.count=(dh.count||0)+1;
  k.history[bk]=dh;
  if(TODAY_STEPS.includes(bucket)){
   earnCoins('todayStep',bucket);
   if(TODAY_STEPS.every(b=>bucketDoneToday(k,b)))earnCoins('todayAll','all');
  }
 }
}

/* ---- Coins: earn for finishing, spend in the shop. The balance never goes below zero. ---- */
function logCoins(k,n,why,t){
 k.coinLog.push({d:todayStr(),n,why:String(why).slice(0,80),t});
 if(k.coinLog.length>100)k.coinLog=k.coinLog.slice(-100);
}
/* Pays a rule once per item per day (every time for repeat rules), up to the daily cap. Returns the coins paid. */
function earnCoins(rule,item){
 if(!hasKid())return 0;
 const r=COIN_RULES[rule],k=kid(),td=todayStr(),key=(rule+':'+item).slice(0,80);
 const day=k.coinDay[td]||{keys:[],earned:0};
 if(!r.repeat&&day.keys.includes(key))return 0;
 const n=Math.min(r.coins,Math.max(0,k.coinCap-day.earned));
 // The daily limit is reached: say so kindly, never pay 0 in silence
 if(!n){capFeedback();return 0;}
 if(!r.repeat)day.keys.push(key);
 day.earned+=n;k.coinDay[td]=day;
 Object.keys(k.coinDay).sort().slice(0,-30).forEach(d=>delete k.coinDay[d]);
 k.coins+=n;logCoins(k,n,r.why,'earn');save();
 COIN_BUMP=Date.now();hdr();coinFeedback(n,day.earned>=k.coinCap?r.why+' '+CAP_MSG:r.why,k.coins);
 return n;
}
/* Parent changes and purchases. Returns the change actually made. */
function changeCoins(k,delta,why,t){
 const n=Math.max(-k.coins,Math.floor(Number(delta))||0);
 if(!n)return 0;
 k.coins+=n;logCoins(k,n,why,t);save();hdr();
 return n;
}
function spendCoins(k,price,why){
 if(k.coins<price)return false;
 changeCoins(k,-price,why,'spend');
 return true;
}
function earnedToday(k){const d=k.coinDay[todayStr()];return d?d.earned:0;}
const CAP_MSG='You have earned all your coins for today. Great practice!';
let CAP_SHOWN=0;
/* Shown when a finish would have paid but the daily limit is used up. At most every 20 seconds, so it does not nag. */
function capFeedback(){
 const now=Date.now();
 if(now-CAP_SHOWN<20000)return;
 CAP_SHOWN=now;
 document.querySelectorAll('.coin-pop').forEach(x=>x.remove());
 const d=document.createElement('div');
 d.className='coin-pop cap';d.innerHTML=coinDeco+' '+esc(CAP_MSG);
 document.body.appendChild(d);
 const live=$('#coin-live');if(live)live.textContent=CAP_MSG;
 setTimeout(()=>d.remove(),3500);
}
function earnedThisWeek(k){
 const from=addDaysStr(todayStr(),-6);
 return Object.keys(k.coinDay).filter(d=>d>=from).reduce((s,d)=>s+k.coinDay[d].earned,0);
}
/* One coin for each attempt: undo and redo, or a second tap, do not pay again. trBuildScene starts a new attempt. */
function payTracing(){
 if(TR.paid)return;
 TR.paid=true;earnCoins('tracing',TR.key);
}
/* Single items (a sound, a sight word, a tricky or common word) also pay one coin for each attempt.
   An attempt is one view of a card: go() starts a new one when another card or page is shown. */
const ATT={view:'',paid:new Set()};
function attemptSync(){
 const pk=activePageKey(),card=pk==='letters'?U.letter:pk==='sight'?`${SW.all}:${SW.set}:${SW.i}`:pk==='tricky'?`${U.tl}:${U.ti}`:pk==='world'?worldView():pk==='vocab'?`${U.theme}:${U.vcard}`:pk==='greet'?U.gsel:'';
 const view=`${P.cur}|${pk}|${card}`;
 if(view!==ATT.view){ATT.view=view;ATT.paid.clear();}
}
function payItem(rule,key){
 if(ATT.paid.has(key))return;
 ATT.paid.add(key);earnCoins(rule,key);
}
/* "I know it" moves straight to the next card, so the second tap of a double tap must not mark that one */
const MARK_GAP_MS=600;
let MARKED_AT=-Infinity;
const BUY_GAP_MS=1000;
let BOUGHT_AT=-Infinity;
/* The gold coin picture. coinIco is read as "coins"; coinDeco is for places whose text already says it. */
const coinIco='<span class="gcoin" role="img" aria-label="coins"></span>';
const coinDeco='<span class="gcoin" aria-hidden="true"></span>';
/* Coins earned close together (a step and its item) are shown as one message */
let COIN_POP={n:0,timer:null};
let COIN_BUMP=0; // when coins were last earned: the header counter pops for a moment
function coinFeedback(n,why,balance){
 COIN_POP.n+=n;
 const msg=`+${COIN_POP.n} coin${COIN_POP.n===1?'':'s'}! ${why}`;
 document.querySelectorAll('.coin-pop').forEach(x=>x.remove());
 const d=document.createElement('div');
 d.className='coin-pop';d.innerHTML=coinDeco+' '+esc(msg);
 document.body.appendChild(d);
 const live=$('#coin-live');if(live)live.textContent=`${msg} You now have ${balance}.`;
 clearTimeout(COIN_POP.timer);
 COIN_POP.timer=setTimeout(()=>{COIN_POP.n=0;d.remove();},2800);
 try{if(ACTX){tone(ACTX.destination,987.77,ACTX.currentTime,0.12,0.09);tone(ACTX.destination,1318.5,ACTX.currentTime+0.09,0.28,0.09);}}catch(e){}
 // Optional spoken message, queued after the praise that is already being said
 if(VS.coinSay&&SS){const h=HUSH;setTimeout(()=>{if(h===HUSH&&!SW.playing&&!WW.playing)say1(msg);},1600);}
}
function streakDays(k,itemKey){
 const h=k&&k.history&&k.history[itemKey];
 if(!h||!Array.isArray(h.dates)||!h.dates.length)return 0;
 const set=new Set(h.dates);
 const td=todayStr();
 let cur=set.has(td)?td:(set.has(addDaysStr(td,-1))?addDaysStr(td,-1):null);
 if(!cur)return 0;
 let n=0;
 while(set.has(cur)){n++;cur=addDaysStr(cur,-1);}
 return n;
}
function bucketDoneToday(k,bucket){
 const h=k&&k.history&&k.history['daily:'+bucket];
 return !!(h&&h.last===todayStr());
}
function starsToday(k){
 const arr=(k&&k.starLog&&k.starLog[todayStr()])||[];
 return Array.isArray(arr)?arr.length:0;
}
function awardStar(itemKey){
 if(!hasKid())return false;
 const k=kid(),td=todayStr();
 k.starLog=normObj(k.starLog);
 const list=Array.isArray(k.starLog[td])?k.starLog[td]:[];
 const key=String(itemKey||'general');
 if(list.includes(key))return false;
 list.push(key);
 k.starLog[td]=list;
 // Trim starLog to last 30 days to keep storage tidy
 const keys=Object.keys(k.starLog).sort();
 if(keys.length>30)keys.slice(0,keys.length-30).forEach(old=>delete k.starLog[old]);
 k.stars=(k.stars||0)+1;
 save();
 hdr();
 return true;
}
function itemLabel(itemKey){
 if(itemKey.startsWith('sound:')){const id=itemKey.slice(6);const l=LBY[id];return l?`Sound "${l.g}" (${l.word})`:itemKey;}
 if(itemKey.startsWith('tricky:')){const w=itemKey.slice(7);return `${COMMON.some(x=>x.w===w)?'Common word':'Tricky'} "${w}"`;}
 if(itemKey.startsWith('sight:'))return `Sight word "${itemKey.slice(6)}"`;
 if(itemKey.startsWith('pretend'))return 'Pretend play'; // history from the removed page
 if(itemKey.startsWith('story:')){const s=STORIES.find(x=>x.id===itemKey.slice(6));return s?`Story "${s.t}"`:itemKey;}
 if(itemKey.startsWith('greet:')){const g=GBY[itemKey.slice(6)];return g?`Greeting "${g.phrase}"`:itemKey;}
 if(itemKey.startsWith('bed:')){const b=BTBY[itemKey.slice(4)];return b?`Bedtime "${b.t}"`:itemKey;}
 if(itemKey.startsWith('day:')){const b=DTBY[itemKey.slice(4)];return b?`Daytime "${b.t}"`:itemKey;}
 if(itemKey.startsWith('trace:'))return `Trace ${itemKey.slice(6).replace(/^[ULWN]:/,'')}`;
 if(itemKey.startsWith('num:'))return `Number ${itemKey.slice(4)}`;
 return itemKey;
}
function dueItems(k){
 const td=todayStr();
 const out=[];
 // 1. Sounds marked known that haven't hit 4 days in a row, or haven't been seen in spaced interval
 LETTERS.forEach(l=>{
  if(!k.sounds[l.id])return;
  const key='sound:'+l.id;
  const h=k.history[key];
  const st=streakDays(k,key);
  const gap=h&&h.last?daysBetween(h.last,td):1;
  const needGap=st>=4?7:1;
  if(gap>=needGap&&(!h||h.last!==td)){
   out.push({key,label:`Sound "${l.g}"`,sub:st?`${st}/4 day streak`:'Due for review',section:'reading',subTab:'letters',action:{type:'letter',id:l.id,grp:l.grp},gap,st});
  }
 });
 // 2. Tricky words marked known or practice again
 SIGHT_DECK.forEach(t=>{
  const status=k.tricky[t.w];
  if(!status)return;
  const key='tricky:'+t.w;
  const h=k.history[key];
  const st=streakDays(k,key);
  const gap=h&&h.last?daysBetween(h.last,td):1;
  const needGap=status==='a'?0:(st>=4?7:1);
  if(gap>=needGap&&(!h||h.last!==td||status==='a')){
   out.push({key,label:`${t.common?'Common word':'Tricky'} "${t.w}"`,sub:status==='a'?'Practice again':(st?`${st}/4 day streak`:'Due for review'),section:'reading',subTab:'tricky',action:{type:'tricky',lv:t.lv,w:t.w},gap,st});
  }
 });
 out.push(...sightDue(k));
 return out.sort((a,b)=>(b.gap-a.gap)||(a.st-b.st)).slice(0,8);
}
function nextUnlearnedSound(k){
 for(let g=1;g<=5;g++){
  const l=LETTERS.find(x=>x.grp===g&&!k.sounds[x.id]);
  if(l)return l;
 }
 return null;
}
function nextBlendWord(k){
 const T=taughtFor(k);
 const list=BLENDW.filter(x=>decodable(x.w,T));
 const pool=list.length?list:BLENDW.filter(x=>x.grp===1);
 return pool.find(x=>!k.history['blend:'+x.w])||pool[0];
}
function nextStory(k){
 return STORIES.find(s=>!k.stories[s.id])||STORIES[0];
}

/* ---- Voice settings & quality ranking ---- */
let VS={voice:'',rate:0.8,auto:true};
try{const v=JSON.parse(localStorage.getItem(VKEY));if(v)VS=Object.assign(VS,v);}catch(e){}
function saveVS(){try{localStorage.setItem(VKEY,JSON.stringify(VS));}catch(e){}}
const SS='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
let VOICES=[],VOICE=null;
function langRank(l){l=(l||'').replace('_','-');return /^en-US$/i.test(l)?0:/^en-GB$/i.test(l)?1:/^en-AU$/i.test(l)?2:3;}
function voiceQualityRank(v){
 const n=(v.name||'').toLowerCase();
 if(/premium|natural|neural/.test(n))return 0;
 if(/enhanced|siri/.test(n))return 1;
 if(/samantha|daniel|karen|moira|tessa|serena|alex|allison|ava|zoe|nicky|aaron/.test(n))return 2;
 return 3;
}
function voiceLabel(v){
 const q=voiceQualityRank(v);
 const tag=q===0?' ★ Best':q===1?' ★ Enhanced':q===2?' (Good)':'';
 return `${v.name} (${v.lang})${tag}`;
}
function loadVoices(){
 if(!SS)return;
 VOICES=speechSynthesis.getVoices()
  .filter(v=>/^en/i.test(v.lang))
  .sort((a,b)=>langRank(a.lang)-langRank(b.lang)||voiceQualityRank(a)-voiceQualityRank(b)||a.name.localeCompare(b.name));
 VOICE=VOICES.find(v=>v.name===VS.voice)||VOICES[0]||null;
 const sel=$('#vsel');if(sel)fillVoiceSelect();
}
if(SS){loadVoices();speechSynthesis.onvoiceschanged=loadVoices;setTimeout(loadVoices,500);}

function splitSentences(text){
 const s=String(text||'').trim();
 if(!s)return [];
 const parts=s.match(/[^.!?]+[.!?]*/g)||[s];
 return parts.map(p=>p.trim()).filter(Boolean);
}

let TOK=0;
let HUSH=0; // counts stopSpeech calls, so queued messages know a tap came after them
let RD={id:null,rec:null,timer:null}; // interactive reading, see below
/* Words & talk is spoken at 0.8 x the parent's voice speed: never faster than that setting, never under 0.5 */
const TALK_RATE=0.8,TALK_RATE_MIN=0.5;
const talkPage=()=>['vocab','greet'].includes(activePageKey());
const speechRate=r=>talkPage()?Math.min(VS.rate,Math.max(TALK_RATE_MIN,VS.rate*TALK_RATE*(r||1))):VS.rate*(r||1);

/* ---- Lighting each word as it is said. Any page can use it: hlParts(text,paint) gives parts for speakSeq,
   and paint(i) lights word i of the text (paint(null) clears). The voice's word events move the light;
   until one arrives (some voices send none) a timer moves it, by the length of each word. ---- */
const HL={run:0,timer:null,paint:null};
const hlWords=text=>String(text).split(/\s+/).filter(Boolean);
const hlWordsHtml=(text,at)=>hlWords(text).map((w,i)=>`<span class="hl-w${i===at?' hl':''}">${esc(w)}</span>`).join(' ');
function hlClear(){
 clearTimeout(HL.timer);HL.run++;
 const paint=HL.paint;HL.paint=null;
 if(paint)paint(null);
}
function hlParts(text,paint,r){
 const words=hlWords(text),starts=[];
 words.reduce((from,w)=>{const at=text.indexOf(w,from);starts.push(at);return at+w.length;},0);
 let run=-1;
 const light=i=>{if(run===HL.run)paint(i);};
 const tick=i=>{
  if(run!==HL.run)return;
  light(i);
  if(i+1<words.length)HL.timer=setTimeout(()=>tick(i+1),(words[i].length+1)*80/speechRate(r));
 };
 const onWord=at=>{
  if(run!==HL.run)return;
  clearTimeout(HL.timer);
  light(Math.max(0,starts.filter(x=>x<=at).length-1));
 };
 // The run is taken when the text is about to be said: speakSeq clears the previous light first
 return [()=>{clearTimeout(HL.timer);run=HL.run;HL.paint=paint;tick(0);},{t:text,r,onWord},()=>{if(run===HL.run)hlClear();}];
}

function say1(text,rate,pitch,onWord){
 return new Promise(res=>{
  if(!SS||!text||RD.rec){res();return;}
  if(text==='I')text='I.'; // alone, the word I is read as "capital I"
  const u=new SpeechSynthesisUtterance(text);
  u.lang='en-US';if(VOICE){u.voice=VOICE;u.lang=VOICE.lang;}
  u.rate=Math.min(2,Math.max(.1,rate||speechRate()));u.pitch=pitch||1.05;
  let done=false,t=null;
  const fin=()=>{if(!done){done=true;clearTimeout(t);res();}};
  u.onend=fin;u.onerror=fin;
  if(onWord)u.onboundary=e=>{if(!done&&(!e.name||e.name==='word'))onWord(e.charIndex);};
  t=setTimeout(fin,Math.max(1800,text.length*260/u.rate));
  speechSynthesis.speak(u);
 });
}
async function speakSeq(parts){
 stopListening();
 hlClear(); // the words lit for what was being said before
 const my=++TOK;
 if(!SS)return false;
 speechSynthesis.cancel();
 await sleep(80);
 if(my!==TOK)return false;
 for(const p of parts){
  if(my!==TOK)return false;
  if(typeof p==='number'){await sleep(p);continue;}
  if(typeof p==='function'){p();continue;} // moves the screen along with the voice
  const o=typeof p==='string'?{t:p}:p;
  await say1(o.t,speechRate(o.r),o.p||undefined,o.onWord);
 }
 return my===TOK;
}
function speakSentences(text){
 const parts=splitSentences(text).flatMap((s,i)=>i?[220,s]:[s]);
 return speakSeq(parts);
}
const speak=t=>t&&t.length>140?speakSentences(t):speakSeq([t]);
function stopSpeech(){
 stopListening();
 TOK++;HUSH++;
 if(SS)speechSynthesis.cancel();
 if(LOCK.on){const id=LOCK.id;setTimeout(()=>unlock(id),0);}
 if(NUM_LOCK.on){const id=NUM_LOCK.id;setTimeout(()=>numUnlock(id),0);}
 document.querySelectorAll('.wchip.hl,.hl-bed,.sw-l.hl,.sw-word.hl').forEach(c=>{c.classList.remove('hl');c.classList.remove('hl-bed');});
 SW.hi=null;SW.playing=false;
 worldStopped();
 hlClear();
}
function autoSpeak(parts){if(VS.auto)speakSeq(parts);}
/* ---- Strict patience mode: wait for the instruction to finish ----
   Relaxed (default) never locks anything. In Strict, gate() locks while an instruction plays.
   A lock always ends: the voice ends, errors or is cancelled, or the fallback timer runs out. */
const LOCK={on:false,id:0,page:'',ms:0,timer:null,nudged:-Infinity};
/* Buttons that wait in Strict. Speaker buttons and moving to another page always work. */
const GATED=['qans','gans','gnext','mathans','mathnext','mathhint','mathview','cntans','cntnew','cmpans','cmpnew','cnttap','nmobj',
 'trnext','trundo','trclear','trdemo','trmarkdone','trink','trmode','trhand','trsavedef','patbadge','swknow','swagain','swmic','wagain','wnext','wpick','wcard','wback','wopen'];
const LOCK_MAX_MS=15000;
function strictOn(){return hasKid()&&kid().patience==='strict';}
/* The one place the setting changes. A read-only save refuses, so nothing looks saved when it is not. */
const PATIENCE_LOCKED='Settings cannot be saved until the save problem is resolved.';
function setPatience(v){
 if(!hasKid()||!PATIENCE.includes(v))return;
 if(SAVE_LOCK){toast(PATIENCE_LOCKED,true);return;}
 const k=kid();
 if(k.patience===v)return;
 k.patience=v;releaseLock();save();go();
 toast(`${v==='strict'?'Strict':'Relaxed'} mode on for ${k.name}`,true);
}
/* The current child's setting, shown above the Parent area tabs */
function patienceHtml(){
 if(!hasKid())return '';
 const k=kid();
 return `<div class="panel patience-panel"><h3 id="patHead">Patience mode for <span aria-hidden="true">${esc(k.av)}</span> ${esc(k.name)}</h3>
  <div class="patience-opts" role="group" aria-labelledby="patHead">${[['relaxed','Relaxed','A touch is taken at once and stops the voice.'],['strict','Strict','The child waits for the instruction to finish.']].map(([v,t,why])=>`<div><button type="button" data-a="patset" data-v="${v}" aria-pressed="${k.patience===v}" aria-describedby="pat-${v}">${t}</button><p class="note" id="pat-${v}">${why}</p></div>`).join('')}</div>
  ${P.kids.length>1?'<p class="note">Each child has their own setting. Tap a name at the top to change child.</p>':''}
  ${SAVE_LOCK?`<p class="warn-note" role="alert">${PATIENCE_LOCKED}</p>`:''}</div>`;
}
/* How long the parts should take to say, in milliseconds */
function speechMs(parts){
 return (parts||[]).reduce((ms,p)=>{
  if(typeof p==='number')return ms+p;
  const o=typeof p==='string'?{t:p}:p;
  return ms+String(o.t||'').length*80/speechRate(o.r);
 },0);
}
/* Every instruction and question goes through here. auto = said without being asked.
   anim is a promise for a demo that must also finish. */
function gate(parts,auto,anim){
 const speaking=SS&&parts&&parts.length&&(!auto||VS.auto)&&!(activePageKey()==='trace'&&trTips()==='off');
 const said=auto&&!VS.auto?null:speakSeq(parts);
 if(!strictOn()||(!speaking&&!anim)){releaseLock();return;}
 lockFor(Math.max(speaking?speechMs(parts):0,anim?TR_DEMO_MS:0)+2000,Promise.all([speaking?said:null,anim]));
}
/* Locks until done settles, or after ms (at most LOCK_MAX_MS), whichever is first */
function lockFor(ms,done){
 ms=Math.min(LOCK_MAX_MS,ms);
 const id=++LOCK.id;
 clearTimeout(LOCK.timer);
 Object.assign(LOCK,{on:true,page:activePageKey(),ms});
 LOCK.timer=setTimeout(()=>unlock(id),ms);
 done.then(()=>unlock(id),()=>unlock(id));
 lockUI();announce('Listen first');
}
/* The wait is over: say so */
function unlock(id){
 if(!LOCK.on||id!==LOCK.id)return;
 releaseLock();
 if(activePageKey()!==LOCK.page)return;
 if(LOCK.page==='trace')TR.waited=true;
 announce('Your turn');
 document.querySelectorAll('.lock-go').forEach(x=>x.remove());
 const d=document.createElement('div');
 d.className='lock-go';d.textContent='Go!';
 document.body.appendChild(d);setTimeout(()=>d.remove(),900);
 try{if(ensureAudio()){tone(ACTX.destination,659.25,ACTX.currentTime,0.12,0.09);tone(ACTX.destination,880,ACTX.currentTime+0.1,0.22,0.09);}}catch(e){}
}
/* Ends a lock without any fanfare (leaving the page, or nothing to wait for) */
function releaseLock(){
 if(!LOCK.on)return;
 LOCK.on=false;clearTimeout(LOCK.timer);lockUI();
}
function lockUI(){
 const b=document.body;if(b&&b.classList)b.classList.toggle('waiting',LOCK.on);
 const pad=$('#trPad');if(pad&&pad.classList)pad.classList.toggle('locked',LOCK.on);
 const cover=$('#trLock');
 if(cover){cover.hidden=!LOCK.on;const bar=$('#trBar');if(bar&&bar.style)bar.style.animationDuration=LOCK.ms+'ms';}
 document.querySelectorAll('.lock-pill').forEach(x=>x.remove());
 if(LOCK.on&&LOCK.page!=='trace'){
  const d=document.createElement('div');
  d.className='lock-pill';d.textContent='👂 Listen first';
  document.body.appendChild(d);
 }
}
function lockNudge(){
 const now=Date.now();
 if(now-LOCK.nudged<2000)return;
 LOCK.nudged=now;toast('👂 Listen first',true);
}
const LBY=Object.fromEntries(LETTERS.map(l=>[l.id,l]));
const GBY=Object.fromEntries(GREETINGS.map(x=>[x.id,x]));
const BTBY=Object.fromEntries(BEDTIME.map(x=>[x.id,x]));
const DTBY=Object.fromEntries(DAYTIME.map(x=>[x.id,x]));
/* The two kinds of read-aloud story share one reader. rate is relative to the voice speed. */
const STORY_KINDS={
 day:{byId:DTBY,field:'daytime',hist:'day:',rate:1,pitch:1.05,gap:500,praise:'Great listening!'},
 bedtime:{byId:BTBY,field:'bedtime',hist:'bed:',rate:.7,pitch:.95,gap:850,praise:'Sweet dreams.'}
};
const fillName=s=>s.replace(/\{name\}/g,kid().name);
function slowParts(w){return [{t:w,r:.55},500,{t:w,r:1}];}
/* "S. is for snake." twice. The letters are named as on the sight word cards; two letters are named one by one. */
function hearParts(x){
 const t=letterPhrasePlain(x.g.split('').map(letterName).join(' '),x.word,x.pos)+'.';
 return [{t,r:.8},600,{t,r:.8}];
}
function sameParts(x){
 const e=x.ex;
 const tail=x.pos==='start'?'They all start with the same sound.':x.pos==='end'?'They all end with the same sound.':'They all have the same sound in the middle.';
 return [e[0]+', '+e[1]+', '+e[2]+'.',250,tail];
}
function letterPhraseHtml(g,word,pos){
 if(pos==='end')return `<b>${esc(g)}</b> ends the word <b>${esc(word)}</b>`;
 if(pos==='mid')return `<b>${esc(g)}</b> is in the middle of <b>${esc(word)}</b>`;
 return `<b>${esc(g)}</b> is for <b>${esc(word)}</b>`;
}
function letterPhrasePlain(g,word,pos){
 if(pos==='end')return `${g} ends the word ${word}`;
 if(pos==='mid')return `${g} is in the middle of ${word}`;
 return `${g} is for ${word}`;
}

/* ---- One shared Web Audio context for chimes and lullabies ---- */
let ACTX=null;
function ensureAudio(){
 try{
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)return null;
  if(!ACTX)ACTX=new AC();
  if(ACTX.state==='suspended')ACTX.resume().catch(()=>{});
 }catch(e){return null;}
 return ACTX;
}
const unlockAudio=ensureAudio; // iOS allows audio only after a tap
/* Every sound in the app is one of these: a single soft note */
function tone(dest,freq,start,dur,vol,opt){
 const o=opt||{},attack=o.attack||0.02,end=start+Math.max(dur,attack+(o.release||0));
 const osc=ACTX.createOscillator(),g=ACTX.createGain();
 osc.type=o.type||'sine';osc.frequency.setValueAtTime(freq,start);
 g.gain.setValueAtTime(0.0001,start);
 g.gain.exponentialRampToValueAtTime(Math.max(0.0002,vol),start+attack);
 g.gain.exponentialRampToValueAtTime(0.0001,end);
 if(o.cutoff){const f=ACTX.createBiquadFilter();f.type='lowpass';f.frequency.value=o.cutoff;osc.connect(f);f.connect(g);}
 else osc.connect(g);
 g.connect(dest);osc.start(start);osc.stop(end+0.1);
}
function trChime(kind,stepIdx){
 try{
  if(!ACTX)return;
  if(ACTX.state==='suspended')ACTX.resume();
  const now=ACTX.currentTime,note=(f,at,dur,vol)=>tone(ACTX.destination,f,now+at,dur,vol);
  if(kind==='stroke'){note(523.25+((stepIdx||0)%5)*58,0,0.18,0.11);}
  else if(kind==='letter'){note(523.25,0,0.16,0.11);note(659.25,0.11,0.22,0.11);}
  else if(kind==='done'){note(523.25,0,0.16,0.12);note(659.25,0.11,0.16,0.12);note(783.99,0.22,0.32,0.13);}
  else if(kind==='nudge'){note(260,0,0.12,0.06);}
 }catch(e){}
}

/* ---- Offline Web Audio lullaby synthesizer ---- */
let LULL={master:null,timer:null,track:'off',vol:0.35,step:0,sleepEnd:0,sleepTick:null,sleepMins:0,fadeTimer:null};
function lullOutput(){
 const ctx=ensureAudio();if(!ctx)return null;
 if(!LULL.master){LULL.master=ctx.createGain();LULL.master.gain.value=LULL.vol;LULL.master.connect(ctx.destination);}
 return ctx;
}
function lullNote(freq,dur,type,vol,attack,release,cutoff){
 if(!ACTX||!LULL.master)return;
 tone(LULL.master,freq,ACTX.currentTime,dur,vol,{type,attack,release,cutoff});
}
function stopLullaby(){
 if(LULL.timer){clearInterval(LULL.timer);LULL.timer=null;}
 if(LULL.fadeTimer){clearTimeout(LULL.fadeTimer);LULL.fadeTimer=null;}
 LULL.track='off';
}
function startLullaby(track){
 stopLullaby();LULL.track=track;if(track==='off')return;
 const ctx=lullOutput();if(!ctx)return;
 LULL.master.gain.cancelScheduledValues(ctx.currentTime);
 LULL.master.gain.setValueAtTime(LULL.vol,ctx.currentTime);
 LULL.step=0;
 if(track==='twinkle'){
  const notes=[261.63,261.63,392,392,440,440,392,0,349.23,349.23,329.63,329.63,293.66,293.66,261.63,0];
  const tick=()=>{const f=notes[LULL.step%notes.length];if(f){lullNote(f,1.5,'sine',0.2,0.03,1.2,1800);lullNote(f*2,0.9,'triangle',0.06,0.02,0.7,2400);}LULL.step++;};
  tick();LULL.timer=setInterval(tick,950);
 }else if(track==='cradle'){
  const notes=[196,246.94,293.66,246.94,220,261.63,329.63,261.63];
  const tick=()=>{const f=notes[LULL.step%notes.length];lullNote(f,2.6,'sine',0.22,0.45,1.7,700);if(LULL.step%4===0)lullNote(f/2,3.4,'sine',0.16,0.6,2.1,420);LULL.step++;};
  tick();LULL.timer=setInterval(tick,1650);
 }else if(track==='starlight'){
  const chords=[[261.63,329.63,392,493.88],[220,261.63,329.63,392],[174.61,220,261.63,329.63],[196,246.94,293.66,349.23]];
  const tick=()=>{const ch=chords[LULL.step%chords.length];ch.forEach((f,i)=>lullNote(f,5.2,i===0?'sine':'triangle',0.09,1.2,3.2,850));LULL.step++;};
  tick();LULL.timer=setInterval(tick,4800);
 }
}
function setLullVol(v){LULL.vol=Math.max(0,Math.min(1,v));if(ACTX&&LULL.master)LULL.master.gain.setTargetAtTime(LULL.vol,ACTX.currentTime,0.08);}
function clearSleepTimer(){if(LULL.sleepTick){clearInterval(LULL.sleepTick);LULL.sleepTick=null;}LULL.sleepEnd=0;LULL.sleepMins=0;}
function setSleepTimer(mins){
 clearSleepTimer();LULL.sleepMins=mins;if(!mins)return;
 LULL.sleepEnd=Date.now()+mins*60000;
 LULL.sleepTick=setInterval(()=>{
  const rem=LULL.sleepEnd-Date.now(),el=$('#bt-tdisp');
  if(rem<=0){
   clearSleepTimer();stopSpeech();
   if(ACTX&&LULL.master){
    LULL.master.gain.cancelScheduledValues(ACTX.currentTime);
    LULL.master.gain.setTargetAtTime(0.0001,ACTX.currentTime,1.2);
    LULL.fadeTimer=setTimeout(()=>{stopLullaby();if(activePageKey()==='bedtime')go();},4200);
   }else{stopLullaby();}
   if(el)el.textContent='Sweet dreams';return;
  }
  if(el)el.textContent=fmtTime(rem);
 },1000);
}
function fmtTime(ms){const s=Math.max(0,Math.ceil(ms/1000));const m=Math.floor(s/60);const r=s%60;return m+':'+(r<10?'0':'')+r;}
function setDim(pct){U.btDim=Math.max(0,Math.min(80,pct));const ov=$('#btdim');if(ov)ov.style.opacity=(U.btDim/100).toFixed(2);}

/* ---- Toast & screen-reader live announcer ---- */
function announce(msg){
 const el=$('#sr-live');
 if(!el)return;
 el.textContent='';
 setTimeout(()=>{el.textContent=msg;},20);
}
function toast(msg,soft){
 document.querySelectorAll('.toast').forEach(x=>x.remove());
 const d=document.createElement('div');
 d.className='toast'+(soft?' soft':'');
 d.setAttribute('role','status');
 d.textContent=msg;
 document.body.appendChild(d);
 announce(msg);
 setTimeout(()=>d.remove(),2800);
}
const PRAISE=['Great job!','Well done!','Super!','Fantastic!'];
function cheer(extra,earnedStar){
 const m=pick(PRAISE);
 toast(earnedStar===false?'👏 '+m:'🌟 '+m,false);
 return speakSeq(extra?[m,200,extra]:[m]);
}
function gentle(){toast('Try again 🙂',true);speakSeq(['Try again']);}

/* ---- Accessible in-app Modal (Confirmations, Backup preview, Parent gate) ---- */
let MODAL=null;
function closeModal(){
 MODAL=null;
 const bg=$('#modal-bg');
 if(bg)bg.remove();
 if(U._lastFocusSelector){
  const el=$(U._lastFocusSelector);
  if(el&&el.focus)el.focus();
 }
}
function trapTab(e){
 const bg=$('#modal-bg');if(!bg)return;
 const items=[...bg.querySelectorAll('button,input,select,textarea,a[href]')].filter(x=>!x.disabled);
 if(!items.length){e.preventDefault();return;}
 const i=items.indexOf(document.activeElement),last=items.length-1;
 if(e.shiftKey?i<=0:(i<0||i===last)){e.preventDefault();items[e.shiftKey?last:0].focus();}
}
function showModal(opts){
 closeModal();
 // Safari does not focus a button on click, so fall back to the last one clicked
 U._lastFocusSelector=focusSelectorOf(document.activeElement)||U._lastClicked;
 MODAL=opts;
 const bg=document.createElement('div');
 bg.id='modal-bg';bg.className='modal-bg';bg.setAttribute('role','dialog');bg.setAttribute('aria-modal','true');
 bg.setAttribute('aria-label',opts.title||'Dialog');
 bg.innerHTML=`<div class="modal" tabindex="-1"><h3>${esc(opts.title||'')}</h3>${opts.bodyHtml||''}<div class="row">${opts.buttonsHtml||''}</div></div>`;
 document.body.appendChild(bg);
 // Never start on a destructive or confirming button
 const firstFocus=bg.querySelector('input')||bg.querySelector('[data-a="mclose"]')||bg.querySelector('.modal');
 if(firstFocus&&firstFocus.focus)firstFocus.focus();
}
function openConfirm({title,message,confirmLabel,danger,onConfirm}){
 showModal({
  title,
  bodyHtml:`<p>${esc(message)}</p>`,
  buttonsHtml:`<button type="button" data-a="mclose">Cancel</button><button type="button" class="${danger?'danger':'go'}" data-a="mconfirm">${esc(confirmLabel||'Confirm')}</button>`,
  onConfirm
 });
}
function openBackupPreview(rawText){
 let parsed;
 try{parsed=JSON.parse(rawText);}catch(e){
  toast('That file/text is not valid JSON.',true);
  const msg=$('#bkmsg');if(msg)msg.textContent='Could not parse JSON backup.';
  return;
 }
 const v=validateBackupObj(parsed);
 if(!v.ok){
  toast(v.err,true);
  const msg=$('#bkmsg');if(msg)msg.textContent=v.err;
  return;
 }
 const m=v.meta;
 if(m.sourceVersion>SAVE_VERSION){
  const err='This backup was made by a newer version of Read Together. Update the app, then restore it.';
  toast(err,true);
  const msg=$('#bkmsg');if(msg)msg.textContent=err;
  return;
 }
 const pics=normOwn(parsed.ownStickers);
 const photos=normWorldPhotos(parsed.worldPhotos);
 const count=a=>Array.isArray(a)?a.length:0;
 const skipped=count(parsed.ownStickers)-pics.length+count(parsed.worldPhotos)-photos.length;
 const listHtml=m.kids.length
  ?`<ul>${m.kids.map(k=>`<li>${esc(k.av)} <b>${esc(k.name)}</b> — ⭐ ${k.stars} stars · ${coinDeco} ${k.coins} coins · ${k.mic?'🎤 interactive reading on · ':''}${k.sounds} sounds · ${k.tricky} tricky · ${k.sight} sight words · ${k.tracing} tracing · ${k.stories} stories · ${k.daytime} daytime · ${k.bedtime} bedtime · ${k.math} maths</li>`).join('')}</ul>`
  :'<p>No child profiles inside this backup.</p>';
 showModal({
  title:'Preview backup before restoring',
  bodyHtml:`<div class="preview-box">
   <p style="margin:0 0 6px"><b>Format version:</b> v${m.sourceVersion}${m.exportedAt?` · <b>Exported:</b> ${esc(m.exportedAt)}`:''}</p>
   <p style="margin:0 0 4px"><b>Profiles (${m.kids.length}):</b></p>${listHtml}
   ${m.rewards.length?`<p style="margin:6px 0 0"><b>Real rewards:</b> ${esc(m.rewards.join(', '))}</p>`:''}
   ${pics.length?`<p style="margin:6px 0 0"><b>My own pictures:</b> ${esc(pics.map(x=>x.name).join(', '))}</p>`:''}
   ${photos.length?`<p style="margin:6px 0 0"><b>My world photos and added items:</b> ${photos.length}</p>`:''}
   ${skipped>0?`<p style="margin:6px 0 0">${skipped} picture(s) skipped: not a small PNG or JPEG.</p>`:''}
  </div>
  <p class="warn-note">Restoring replaces the current data on this device. Your current save will be backed up locally first so you can undo if needed.</p>`,
  buttonsHtml:`<button type="button" data-a="mclose">Cancel</button><button type="button" class="go" data-a="mconfirm">Restore this backup</button>`,
  onConfirm:()=>{
   saveSnapshot(JSON.stringify(P));
   // A backup made before a child had an id gets that child's id from this device back, by name
   P=v.data;ensureKidIds(P.kids);
   // An explicit restore replaces a newer save; its raw text is kept first
   if(LOAD_NOTICE==='newer'&&keepRawCopy(localStorage.getItem(PKEY)||'','newer')){SAVE_LOCK=false;LOAD_NOTICE='';}
   save();
   kidChanged();
   U.bk='';
   toast('Backup restored!',false);
   go();
   const msg=$('#bkmsg');if(msg)msg.textContent='Backup restored. Previous save kept for Undo.';
   if(pics.length)restoreOwnStickers(pics);else pruneBoards();
   if(photos.length)restoreWorldPhotos(photos);
  }
 });
}
const GATE_HOLD_MS=3000;
/* With "then", the gate is asked every time and unlocks only that action, not the Parent area */
function openParentGate(then){
 if(!then&&U.parentUnlocked){navigate('parent');return;}
 const pass=()=>{closeModal();if(then){then();return;}U.parentUnlocked=true;navigate('parent');};
 U.gatePass=pass;
 const a=Math.floor(Math.random()*4)+6;
 const b=Math.floor(Math.random()*4)+6;
 U.gateAns=a+b;
 showModal({
  title:'Parent area check',
  bodyHtml:`<p>To protect progress and settings, solve this sum (or press and hold the button below for 3 seconds):</p>
   <div class="gate-sum" aria-label="${a} plus ${b} equals?">${a} + ${b} = ?</div>
   <p><label for="gateIn">Answer</label><br><input class="nm" id="gateIn" type="number" inputmode="numeric" autocomplete="off" style="width:140px"></p>
   <p id="gatemsg" class="note" role="status"></p>
   <p><button type="button" class="hold-btn" id="gateHold">Press &amp; hold to unlock (3s)</button></p>`,
  buttonsHtml:`<button type="button" data-a="mclose">Cancel</button><button type="button" class="go" data-a="gatecheck">Unlock</button>`
 });
 const holdBtn=$('#gateHold');
 if(holdBtn){
  let ht=null;
  const gate=MODAL;
  const startHold=()=>{clearTimeout(ht);ht=setTimeout(()=>{if(MODAL!==gate)return;pass();},GATE_HOLD_MS);};
  const cancelHold=()=>{if(ht){clearTimeout(ht);ht=null;}};
  holdBtn.addEventListener('pointerdown',startHold);
  holdBtn.addEventListener('pointerup',cancelHold);
  holdBtn.addEventListener('pointerleave',cancelHold);
  holdBtn.addEventListener('pointercancel',cancelHold);
 }
}

/* ---- Navigation & Hash Routing ---- */
const SECTIONS=[
 ['today','Today','☀️'],
 ['reading','Reading','📖'],
 ['words','Words & talk','💬'],
 ['writing','Writing','✏️'],
 ['maths','Maths','🔢'],
 ['stories','Stories','📚'],
 ['world','My world','🌍'],
 ['board','Sticker board','🖼️']
];
const SUB_TABS={
 reading:[['letters','Letter sounds','🔤'],['blend','Blend it','🧩'],['fam','Word families','👪'],['tricky','Tricky words','⭐'],['sight','Sight words','👀'],['read','Read sentences','📖'],['games','Games','🎮']],
 words:[['vocab','Words & meanings','🖼️'],['greet','Greetings','👋']],
 maths:[['numbers','Numbers & counting','🔢'],['math','Add & subtract','➕']],
 stories:[['day','Daytime stories','☀️'],['bedtime','Bedtime stories','🌙']]
};
const U={
 section:'today',sub:'letters',world:'school',parentTab:'guide',parentUnlocked:false,gateAns:0,
 grp:1,letter:null,bgrp:1,word:null,fam:0,famres:null,tl:0,ti:0,theme:0,vcard:null,
 stheme:'heroes',bkPics:false,wpPage:'school',wpOnly:false,wpq:'',wdi:'',wdiMsg:'',
 glv:0,gsel:null,daysel:null,btlv:0,btsel:null,btFull:false,btDim:0,
 story:null,storyOrder:{},turn:false,slow:false,gm:null,G:null,bk:'',
 trLv:1,trGrp:1,trSel:'A',trMode:'guided',trGhost:true,trHand:'right',trLhBar:false,trInk:'guided',trSize:1,
 nmMode:'0-10',nmSel:1,nmLit:{},nmTensLit:-1,nmHchart:false,nmCmp:null,nmCnt:null,
 mathLv:1,mathProb:null,mathSel:null,mathOk:false,mathHint:true,mathView:'frame',
 onboardAv:'🦊',onboardHand:'right',editingKid:-1,_lastFocusSelector:'',_lastClicked:''
};
/* The tracing layout needs a side even while the saved hand is unset */
function syncHand(){U.trHand=kid().hand||'right';U.trLhBar=(U.trHand==='left');}
function handLabel(h){return h==='left'?'Left hand':h==='right'?'Right hand':'Hand not set';}
if(hasKid())syncHand();

function activePageKey(){
 if(SUB_TABS[U.section])return U.sub;
 if(U.section==='writing')return 'trace';
 return U.section;
}
function routeHash(){
 if(U.section==='world')return worldHash();
 if(SUB_TABS[U.section])return `#${U.section}/${U.sub}${U.sub==='sight'&&SW.all?'/all':''}`;
 if(U.section==='writing')return '#writing/trace';
 return `#${U.section}`;
}
/* Pretend play was removed: its old addresses open My world */
const isOldPretendHash=h=>/^#?(reading\/)?pretend(\/|$)/i.test(String(h||''));
function parseHash(h){
 const raw=String(h||'').replace(/^#/,'').trim().toLowerCase();
 if(!raw)return {section:'today',sub:''};
 const [sec,sub,view]=raw.split('/');
 if(isOldPretendHash(raw))return {section:'world',sub:WORLD_PAGES[0].id}; // the removed page
 if(sec==='reading')return {section:'reading',sub:SUB_TABS.reading.some(x=>x[0]===sub)?sub:'letters',view:sub==='sight'&&view==='all'?'all':''};
 if(sec==='words')return {section:'words',sub:SUB_TABS.words.some(x=>x[0]===sub)?sub:'vocab'};
 if(sec==='maths')return {section:'maths',sub:SUB_TABS.maths.some(x=>x[0]===sub)?sub:'numbers'};
 if(sec==='writing')return {section:'writing',sub:'trace'};
 if(sec==='stories')return {section:'stories',sub:SUB_TABS.stories.some(x=>x[0]===sub)?sub:'day'};
 if(sec==='bedtime')return {section:'stories',sub:'bedtime'}; // old bookmark
 if(sec==='world'){
  const p=raw.split('/'),num=(name,at)=>p[at]===name?toInt(p[at+1],1,999,0):0;
  return {section:'world',sub:worldPage(sub).id,set:num('set',2),card:num('card',4)};
 }
 if(sec==='parent')return {section:'parent',sub:''};
 if(sec==='shop')return {section:'shop',sub:''};
 if(sec==='today')return {section:'today',sub:''};
 if(sec==='board')return {section:'board',sub:''};
 // Backward compatibility for old single-word hashes
 if(SUB_TABS.reading.some(x=>x[0]===sec))return {section:'reading',sub:sec};
 if(SUB_TABS.words.some(x=>x[0]===sec))return {section:'words',sub:sec};
 if(SUB_TABS.maths.some(x=>x[0]===sec))return {section:'maths',sub:sec};
 if(sec==='trace')return {section:'writing',sub:'trace'};
 return {section:'today',sub:''};
}
function applyRoute(sec,sub,opts){
 opts=opts||{};
 if(sec==='parent'&&!U.parentUnlocked){openParentGate();return;}
 stopSpeech();trStopDemo();trStopPulse();
 worldMenuSet(false);
 const leavingNight=activePageKey()==='bedtime';
 U.section=sec;
 if(sec==='world'){if(sub)U.world=sub;worldReset();worldRoute(opts.set,opts.card);}
 else if(sub)U.sub=sub;
 else if(SUB_TABS[sec]&&!SUB_TABS[sec].some(x=>x[0]===U.sub))U.sub=SUB_TABS[sec][0][0];
 if(leavingNight&&activePageKey()!=='bedtime'){U.btFull=false;stopLullaby();clearSleepTimer();setDim(0);}
 U.story=null;U.turn=false;
 if(opts.fromHash&&activePageKey()==='sight')SW.all=opts.view==='all';
 if(activePageKey()==='trace'&&hasKid()){
  syncHand();trBuildScene();
 }
 if(activePageKey()==='math'&&!U.mathProb)U.mathProb=newMathProb(U.mathLv);
 if(!opts.fromHash&&typeof location!=='undefined'){
  const nextH=routeHash();
  if(location.hash!==nextH){
   try{history.pushState(null,'',nextH);}catch(e){location.hash=nextH;}
  }
 }
 go({focusHeading:true});
 if(typeof window!=='undefined'&&window.scrollTo)window.scrollTo(0,0);
 if(activePageKey()==='trace'&&hasKid())gate(trIntroSpeech(),true);
 if(activePageKey()==='math'&&U.mathProb&&hasKid())gate([U.mathProb.spoken],true);
 if(activePageKey()==='sight')sightAuto();
 worldAuto();
}
function navigate(sec,sub){applyRoute(sec,sub,{});}
function redirectOldHash(){
 if(location.hash==='#bedtime'){try{history.replaceState(null,'','#stories/bedtime');}catch(e){}}
 if(isOldPretendHash(location.hash)){try{history.replaceState(null,'','#world');}catch(e){}}
}
const skipLink=$('.skip-link');
if(skipLink)skipLink.addEventListener('click',e=>{e.preventDefault();const m=$('#main');if(m)m.focus();});
window.addEventListener&&window.addEventListener('hashchange',()=>{
 if(location.hash==='#main')return;
 redirectOldHash();
 const r=parseHash(location.hash);
 if(r.section==='parent'&&!U.parentUnlocked){navigate('today');openParentGate();return;}
 applyRoute(r.section,r.sub,{fromHash:true,view:r.view,set:r.set,card:r.card});
});

/* ---- Header & helpers ---- */
function hdr(){
 const kidsEl=$('#kids'),tabsEl=$('#tabs');
 if(!kidsEl||!tabsEl)return;
 if(!hasKid()){
  kidsEl.innerHTML=`<button type="button" data-a="gear" aria-label="Parent area and voice settings" title="Parent area">⚙️</button>`;
  tabsEl.innerHTML='';
  return;
 }
 const k=kid();
 kidsEl.innerHTML=P.kids.map((c,i)=>`<button type="button" data-a="kid" data-i="${i}" class="${i===P.cur?'on':''}" aria-pressed="${i===P.cur}" aria-label="Switch to ${esc(c.name)}"><span aria-hidden="true">${esc(c.av)}</span>${esc(c.name)}</button>`).join('')+
  `<span class="stars" aria-label="${k.stars} stars">⭐ ${k.stars}</span><button type="button" class="coins${Date.now()-COIN_BUMP<1200?' bump':''}" data-a="shop" aria-label="${k.coins} coins. Open the coin shop">${coinDeco} ${k.coins}</button><button type="button" data-a="gear" aria-label="Parent area" title="Parent area">⚙️</button>`;
 tabsEl.innerHTML=SECTIONS.map(t=>t[0]==='world'?worldTabHtml(t):`<button type="button" data-a="sec" data-s="${t[0]}" ${U.section===t[0]?'aria-current="page"':''}><span class="ti" aria-hidden="true">${t[2]}</span>${t[1]}</button>`).join('');
}
function subnavHtml(sec){
 const list=SUB_TABS[sec];if(!list)return '';
 return `<div class="subnav" role="tablist" aria-label="${esc(sec)} activities">`+
  list.map(s=>`<button type="button" role="tab" aria-selected="${U.sub===s[0]}" class="${U.sub===s[0]?'on':''}" data-a="sub" data-s="${sec}" data-sub="${s[0]}"><span aria-hidden="true">${s[2]}</span> ${s[1]}</button>`).join('')+
  `</div>`;
}
const spk=(t,label,hl)=>`<button type="button" class="spk" data-a="say" data-t="${esc(t)}"${hl?` data-hl="${hl}"`:''} aria-label="${esc(label||'Hear it')}">🔊</button>`;
const tip=(k,extra)=>`<div class="tip"><b>Parent tip.</b> ${esc(TIPS[k])} ${extra||''}<div class="row" style="justify-content:flex-start"><button type="button" class="spk" data-a="listen" data-k="${k}" aria-label="Listen to this parent tip">🔊 Listen</button></div></div>`;

function known(id){return !!kid().sounds[id];}
function practisedToday(k,itemKey){const h=k.history[itemKey];return !!(h&&h.last===todayStr());}
function practisedBtn(k,id,cls,label){
 const done=ATT.paid.has('sound:'+id); // this view's coin is taken; the next view can be practised again
 return `<button type="button" class="${cls}" data-a="practised" data-id="${id}" ${done?'disabled':''}>${done?'✓ Practised today':'👏 '+label}</button>`;
}
function knownSinglesFor(k){const s=new Set();LETTERS.forEach(l=>{if(l.g.length===1&&k.sounds[l.id])s.add(l.g);});return s;}
function taughtFor(k){const s=knownSinglesFor(k);if(s.size<6){U.defaultTaught=true;return new Set('satpinmdgock'.split(''));}U.defaultTaught=false;return s;}
const taught=()=>taughtFor(kid());
function decodable(w,set){return w.split('').every(c=>set.has(c));}

/* ---- Call after the current child (or their name) changes ---- */
function kidChanged(){
 stopListening();
 syncHand();
 U.mathProb=null;U.mathSel=null;U.mathOk=false;
}

/* ---- First-time onboarding (replaces hardcoded names) ---- */
function rOnboard(){
 return `<div class="onboard">
  <div style="font-size:4rem;line-height:1" aria-hidden="true">📖</div>
  <h2>Welcome to Read Together</h2>
  ${LOAD_NOTICE?'<div class="warn-note" role="alert"><b>Saved progress was found but could not be used.</b> It has been kept. Before adding a child, open the ⚙️ Parent area to download it.</div>':''}
  <p>Add your first child to start learning. Everything stays saved in this browser only—no accounts, no tracking.</p>
  <div class="form-row"><label for="obName"><b>Child's name</b></label><br><input class="nm" id="obName" maxlength="20" placeholder="Enter a name" style="width:100%"></div>
  <div class="form-row"><b>Pick a picture</b><div class="avs row" style="justify-content:flex-start">${AVATARS.map(a=>`<button type="button" data-a="obav" data-v="${a}" class="${U.onboardAv===a?'on':''}" aria-label="Choose ${a}" aria-pressed="${U.onboardAv===a}">${a}</button>`).join('')}</div></div>
  <div class="form-row"><b>Default writing hand (for Tracing)</b><div class="row" style="justify-content:flex-start">
   <button type="button" class="chip ${U.onboardHand==='left'?'on':''}" data-a="obhand" data-v="left">✋ Left hand</button>
   <button type="button" class="chip ${U.onboardHand==='right'?'on':''}" data-a="obhand" data-v="right">🤚 Right hand</button>
  </div></div>
  <div class="row"><button type="button" class="big go" data-a="obsave">Add child &amp; start ⭐</button></div>
  <hr style="border:none;border-top:2px solid var(--line);margin:18px 0">
  <p class="note">Already have a backup file? Restore it instead:</p>
  <label class="file-btn">📂 Load backup file<input type="file" id="bkFile" accept=".json,application/json"></label>
 </div>`;
}

/* ---- Today (Guided daily 15 minutes) ---- */
/* Due sounds get their own row, so tricky words cannot push them out of the first three */
function soundReviewRow(k,due){
 const ids=due.filter(i=>i.key.startsWith('sound:')).slice(0,3).map(i=>i.key.slice(6));
 return ids.length?`<p class="note">Say each sound, then tap:</p><div class="due-list">${ids.map(id=>practisedBtn(k,id,'due-chip',`I said “${esc(LBY[id].g)}”`)).join('')}</div>`:'';
}
function rToday(){
 const k=kid();
 const due=dueItems(k);
 const nextL=nextUnlearnedSound(k);
 const nextB=nextBlendWord(k);
 const nextS=nextStory(k);
 const nextDay=DAYTIME.find(s=>!k.daytime[s.id])||DAYTIME[0];
 const revDone=bucketDoneToday(k,'review');
 const sndDone=bucketDoneToday(k,'sound');
 const readDone=bucketDoneToday(k,'read');
 const playDone=bucketDoneToday(k,'play');
 const doneCount=[revDone,sndDone,readDone,playDone].filter(Boolean).length;
 const sToday=starsToday(k);
 return `<div class="today-head">
   <div><h2 style="margin:0">Today with ${esc(k.av)} ${esc(k.name)}</h2><p class="note" style="margin:2px 0 0">A calm, guided 15-minute routine. Stop while it is still fun.</p></div>
   <div class="today-stats">
    <span class="streak-pill ${doneCount===4?'solid':'due'}">${doneCount}/4 steps today</span>
    <span class="streak-pill">⭐ ${sToday} star${sToday===1?'':'s'} today</span>
   </div>
  </div>
  <div class="plan-grid">
   <div class="plan-card ${revDone?'done':''}">
    <div>
     <div class="plan-meta"><span>1. Review</span><span class="plan-time">${revDone?'✓ Done':'2 min'}</span></div>
     <h3>Quick warm-up</h3>
     ${due.length
      ?`<p class="note">${due.length} item${due.length===1?'':'s'} due for review:</p>
        <div class="due-list">${due.slice(0,3).map(it=>`<button type="button" class="due-chip ${it.st?'streak':''}" data-a="duego" data-key="${esc(it.key)}">${esc(it.label)} · ${esc(it.sub)}</button>`).join('')}</div>${soundReviewRow(k,due)}`
      :`<p class="note">Nothing overdue yet! Practice a quick Tricky word or review Group 1.</p>`}
    </div>
    <div class="plan-actions">
     <button type="button" class="alt" data-a="sec" data-s="reading" data-sub="tricky">⭐ Tricky words</button>
     <button type="button" data-a="sec" data-s="reading" data-sub="letters">🔤 Review sounds</button>
    </div>
   </div>

   <div class="plan-card ${sndDone?'done':''}">
    <div>
     <div class="plan-meta"><span>2. One new sound</span><span class="plan-time">${sndDone?'✓ Done':'5 min'}</span></div>
     ${nextL
      ?`<h3>${nextL.emoji} Try <b>${esc(nextL.g)}</b> (${esc(nextL.word)})</h3>
        <p class="note">Group ${nextL.grp}: ${esc(GROUPS[nextL.grp])}. Listen, copy it, and tap Got it when ready.</p>`
      :`<h3>🎉 All ${LETTERS.length} sounds marked!</h3>
        <p class="note">Keep reviewing a few sounds each day until they feel effortless.</p>`}
    </div>
    <div class="plan-actions">
     ${nextL
      ?`<button type="button" class="go" data-a="goletter" data-id="${nextL.id}" data-grp="${nextL.grp}">Open "${esc(nextL.g)}" ▶</button>`
      :`<button type="button" class="go" data-a="sec" data-s="reading" data-sub="letters">Browse sounds</button>`}
    </div>
   </div>

   <div class="plan-card ${readDone?'done':''}">
    <div>
     <div class="plan-meta"><span>3. Blend &amp; read</span><span class="plan-time">${readDone?'✓ Done':'5 min'}</span></div>
     <h3>${nextS.e} Blend "<b>${esc(nextB.w)}</b>" &amp; read "${esc(nextS.t)}"</h3>
     <p class="note">Sound out a short word, then read one gentle story sentence together.</p>
    </div>
    <div class="plan-actions">
     <button type="button" class="alt" data-a="goblend" data-w="${esc(nextB.w)}" data-grp="${nextB.grp}">🧩 Blend "${esc(nextB.w)}"</button>
     <button type="button" class="go" data-a="gostory" data-id="${nextS.id}">📖 Read "${esc(nextS.t)}"</button>
    </div>
   </div>

   <div class="plan-card ${playDone?'done':''}">
    <div>
     <div class="plan-meta"><span>4. Game or maths</span><span class="plan-time">${playDone?'✓ Done':'3 min'}</span></div>
     <h3>Finish on a smile</h3>
     <p class="note">Play a quick reading game, count together, or solve a gentle maths puzzle within 10.</p>
    </div>
    <div class="plan-actions">
     <button type="button" class="alt" data-a="gogame" data-k="sound">🎮 Reading game</button>
     <button type="button" data-a="sec" data-s="maths" data-sub="numbers">🔢 Numbers</button>
     <button type="button" data-a="sec" data-s="maths" data-sub="math">➕ Maths</button>
     ${revDone&&sndDone&&readDone&&!playDone?`<button type="button" class="go" data-a="godaystory" data-id="${nextDay.id}">☀️ Or finish with “${esc(nextDay.t)}”</button>`:''}
    </div>
   </div>
  </div>
  <div class="panel">
   <div class="row" style="justify-content:space-between;margin:0">
    <div><b>Quick extras:</b> trace a letter or wind down with a calm bedtime story.</div>
    <div class="row" style="margin:0">
     <button type="button" data-a="sec" data-s="writing">✏️ Tracing</button>
     <button type="button" data-a="sec" data-s="words" data-sub="greet">👋 Greetings</button>
     <button type="button" data-a="sec" data-s="stories" data-sub="day">☀️ Daytime stories</button>
     <button type="button" data-a="sec" data-s="stories" data-sub="bedtime">🌙 Bedtime</button>
    </div>
   </div>
  </div>`;
}

/* ---- Reading sections ---- */
/* "I said it today" on a letter card goes on to the next sound, into the next group, and round to the first */
function nextSound(id,earned){
 const x=LETTERS[(LETTERS.findIndex(l=>l.id===id)+1)%LETTERS.length];
 MARKED_AT=Date.now();
 U.grp=x.grp;U.letter=x.id;go();
 // With auto-speak on, the praise leads into the next card, which would otherwise cut it off
 if(VS.auto&&SS){const m=pick(PRAISE);toast(earned?'🌟 '+m:'👏 '+m,false);speakSeq([m,300,...hearParts(x)]);}
 else cheer('',earned);
 const p=$('#ldet');if(p&&p.scrollIntoView)p.scrollIntoView({block:'nearest',behavior:'smooth'});
}
function rLetters(){
 const k=kid(),g=U.grp,list=LETTERS.filter(x=>x.grp===g);
 let h=`<h2>Letter sounds</h2>${tip('letters')}
 <div class="warn">The computer voice cannot say a sound on its own, so it says words that share the sound. Listen to the words, notice the sound they share, and stretch just that sound with your child.</div>
 <div class="chips" role="group" aria-label="Letter groups">${[1,2,3,4,5].map(n=>`<button type="button" class="chip ${n===g?'on':''}" data-a="grp" data-n="${n}">Group ${n}</button>`).join('')}</div>
 <p><b>${GROUPS[g]}</b></p>
 <div class="grid">${list.map(x=>{const st=streakDays(k,'sound:'+x.id);return `<button type="button" class="lcard ${known(x.id)?'known':''} ${U.letter===x.id?'sel':''}" data-a="letter" data-id="${x.id}" aria-label="${x.g}, ${x.word}${known(x.id)?', known':''}"><span class="lg">${x.g}</span><span class="lu" aria-hidden="true">${x.g.toUpperCase()}</span><span class="le" aria-hidden="true">${x.emoji}</span>${st?`<span class="note" style="font-size:.78rem">${st}d</span>`:''}</button>`;}).join('')}</div>`;
 const x=U.letter&&LBY[U.letter];
 if(x&&x.grp===g){
  const st=streakDays(k,'sound:'+x.id);
  h+=`<div class="panel" id="ldet"><div class="hero"><div class="bl">${x.g}<span style="font-size:3rem;opacity:.6"> ${x.g.toUpperCase()}</span></div><div class="be" aria-hidden="true">${x.emoji}</div></div>
  <p style="text-align:center;font-size:1.6rem">${letterPhraseHtml(x.g,x.word,x.pos)}</p>
  <p class="note" style="text-align:center">${known(x.id)?`Streak: <b>${st} day${st===1?'':'s'} in a row</b> (goal: 4 days).`:'Tap Got it when your child can say the sound without help.'}</p>
  <div class="row"><button type="button" class="big alt" data-a="hear3" data-id="${x.id}" aria-label="Hear the letter and its word, twice">🔊 Hear it</button><button type="button" class="big alt" data-a="same" data-id="${x.id}" aria-label="Hear three words that share this sound">🔊 Same sound words</button><button type="button" class="spk" data-a="say" data-t="${esc(x.word)}" aria-label="Hear the word ${esc(x.word)}">🔊 ${x.word}</button>
  ${known(x.id)?`<button type="button" class="big go" data-a="practised" data-id="${x.id}">👏 I said it today</button><button type="button" data-a="unmark" data-id="${x.id}">Un-mark “Got it”</button>`:`<button type="button" class="big" data-a="got" data-id="${x.id}">Got it</button>`}</div>
  <div class="row">${x.ex.map(w=>`<button type="button" class="spk" data-a="say" data-t="${esc(w)}" aria-label="Hear the word ${esc(w)}">🔊 ${esc(w)}</button>`).join('')}</div>
  <p class="note" style="text-align:center">Hear it: the letter and its word, twice. Same sound words: three words that share the sound. Parent cue (not spoken): ${esc(x.st)}.</p>
  <div class="tip"><b>How to say it.</b> ${esc(x.hint)} ${esc(x.coach)}
  <div class="row" style="justify-content:flex-start"><button type="button" class="spk" data-a="say" data-t="${esc(x.spoken)}" aria-label="Listen to how to say it">🔊 Listen</button></div></div></div>`;
 }
 return h;
}

function rBlend(){
 const list=BLENDW.filter(w=>U.bgrp===0||w.grp<=U.bgrp);
 if(!U.word||!list.find(w=>w.w===U.word))U.word=list[0].w;
 const w=U.word;
 return `<h2>Blend it</h2>${tip('blend')}
 <div class="chips" role="group" aria-label="Word groups">${[[0,'All'],[1,'Group 1'],[2,'Groups 1-2'],[3,'Groups 1-3']].map(c=>`<button type="button" class="chip ${U.bgrp===c[0]?'on':''}" data-a="bgrp" data-n="${c[0]}">${c[1]}</button>`).join('')}</div>
 <div class="chips" role="group" aria-label="Words">${list.map(x=>`<button type="button" class="chip ${x.w===w?'on':''}" data-a="bword" data-w="${x.w}">${x.w}</button>`).join('')}</div>
 <div class="panel"><p class="note" style="text-align:center">Tap a letter to hear its keyword word. Then press Blend or Say it slowly.</p>
 <div class="tiles" id="tiles">${w.split('').map(c=>`<button type="button" class="tile" data-a="tile" data-c="${c}" aria-label="Letter ${c}, say ${LBY[c]?LBY[c].word:c}">${c}<small class="te" aria-hidden="true">${LBY[c]?LBY[c].emoji:''}</small></button>`).join('')}</div>
 <div class="row"><button type="button" class="big go" data-a="blend">Blend</button><button type="button" class="big alt" data-a="slowblend">Say it slowly</button><button type="button" class="spk" data-a="say" data-t="${w}" aria-label="Hear the word at normal speed">🔊 normal</button><button type="button" data-a="unblend">Again</button><button type="button" data-a="nextword" class="big">Next word</button></div>
 <div class="pic" id="pic" aria-live="polite"></div></div>`;
}
async function doBlend(slow){
 const w=U.word,t=$('#tiles');if(!t)return;
 const tiles=[...t.querySelectorAll('.tile')];
 t.classList.add('joined');
 recordPractice('blend:'+w,'read');save();
 if(slow){
  const my=++TOK;if(SS)speechSynthesis.cancel();await sleep(80);if(my!==TOK)return;
  for(const tl of tiles){
   if(my!==TOK)return;
   tiles.forEach(x=>x.classList.remove('lit'));tl.classList.add('lit');
   await sleep(220);
  }
  tiles.forEach(x=>x.classList.remove('lit'));
  if(!SS||my!==TOK)return;
  await say1(w,VS.rate*.55);if(my!==TOK)return;
  await sleep(500);if(my!==TOK)return;
  await say1(w,VS.rate);if(my!==TOK)return;
 }else{
  if(SS){const ok=await speakSeq([{t:w,r:1}]);if(!ok)return;}
 }
 const p=$('#pic');if(p&&PIC[w])p.innerHTML=`<span aria-label="${w}">${PIC[w]}</span>`;
}

function rFam(){
 const f=FAMS[U.fam],real=f.real.split(' '),silly=f.silly.split(' ');
 const on=real.concat(silly).slice().sort();
 const fd=kid().found[f.e]||[];
 return `<h2>Word families</h2>${tip('fam')}
 <div class="chips" role="group" aria-label="Families">${FAMS.map((x,i)=>`<button type="button" class="chip ${i===U.fam?'on':''}" data-a="fam" data-i="${i}">-${x.e}</button>`).join('')}</div>
 <div class="panel"><div class="row"><span class="note">change the first letter:</span><button type="button" class="tile fix" data-a="say" data-t="${real[0]+f.e}" aria-label="The ending ${f.e}. Tap to hear a word with it: ${real[0]+f.e}.">-${f.e}</button></div>
 <div class="row">${on.map(c=>`<button type="button" class="onset ${fd.includes(c)?'found':''}" data-a="onset" data-c="${c}" aria-label="Make the word ${c}${f.e}">${c}</button>`).join('')}</div>
 <div class="res" id="famres" aria-live="polite">${U.famres&&U.famres.e===f.e?famResHtml(U.famres):''}</div>
 <p class="note" style="text-align:center">Real words found: ${fd.filter(c=>real.includes(c)).length} of ${real.length}</p></div>`;
}
function famResHtml(r){
 const w=r.w;
 return `${r.real&&PIC[w]?`<div style="font-size:5rem">${PIC[w]}</div>`:''}<span class="${r.real?'':'silly'}">${r.c} + ${r.e} = ${w}</span><small>${r.real?'a real word!':'<span class="silly">silly word!</span>'}</small>
 <div class="row"><button type="button" class="spk" data-a="say" data-t="${w}" aria-label="Hear ${w}">🔊</button><button type="button" class="spk" data-a="slow" data-w="${w}" aria-label="Say ${w} slowly">🐢 slowly</button></div>`;
}

function deck(){return U.tl===0?TRICKY:SIGHT_DECK.filter(t=>t.lv===U.tl);}
function rTricky(){
 const k=kid(),d=deck();if(U.ti>=d.length)U.ti=0;if(U.ti<0)U.ti=d.length-1;
 const t=d[U.ti],st=k.tricky[t.w],strk=streakDays(k,'tricky:'+t.w);
 const all=U.tl===6?COMMON:TRICKY,kn=all.filter(x=>k.tricky[x.w]==='k').length;
 return `<h2>Tricky words</h2>${tip('tricky')}
 <div class="chips" role="group" aria-label="Levels"><button type="button" class="chip ${U.tl===0?'on':''}" data-a="tl" data-n="0">All</button>${[1,2,3,4,5].map(n=>`<button type="button" class="chip ${U.tl===n?'on':''}" data-a="tl" data-n="${n}">Level ${n}</button>`).join('')}<button type="button" class="chip ${U.tl===6?'on':''}" data-a="tl" data-n="6">Common words</button></div>
 ${U.tl===6?'<p class="note"><b>Common words (you can sound these out).</b> They come up often, so practise them until they are quick.</p>':''}
 <p class="note">Known: ${kn} of ${all.length}. Card ${U.ti+1} of ${d.length}. ${strk?`Streak: <b>${strk} day${strk===1?'':'s'}</b>. `:''}Swipe left or right, or use the arrows.</p>
 <div class="flash ${st==='k'?'k':''}" id="flash" data-a="sayword" data-w="${t.w}" role="button" tabindex="0" aria-label="${t.w}. Tap to hear.">${t.w}</div>
 <div class="row"><button type="button" data-a="tprev" aria-label="Previous word">◀</button>${spk(t.w,'Hear the word')}<button type="button" class="spk" data-a="slow" data-w="${t.w}" aria-label="Say slowly">🐢 slowly</button><button type="button" data-a="tnext" aria-label="Next word">▶</button></div>
 <div class="row"><button type="button" class="big go" data-a="tknow">I know it</button><button type="button" class="big alt" data-a="tagain">Practice again</button></div>
 ${st?`<p style="text-align:center">${st==='k'?'✅ marked as known':'🔁 marked to practice'}</p>`:''}`;
}

function cleanW(w){const c=w.toLowerCase().replace(/[^a-z']/g,'');return c==='i'?'I':c;}
function getShuffledQuizOrder(storyId,qi,len){
 const key=`${storyId}:${qi}`;
 if(!U.storyOrder[key]||U.storyOrder[key].length!==len){
  U.storyOrder[key]=shuffle(Array.from({length:len},(_,i)=>i));
 }
 return U.storyOrder[key];
}
/* The story and its questions can be finished in either order */
function storyProgress(id){
 if(!U.sp||U.sp.id!==id)U.sp={id,read:false,right:{}};
 return U.sp;
}
function checkStoryDone(id){
 const s=STORIES.find(x=>x.id===id),p=storyProgress(id);
 if(s&&p.read&&s.q.every((q,i)=>p.right[i]))earnCoins('storyQuiz',id);
}
function rRead(){
 if(!U.story)return `<h2>Read sentences</h2>${tip('read')}`+[1,2,3,4,5].map(lv=>`<h3>Level ${lv} <span class="note">${LEVEL_NOTE[lv]}</span></h3><div class="grid">${STORIES.filter(s=>s.lv===lv).map(s=>`<button type="button" class="vcard" data-a="story" data-id="${s.id}"><span class="ve" aria-hidden="true">${s.e}</span><span class="vw">${esc(s.t)}</span><span>${'⭐'.repeat(Math.min(3,kid().stories[s.id]||0))}</span></button>`).join('')}</div>`).join('');
 const s=STORIES.find(x=>x.id===U.story);
 let n=0;
 const rd=listenActive()?readingState(s):null;
 const sents=s.s.map((line,li)=>`<p class="sent${rd&&li===rd.i?' rd-now':''}">${line.split(' ').map(tok=>{const m=tok.match(/^(["“]*)(.*?)([.,!?"”]*)$/);const w=cleanW(m[2]);const html=`${m[1]?`<span class="punct lead">${esc(m[1])}</span>`:''}<button type="button" class="wchip${rd&&li===rd.i&&rd.status[n-rd.first[li]]?' rd-'+rd.status[n-rd.first[li]]:''}" data-a="wchip" data-w="${esc(w)}" data-n="${n}" id="wc${n}" aria-label="${esc(m[2])}">${esc(m[2])}</button><span class="punct">${esc(m[3])}</span>`;n++;return html;}).join(' ')}</p>`).join('');
 const qHtml=s.q.map((q,qi)=>{
  const order=getShuffledQuizOrder(s.id,qi,q.a.length);
  return `<div class="panel"><p style="font-size:1.4rem"><b>${esc(q.q)}</b> ${spk(q.q,'Hear the question')}</p><div class="row">${order.map(ai=>{const a=q.a[ai];return `<button type="button" class="ans" data-a="qans" data-q="${qi}" data-i="${ai}" aria-label="${esc(a[1])}">${a[0]}</button>`;}).join('')}</div></div>`;
 }).join('');
 return `<h2><button type="button" data-a="sback" aria-label="Back to the story list">◀</button> ${s.e} ${esc(s.t)}</h2>
 <p class="note">Level ${s.lv}. ${LEVEL_NOTE[s.lv]}.</p>
 <div class="panel">${sents}
 <div class="row">${U.turn?`<button type="button" class="big go" data-a="readit">Read it! ⭐</button><button type="button" data-a="turnoff">Back to help</button><p class="note">Your turn: no audio help. When the child has read it, the parent taps Read it.</p>`:`<button type="button" class="big go" data-a="readme">🔊 Read to me</button><button type="button" class="big alt" data-a="turnon">Your turn</button><button type="button" class="spk" data-a="slowtog" aria-pressed="${!!U.slow}">🐢 Slow words: ${U.slow?'on':'off'}</button><button type="button" class="spk" data-a="stopsp" aria-label="Stop the voice">⏹</button>`}</div></div>${listenPanelHtml(s,rd)}${qHtml}`;
}
async function readToMe(){
 stopListening();
 const my=++TOK;if(SS)speechSynthesis.cancel();await sleep(80);
 const chips=[...document.querySelectorAll('.wchip')];
 for(let i=0;i<chips.length;i++){
  if(my!==TOK)break;
  chips.forEach(c=>c.classList.remove('hl'));chips[i].classList.add('hl');
  await say1(chips[i].dataset.w,VS.rate*.9);
  const last=/[.!?]/.test(chips[i].nextElementSibling&&chips[i].nextElementSibling.textContent);
  await sleep(last?600:250);
 }
 chips.forEach(c=>c.classList.remove('hl'));
 if(SS&&my===TOK&&chips.length&&U.story){storyProgress(U.story).read=true;checkStoryDone(U.story);}
}

/* ---- Interactive reading (Read sentences only) ---- */
const LISTEN_MS=8000,MAX_TRIES=2;
function speechClass(){return window.SpeechRecognition||window.webkitSpeechRecognition||null;}
/* '' when the microphone can be used, otherwise the reason it cannot */
function listenBlocker(){
 if(!speechClass())return 'This browser cannot turn speech into text. Try Safari or Chrome.';
 if(location.protocol==='file:'||window.isSecureContext===false)return 'The microphone needs the https web address. It does not work when the page is opened as a file.';
 return '';
}
function listenActive(){return hasKid()&&kid().listen.allowed&&kid().listen.on&&!listenBlocker();}

/* Matching is pure: expected sentence + what the recogniser heard -> one result per word */
const NUM_WORDS_HEARD=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
const SOUND_ALIKE=[['to','two','too','2'],['one','won','1'],['four','for','4'],['sun','son'],['red','read'],['be','bee'],['see','sea'],['no','know'],['ate','eight','8'],['i','eye'],['hi','high'],['there','their']];
function sameSoundKey(w){
 const g=SOUND_ALIKE.find(a=>a.includes(w));
 if(g)return g[0];
 const n=NUM_WORDS_HEARD.indexOf(w);
 return n>=0?String(n):w;
}
function readingWords(text){
 return String(text||'').toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9' ]+/g,' ').split(' ').map(w=>w.replace(/^'+|'+$/g,'')).filter(Boolean);
}
/* Longest common subsequence: extra words and restarts are skipped over */
function alignWords(exp,heard){
 const m=exp.length,n=heard.length,L=Array.from({length:m+1},()=>new Array(n+1).fill(0));
 for(let i=m-1;i>=0;i--)for(let j=n-1;j>=0;j--)L[i][j]=exp[i]===heard[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
 const ok=new Array(m).fill(false);
 for(let i=0,j=0;i<m&&j<n;){
  if(exp[i]===heard[j]){ok[i]=true;i++;j++;}else if(L[i+1][j]>=L[i][j+1])i++;else j++;
 }
 return ok;
}
/* A word counts as read if it is matched in any of the alternatives */
function matchReading(expected,alternatives){
 const words=readingWords(expected),exp=words.map(sameSoundKey);
 const read=words.map(()=>false);
 for(const alt of [].concat(alternatives||[])){
  alignWords(exp,readingWords(alt).map(sameSoundKey)).forEach((ok,i)=>{if(ok)read[i]=true;});
 }
 return words.map((word,i)=>({word,read:read[i]}));
}

function sentenceWords(line){return line.split(' ').map(tok=>cleanW(tok)).filter(Boolean);}
function freshSentence(){Object.assign(RD,{status:[],tries:0,msg:'',ask:false,full:false,helped:false});}
function readingState(s){
 if(RD.id!==s.id||RD.kid!==P.cur){
  stopListening();
  let n=0;
  Object.assign(RD,{id:s.id,kid:P.cur,i:0,first:s.s.map(line=>{const at=n;n+=line.split(' ').length;return at;}),finished:false});
  freshSentence();
 }
 return RD;
}
function currentStory(){return STORIES.find(x=>x.id===U.story);}
function missedWords(s){return sentenceWords(s.s[RD.i]).filter((w,i)=>RD.status[i]!=='ok');}
function listenPanelHtml(s,rd){
 const k=kid();
 if(!k.listen.allowed||listenBlocker())return '';
 const toggle=`<div class="row"><button type="button" class="chip ${k.listen.on?'on':''}" data-a="rdtoggle" aria-pressed="${k.listen.on}">👂 Listen to me: ${k.listen.on?'on':'off'}</button></div>`;
 if(!rd)return toggle;
 if(rd.finished)return `${toggle}<div class="panel rd-panel"><p><b>🎉 You read the whole story!</b></p><button type="button" data-a="rdagain">Read it again</button></div>`;
 const soft=rd.tries&&!rd.full?missedWords(s):[];
 return `${toggle}<div class="panel rd-panel">
  <p class="note">Sentence ${rd.i+1} of ${s.s.length}: the one with the blue bar.</p>
  <div class="row"><button type="button" class="big go rd-mic" data-a="rdmic" aria-pressed="${!!rd.rec}" ${rd.full||rd.helped?'disabled':''}>${rd.rec?'🎤 Listening...':'🎤 Tap and read'}</button>
   <button type="button" data-a="rdright">👍 That was right</button>${rd.helped?'<button type="button" class="big alt" data-a="rdnext">Move on ▶</button>':''}</div>
  <p class="rd-msg">${esc(rd.msg)}</p>
  ${soft.length?`<div class="row">${soft.map(w=>`<button type="button" class="spk" data-a="say" data-t="${esc(w)}" aria-label="Hear the word ${esc(w)}">🔊 ${esc(w)}</button>`).join('')}</div>`:''}
  ${rd.ask?`<div class="row"><span class="note">Check mode:</span><button type="button" data-a="rdcheck" data-v="right">App was right</button><button type="button" data-a="rdcheck" data-v="wrong">App was wrong</button></div>`:''}
 </div>`;
}
function stopListening(){
 clearTimeout(RD.timer);
 const r=RD.rec;if(!r)return;
 RD.rec=null;r.onresult=r.onend=r.onerror=null;
 if(RD.msg==='Listening...')RD.msg='';
 try{r.abort();}catch(e){}
 const b=$('.rd-mic');if(b){b.textContent='🎤 Tap and read';b.setAttribute('aria-pressed','false');}
}
/* Turn words green as they are matched, without redrawing the page */
function paintWords(res){
 res.forEach((w,i)=>{
  if(!w.read)return;
  RD.status[i]='ok';
  const el=$('#wc'+(RD.first[RD.i]+i));
  if(el){el.classList.remove('rd-soft');el.classList.add('rd-ok');}
 });
}
function heardAlternatives(results){
 const list=Array.from(results||[]),out=[];
 const max=Math.max(0,...list.map(r=>r.length));
 for(let a=0;a<max;a++)out.push(list.map(r=>r[Math.min(a,r.length-1)].transcript).join(' '));
 return out;
}
function applyHeard(s,alts){
 const line=s.s[RD.i];
 paintWords(matchReading(line,alts));
 // On a second try the child may say only the word that was missed
 if(RD.tries){
  const said=new Set(alts.flatMap(a=>readingWords(a).map(sameSoundKey)));
  paintWords(sentenceWords(line).map(word=>({word,read:said.has(sameSoundKey(word.toLowerCase()))})));
 }
}
function startListening(){
 const s=currentStory(),SR=speechClass();
 if(!s||!SR||!listenActive())return;
 readingState(s);
 if(RD.finished||RD.full||RD.helped)return; // at most MAX_TRIES tries
 stopSpeech();
 const rec=new SR();
 rec.lang=(VOICE&&/^en/i.test(VOICE.lang))?VOICE.lang.replace('_','-'):'en-US';
 rec.interimResults=true;rec.maxAlternatives=5;rec.continuous=false;
 let alts=[],error='';
 rec.onresult=e=>{alts=heardAlternatives(e.results);applyHeard(s,alts);};
 rec.onerror=e=>{error=(e&&e.error)||'error';};
 rec.onend=()=>{clearTimeout(RD.timer);RD.rec=null;finishAttempt(s,alts,error);};
 RD.rec=rec;RD.msg='Listening...';RD.ask=false;
 try{rec.start();}catch(e){RD.rec=null;RD.msg='The microphone could not start. Tap to try again.';go();return;}
 RD.timer=setTimeout(()=>{try{rec.stop();}catch(e){}},LISTEN_MS);
 go();announce('Listening');
}
function finishAttempt(s,alts,error){
 if(U.story!==s.id||activePageKey()!=='read'||RD.kid!==P.cur)return;
 if(!alts.length){
  RD.msg=(error==='not-allowed'||error==='service-not-allowed')?'The microphone is not allowed. Allow it in the browser settings, or turn listening off.'
   :error==='network'?'Listening needs the internet. Check the connection and try again.'
   :'I did not hear anything. Tap and try again.';
  go();announce(RD.msg);return;
 }
 applyHeard(s,alts);
 RD.tries++;
 const words=sentenceWords(s.s[RD.i]);
 words.forEach((w,i)=>{if(RD.status[i]!=='ok')RD.status[i]='soft';});
 const missed=missedWords(s),check=kid().listen.check;
 RD.ask=check;
 if(!missed.length){
  RD.full=true;RD.msg='You read every word!';
  go();announce(RD.msg);cheer('',false);
  // In check mode the parent answers first; otherwise move on after a short pause
  if(!check){const at=`${RD.id}:${RD.kid}:${RD.i}`;setTimeout(()=>{if(at===`${RD.id}:${RD.kid}:${RD.i}`&&RD.full&&U.story===s.id&&activePageKey()==='read')nextSentence(s);},1800);}
  return;
 }
 if(RD.tries<MAX_TRIES){
  RD.msg=missed.length===1?'Let us try that word again.':'Let us try those words again.';
  go();announce(`${RD.msg} ${missed.join(', ')}`);return;
 }
 RD.helped=true;RD.msg='Good trying! Listen, then move on.';
 go();announce(RD.msg);
 speakSeq(missed.flatMap(w=>[...slowParts(w),600]));
}
function nextSentence(s){
 const l=kid().listen,words=sentenceWords(s.s[RD.i]);
 l.sentences++;l.words+=words.filter((w,i)=>RD.status[i]==='ok').length;
 save();
 if(RD.i+1<s.s.length){RD.i++;freshSentence();go();return;}
 RD.finished=true;RD.full=false;
 markStoryFinished(s.id);
 earnCoins('readAloud',s.id);
 go();
}
function markStoryFinished(id){
 const k=kid();k.stories[id]=(k.stories[id]||0)+1;
 recordPractice('story:'+id,'read');const earned=awardStar('story:'+id);save();cheer('',earned);
 storyProgress(id).read=true;checkStoryDone(id);
}

function rGames(){
 const G=U.G;
 const menu=`<div class="chips" role="group" aria-label="Games">${[['sound','Which sound?'],['pic','Find the picture'],['rhyme','Rhyme time']].map(g=>`<button type="button" class="chip ${U.gm===g[0]?'on':''}" data-a="game" data-k="${g[0]}">${g[1]}</button>`).join('')}</div>`;
 let body='<p>Pick a game. The games only use the sounds you have marked as known (or groups 1 and 2 at first).</p>';
 if(G&&U.gm){
  body=`<div class="panel"><p class="note">Score: ${G.score}${U.defaultTaught?' (using groups 1 and 2 until more sounds are marked as known)':''}</p>
  <p style="font-size:1.6rem;text-align:center"><b>${esc(G.prompt)}</b></p>
  <div class="row"><button type="button" class="spk" data-a="gsay" aria-label="Hear the question again">🔊 Hear it again</button></div>
  <div class="row">${G.choices.map((c,i)=>`<button type="button" class="ans ${G.state[i]||''}" data-a="gans" data-i="${i}" aria-label="${esc(c.label)}" style="${c.txt?'font-size:2.6rem;font-weight:800':''}">${c.html}</button>`).join('')}</div>
  ${G.done?`<div class="row"><button type="button" class="big go" data-a="gnext">Next ▶</button></div>`:''}</div>`;
 }
 return `<h2>Games</h2>${tip('games')}${menu}${body}`;
}
/* Spellings that start with the same sound, and digraphs that start with the same letter */
function startSound(g){return (g==='c'||g==='k'||g==='ck'||g==='q'||g==='qu')?'k':g;}
function soundClash(a,b){
 return startSound(a)===startSound(b)||(a.length>1&&b===a[0])||(b.length>1&&a===b[0]);
}
function soundDistractors(t,pool){
 const out=[];
 const base=LETTERS.filter(l=>l.start&&l.g.length===1&&'satpinmdgock'.includes(l.g));
 for(const l of shuffle(pool).concat(shuffle(base))){
  if(out.length===2)break;
  if(l!==t&&!soundClash(t.g,l.g)&&!out.some(o=>soundClash(o.g,l.g)))out.push(l);
 }
 return out;
}
function newQ(kind){
 const T=taught();let q=null;
 if(kind==='sound'){
  let pool=LETTERS.filter(l=>l.start&&(l.g.length===1?T.has(l.g):known(l.id)));
  if(pool.length<3)pool=LETTERS.filter(l=>l.start&&l.g.length===1&&'satpinmdgock'.includes(l.g));
  const t=pick(pool),others=soundDistractors(t,pool);
  const ch=shuffle([t,...others]).map(l=>({html:l.g,label:l.g,ok:l===t,txt:1}));
  const startDesc=t.g.length===1?`the letter ${t.g}`:`the letters ${t.g.split('').join(' ')}`;
  q={key:t.id,prompt:`Tap the letter that starts ${t.word}`,say:[`Tap the letter that starts`,{t:t.word,r:.8},500,t.word],choices:ch,after:[`${t.word} starts with ${startDesc}.`]};
 }else if(kind==='pic'){
  let words=BLENDW.map(x=>x.w).filter(w=>decodable(w,T));
  if(words.length<3)words=BLENDW.filter(x=>x.grp<=2).map(x=>x.w);
  const t=pick(words),used=new Set([PIC[t]]),oth=[];
  for(const w of shuffle(words)){if(oth.length<2&&!used.has(PIC[w])){used.add(PIC[w]);oth.push(w);}}
  const ch=shuffle([t,...oth]).map(w=>({html:PIC[w],label:w,ok:w===t}));
  q={key:t,prompt:`Which picture is ${t}?`,word:t,say:['Find the picture for',{t:t,r:.8},500,t],choices:ch,after:[`${t}.`]};
 }else{
  const fam=FAMS.map(f=>({e:f.e,ws:f.real.split(' ').filter(c=>T.has(c)).map(c=>c+f.e)})).filter(f=>f.e.split('').every(c=>T.has(c))&&f.ws.length);
  const big=fam.filter(f=>f.ws.length>=2);
  if(big.length<1||fam.length<3)return newRhymeDefault();
  const f=pick(big),two=shuffle(f.ws).slice(0,2),t=two[0],c=two[1];
  const wr=shuffle(fam.filter(x=>x!==f)).slice(0,2).map(x=>pick(x.ws));
  const choices=shuffle([c,...wr]).map(w=>({html:w,label:w,ok:w===c,txt:1}));
  q={key:t,prompt:`Which word rhymes with ${t}?`,say:['Which word rhymes with',{t:t,r:.8},500].concat(choices.flatMap(x=>[x.label,300])),choices,after:[`${t}, ${c}. They rhyme.`]};
 }
 return q;
}
function newRhymeDefault(){
 const T=new Set('satpinmdgockeurhbfl'.split(''));
 const fam=FAMS.map(f=>({e:f.e,ws:f.real.split(' ').filter(c=>T.has(c)).map(c=>c+f.e)})).filter(f=>f.e.split('').every(c=>T.has(c))&&f.ws.length>=2);
 const f=pick(fam),two=shuffle(f.ws).slice(0,2),t=two[0],c=two[1];
 const wr=shuffle(fam.filter(x=>x!==f)).slice(0,2).map(x=>pick(x.ws));
 const choices=shuffle([c,...wr]).map(w=>({html:w,label:w,ok:w===c,txt:1}));
 return {key:t,prompt:`Which word rhymes with ${t}?`,say:['Which word rhymes with',{t:t,r:.8},500].concat(choices.flatMap(x=>[x.label,300])),choices,after:[`${t}, ${c}. They rhyme.`]};
}
function startGame(k){U.gm=k;const q=newQ(k);U.G=Object.assign(q,{score:(U.G&&U.G.kind===k)?U.G.score:0,kind:k,state:{},done:false});go();gate(U.G.say,true);}

/* ---- Words & talk ---- */
/* Lights the text shown in the element with this id. A wtw- element is one button, lit as a whole;
   a sentence of word buttons lights one button at a time; plain text lights one word at a time. */
function talkPaint(id,text,i){
 const el=$('#'+id);if(!el)return;
 if(id.startsWith('wtw-')){el.classList.toggle('hl',i!==null);return;}
 const chips=el.querySelectorAll('.wchip');
 if(chips.length)chips.forEach((c,n)=>c.classList.toggle('hl',n===i));
 else el.innerHTML=i===null?esc(text):hlWordsHtml(text,i);
}
/* Parts for speakSeq; long text is said a sentence at a time, as elsewhere */
function talkParts(id,text,r){
 let from=0;
 return (text.length>140?splitSentences(text):[text]).flatMap((s,n)=>{
  const at=from;from+=hlWords(s).length;
  const parts=hlParts(s,i=>talkPaint(id,text,i===null?null:at+i),r);
  return n?[220,...parts]:parts;
 });
}
const talkSlow=(id,text)=>[...talkParts(id,text,.55),500,...talkParts(id,text,1)];
function vocabParts(){
 const c=VOCAB[U.theme].w[U.vcard];
 return [...talkParts('wt-word',c[1]),400,...talkParts('wt-mean',c[2]),400,...talkParts('wt-ex',c[3])];
}
function rVocab(){
 const th=VOCAB[U.theme];
 const c=U.vcard!==null?th.w[U.vcard]:null;
 return `<h2>Words and meanings</h2>${tip('vocab')}
 <div class="chips" role="group" aria-label="Themes">${VOCAB.map((x,i)=>`<button type="button" class="chip ${i===U.theme?'on':''}" data-a="theme" data-i="${i}">${x.e} ${x.t}</button>`).join('')}</div>
 <div class="grid">${th.w.map((x,i)=>`<button type="button" class="vcard ${U.vcard===i?'sel':''}" data-a="vcard" data-i="${i}" aria-label="${x[1]}"><span class="ve" aria-hidden="true">${x[0]}</span><span class="vw">${x[1]}</span></button>`).join('')}</div>
 ${c?`<div class="panel"><div class="hero"><div class="be">${c[0]}</div><div><div style="font-size:3rem;font-weight:800" id="wt-word">${esc(c[1])}</div><p id="wt-mean">${esc(c[2])}</p><p><i id="wt-ex">${esc(c[3])}</i></p></div></div>
 <div class="row"><button type="button" class="big alt" data-a="vsay" aria-label="Hear the word, the meaning and the sentence">🔊 Hear it all</button><button type="button" class="spk" data-a="say" data-t="${esc(c[1])}" data-hl="wt-word" aria-label="Hear the word">🔊 word</button><button type="button" class="spk" data-a="say" data-t="${esc(c[2])}" data-hl="wt-mean" aria-label="Hear the meaning">🔊 meaning</button><button type="button" class="spk" data-a="say" data-t="${esc(c[3])}" data-hl="wt-ex" aria-label="Hear the sentence">🔊 sentence</button><button type="button" class="spk" data-a="slow" data-w="${esc(c[1])}" data-hl="wt-word" aria-label="Say the word slowly">🐢 slowly</button></div>
 <div class="row"><button type="button" class="big go" data-a="vknow">I know it ▶</button></div></div>`:''}
 <div class="tip"><b>Talk about it.</b> <span id="wt-talk">${esc(th.talk)}</span><div class="row" style="justify-content:flex-start"><button type="button" class="spk" data-a="say" data-t="${esc(th.talk)}" data-hl="wt-talk" aria-label="Listen to the prompt">🔊 Listen</button></div></div>`;
}
function knownTrickySet(){
 const t=kid().tricky;
 return new Set(Object.keys(t).filter(w=>t[w]==='k').map(w=>w.toLowerCase()).filter(w=>TRICKY_SET.has(w)));
}
function gSentHtml(raw,n){
 const mine=knownTrickySet();
 let chip=0,at=0;
 return fillName(raw).split(' ').map(tok=>{
  const m=tok.match(/^(.*?)([.,!?]*)$/);
  const core=m[1],punct=m[2];
  const clean=core.toLowerCase().replace(/[^a-z']/g,'');
  const isT=clean&&mine.has(clean);
  return `<button type="button" class="wchip${isT?' tw':''}" data-a="say" data-t="${esc(core)}" aria-label="${esc(core)}${isT?' (tricky word)':''}">${esc(core)}</button><span class="punct">${esc(punct)}</span>`;
 }).join(' ').replace(/class="wchip/g,()=>`id="wtw-s${n}-${chip++}" class="wchip`).replace(/data-a="say"/g,()=>`data-a="say" data-hl="wtw-s${n}-${at++}"`);
}
function rGreet(){
 const list=GREETINGS.filter(x=>U.glv===0||x.lv===U.glv);
 const doneCnt=GREETINGS.filter(x=>kid().greetings[x.id]).length;
 let h=`<h2>Greetings</h2>${tip('greet')}
 <div class="chips" role="group" aria-label="Greeting levels">
 <button type="button" class="chip ${U.glv===0?'on':''}" data-a="glv" data-n="0">All</button>
 ${[1,2,3].map(n=>`<button type="button" class="chip ${U.glv===n?'on':''}" data-a="glv" data-n="${n}">Level ${n}</button>`).join('')}
 </div>
 <p class="note">${U.glv?GREET_LV[U.glv]+'. ':''}Practiced: ${doneCnt} of ${GREETINGS.length}.</p>
 <div class="grid">${list.map(x=>{const cnt=kid().greetings[x.id]||0;return `<button type="button" class="vcard ${cnt?'done':''} ${U.gsel===x.id?'sel':''}" data-a="gsel" data-id="${x.id}" aria-label="${esc(x.phrase)}"><span class="ve" aria-hidden="true">${x.e}</span><span class="vw">${esc(x.phrase)}</span>${cnt?`<span>${'⭐'.repeat(Math.min(3,cnt))}</span>`:''}</button>`;}).join('')}</div>`;
 const x=U.gsel&&GBY[U.gsel];
 if(x){
  const words=x.phrase.replace(/[.,!?]/g,'').split(' ');
  h+=`<div class="panel" id="gdet">
  <div class="hero"><div class="be" aria-hidden="true">${x.e}</div><div><div style="font-size:2.6rem;font-weight:800" id="wt-phrase">${esc(x.phrase)}</div>${x.alt?`<p class="note">Also try: <b id="wt-alt">${esc(x.alt)}</b> ${spk(x.alt,'Hear '+x.alt,'wt-alt')}</p>`:''}</div></div>
  <h3>1. See &amp; hear</h3>
  <div class="row"><button type="button" class="big alt" data-a="say" data-t="${esc(x.phrase)}" data-hl="wt-phrase">🔊 Hear it</button><button type="button" class="big alt" data-a="slow" data-w="${esc(x.phrase)}" data-hl="wt-phrase">🐢 Slowly</button></div>
  <div class="row">${words.map((w,i)=>`<button type="button" class="wchip" id="wtw-w${i}" data-hl="wtw-w${i}" data-a="say" data-t="${esc(w)}">${esc(w)}</button>`).join('')}</div>
  <h3>2. Clap the beats</h3>
  <div class="claps">${x.claps.map((cl,i)=>`<button type="button" class="clap" id="wtw-c${i}" data-hl="wtw-c${i}" data-a="say" data-t="${esc(cl.w)}">${esc(cl.b.join(' · '))}</button>`).join('')}</div>
  <p class="note" style="text-align:center">Tap a word to hear it, then clap each beat together.</p>
  <h3>3. Sound spotter (parent note)</h3>
  ${x.spot.map(sp=>`<div class="spot"><div class="spot-head">${esc(sp.p)}</div><p style="margin:4px 0 0">${esc(sp.n)}</p></div>`).join('')}
  <h3>4. Real sentences <span class="note">(yellow = Tricky word you know)</span></h3>
  ${x.sents.map((s,n)=>`<div class="sent"><span id="wt-s${n}">${gSentHtml(s,n)}</span> ${spk(fillName(s),'Hear the sentence','wt-s'+n)}</div>`).join('')}
  <h3>5. You say / I say</h3>
  <div class="tip"><b>Parent asks:</b> <span id="wt-ask">${esc(x.ask)}</span> ${spk(x.ask,'Hear the question','wt-ask')}</div>
  <div class="row">${x.replies.map((r,i)=>`<button type="button" class="rp-btn" data-a="say" data-t="${esc(fillName(r))}" data-hl="wt-r${i}">🔊 <span id="wt-r${i}">${esc(fillName(r))}</span></button>`).join('')}</div>
  <div class="row" style="margin-top:16px"><button type="button" class="big go" data-a="gdone" data-id="${x.id}">We practiced it! ⭐</button></div>
  </div>`;
 }
 return h;
}

/* ---- Daytime and Bedtime stories (shared reader) ---- */
function storyLinesHtml(story,action){
 return `<div id="btlines">${story.lines.map((ln,i)=>`<p class="bt-line" data-a="${action}" data-i="${i}" data-t="${esc(fillName(ln))}">${esc(fillName(ln))}</p>`).join('')}</div>`;
}
function rDaytime(){
 const read=kid().daytime,sel=U.daysel&&DTBY[U.daysel];
 if(!sel){
  return `<h2>Daytime stories</h2>${tip('daytime')}
  <p class="note">Stories read: ${DAYTIME.filter(x=>read[x.id]).length} of ${DAYTIME.length}.</p>
  <div class="grid">${DAYTIME.map(s=>`<button type="button" class="vcard ${read[s.id]?'done':''}" data-a="daysel" data-id="${s.id}" aria-label="${esc(s.t)}"><span class="ve" aria-hidden="true">${s.e}</span><span class="vw">${esc(s.t)}</span><span class="note">${'⭐'.repeat(Math.min(3,read[s.id]||0))}</span></button>`).join('')}</div>`;
 }
 return `<h2><button type="button" data-a="dayback" aria-label="Back to the daytime story list">◀</button> ${sel.e} ${esc(sel.t)}</h2>
 <div class="row">
  <button type="button" class="big go" data-a="dayread" data-id="${sel.id}">🔊 Read aloud</button>
  <button type="button" class="big alt" data-a="btstop">⏹ Stop voice</button>
  <button type="button" class="big" data-a="daydone" data-id="${sel.id}">We read it! ⭐</button>
 </div>
 <div class="panel day-story">${storyLinesHtml(sel,'say')}
  <p class="note">Tap any sentence to hear just that one. Read count for ${esc(kid().name)}: ${read[sel.id]||0}.</p></div>
 <div class="panel"><h3>Talk about it</h3><p class="note">There are no right answers. Listen to what your child thinks.</p>
  ${sel.talk.map(q=>`<div class="next-item"><span>${esc(q)}</span>${spk(q,'Hear the question')}</div>`).join('')}</div>`;
}
function markStoryRead(kind,id){
 const cfg=STORY_KINDS[kind],k=kid();
 k[cfg.field][id]=(k[cfg.field][id]||0)+1;
 recordPractice(cfg.hist+id,'play');const earned=awardStar(cfg.hist+id);save();cheer(cfg.praise,earned);earnCoins('storyListen',cfg.hist+id);go();
}

/* ---- Bedtime stories ---- */
function rBedtime(){
 const list=BEDTIME.filter(x=>U.btlv===0||x.lv===U.btlv);
 const doneCnt=BEDTIME.filter(x=>kid().bedtime[x.id]).length;
 const sel=U.btsel&&BTBY[U.btsel];
 const timerTxt=LULL.sleepEnd?fmtTime(LULL.sleepEnd-Date.now()):'Off';
 let inner=`<div class="bt-stars" aria-hidden="true">✦ · 🌙 · ✧ · ⭐ · ✦</div>
 <h2 style="text-align:center">Bedtime stories</h2>
 <div class="bt-ctrl" role="group" aria-label="Lullaby and sleep controls">
  <span><b>Lullaby:</b></span>
  ${LULLABIES.map(m=>`<button type="button" class="chip ${LULL.track===m.id?'on':''}" data-a="lull" data-m="${m.id}" aria-pressed="${LULL.track===m.id}">${m.e} ${m.name}</button>`).join('')}
  <label>Vol <input type="range" id="btvol" min="0" max="1" step="0.05" value="${LULL.vol}" aria-label="Lullaby volume"></label>
 </div>
 <div class="bt-ctrl" role="group" aria-label="Timer and screen dimmer">
  <span><b>Sleep timer:</b></span>
  ${[0,5,10,15,20].map(m=>`<button type="button" class="chip ${LULL.sleepMins===m?'on':''}" data-a="bttimer" data-m="${m}">${m?m+'m':'Off'}</button>`).join('')}
  <span class="bt-timer" id="bt-tdisp" aria-live="polite">${timerTxt}</span>
  <label>Dim <input type="range" id="btdimr" min="0" max="80" step="5" value="${U.btDim}" aria-label="Screen dimmer"></label>
  <button type="button" data-a="btfull" aria-pressed="${U.btFull}">${U.btFull?'✕ Exit full screen':'⛶ Full screen'}</button>
 </div>`;
 if(!sel){
  inner+=`<div class="chips" role="group" aria-label="Story levels" style="justify-content:center">
   <button type="button" class="chip ${U.btlv===0?'on':''}" data-a="btlv" data-n="0">All</button>
   ${[1,2].map(n=>`<button type="button" class="chip ${U.btlv===n?'on':''}" data-a="btlv" data-n="${n}">Level ${n}</button>`).join('')}
  </div>
  <p class="note" style="text-align:center">${U.btlv?BEDTIME_LV[U.btlv]+'. ':''}Stories read: ${doneCnt} of ${BEDTIME.length}. Narration reads 30% slower.</p>
  <div class="grid">${list.map(s=>{const cnt=kid().bedtime[s.id]||0;return `<button type="button" class="vcard bt-card ${cnt?'done':''}" data-a="btsel" data-id="${s.id}" aria-label="${esc(s.t)}"><span class="ve" aria-hidden="true">${s.e}</span><span class="vw">${esc(s.t)}</span><span class="note">Level ${s.lv}${cnt?' · '+'⭐'.repeat(Math.min(3,cnt)):''}</span></button>`;}).join('')}</div>`;
 }else{
  inner+=`<div class="row" style="justify-content:space-between">
   <button type="button" data-a="btback">◀ All stories</button>
   <span class="note">Level ${sel.lv} · Slow &amp; gentle (30% slower)</span>
  </div>
  <div style="text-align:center;font-size:4.2rem;line-height:1.1;margin:6px 0" aria-hidden="true">${sel.e}</div>
  <h3 style="text-align:center;font-size:1.9rem;margin-top:0">${esc(sel.t)}</h3>
  <div class="row">
   <button type="button" class="big go" data-a="btread" data-id="${sel.id}">🌙 Read softly</button>
   <button type="button" class="big alt" data-a="btstop">⏹ Stop voice</button>
   <button type="button" class="big" data-a="btdone" data-id="${sel.id}">Mark read! ⭐</button>
  </div>
  ${storyLinesHtml(sel,'btline')}
  <p class="note" style="text-align:center">Tap any line to hear just that line gently. Read count for ${esc(kid().name)}: ${kid().bedtime[sel.id]||0}.</p>`;
 }
 if(U.btFull)return `<div class="bt-wrap bt-full" id="btdet" role="dialog" aria-label="Bedtime stories full screen"><div class="bt-inner">${inner}</div></div>`;
 return `<div class="bt-wrap" id="btdet"><div class="bt-inner">${inner}</div></div>${tip('bedtime')}`;
}
async function readStoryAloud(kind,id){
 const cfg=STORY_KINDS[kind],s=cfg.byId[id];if(!s)return;
 const my=++TOK;if(SS)speechSynthesis.cancel();await sleep(100);if(my!==TOK)return;
 const els=[...document.querySelectorAll('.bt-line')];
 const rate=Math.max(0.45,VS.rate*cfg.rate);
 for(let i=0;i<els.length;i++){
  if(my!==TOK)break;
  els.forEach(x=>x.classList.remove('hl-bed'));els[i].classList.add('hl-bed');
  if(els[i].scrollIntoView)els[i].scrollIntoView({block:'nearest',behavior:'smooth'});
  await say1(fillName(s.lines[i]),rate,cfg.pitch);
  await sleep(cfg.gap);
 }
 if(SS&&my===TOK&&els.length)earnCoins('storyListen',cfg.hist+id);
 els.forEach(x=>x.classList.remove('hl-bed'));
}

/* ===== TRACING MODULE ===== */
let TR={key:'',vw:620,vh:430,scale:3.5,strokes:[],chars:[],step:0,curIdx:0,trail:[],att:null,rect:null,freePaths:[],activeFree:null,activePtrId:null,activePtrType:'',done:false,hintMsg:'',demoTok:0,demoPts:null,demoPos:null,pulsePhase:0,pulseRaf:0,letterDone:{}};
function trStopDemo(){TR.demoTok++;TR.demoPos=null;TR.demoPts=null;}
function trStopPulse(){if(TR.pulseRaf){cancelAnimationFrame(TR.pulseRaf);TR.pulseRaf=0;}}
function trIsMulti(){return U.trLv===3||(U.trLv===4&&TR.chars.length>1);}
function trItemKey(lv,sel){return (lv===1?'U:':lv===2?'L:':lv===3?'W:':'N:')+sel;}
function trSightObj(w){return SIGHT_ALL.find(x=>x.w===w)||SIGHT_ALL[0];}
function trNumObj(w){return NUM_TRACE_ALL.find(x=>x.w===String(w))||NUM_TRACE_ALL[0];}
function trGroupList(lv){return lv===1?UPPER_GROUPS:lv===2?LOWER_GROUPS:lv===3?SIGHT_SETS:NUM_TRACE_SETS;}
function trItemsInGroup(lv,grp){
 if(lv===1)return (UPPER_GROUPS.find(g=>g.n===grp)||UPPER_GROUPS[0]).letters;
 if(lv===2)return (LOWER_GROUPS.find(g=>g.n===grp)||LOWER_GROUPS[0]).letters;
 if(lv===3)return (SIGHT_SETS.find(g=>g.n===grp)||SIGHT_SETS[0]).w.map(x=>x.w);
 return (NUM_TRACE_SETS.find(g=>g.n===grp)||NUM_TRACE_SETS[0]).w.map(x=>x.w);
}
function trAllItems(lv){
 if(lv===1)return 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
 if(lv===2)return 'abcdefghijklmnopqrstuvwxyz'.split('');
 if(lv===3)return SIGHT_ALL.map(x=>x.w);
 return NUM_TRACE_ALL.map(x=>x.w);
}
function trInkColor(fallback,stepIdx){
 const obj=TR_INKS.find(x=>x.id===U.trInk);
 if(!obj||obj.id==='guided')return fallback;
 if(obj.id==='rainbow'){
  const hues=['#e03131','#f76707','#e6a800','#2f9e44','#1c7ed6','#7048e8','#d6336c'];
  return hues[(stepIdx||0)%hues.length];
 }
 return obj.hex;
}
function trEnsureSel(){const items=trItemsInGroup(U.trLv,U.trGrp);if(!items.includes(U.trSel))U.trSel=items[0];}
function trBuildScene(){
 trStopDemo();trEnsureSel();
 const lv=U.trLv,sel=U.trSel,lhFlip=(U.trHand==='left'&&U.trLhBar);
 const multi=(lv===3||(lv===4&&sel.length>1));
 const chars=multi?sel.split(''):[sel];
 const gap=multi?8:0;
 let totalW=0;
 chars.forEach((c,i)=>{totalW+=(TRACE_GLYPHS[c]?TRACE_GLYPHS[c].w:40)+(i<chars.length-1?gap:0);});
 const sidePad=multi?48:76;
 const vw=multi?Math.max(760,Math.min(920,totalW*3.0+sidePad*2+40)):620;
 const vh=multi?340:420;
 const availW=vw-sidePad*2;
 const sc=Math.max(multi?1.5:2.2,Math.min(multi?3.15:3.85,availW/totalW));
 const startX=(vw-totalW*sc)/2;
 const topPad=multi?18:16;
 const yScale=(vh-topPad*2)/100;
 const toX=(gx,ox)=>startX+(ox+gx)*sc;
 const toY=(gy)=>topPad+gy*yScale;
 const builtChars=[],strokes=[];
 let ox=0;
 chars.forEach((ch,ci)=>{
  const g=TRACE_GLYPHS[ch],cw=g?g.w:40;
  builtChars.push({ci,ch,x0:toX(0,ox),x1:toX(cw,ox),midX:toX(cw/2,ox),cue:g?g.cue:'',kw:g?g.kw:'',e:g?g.e:''});
  if(g){
   g.s.forEach((st,si)=>{
    const flip=!!(st.hbar&&lhFlip);
    const pts=(flip?st.pts.slice().reverse():st.pts).map(p=>[toX(p[0],ox),toY(p[1])]);
    strokes.push({ci,ch,si,pts,color:TR_COLORS[si%TR_COLORS.length],cname:TR_CNAMES[si%TR_CNAMES.length],dir:flip&&st.dirL?st.dirL:st.dir,dot:!!st.dot,hbar:!!st.hbar,flipped:flip,strokeNum:si+1,totalInChar:g.s.length,startLabel:st.dot?'Tap!':String(si+1)});
   });
  }
  ox+=cw+gap;
 });
 TR.key=trItemKey(lv,sel);TR.vw=vw;TR.vh=vh;TR.scale=sc;TR.yScale=yScale;TR.topPad=topPad;
 TR.toY=toY;TR.chars=builtChars;TR.strokes=strokes;
 TR.step=0;TR.curIdx=0;TR.trail=[];TR.freePaths=[];TR.activeFree=null;
 TR.activePtrId=null;TR.activePtrType='';TR.done=false;TR.paid=false;TR.hintMsg='';TR.letterDone={};
 TR.waited=false;TR.nagged=false;
 numLockEnd();
}
function trIntroFull(){
 const lv=U.trLv,sel=U.trSel;
 if(!TR.strokes.length)return [];
 const st=TR.strokes[TR.step]||TR.strokes[0];
 if(lv===1||lv===2){
  const g=TRACE_GLYPHS[sel],lObj=LBY[sel.toLowerCase()];
  const kwPhrase=lObj?letterPhrasePlain(sel,g.kw,lObj.pos):`${sel}, as in ${g.kw}`;
  const tipMsg=sel==='b'?'Tall line first, then the round bump.':sel==='d'?'Round curve first, then the tall line.':'';
  return [`${lv===1?'Uppercase':'Lowercase'} ${kwPhrase}.`,tipMsg?250:0,tipMsg||'',250,`Stroke ${st.strokeNum}: ${st.dir}`].filter(Boolean);
 }
 if(lv===4){
  const nw=trNumObj(sel),word=NUMBER_WORDS[nw.n]||sel;
  if(sel.length===1)return [`Number ${word}.`,280,`Stroke ${st.strokeNum}: ${st.dir}`];
  return [`Trace the number ${word}. First digit ${NUMBER_WORDS[+st.ch]||st.ch}.`,280,`Stroke ${st.strokeNum}: ${st.dir}`];
 }
 const sw=trSightObj(sel),spell=sel.split('').map(c=>c.toUpperCase()).join(', ');
 return [`Trace the word ${sel}. ${sel.length===1?'One letter':'Letters: '+spell}.`,300,`First letter ${st.ch.toUpperCase()}. ${st.dir}`];
}
function trStepFull(idx){
 const st=TR.strokes[idx];if(!st)return [];
 if((U.trLv===3||U.trLv===4)&&idx>0&&TR.strokes[idx-1].ci!==st.ci){
  const nm=U.trLv===4?`digit ${NUMBER_WORDS[+st.ch]||st.ch}`:`letter ${st.ch.toUpperCase()}`;
  return [`Next ${nm}. Stroke 1: ${st.dir}`];
 }
 return [`Stroke ${st.strokeNum}, ${st.cname}. ${st.dir}`];
}
/* Tracing tips (Parent area): short is a few words per stroke, full is the whole sentence, off is silent */
function trTips(){return kid().traceTips;}
function trSegWord(a,b){
 const dx=b[0]-a[0],dy=b[1]-a[1];
 if(Math.abs(dx)<Math.abs(dy)*0.35)return dy>0?'down':'up';
 if(Math.abs(dy)<Math.abs(dx)*0.35)return dx>0?'across':'pull left';
 return dy>0?'slant down':'slant up';
}
/* A few words worked out from the shape of the stroke: "down", "down, then across", "curve around" */
function trShortWords(st){
 if(st.dot)return 'Tap the dot';
 const p=st.pts,turns=[0];
 let smooth=0;
 for(let i=1;i<p.length-1;i++){
  let t=Math.atan2(p[i+1][1]-p[i][1],p[i+1][0]-p[i][0])-Math.atan2(p[i][1]-p[i-1][1],p[i][0]-p[i-1][0]);
  t=Math.abs(Math.atan2(Math.sin(t),Math.cos(t)))*180/Math.PI;
  if(t>35)turns.push(i);else if(t>3)smooth+=t;
 }
 turns.push(p.length-1);
 let words;
 if(smooth>60){
  // A straight first part, then a curve (J, the number 2 and so on)
  const a=p[0],b=p[Math.floor(p.length*0.35)];
  const straight=trPathDist(p[Math.floor(p.length*0.18)],[a,b])<trDist(a,b)*0.05;
  words=straight?trSegWord(a,b)+', then curve':'curve around';
 }else words=turns.slice(1).map((to,i)=>trSegWord(p[turns[i]],p[to])).filter((w,i,all)=>w!==all[i-1]).join(', then ');
 return words[0].toUpperCase()+words.slice(1);
}
/* What is said without being asked */
function trIntroSpeech(){
 const tips=trTips();
 if(tips==='off'||!TR.strokes.length)return [];
 if(tips==='full')return trIntroFull();
 const st=TR.strokes[TR.step]||TR.strokes[0];
 const words=TR.strokes.filter(x=>x.ci===st.ci).map(trShortWords);
 const name=U.trLv===4?NUMBER_WORDS[trNumObj(U.trSel).n]:U.trSel;
 return [name+'.',200,words.join('. Then ').replace(/Then (.)/g,(m,c)=>'Then '+c.toLowerCase())+'.'];
}
function trStepSpeech(idx){
 const tips=trTips(),st=TR.strokes[idx];
 if(tips==='off'||!st)return [];
 if(tips==='full')return trStepFull(idx);
 const newChar=idx>0&&TR.strokes[idx-1].ci!==st.ci;
 return [`${newChar?`Next, ${st.ch}. `:''}${trShortWords(st)}.`];
}
/* The "Hear how" button: always the whole cue, whatever the setting */
function trHearHow(){
 if(TR.done||!TR.strokes[TR.step])return trIntroFull();
 const st=TR.strokes[TR.step],g=TRACE_GLYPHS[st.ch];
 return [g?g.cue:'',250,`Stroke ${st.strokeNum}: ${st.dir}`].filter(Boolean);
}
function trDirBannerHtml(){
 if(TR.done&&U.trLv===4)return trNumDoneHtml();
 if(TR.done){
  const nextLabel=U.trLv===3?'Next word':U.trLv===4?'Next number':'Next letter';
  return `<div class="tr-donebar"><span>🎉 You traced <b>${esc(U.trSel)}</b>! ⭐</span><button type="button" class="big go" data-a="trnext">${nextLabel} ▶</button></div>`;
 }
 if(U.trMode==='lines'){
  const lCue=trTips()!=='full'?'':U.trLv<3?TRACE_GLYPHS[U.trSel].cue:U.trLv===3?trSightObj(U.trSel).s:trNumObj(U.trSel).s;
  return `<div class="tr-dir"><span class="tr-dtxt">Free practice: write <b>${esc(U.trSel)}</b> on the lines! ${esc(lCue)}</span><button type="button" class="go" data-a="trmarkdone">Nice writing! ⭐</button></div>`;
 }
 const st=TR.strokes[TR.step];if(!st)return '';
 const prefix=U.trLv===3?`Letter ${st.ci+1} of ${TR.chars.length} (<b>${esc(st.ch)}</b>) · `:(U.trLv===4&&TR.chars.length>1)?`Digit ${st.ci+1} of ${TR.chars.length} (<b>${esc(st.ch)}</b>) · `:'';
 const colBadge=`<span style="display:inline-block;width:18px;height:18px;border-radius:50%;background:${st.color};vertical-align:middle;margin-right:6px;border:2px solid #26243a"></span>`;
 const hint=TR.hintMsg?`<div style="font-size:.98rem;color:#c92a2a;margin-top:4px">${esc(TR.hintMsg)}</div>`:'';
 return `<div class="tr-dir"><span class="tr-dtxt">${colBadge}${prefix}Stroke ${st.strokeNum} of ${st.totalInChar} (${st.cname})${trTips()==='off'?'':': '+esc(trTips()==='full'?st.dir:trShortWords(st)+'.')} ${st.hbar&&U.trHand==='left'&&U.trLhBar?'<span class="tr-badge">Left-hand pull ←</span>':''}${hint}</span><button type="button" class="spk" data-a="trhear" aria-label="Hear how">🔊</button></div>`;
}
function trStepsHtml(){
 if(U.trMode==='lines')return '';
 const st=TR.strokes[TR.step],curCi=st?st.ci:(TR.chars.length-1);
 return TR.strokes.filter(s=>s.ci===curCi).map(s=>{
  const gIdx=TR.strokes.indexOf(s),done=gIdx<TR.step||TR.done,act=!TR.done&&gIdx===TR.step;
  return `<span class="tr-pill ${act?'act':''} ${done?'ok':''}"><span class="dot" style="background:${s.color}">${done?'✓':s.dot?'•':s.strokeNum}</span>${s.dot?'Dot':`Stroke ${s.strokeNum}`}${act?' (Start here)':''}</span>`;
 }).join('');
}
function trWordStripHtml(){
 if(!trIsMulti())return '';
 const st=TR.strokes[TR.step],curCi=st?st.ci:-1;
 const noun=U.trLv===4?'digit':'letter';
 return `<div class="tr-wletters" role="group" aria-label="${U.trLv===4?'Digits':'Letters'} in ${esc(U.trSel)}">`+
  TR.chars.map(c=>`<button type="button" class="${TR.letterDone[c.ci]?'ok':''} ${!TR.done&&c.ci===curCi?'act':''}" data-a="trjump" data-ci="${c.ci}" aria-label="Trace ${noun} ${esc(c.ch)} in ${esc(U.trSel)}">${esc(c.ch)}</button>`).join('')+
  `</div>`;
}
function trUpdateBannerDOM(){
 const d=$('#trDir');if(d)d.innerHTML=trDirBannerHtml();
 const nb=$('#trSideNext');if(nb){nb.hidden=NUM_LOCK.on;nb.disabled=NUM_LOCK.on;}
 const s=$('#trSteps');if(s)s.innerHTML=trStepsHtml();
 const w=$('#trWletters');if(w)w.innerHTML=trWordStripHtml();
}
function rTrace(){
 const k=kid();trEnsureSel();
 if(TR.key!==trItemKey(U.trLv,U.trSel)||!TR.strokes.length)trBuildScene();
 const groups=trGroupList(U.trLv),items=trItemsInGroup(U.trLv,U.trGrp);
 const lvDone=trAllItems(U.trLv).filter(it=>k.tracing[trItemKey(U.trLv,it)]).length;
 const lvTotal=trAllItems(U.trLv).length;
 const isDef=U.trHand===k.hand,isLeft=U.trHand==='left';
 const sw=U.trLv===3?trSightObj(U.trSel):null;
 const nw=U.trLv===4?trNumObj(U.trSel):null;
 const gl=U.trLv<3?TRACE_GLYPHS[U.trSel]:null;
 const lObj=U.trLv<3?LBY[U.trSel.toLowerCase()]:null;
 const headTitle=U.trLv===1?`Uppercase ${U.trSel}`:U.trLv===2?`Lowercase ${U.trSel}`:U.trLv===3?`Sight word: ${U.trSel}`:`Number ${U.trSel} (${NUMBER_WORDS[nw.n]})`;
 const headEmoji=U.trLv===3?sw.e:U.trLv===4?nw.e:gl.e;
 const headSub=U.trLv===3?sw.s:U.trLv===4?(U.trSel.length===1&&trTips()==='full'?TRACE_GLYPHS[U.trSel].cue:nw.s):`${lObj?letterPhrasePlain(U.trSel,gl.kw,lObj.pos):`${U.trSel} is for ${gl.kw}`}.${trTips()==='full'?' '+gl.cue:''}`;
 return `<h2>Tracing</h2>${tip('trace')}
 <div class="chips" role="group" aria-label="Tracing levels">
  <button type="button" class="chip ${U.trLv===1?'on':''}" data-a="trlv" data-n="1">Level 1: Uppercase (A–Z)</button>
  <button type="button" class="chip ${U.trLv===2?'on':''}" data-a="trlv" data-n="2">Level 2: Lowercase (a–z)</button>
  <button type="button" class="chip ${U.trLv===3?'on':''}" data-a="trlv" data-n="3">Level 3: Sight words (Pre-K)</button>
  <button type="button" class="chip ${U.trLv===4?'on':''}" data-a="trlv" data-n="4">Level 4: Numbers (0–20)</button>
 </div>
 <div class="tr-handbar">
  <div class="chips" role="group" aria-label="Writing hand">
   <span style="font-weight:800;align-self:center;margin-right:4px">Hand:</span>
   <button type="button" class="chip ${isLeft?'on':''}" data-a="trhand" data-v="left">✋ Left hand</button>
   <button type="button" class="chip ${!isLeft?'on':''}" data-a="trhand" data-v="right">🤚 Right hand</button>
  </div>
  <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
   <button type="button" class="tr-badge tr-patience" data-a="patbadge" aria-label="Patience: ${strictOn()?'Strict':'Relaxed'} for ${esc(k.name)}. Parents: change to ${strictOn()?'Relaxed':'Strict'}">${strictOn()?'👂 Patience: Strict':'Patience: Relaxed'}</button>
   <span class="tr-badge">${isDef?`${esc(k.name)}'s default`:`Switched for now`}</span>
   ${!isDef?`<button type="button" class="chip alt" data-a="trsavedef" style="min-height:48px">Save as ${esc(k.name)}'s default</button>`:''}
   ${isLeft?`<label class="tr-opt"><input type="checkbox" id="trLhBar" ${U.trLhBar?'checked':''}> Crossbars right → left</label>`:''}
  </div>
 </div>
 <div class="chips" role="group" aria-label="Sets">
  ${groups.map(g=>`<button type="button" class="chip ${U.trGrp===g.n?'on':''}" data-a="trgrp" data-n="${g.n}">${esc(g.t)}</button>`).join('')}
  <span class="note" style="align-self:center;margin-left:6px">Done in Level ${U.trLv}: <b>${lvDone} of ${lvTotal}</b></span>
 </div>
 <div class="tr-item-grid" role="group" aria-label="Pick a letter, word, or number">
  ${items.map(it=>{const cnt=k.tracing[trItemKey(U.trLv,it)]||0;return `<button type="button" class="tr-item-btn ${cnt?'done':''} ${U.trSel===it?'on':''}" data-a="trsel" data-v="${esc(it)}" aria-label="${esc(it)}${cnt?', traced':''}">${esc(it)}${cnt?' ✓':''}</button>`;}).join('')}
 </div>
 <div class="panel">
  <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;margin-bottom:8px">
   <div style="display:flex;gap:12px;align-items:center">
    <span style="font-size:2.8rem;line-height:1" aria-hidden="true">${headEmoji}</span>
    <div><div style="font-size:1.7rem;font-weight:800;line-height:1.1">${esc(headTitle)}</div><div class="note">${esc(headSub)}</div></div>
   </div>
   <div class="chips" role="group" aria-label="Guide mode" style="margin:0">
    <button type="button" class="chip ${U.trMode==='guided'?'on':''}" data-a="trmode" data-v="guided" style="min-height:50px">Guided</button>
    <button type="button" class="chip ${U.trMode==='dots'?'on':''}" data-a="trmode" data-v="dots" style="min-height:50px">Start dots</button>
    <button type="button" class="chip ${U.trMode==='lines'?'on':''}" data-a="trmode" data-v="lines" style="min-height:50px">Blank lines</button>
   </div>
  </div>
  ${U.trMode==='lines'?`<label class="tr-opt" style="margin-bottom:6px"><input type="checkbox" id="trGhost" ${U.trGhost?'checked':''}> Show faint shadow</label>`:''}
  <div class="tr-inkbar" aria-label="Pen color and size">
   <div class="tr-colors" role="group" aria-label="Ink color">
    <span style="font-weight:800;font-size:.92rem;margin-right:4px">Ink:</span>
    ${TR_INKS.map(c=>`<button type="button" class="tr-cbtn ${c.id==='rainbow'?'rainbow':''} ${U.trInk===c.id?'on':''}" data-a="trink" data-v="${c.id}" title="${esc(c.name)}" aria-label="${esc(c.name)} ink" style="${c.hex&&c.id!=='rainbow'?`background:${c.hex}`:''}">${c.id==='guided'?'🎨':''}</button>`).join('')}
   </div>
   <label class="tr-sizewrap" for="trSize">Line size: <input id="trSize" type="range" min="0.6" max="1.6" step="0.1" value="${U.trSize}"> <span>${U.trSize<=0.8?'Fine':U.trSize>=1.3?'Thick':'Med'}</span></label>
  </div>
  <div id="trWletters">${trWordStripHtml()}</div>
  <div id="trSteps" class="tr-steps">${trStepsHtml()}</div>
  <div id="trDir">${trDirBannerHtml()}</div>
  <div class="tr-layout ${isLeft?'hand-left':'hand-right'}">
   <div class="tr-stage">
    <div class="tr-pad-wrap${LOCK.on?' locked':''}" id="trPad"><div class="tr-lock" id="trLock" aria-hidden="true" ${LOCK.on?'':'hidden'}><span class="tr-ear">👂</span><b>Listen first</b><span class="tr-bar"><i id="trBar" style="animation-duration:${LOCK.ms}ms"></i></span></div><canvas id="trCanvas" width="${TR.vw}" height="${TR.vh}" aria-label="Tracing pad for ${esc(U.trSel)}. Follow the colored dots and arrows."></canvas></div>
    <div class="tr-legend">
     <span><i class="tr-swatch" style="background:#2b8a3e"></i>1st stroke</span>
     <span><i class="tr-swatch" style="background:#1c7ed6"></i>2nd</span>
     <span><i class="tr-swatch" style="background:#e8590c"></i>3rd</span>
     <span><i class="tr-swatch" style="background:#862e9c"></i>4th</span>
     <span><i class="tr-swatch" style="background:#e03131"></i>Stop dot</span>
     <span>${isLeft?'Tilt iPad slightly right ↻':'Tilt iPad slightly left ↺'}</span>
    </div>
   </div>
   <div class="tr-side">
    <button type="button" class="alt" data-a="trdemo">▶️ Show me</button>
    <button type="button" class="spk" data-a="trhear">🔊 Hear how</button>
    ${U.trLv===3
     ?`<button type="button" class="spk" data-a="trword">🔊 Word &amp; sentence</button><button type="button" data-a="trspell">🔤 Spell it</button>`
     :U.trLv===4
     ?`<button type="button" class="spk" data-a="trword">🔊 Count ${esc(U.trSel)}</button><button type="button" data-a="trtonum" data-n="${nw.n}">🔢 See ${nw.n} in Numbers</button>`
     :`<button type="button" class="spk" data-a="trword">🔊 ${esc(gl.kw)}</button>`}
    <button type="button" data-a="trundo">↩️ Undo</button>
    <button type="button" data-a="trclear">🧽 Clear</button>
    <button type="button" class="go" id="trSideNext" data-a="trnext" ${NUM_LOCK.on?'hidden disabled':''}>Next ▶</button>
    <div class="tr-rest">${isLeft?'✋ Buttons stay on the right, away from your left hand. Rest your right hand here to steady the screen.':'🤚 Buttons stay on the left, away from your right hand. Rest your left hand here to steady the screen.'}</div>
   </div>
  </div>
 </div>`;
}
function trDrawArrow(ctx,x1,y1,x2,y2,color,size,alpha){
 const ang=Math.atan2(y2-y1,x2-x1);
 ctx.save();ctx.globalAlpha=alpha;ctx.translate(x2,y2);ctx.rotate(ang);
 ctx.beginPath();ctx.moveTo(size*0.55,0);ctx.lineTo(-size*0.65,-size*0.58);ctx.lineTo(-size*0.35,0);ctx.lineTo(-size*0.65,size*0.58);ctx.closePath();
 ctx.fillStyle=color;ctx.fill();ctx.restore();
}
function trStrokePath(ctx,pts){
 if(!pts||!pts.length)return;
 ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);
 for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);
}
function trRenderCanvas(){
 const cv=$('#trCanvas');if(!cv)return;
 const dpr=Math.min((typeof window!=='undefined'&&window.devicePixelRatio)||1,2);
 const vw=TR.vw,vh=TR.vh;
 if(cv.width!==Math.round(vw*dpr)||cv.height!==Math.round(vh*dpr)){cv.width=Math.round(vw*dpr);cv.height=Math.round(vh*dpr);}
 const ctx=cv.getContext('2d');
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,vw,vh);
 ctx.fillStyle='#fffdf7';ctx.fillRect(0,0,vw,vh);
 const ySky=TR.toY(TR_SKY),yMid=TR.toY(TR_MID),yBase=TR.toY(TR_BASE),yWorm=TR.toY(TR_WORM);
 ctx.fillStyle='rgba(47,158,68,0.05)';ctx.fillRect(0,yMid,vw,yBase-yMid);
 ctx.save();
 ctx.strokeStyle='#4dabf7';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,ySky);ctx.lineTo(vw,ySky);ctx.stroke();
 ctx.strokeStyle='#40c057';ctx.lineWidth=2.5;ctx.setLineDash([12,10]);ctx.beginPath();ctx.moveTo(0,yMid);ctx.lineTo(vw,yMid);ctx.stroke();
 ctx.setLineDash([]);ctx.strokeStyle='#a47148';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,yBase);ctx.lineTo(vw,yBase);ctx.stroke();
 ctx.strokeStyle='#adb5bd';ctx.lineWidth=2;ctx.setLineDash([4,8]);ctx.beginPath();ctx.moveTo(0,yWorm);ctx.lineTo(vw,yWorm);ctx.stroke();
 ctx.restore();
 const lblRight=(U.trHand==='left'),lx=lblRight?vw-10:10;
 ctx.save();ctx.font='700 13px ui-rounded,"SF Pro Rounded",system-ui,sans-serif';ctx.textAlign=lblRight?'right':'left';
 ctx.fillStyle='#1565b8';ctx.fillText('Sky',lx,ySky-5);
 ctx.fillStyle='#217534';ctx.fillText('Grass',lx,yMid-5);
 ctx.fillStyle='#7a4e32';ctx.fillText('Ground',lx,yBase-6);
 ctx.fillStyle='#6c757d';ctx.fillText('Worm',lx,yWorm+14);
 ctx.restore();
 const isMulti=trIsMulti();
 if(isMulti&&U.trMode!=='lines'&&!TR.done&&TR.strokes[TR.step]){
  const cObj=TR.chars[TR.strokes[TR.step].ci];
  if(cObj){ctx.fillStyle='rgba(255,212,59,0.16)';ctx.fillRect(cObj.x0-4,ySky-10,(cObj.x1-cObj.x0)+8,yWorm-ySky+18);}
 }
 const szMul=+U.trSize||1;
 const strokeThick=isMulti?Math.max(18,Math.min(28,TR.scale*10.5)):34;
 const guideThick=isMulti?Math.max(12,Math.min(20,TR.scale*8.5)):26;
 if(U.trMode==='lines'){
  if(U.trGhost){
   TR.strokes.forEach(s=>{
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='rgba(173,181,189,0.35)';ctx.lineWidth=guideThick;
    if(s.dot){ctx.fillStyle='rgba(173,181,189,0.35)';ctx.beginPath();ctx.arc(s.pts[0][0],s.pts[0][1],guideThick*0.45,0,Math.PI*2);ctx.fill();}
    else{trStrokePath(ctx,s.pts);ctx.stroke();}
    ctx.restore();
   });
  }
  const drawFree=(fp,pIdx)=>{
   if(!fp||!fp.length)return;
   const lw=(isMulti?12:18)*szMul;
   ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=lw;
   if(U.trInk==='rainbow'&&fp.length>1){
    for(let i=1;i<fp.length;i++){ctx.strokeStyle=`hsl(${(i*9+pIdx*40)%360},85%,48%)`;ctx.beginPath();ctx.moveTo(fp[i-1][0],fp[i-1][1]);ctx.lineTo(fp[i][0],fp[i][1]);ctx.stroke();}
   }else{
    const col=U.trInk==='guided'?'#1565b8':trInkColor('#1565b8',pIdx);
    ctx.strokeStyle=col;ctx.fillStyle=col;
    if(fp.length===1){ctx.beginPath();ctx.arc(fp[0][0],fp[0][1],lw/2,0,Math.PI*2);ctx.fill();}
    else{trStrokePath(ctx,fp);ctx.stroke();}
   }
   ctx.restore();
  };
  TR.freePaths.forEach((fp,i)=>drawFree(fp,i));
  if(TR.activeFree)drawFree(TR.activeFree,TR.freePaths.length);
  return;
 }
 TR.strokes.forEach((s,idx)=>{
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';const isDone=idx<TR.step||TR.done;
  if(s.dot){ctx.fillStyle=isDone?s.color:(U.trMode==='dots'?'rgba(173,181,189,0.35)':'rgba(222,226,230,0.9)');ctx.beginPath();ctx.arc(s.pts[0][0],s.pts[0][1],guideThick*0.45,0,Math.PI*2);ctx.fill();}
  else{trStrokePath(ctx,s.pts);ctx.strokeStyle=U.trMode==='dots'?'rgba(206,212,218,0.45)':'#ece6d9';ctx.lineWidth=strokeThick;ctx.stroke();}
  ctx.restore();
 });
 TR.strokes.forEach((s,idx)=>{
  if(idx>=TR.step&&!TR.done)return;
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  if(s.dot){ctx.fillStyle=s.color;ctx.beginPath();ctx.arc(s.pts[0][0],s.pts[0][1],guideThick*0.48,0,Math.PI*2);ctx.fill();}
  else{
   const col=trInkColor(s.color,idx),lw=(isMulti?Math.max(14,TR.scale*8):26)*szMul;
   if(U.trInk==='rainbow'&&s.pts.length>1){
    ctx.lineWidth=lw;
    for(let pi=1;pi<s.pts.length;pi++){ctx.strokeStyle=`hsl(${(pi*10+idx*50)%360},85%,48%)`;ctx.beginPath();ctx.moveTo(s.pts[pi-1][0],s.pts[pi-1][1]);ctx.lineTo(s.pts[pi][0],s.pts[pi][1]);ctx.stroke();}
   }else{trStrokePath(ctx,s.pts);ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.stroke();}
  }
  ctx.restore();
 });
 if(U.trMode==='guided'&&!TR.done){
  TR.strokes.forEach((s,idx)=>{
   if(idx<=TR.step)return;
   if(isMulti&&s.ci!==TR.strokes[TR.step].ci)return;
   ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
   if(s.dot){ctx.strokeStyle=s.color;ctx.lineWidth=3;ctx.globalAlpha=0.5;ctx.beginPath();ctx.arc(s.pts[0][0],s.pts[0][1],guideThick*0.58,0,Math.PI*2);ctx.stroke();}
   else{
    trStrokePath(ctx,s.pts);ctx.strokeStyle=s.color;ctx.globalAlpha=0.35;ctx.lineWidth=5;ctx.setLineDash([8,9]);ctx.stroke();ctx.setLineDash([]);
    ctx.globalAlpha=0.75;ctx.fillStyle=s.color;ctx.beginPath();ctx.arc(s.pts[0][0],s.pts[0][1],11,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#fff';ctx.font='800 12px ui-rounded,system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(s.strokeNum),s.pts[0][0],s.pts[0][1]+0.5);
   }
   ctx.restore();
  });
 }
 if(!TR.done&&TR.strokes[TR.step]){
  const act=TR.strokes[TR.step],pts=act.pts;
  if(!act.dot){
   if(U.trMode==='guided'){
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';trStrokePath(ctx,pts);ctx.strokeStyle=act.color;ctx.lineWidth=6;ctx.setLineDash([12,10]);ctx.globalAlpha=0.85;ctx.stroke();ctx.restore();
    const arrowSteps=[];let accum=0;const stepLen=isMulti?46:64;
    for(let i=1;i<pts.length;i++){
     accum+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
     if(accum>=stepLen&&i<pts.length-2){arrowSteps.push([pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1]]);accum=0;}
    }
    if(!arrowSteps.length&&pts.length>=3){const mid=Math.floor(pts.length/2);arrowSteps.push([pts[mid-1][0],pts[mid-1][1],pts[mid][0],pts[mid][1]]);}
    arrowSteps.forEach(a=>trDrawArrow(ctx,a[0],a[1],a[2],a[3],act.color,isMulti?13:17,0.95));
   }
   const liveCol=trInkColor(act.color,TR.step);
   if(TR.curIdx>0){ctx.save();ctx.lineCap='round';ctx.lineJoin='round';trStrokePath(ctx,pts.slice(0,TR.curIdx+1));ctx.strokeStyle=liveCol;ctx.globalAlpha=0.88;ctx.lineWidth=(isMulti?Math.max(14,TR.scale*8):26)*szMul;ctx.stroke();ctx.restore();}
   if(TR.trail.length>1){ctx.save();ctx.lineCap='round';ctx.lineJoin='round';trStrokePath(ctx,TR.trail);ctx.strokeStyle=liveCol;ctx.globalAlpha=0.38;ctx.lineWidth=(isMulti?10:14)*szMul;ctx.stroke();ctx.restore();}
   const end=pts[pts.length-1];
   ctx.save();ctx.fillStyle='#e03131';ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(end[0],end[1],isMulti?9:12,0,Math.PI*2);ctx.fill();ctx.stroke();
   ctx.fillStyle='#fff';ctx.fillRect(end[0]-(isMulti?3:4),end[1]-(isMulti?3:4),isMulti?6:8,isMulti?6:8);ctx.restore();
  }
  const sp=TR.curIdx>1&&!act.dot?pts[TR.curIdx]:pts[0];
  const pulse=Math.sin(TR.pulsePhase)*0.5+0.5,baseR=isMulti?15:20;
  ctx.save();ctx.strokeStyle=act.color;ctx.lineWidth=3.5;ctx.globalAlpha=0.35+pulse*0.45;ctx.beginPath();ctx.arc(sp[0],sp[1],baseR+5+pulse*9,0,Math.PI*2);ctx.stroke();
  ctx.globalAlpha=1;ctx.fillStyle=act.color;ctx.strokeStyle='#fff';ctx.lineWidth=3.5;ctx.beginPath();ctx.arc(sp[0],sp[1],baseR,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle='#fff';ctx.font=`800 ${act.dot?(isMulti?10:12):(isMulti?15:19)}px ui-rounded,system-ui,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(act.dot?'Tap':String(act.strokeNum),sp[0],sp[1]+0.5);ctx.restore();
 }
 if(TR.demoPos){
  ctx.save();
  if(TR.demoPts&&TR.demoPts.length>1){trStrokePath(ctx,TR.demoPts);ctx.strokeStyle='#ffd43b';ctx.lineWidth=isMulti?14:22;ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=0.65;ctx.stroke();}
  ctx.globalAlpha=1;ctx.fillStyle='#ffd43b';ctx.strokeStyle='#26243a';ctx.lineWidth=4;ctx.beginPath();ctx.arc(TR.demoPos[0],TR.demoPos[1],isMulti?15:21,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.font=`${isMulti?16:22}px system-ui,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('✏️',TR.demoPos[0],TR.demoPos[1]);ctx.restore();
 }
}
function trMountCanvas(){
 trStopPulse();const cv=$('#trCanvas');if(!cv)return;trRenderCanvas();
 const prefersReduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!prefersReduce&&U.trMode!=='lines'&&!TR.done){
  const tick=()=>{if(activePageKey()!=='trace'||!$('#trCanvas')){TR.pulseRaf=0;return;}TR.pulsePhase+=0.1;trRenderCanvas();TR.pulseRaf=requestAnimationFrame(tick);};
  TR.pulseRaf=requestAnimationFrame(tick);
 }
}
function trCanvasPoint(cv,e){const r=TR.rect||cv.getBoundingClientRect();return [(e.clientX-r.left)*(TR.vw/r.width),(e.clientY-r.top)*(TR.vh/r.height)];}
function trDist(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1]);}
function trPathDist(pt,pts){
 let best=Infinity;
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i],dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy;
  const t=l?Math.max(0,Math.min(1,((pt[0]-a[0])*dx+(pt[1]-a[1])*dy)/l)):0;
  best=Math.min(best,Math.hypot(pt[0]-a[0]-t*dx,pt[1]-a[1]-t*dy));
 }
 return pts.length>1?best:trDist(pt,pts[0]);
}
/* One attempt = finger down to finger up. It is kept only if it mostly stayed on the path
   (TR_ON_PATH) and did not travel much farther than the progress it made (TR_WANDER).
   The whole attempt is judged at lift-off. It finishes sooner only when the finger is right on the
   end, so a scribble that happens to cross the end does not count. */
const TR_STEP=8,TR_WOBBLE=20,TR_ON_PATH=0.75,TR_WANDER=1.6,TR_AT_END=0.5;
function trTrackTol(){return trIsMulti()?40:54;}
function trBeginAttempt(pt){TR.att={start:TR.curIdx,last:pt,mark:pt,n:0,on:0,travel:0};}
function trAttemptClean(act){
 const a=TR.att;if(!a||!a.n)return true;
 let made=0;
 for(let i=a.start+1;i<=TR.curIdx;i++)made+=trDist(act.pts[i-1],act.pts[i]);
 return a.on/a.n>=TR_ON_PATH&&a.travel<=made*TR_WANDER+2*trTrackTol();
}
/* Takes the next finger position and fills in the gap from the last one, so fast strokes
   with few events still count. Returns true when the stroke is finished. */
function trFeed(pt,force){
 const act=TR.strokes[TR.step],a=TR.att;if(!act||act.dot||!a)return false;
 const gap=trDist(a.last,pt);
 if(!gap&&!force)return false;
 // Travel is measured in hops of TR_WOBBLE, so a shaky finger is not counted as wandering
 const hop=trDist(a.mark,pt);
 if(hop>=TR_WOBBLE||force){a.travel+=hop;a.mark=pt;}
 const from=a.last,n=Math.max(1,Math.ceil(gap/TR_STEP)),len=act.pts.length,tol=trTrackTol(),end=act.pts[len-1];
 a.last=pt;
 for(let s=1;s<=n;s++){
  const p=[from[0]+(pt[0]-from[0])*s/n,from[1]+(pt[1]-from[1])*s/n];
  TR.trail.push(p);a.n++;
  if(trPathDist(p,act.pts)<=tol)a.on++;
  const maxLook=Math.min(len-1,TR.curIdx+Math.max(8,Math.floor(len*0.3)));
  let best=TR.curIdx,bestD=tol+1;
  for(let i=TR.curIdx;i<=maxLook;i++){const d=trDist(p,act.pts[i]);if(d<bestD){bestD=d;best=i;}}
  if(bestD<=tol)TR.curIdx=best;
  if(TR.curIdx>=len-2&&trDist(p,end)<=tol*TR_AT_END&&trAttemptClean(act))return true;
 }
 return false;
}
function trCompleteStroke(){
 const finished=TR.strokes[TR.step];
 TR.trail=[];TR.curIdx=0;TR.hintMsg='';
 if(finished&&!TR.strokes.some((s,i)=>i>TR.step&&s.ci===finished.ci))TR.letterDone[finished.ci]=true;
 TR.step++;
 if(TR.step>=TR.strokes.length){
  TR.done=true;trChime('done');
  const k=kid();k.tracing[TR.key]=(k.tracing[TR.key]||0)+1;
  recordPractice('trace:'+TR.key,'write');payTracing();
  const earned=awardStar('trace:'+TR.key);
  save();trUpdateBannerDOM();trRenderCanvas();
  if(U.trLv===3)cheer(`You traced the word ${U.trSel}! ${trSightObj(U.trSel).s}`,earned);
  else if(U.trLv===4)trNumSay(earned);
  else cheer(`You traced ${U.trLv===1?'uppercase ':'lowercase '}${U.trSel}!`,earned);
  if(strictOn()&&TR.waited&&!TR.nagged&&awardStar('listen:'+TR.key))toast('👂 Good listening! ⭐');
  return;
 }
 const next=TR.strokes[TR.step],newChar=finished&&finished.ci!==next.ci;
 trChime(newChar?'letter':'stroke',TR.step);trUpdateBannerDOM();trRenderCanvas();gate(trStepSpeech(TR.step),true);
}
/* ---- Numbers: say the number and how it is made before Next appears ----
   Relaxed and Strict alike. The wait always ends: the voice ends, errors or is cancelled,
   or the fallback timer runs out (estimated length + 2 s, at most 15 s). No voice = no wait. */
const NUM_LOCK={on:false,id:0,timer:null};
const NUM_GATED=['trnext','trsel','trgrp','trundo','trclear','trdemo','trhear','trword','trspell','trmarkdone','trink','trmode','trjump','trtonum'];
const capFirst=w=>w[0].toUpperCase()+w.slice(1);
/* [number word, how it is made], e.g. ['Twelve.', 'Twelve is one ten and two ones.'] */
function numFormParts(n){
 const w=capFirst(NUMBER_WORDS[n]||String(n)),tens=Math.floor(n/10),ones=n%10;
 const onesTxt=`${NUMBER_WORDS[ones]} ${ones===1?'one':'ones'}`;
 if(n===0)return ['Zero.','Zero is zero ones. It means none at all.'];
 if(n<10)return [w+'.',`${w} is ${onesTxt}.`];
 return [w+'.',`${w} is ${NUMBER_WORDS[tens]} ${tens===1?'ten':'tens'} and ${onesTxt}.`];
}
function numLockEnd(){NUM_LOCK.id++;NUM_LOCK.on=false;clearTimeout(NUM_LOCK.timer);}
function numUnlock(id){
 if(!NUM_LOCK.on||id!==NUM_LOCK.id)return;
 numLockEnd();
 if(activePageKey()!=='trace')return;
 trUpdateBannerDOM();
 const nb=$('#trDir [data-a="trnext"]')||$('#trSideNext');if(nb&&nb.focus)nb.focus({preventScroll:true});
 announce('Your turn. Tap Next number.');
}
/* earned: star result for the first telling (null = "Hear it again", no praise) */
function trNumSay(earned){
 const n=trNumObj(U.trSel).n,[head,body]=numFormParts(n);
 let parts=[head,350,body];
 if(earned!==null){const m=pick(PRAISE);toast(earned===false?'👏 '+m:'🌟 '+m,false);parts=[m,250,...parts];}
 const id=++NUM_LOCK.id;clearTimeout(NUM_LOCK.timer);
 NUM_LOCK.on=!!SS;
 trUpdateBannerDOM();
 if(!SS)return;
 const said=speakSeq(parts);
 NUM_LOCK.timer=setTimeout(()=>numUnlock(id),Math.min(LOCK_MAX_MS,speechMs(parts)+2000));
 said.then(()=>numUnlock(id),()=>numUnlock(id));
}
function trNumDoneHtml(){
 const n=trNumObj(U.trSel).n,[head,body]=numFormParts(n);
 return `<div class="tr-donebar tr-numsay"><span>🎉 You traced <b>${esc(U.trSel)}</b>! ⭐</span>
  <p class="tr-numline">${esc(head+' '+body)}</p>${pvHtml(n)}
  <div class="row"><button type="button" class="spk" data-a="trnumagain">🔊 Hear it again</button>
  ${NUM_LOCK.on?'<span class="tr-numwait" role="status">👂 Listen…</span>':'<button type="button" class="big go" data-a="trnext">Next number ▶</button>'}</div></div>`;
}
const TR_DEMO_MS=2000;
function trReducedMotion(){return !!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);}
async function trRunDemo(){
 trStopDemo();if(U.trMode==='lines'||!TR.strokes.length)return;
 const my=++TR.demoTok,act=TR.done?TR.strokes[0]:TR.strokes[TR.step],seq=TR.done?TR.strokes:[act];
 let words=null;
 if(!TR.done&&trTips()==='short')words=`Watch. ${trShortWords(act)}.`;
 else if(!TR.done&&trTips()==='full')words=U.trLv<3?`Watch carefully. ${act.dir}`:U.trLv===3?`Watch letter ${act.ch.toUpperCase()}. ${act.dir}`:`Watch digit ${NUMBER_WORDS[+act.ch]||act.ch}. ${act.dir}`;
 let shown;
 const anim=new Promise(res=>{shown=res;});
 if(words)gate([words],true,anim);else if(strictOn())gate([],true,anim);
 const each=Math.min(1500,TR_DEMO_MS/seq.length),still=trReducedMotion();
 const live=()=>my===TR.demoTok&&activePageKey()==='trace';
 for(const s of seq){
  if(!live()){shown();return;}
  const total=s.pts.length;
  if(still){TR.demoPts=s.pts;TR.demoPos=s.pts[0];trRenderCanvas();await sleep(each);continue;}
  TR.demoPts=[];const dur=each*0.9,t0=performance.now();
  await new Promise(res=>{
   const stepFrame=now=>{
    if(!live()){res();return;}
    const p=Math.max(0,Math.min(1,(now-t0)/dur)),idx=Math.min(total-1,Math.floor(p*(total-1)));
    TR.demoPts=s.pts.slice(0,idx+1);TR.demoPos=s.pts[idx];trRenderCanvas();
    if(p<1)requestAnimationFrame(stepFrame);else setTimeout(res,each*0.1);
   };
   requestAnimationFrame(stepFrame);
  });
 }
 if(my===TR.demoTok){TR.demoPos=null;TR.demoPts=null;trRenderCanvas();}
 shown();
}
function trAdvanceNext(){
 const all=trAllItems(U.trLv),idx=all.indexOf(U.trSel),nxt=all[(idx+1)%all.length];
 U.trSel=nxt;
 const foundG=trGroupList(U.trLv).find(g=>(U.trLv===3||U.trLv===4)?g.w.some(x=>x.w===nxt):g.letters.includes(nxt));
 if(foundG)U.trGrp=foundG.n;
 trBuildScene();go();gate(trIntroSpeech(),true);
}

/* ---- Numbers & Maths ---- */
function tfHtml(n,bCount,xCount){
 const frames=(n>10||(bCount&&n+bCount>10))?2:1,out=[];
 for(let f=0;f<frames;f++){
  let cells='';
  for(let i=0;i<10;i++){
   const idx=f*10+i;let dot='';
   if(xCount>0){
    if(idx<n-xCount)dot='<span class="tf-dot a" aria-hidden="true"></span>';
    else if(idx<n)dot='<span class="tf-dot x" aria-label="taken away"></span>';
   }else{
    if(idx<n)dot='<span class="tf-dot a" aria-hidden="true"></span>';
    else if(bCount>0&&idx<n+bCount)dot='<span class="tf-dot b" aria-hidden="true"></span>';
   }
   cells+=`<div class="tf-cell">${dot}</div>`;
  }
  out.push(`<div class="ten-frame" aria-label="Ten-frame showing ${f===0?Math.min(10,n+(bCount||0)):Math.max(0,n+(bCount||0)-10)} dots">${cells}</div>`);
 }
 return `<div class="ten-frames">${out.join('')}</div>`;
}
function pvHtml(n){
 const tens=Math.floor(n/10),ones=n%10;
 const rods=Array.from({length:tens},()=>'<div class="pv-rod" title="1 ten"></div>').join('');
 const cubes=Array.from({length:ones},()=>'<div class="pv-cube" title="1 one"></div>').join('');
 return `<div class="pv-wrap" aria-label="${tens} ${tens===1?'ten':'tens'} and ${ones} ${ones===1?'one':'ones'}">
  ${tens?`<div style="text-align:center"><div class="pv-rods">${rods}</div><div class="note"><b>${tens}</b> ${tens===1?'ten':'tens'} (${tens*10})</div></div>`:''}
  <div style="text-align:center"><div class="pv-ones">${cubes||'<span class="note">0 ones</span>'}</div><div class="note"><b>${ones}</b> ${ones===1?'one':'ones'}</div></div>
 </div>`;
}
function numCountParts(n){
 const w=NUMBER_WORDS[n]||String(n);
 if(n===0)return ['Zero. Zero means none at all.'];
 const nums=Array.from({length:n},(_,i)=>NUMBER_WORDS[i+1]).join(', ');
 const pv=n>=10?(n===20?' Twenty is two tens.':` ${w[0].toUpperCase()+w.slice(1)} is one ten and ${NUMBER_WORDS[n-10]} ${n-10===1?'one':'ones'}.`):'';
 return [`${w[0].toUpperCase()+w.slice(1)}. Let us count: ${nums}.${pv}`];
}
async function playCountAloud(n){
 const my=++TOK;
 if(n===0){speak('Zero. None at all.');return;}
 U.nmLit={};
 document.querySelectorAll('.nm-obj').forEach(el=>{el.classList.remove('lit');const tg=el.querySelector('.nm-tag');if(tg)tg.remove();});
 if(SS)speechSynthesis.cancel();await sleep(60);
 for(let i=1;i<=n;i++){
  if(my!==TOK||activePageKey()!=='numbers')return;
  U.nmLit[i-1]=i;
  const btn=document.querySelector(`.nm-obj[data-idx="${i-1}"]`);
  if(btn){btn.classList.add('lit');let tg=btn.querySelector('.nm-tag');if(!tg){tg=document.createElement('span');tg.className='nm-tag';btn.appendChild(tg);}tg.textContent=String(i);}
  await say1(NUMBER_WORDS[i],VS.rate*0.95);await sleep(160);
 }
 if(my===TOK&&activePageKey()==='numbers'){await sleep(220);await say1(`${NUMBER_WORDS[n]} ${n===1?'thing':'things'} in all!`,VS.rate);}
}
async function playTensAloud(){
 const my=++TOK;if(SS)speechSynthesis.cancel();await sleep(60);
 for(let i=0;i<TENS_DATA.length;i++){
  if(my!==TOK||activePageKey()!=='numbers')return;
  U.nmTensLit=i;document.querySelectorAll('.ten-card').forEach((el,idx)=>el.classList.toggle('lit',idx===i));
  await say1(TENS_DATA[i].w,VS.rate*0.9);await sleep(240);
 }
 if(my===TOK){
  U.nmTensLit=-1;document.querySelectorAll('.ten-card').forEach(el=>el.classList.remove('lit'));
  kid().numbers['tens']=true;recordPractice('num:tens','play');const earned=awardStar('num:tens');save();
  cheer('Way to count to one hundred by tens!',earned);
 }
}
function newCmpRound(){
 const [em,one,nm]=pick(CMP_EMOJIS);let a=Math.floor(Math.random()*10)+1,b=Math.floor(Math.random()*10)+1;
 if(Math.random()<0.18)b=a;
 U.nmCmp={em,one,nm,a,b,done:false,pick:null};
}
/* One question every round: which has MORE, or are they the same? v is 'a', 'b' or 'same' */
const CMP_PROMPT='Look at both sides. Which has MORE? Or are they the same?';
function cmpAnswer(a,b){return a===b?'same':a>b?'a':'b';}
function newCntRound(){
 const [em,one,nm]=pick(CMP_EMOJIS),n=Math.floor(Math.random()*16)+3,opts=new Set([n]);
 while(opts.size<4)opts.add(Math.max(1,Math.min(20,n+Math.floor(Math.random()*7)-3)));
 U.nmCnt={em,one,nm,n,opts:[...opts].sort((x,y)=>x-y),done:false,pick:null,counted:{}};
}
function rNumbers(){
 const k=kid(),cDone=Array.from({length:21},(_,i)=>k.numbers['c:'+i]).filter(Boolean).length,m=U.nmMode;
 const head=`<h2>Numbers &amp; Counting</h2>${tip('numbers')}
 <div class="chips" role="group" aria-label="Numbers modes">
  <button type="button" class="chip ${m==='0-10'?'on':''}" data-a="nmmode" data-v="0-10">0–10 &amp; Ten-Frame</button>
  <button type="button" class="chip ${m==='11-20'?'on':''}" data-a="nmmode" data-v="11-20">11–20 &amp; Tens Rods</button>
  <button type="button" class="chip ${m==='tens'?'on':''}" data-a="nmmode" data-v="tens">Count by 10s (10–100)</button>
  <button type="button" class="chip ${m==='cmp'?'on':''}" data-a="nmmode" data-v="cmp">More / Fewer / Same</button>
  <button type="button" class="chip ${m==='cnt'?'on':''}" data-a="nmmode" data-v="cnt">Count &amp; Tap Game</button>
 </div>`;
 if(m==='0-10'||m==='11-20'){
  const lo=m==='0-10'?0:11,hi=m==='0-10'?10:20;
  if(U.nmSel<lo||U.nmSel>hi)U.nmSel=lo;
  const n=U.nmSel,w=NUMBER_WORDS[n],em=NUMBER_EMOJI[n],isDone=!!k.numbers['c:'+n];
  const objs=n===0?'<span class="note" style="font-size:1.3rem">Empty jar! Zero means none.</span>':Array.from({length:n},(_,i)=>{const lit=U.nmLit[i];return `<button type="button" class="nm-obj ${lit?'lit':''}" data-a="nmobj" data-idx="${i}" aria-label="${esc(w)} item ${i+1}">${em}${lit?`<span class="nm-tag">${lit}</span>`:''}</button>`;}).join('');
  return `${head}<p class="note">Numbers mastered (0–20): <b>${cDone} of 21</b></p>
  <div class="nm-grid" role="group" aria-label="Pick a number">${Array.from({length:hi-lo+1},(_,idx)=>{const v=lo+idx,dn=!!k.numbers['c:'+v];return `<button type="button" class="nm-btn ${dn?'done':''} ${n===v?'on':''}" data-a="nmsel" data-n="${v}">${v}<small>${NUMBER_WORDS[v]}</small></button>`;}).join('')}</div>
  <div class="panel"><div class="nm-hero"><div style="display:flex;align-items:center;gap:16px"><div class="nm-big">${n}</div><div><div class="nm-word">${esc(w[0].toUpperCase()+w.slice(1))} ${em}</div><div class="note">${n>=10?`<b>${Math.floor(n/10)}</b> ${Math.floor(n/10)===1?'ten':'tens'} + <b>${n%10}</b> ${n%10===1?'one':'ones'}`:`<b>${n}</b> ${n===1?'one':'ones'}${n===10?' = 1 full ten!':''}`}</div></div></div>
  <div class="row" style="margin:0"><button type="button" class="spk" data-a="nmsay" data-n="${n}">🔊 Hear ${n}</button><button type="button" class="alt" data-a="nmcount" data-n="${n}">👆 Count aloud</button><button type="button" data-a="nmtotrace" data-n="${n}">✏️ Trace ${n}</button><button type="button" class="${isDone?'go':'alt'}" data-a="nmgot" data-n="${n}" aria-pressed="${isDone}">${isDone?'✓ Got it!':'Got it! ⭐'}</button></div></div>
  <h3>Tap each picture to count</h3><div class="nm-objects">${objs}</div><h3>Ten-Frame${n>10?'s':''}</h3>${tfHtml(n,0,0)}${n>=10?`<h3>Tens Rod &amp; Ones</h3>${pvHtml(n)}`:''}</div>`;
 }
 if(m==='tens'){
  const tCount=TENS_DATA.filter(x=>k.numbers['t:'+x.v]).length;
  const hchart=U.nmHchart?`<div class="panel"><h3>1–100 Chart (tens column highlighted)</h3><div class="hchart">${Array.from({length:100},(_,i)=>{const v=i+1;return `<div class="hcell ${v%10===0?'ten':''}">${v}</div>`;}).join('')}</div></div>`:'';
  return `${head}<div class="panel"><div class="row" style="justify-content:space-between"><p class="note" style="margin:0">Tap any card to hear it and see its tens rods! Practiced: <b>${tCount} of 10</b></p><div class="row" style="margin:0"><button type="button" class="go" data-a="nmtensplay">🔊 Count 10 to 100 aloud</button><button type="button" class="alt" data-a="nmhchart">${U.nmHchart?'Hide 1–100 chart':'Show 1–100 chart'}</button></div></div>
  <div class="tens-grid">${TENS_DATA.map((x,i)=>`<button type="button" class="ten-card ${k.numbers['t:'+x.v]?'done':''} ${U.nmTensLit===i?'lit':''}" data-a="nmtens" data-v="${x.v}"><span class="tn">${x.v}</span><span class="tw">${esc(x.w)}</span><span class="trod-row" aria-hidden="true">${Array.from({length:x.tens},()=>'<span class="trod"></span>').join('')}</span><span class="note" style="font-size:.82rem">${x.tens} ${x.tens===1?'ten':'tens'}</span></button>`).join('')}</div></div>${hchart}`;
 }
 if(m==='cmp'){
  if(!U.nmCmp)newCmpRound();const c=U.nmCmp;
  const promptTxt=CMP_PROMPT,ans=cmpAnswer(c.a,c.b);
  const clsA=c.done?(ans==='b'?'wrong':'right'):'';
  const clsB=c.done?(ans==='a'?'wrong':'right'):'';
  return `${head}<div class="panel"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${esc(promptTxt)}</h3><button type="button" class="spk" data-a="say" data-t="${esc(promptTxt)}">🔊 Hear question</button></div>
  <div class="cmp-wrap"><button type="button" class="cmp-box pick-a ${clsA}" data-a="cmpans" data-v="a" aria-label="Left side with ${c.a} ${c.a===1?c.one:c.nm}"><div style="font-weight:800;color:var(--c4)">Left side${c.done?` (${c.a})`:''}</div><div class="cmp-emojis">${c.em.repeat(c.a)}</div>${tfHtml(c.a,0,0)}</button>
  <button type="button" class="cmp-box pick-b ${clsB}" data-a="cmpans" data-v="b" aria-label="Right side with ${c.b} ${c.b===1?c.one:c.nm}"><div style="font-weight:800;color:var(--c5)">Right side${c.done?` (${c.b})`:''}</div><div class="cmp-emojis">${c.em.repeat(c.b)}</div>${tfHtml(c.b,0,0)}</button></div>
  <div class="row"><button type="button" class="big alt" data-a="cmpans" data-v="same">= They are the SAME!</button>${c.done?`<button type="button" class="big go" data-a="cmpnew">Next ▶</button>`:''}</div></div>`;
 }
 if(!U.nmCnt)newCntRound();const g=U.nmCnt;
 const qTxt=`Tap each ${g.one} to count. How many ${g.nm} do you see?`;
 return `${head}<div class="panel"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${esc(qTxt)}</h3><button type="button" class="spk" data-a="say" data-t="${esc(qTxt)}">🔊 Hear question</button></div>
 <div class="nm-objects">${Array.from({length:g.n},(_,i)=>{const lit=g.counted[i];return `<button type="button" class="nm-obj ${lit?'lit':''}" data-a="cnttap" data-idx="${i}" aria-label="Count item ${i+1}">${g.em}${lit?`<span class="nm-tag">${lit}</span>`:''}</button>`;}).join('')}</div>
 <div class="num-pad">${g.opts.map(v=>`<button type="button" class="num-ans ${g.done?(v===g.n?'ok':(g.pick===v?'no':'')):''}" data-a="cntans" data-v="${v}">${v}</button>`).join('')}</div>
 ${g.done?`<div class="row"><button type="button" class="big go" data-a="cntnew">Next ▶</button></div>`:''}</div>`;
}

function fillMathNames(s){return s.replace(/\{name\}/g,kid().name).replace(/\{other\}/g,otherKidName());}
function newMathProb(lv){
 lv=lv||U.mathLv;const [em,,nm]=pick(CMP_EMOJIS);
 if(lv===1){const a=Math.floor(Math.random()*5),b=Math.floor(Math.random()*(5-a))+1;return {lv,kind:'eq',op:'+',a,b,ans:a+b,em,nm,spoken:`${NUMBER_WORDS[a]} plus ${NUMBER_WORDS[b]} equals what?`};}
 if(lv===2){let a,b;if(Math.random()<0.35){a=Math.floor(Math.random()*9)+1;b=10-a;}else{a=Math.floor(Math.random()*9)+1;b=Math.floor(Math.random()*(10-a))+1;}return {lv,kind:'eq',op:'+',a,b,ans:a+b,em,nm,spoken:`${NUMBER_WORDS[a]} plus ${NUMBER_WORDS[b]} equals what?`};}
 if(lv===3){const a=Math.floor(Math.random()*5)+1,b=Math.floor(Math.random()*(a+1));return {lv,kind:'eq',op:'-',a,b,ans:a-b,em,nm,spoken:`${NUMBER_WORDS[a]} take away ${NUMBER_WORDS[b]} equals what?`};}
 if(lv===4){const a=Math.floor(Math.random()*6)+5,b=Math.floor(Math.random()*a)+1;return {lv,kind:'eq',op:'-',a,b,ans:a-b,em,nm,spoken:`${NUMBER_WORDS[a]} take away ${NUMBER_WORDS[b]} equals what?`};}
 if(Math.random()<0.55){
  const st=pick(MATH_STORIES),ans=st.op==='+'?st.a+st.b:st.a-st.b,txt=fillMathNames(st.t);
  return {lv,kind:'story',op:st.op,a:st.a,b:st.b,ans,em:st.e,nm:'items',text:txt,spoken:txt};
 }
 const whole=Math.floor(Math.random()*6)+5,p1=Math.floor(Math.random()*(whole-1))+1,p2=whole-p1,miss=pick(['whole','p1','p2']);
 const ans=miss==='whole'?whole:miss==='p1'?p1:p2;
 const spoken=miss==='whole'?`Number bond. ${NUMBER_WORDS[p1]} and ${NUMBER_WORDS[p2]} make what number?`:`Number bond. ${NUMBER_WORDS[whole]} is made of ${NUMBER_WORDS[miss==='p1'?p2:p1]} and what number?`;
 return {lv,kind:'bond',op:'+',whole,p1,p2,miss,a:miss==='p1'?0:p1,b:miss==='p2'?0:p2,ans,em,nm,spoken};
}
function numberLineHtml(a,b,op,showAnswer){
 const W=560,H=108,pad=28,step=(W-pad*2)/10,baseY=74,xOf=v=>pad+v*step;
 let ticks='',hops='';
 for(let i=0;i<=10;i++){
  const x=xOf(i),isStart=i===a,isEnd=showAnswer&&i===(op==='+'?a+b:a-b);
  ticks+=`<line x1="${x}" y1="${baseY-8}" x2="${x}" y2="${baseY+8}" stroke="#26243a" stroke-width="3"/>`;
  if(isStart)ticks+=`<circle cx="${x}" cy="${baseY}" r="11" fill="#1565b8" stroke="#fff" stroke-width="2"/>`;
  if(isEnd&&!isStart)ticks+=`<circle cx="${x}" cy="${baseY}" r="12" fill="#217534" stroke="#fff" stroke-width="2"/>`;
  ticks+=`<text x="${x}" y="${baseY+26}" text-anchor="middle" font-size="16" font-weight="800" fill="${isEnd?'#1b6a30':isStart?'#1565b8':'#26243a'}">${i}</text>`;
 }
 if(showAnswer){
  for(let h=0;h<b;h++){
   const from=op==='+'?a+h:a-h,to=op==='+'?from+1:from-1;
   if(to<0||to>10)continue;
   const x1=xOf(from),x2=xOf(to),mx=(x1+x2)/2;
   hops+=`<path d="M ${x1} ${baseY-10} Q ${mx} ${baseY-46} ${x2} ${baseY-10}" fill="none" stroke="${op==='+'?'#217534':'#c92a2a'}" stroke-width="3.5" stroke-dasharray="${op==='+'?'':'5,4'}"/>`;
  }
 }
 return `<div class="nl-wrap"><svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:560px;height:auto" role="img" aria-label="Number line from 0 to 10 starting at ${a}"><line x1="${pad-6}" y1="${baseY}" x2="${W-pad+6}" y2="${baseY}" stroke="#26243a" stroke-width="4" stroke-linecap="round"/>${hops}${ticks}</svg></div>`;
}
function bondSvgHtml(whole,p1,p2,miss,solved){
 const wTxt=(miss==='whole'&&!solved)?'?':whole,p1Txt=(miss==='p1'&&!solved)?'?':p1,p2Txt=(miss==='p2'&&!solved)?'?':p2;
 const fillOf=k=>miss===k?(solved?'#d3f9d8':'#fff3bf'):'#e7f5ff',strokeOf=k=>miss===k?(solved?'#1b7a42':'#c2410c'):'#1565b8';
 return `<div class="bond-wrap"><svg viewBox="0 0 280 185" width="260" height="172" role="img" aria-label="Number bond: ${wTxt} splits into ${p1Txt} and ${p2Txt}"><line x1="140" y1="54" x2="72" y2="128" stroke="#26243a" stroke-width="5"/><line x1="140" y1="54" x2="208" y2="128" stroke="#26243a" stroke-width="5"/><circle cx="140" cy="46" r="36" fill="${fillOf('whole')}" stroke="${strokeOf('whole')}" stroke-width="5"/><text x="140" y="55" text-anchor="middle" font-size="30" font-weight="800" fill="#26243a">${wTxt}</text><circle cx="72" cy="134" r="32" fill="${fillOf('p1')}" stroke="${strokeOf('p1')}" stroke-width="5"/><text x="72" y="143" text-anchor="middle" font-size="28" font-weight="800" fill="#26243a">${p1Txt}</text><circle cx="208" cy="134" r="32" fill="${fillOf('p2')}" stroke="${strokeOf('p2')}" stroke-width="5"/><text x="208" y="143" text-anchor="middle" font-size="28" font-weight="800" fill="#26243a">${p2Txt}</text></svg></div>`;
}
function rMath(){
 const k=kid();
 if(!U.mathProb||U.mathProb.lv!==U.mathLv)U.mathProb=newMathProb(U.mathLv);
 const p=U.mathProb,info=MATH_LV_INFO[U.mathLv],score=k.math['L'+U.mathLv]||0;
 const padNums=Array.from({length:info.max+1},(_,i)=>i);
 let visualHtml='';
 if(U.mathHint||U.mathOk){
  if(p.kind==='bond'){
   visualHtml=bondSvgHtml(p.whole,p.p1,p.p2,p.miss,U.mathOk)+`<p class="note" style="text-align:center">${U.mathOk?`<b>${p.p1} + ${p.p2} = ${p.whole}</b>`:'Think: which two parts add up to make the top number?'}</p>`;
  }else if(U.mathView==='frame'){
   visualHtml=p.op==='+'
    ?tfHtml(p.a,p.b,0)+`<p class="note" style="text-align:center"><b>${p.a}</b> blue + <b>${p.b}</b> orange dots</p>`
    :tfHtml(p.a,0,p.b)+`<p class="note" style="text-align:center"><b>${p.a}</b> dots, take away <b>${p.b}</b> crossed-out dots</p>`;
  }else if(U.mathView==='pics'){
   visualHtml=p.op==='+'
    ?`<div class="nm-objects" style="font-size:2.3rem"><span>${p.em.repeat(p.a)}</span><span style="padding:0 8px;font-weight:800;color:var(--c1)">+</span><span>${p.em.repeat(p.b)}</span></div>`
    :`<div class="nm-objects" style="font-size:2.2rem">${Array.from({length:p.a},(_,i)=>`<span style="${i>=p.a-p.b?'opacity:.3;text-decoration:line-through':''}">${p.em}</span>`).join('')}</div>`;
  }else{
   // Content fix: only show the answer hops & green dot AFTER the child answers correctly (U.mathOk)
   visualHtml=numberLineHtml(p.a,p.b,p.op,U.mathOk)+`<p class="note" style="text-align:center">${U.mathOk?`Start at <b>${p.a}</b>, hop ${p.op==='+'?'forward':'backward'} <b>${p.b}</b>, land on <b>${p.ans}</b>!`:`Start at the blue dot (<b>${p.a}</b>). Count ${p.b} hops ${p.op==='+'?'forward →':'backward ←'} to find the answer!`}</p>`;
  }
 }
 const eqDisplay=p.kind==='bond'
  ?`<div class="eq-box">${p.miss==='whole'?'?':p.whole} = ${p.miss==='p1'?'?':p.p1} + ${p.miss==='p2'?'?':p.p2}</div>`
  :p.kind==='story'
  ?`<div class="eq-story">${p.em} ${esc(p.text)}</div><div class="eq-box" style="font-size:2.5rem">${p.a} ${p.op==='-'?'−':'+'} ${p.b} = ${U.mathOk?p.ans:'?'}</div>`
  :`<div class="eq-box">${p.a} ${p.op==='-'?'−':'+'} ${p.b} = ${U.mathOk?p.ans:'?'}</div>`;
 const ansSpeech=p.kind==='bond'?`${NUMBER_WORDS[p.p1]} plus ${NUMBER_WORDS[p.p2]} equals ${NUMBER_WORDS[p.whole]}`:`${NUMBER_WORDS[p.a]} ${p.op==='+'?'plus':'minus'} ${NUMBER_WORDS[p.b]} equals ${NUMBER_WORDS[p.ans]}`;
 return `<h2>Add &amp; Subtract (within 10)</h2>${tip('math')}
 <div class="chips" role="group" aria-label="Math levels">${[1,2,3,4,5].map(lv=>`<button type="button" class="chip ${U.mathLv===lv?'on':''} ${(k.math['L'+lv]||0)>=MATH_LV_INFO[lv].goal?'done':''}" data-a="mathlv" data-n="${lv}">${MATH_LV_INFO[lv].t}${(k.math['L'+lv]||0)>=MATH_LV_INFO[lv].goal?' ✓':''}</button>`).join('')}</div>
 <div class="panel"><div class="math-lv-row" style="justify-content:space-between"><span class="note"><b>${esc(info.d)}</b></span><span class="math-badge">⭐ ${score} solved${score>=info.goal?' · Ribbon earned!':` (goal: ${info.goal})`}</span></div>
 ${eqDisplay}
 <div class="row"><button type="button" class="spk" data-a="mathsay">🔊 Read problem</button><button type="button" class="alt" data-a="mathhint">${U.mathHint?'Hide hint':'Show hint'}</button>
 ${p.kind!=='bond'?`<button type="button" class="chip ${U.mathView==='frame'?'on':''}" data-a="mathview" data-v="frame" style="min-height:52px">Ten-frame</button><button type="button" class="chip ${U.mathView==='pics'?'on':''}" data-a="mathview" data-v="pics" style="min-height:52px">Pictures</button><button type="button" class="chip ${U.mathView==='line'?'on':''}" data-a="mathview" data-v="line" style="min-height:52px">Number line</button>`:''}</div>
 ${visualHtml}
 ${U.mathOk?`<div class="tr-donebar"><span>🎉 ${esc(ansSpeech)}! ⭐</span><button type="button" class="big go" data-a="mathnext">Next problem ▶</button></div>`:''}
 <div class="num-pad" role="group" aria-label="Pick your answer">${padNums.map(v=>`<button type="button" class="num-ans ${U.mathOk&&v===p.ans?'ok':(!U.mathOk&&U.mathSel===v?'no':'')}" data-a="mathans" data-v="${v}">${v}</button>`).join('')}</div></div>`;
}

/* ---- Kept copies of unreadable / newer saves ---- */
function copyWhen(at){return at?String(at).slice(0,16).replace('T',' ')+' UTC':'earlier';}
function copyListHtml(copies){
 return `<div class="row" style="justify-content:flex-start">${copies.map((c,i)=>`<button type="button" data-a="copydl" data-i="${i}">⬇️ Download kept copy (${esc(copyWhen(c.at))})</button>`).join('')}</div>`;
}
function loadNoticeHtml(){
 const copies=readCopies(CORRUPTKEY);
 if(!copies.some(x=>!x.seen)&&LOAD_NOTICE!=='newer')return '';
 const msg=LOAD_NOTICE==='newer'
  ?'<b>Saved by a newer version of Read Together.</b> Nothing new is being saved, so the newer progress is not overwritten. Reload the page while online to update the app.'
  :'<b>Some saved progress could not be read.</b> The original text was kept and has not been deleted.';
 return `<div class="warn-note" role="alert">${msg}${copyListHtml(copies)}${LOAD_NOTICE==='newer'?'':'<div class="row" style="justify-content:flex-start"><button type="button" data-a="copyhide">Hide this notice</button></div>'}</div>`;
}

function handAskHtml(){
 return P.kids.map((c,i)=>c.hand?'':`<div class="warn-note">Which hand does <b>${esc(c.name)}</b> write with?
  <div class="row" style="justify-content:flex-start"><button type="button" data-a="defhand" data-i="${i}" data-v="left">✋ Left hand</button><button type="button" data-a="defhand" data-i="${i}" data-v="right">🤚 Right hand</button></div></div>`).join('');
}

/* One chip per item: [label, done, optional count text] */
function chipList(items){
 return `<ul class="pchips">${items.map(([label,done,extra])=>`<li class="pchip${done?' done':''}">${esc(label)}${extra?' '+esc(extra):''}${done?'<span class="sr-only"> done</span>':''}</li>`).join('')}</ul>`;
}

/* ---- My own stickers: stored in IndexedDB on this device only, never part of the app files ---- */
let OWN=[];
function normOwn(list){
 const seen=new Set(),out=[];
 for(const raw of Array.isArray(list)?list:[]){
  const x=normObj(raw),name=shortStr(x.name,24).trim();
  if(!OWN_ID.test(x.id)||seen.has(x.id)||!name||typeof x.data!=='string'||x.data.length>OWN_DATA_MAX||!OWN_DATA.test(x.data))continue;
  seen.add(x.id);out.push({id:x.id,name,price:toInt(x.price,1,100,OWN_PRICE_DEFAULT),data:x.data});
  if(out.length>=OWN_MAX)break;
 }
 return out;
}
function ownRequest(mode,run,dbName='readtogether.pictures',store='stickers'){
 return new Promise((res,rej)=>{
  if(typeof indexedDB==='undefined'){rej(new Error('no storage'));return;}
  const open=indexedDB.open(dbName,1);
  open.onupgradeneeded=()=>open.result.createObjectStore(store,{keyPath:'id'});
  open.onerror=()=>rej(open.error);
  open.onsuccess=()=>{
   const db=open.result,tx=db.transaction(store,mode),req=run(tx.objectStore(store));
   tx.oncomplete=()=>{db.close();res(req&&req.result);};
   tx.onerror=tx.onabort=()=>{db.close();rej(tx.error);};
  };
 });
}
const ownLoad=()=>ownRequest('readonly',st=>st.getAll()).then(normOwn);
const ownPut=it=>ownRequest('readwrite',st=>st.put(it));
const ownRemove=id=>ownRequest('readwrite',st=>st.delete(id));
function fitSize(w,h){const k=Math.min(1,OWN_PX/Math.max(w,h));return [Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k))];}
/* Shrinks a chosen picture to at most OWN_PX. PNG keeps see-through parts; big photos become JPEG. */
function ownResize(file){
 return new Promise((res,rej)=>{
  if(!file||!/^image\//.test(file.type)){rej(new Error('not a picture'));return;}
  const url=URL.createObjectURL(file),img=new Image();
  img.onerror=()=>{URL.revokeObjectURL(url);rej(new Error('unreadable'));};
  img.onload=()=>{
   URL.revokeObjectURL(url);
   try{
    const [w,h]=fitSize(img.naturalWidth||OWN_PX,img.naturalHeight||OWN_PX);
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;
    const ctx=cv.getContext('2d');ctx.drawImage(img,0,0,w,h);
    let data=cv.toDataURL('image/png');
    if(data.length>150000){
     ctx.globalCompositeOperation='destination-over';ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);
     data=cv.toDataURL('image/jpeg',0.85);
    }
    res(data);
   }catch(e){rej(e);}
  };
  img.src=url;
 });
}
async function addOwnSticker(){
 const file=$('#ownFile')&&$('#ownFile').files&&$('#ownFile').files[0];
 const name=($('#ownName').value||'').trim().slice(0,24),price=+$('#ownPrice').value;
 if(!file||!name||!(price>=1&&price<=100)){toast('Choose a picture, a name and a price from 1 to 100.',true);return;}
 if(OWN.length>=OWN_MAX){toast(`That is the most pictures you can have (${OWN_MAX}).`,true);return;}
 let data;
 try{data=await ownResize(file);}catch(e){toast('That picture could not be read. Try a PNG or JPEG.',true);return;}
 const [item]=normOwn([{id:'own-'+Date.now().toString(36)+Math.floor(Math.random()*1000),name,price,data}]);
 if(!item){toast('That picture is too big. Try another one.',true);return;}
 try{await ownPut(item);}catch(e){toast('This browser could not store the picture.',true);return;}
 OWN.push(item);go();toast(`${item.name} is in the coin shop.`);
}
function deleteOwnSticker(id){
 const it=OWN.find(x=>x.id===id);if(!it)return;
 openConfirm({title:`Delete ${it.name}?`,message:'It leaves the shop and every sticker book. Coins already spent stay in the history.',confirmLabel:'Delete',danger:true,onConfirm:async()=>{
  try{await ownRemove(id);}catch(e){toast('This browser could not delete the picture.',true);return;}
  OWN=OWN.filter(x=>x.id!==id);P.kids.forEach(k=>{k.owned=k.owned.filter(x=>x!==id);if(k.copies)delete k.copies[id];});pruneBoards();save();go();
 }});
}
async function restoreOwnStickers(list){
 let failed=0;
 for(const it of list){
  const at=OWN.findIndex(x=>x.id===it.id);
  if(at<0&&OWN.length>=OWN_MAX){failed++;continue;}
  try{await ownPut(it);}catch(e){failed++;continue;}
  if(at<0)OWN.push(it);else OWN[at]=it;
 }
 pruneBoards();go();
 if(failed)toast(`${failed} of your pictures could not be restored.`,true);
}
/* Pictures the parent added; My world items without a photo are only words */
const ownPicCount=()=>OWN.length+WPH.filter(x=>x.data).length;
const ownKb=()=>Math.ceil(OWN.concat(WPH).reduce((n,x)=>n+x.data.length,0)/1024);
function backupText(indent){
 const out=Object.assign({exportedAt:todayStr()},P);
 if(U.bkPics&&OWN.length)out.ownStickers=OWN;
 // Items without a photo are always saved; photos only when the box is ticked
 const world=U.bkPics?WPH:WPH.filter(x=>!x.data);
 if(world.length)out.worldPhotos=world;
 return JSON.stringify(out,null,indent);
}
function ownPanelHtml(){
 return `<div class="panel"><h3>My own stickers</h3>
  <p class="note">Pictures you add are shrunk and stored on this device only. They appear in the coin shop for every child.</p>
  ${typeof indexedDB==='undefined'?'<p class="note"><b>Not available in this browser.</b></p>':`
  ${OWN.map(x=>`<div class="next-item"><span><img class="stk-img" src="${x.data}" alt=""> <b>${esc(x.name)}</b> · ${coinIco} ${x.price}</span><button type="button" class="danger" data-a="owndel" data-id="${x.id}" aria-label="Delete sticker ${esc(x.name)}">Delete</button></div>`).join('')||'<p class="note">None yet.</p>'}
  <p><label for="ownFile">Picture</label><br><input id="ownFile" type="file" accept="image/*"></p>
  <p><label for="ownName">Name</label><br><input class="nm" id="ownName" maxlength="24" placeholder="Our dog"></p>
  <p><label for="ownPrice">Price in coins</label><br><input class="nm" id="ownPrice" type="number" inputmode="numeric" min="1" max="100" value="${OWN_PRICE_DEFAULT}"></p>
  <button type="button" class="go" data-a="ownadd">+ Add sticker</button>`}</div>`;
}

/* ---- Coin shop (the child can open this) ---- */
function ownItems(){return OWN.map(x=>({id:x.id,kind:'sticker',theme:'own',e:'',svg:'',img:x.data,name:x.name,price:x.price}));}
function stickerItems(){return SHOP_ITEMS.filter(i=>i.kind==='sticker').concat(ownItems());}
function findItem(id){return SHOP_ITEMS.find(x=>x.id===id)||ownItems().find(x=>x.id===id);}
/* img is checked by OWN_DATA and svg comes from data/coins.js; names are escaped by the caller */
function stickerArt(it){return it.img?`<img class="stk-img" src="${it.img}" alt="">`:it.svg?`<span class="stk-svg">${it.svg}</span>`:it.e;}
function rShop(){
 const k=kid(),has=id=>k.owned.includes(id);
 const need=p=>k.coins<p?`<span class="note">${p-k.coins} more to go</span>`:'';
 const card=it=>{
  const own=has(it.id),using=k.av===it.e,label=esc(it.e||it.name),special=it.kind==='sticker'&&it.theme!=='own'&&it.price>=60;
  // A picture is bought once. A sticker can be bought again: each purchase is one more copy.
  const sticker=it.kind==='sticker',n=sticker?ownedCopies(k,it.id):0,buying=sticker||!own;
  const action=buying?`data-a="buy" data-id="${it.id}" ${k.coins<it.price||n>=COPIES_MAX?'disabled':''} aria-label="Buy ${esc(it.name||it.e)} for ${it.price} coins${n?`. You have ${n}`:''}"`
   :`data-a="useav" data-id="${it.id}" ${using?'disabled':''} aria-label="Use ${label} as my picture"`;
  return `<button type="button" class="vcard ${own?'done':''}${special?' special':''}" ${action}><span class="ve" aria-hidden="true">${stickerArt(it)}</span>${it.theme==='own'?`<span class="vw">${esc(it.name)}</span>`:''}${n?`<span class="vw">You have ${n}</span>`:''}${buying?`${special?'<span class="note">Special</span>':''}<span class="vw">${coinIco} ${it.price}</span>${need(it.price)}`:`<span class="vw">${using?'My picture':'Use it'}</span>`}</button>`;
 };
 const all=stickerItems(),mine=all.filter(i=>has(i.id));
 const themes=STICKER_THEMES.map(t=>[t.id,t.name]).concat(OWN.length?[['own','My own']]:[]);
 const theme=themes.find(t=>t[0]===U.stheme)||themes[0];
 return `<h2>Coin shop</h2>
 <p class="today-stats"><span class="streak-pill solid">${coinDeco} ${k.coins} coins</span><button type="button" data-a="sec" data-s="today">◀ Back to Today</button><button type="button" data-a="sec" data-s="board">🖼️ Play on the Sticker board</button></p>
 <div class="panel"><h3>My sticker book</h3><p class="stickers">${mine.length?mine.map(i=>{const n=ownedCopies(k,i.id);return `<span role="img" aria-label="${esc(i.name)}${n>1?`, ${n}`:''}">${stickerArt(i)}${n>1?`<small>x${n}</small>`:''}</span>`;}).join(' '):'<span class="note">Buy a sticker and it will appear here.</span>'}</p></div>
 <h3>Stickers</h3>
 <div class="chips" role="group" aria-label="Sticker themes">${themes.map(([id,name])=>`<button type="button" class="chip ${id===theme[0]?'on':''}" data-a="stheme" data-k="${id}" aria-pressed="${id===theme[0]}">${esc(name)}</button>`).join('')}</div>
 <h4>${esc(theme[1])}</h4><div class="grid">${all.filter(i=>i.theme===theme[0]).map(card).join('')}</div>
 <h3>Pictures for my name</h3><div class="grid">${SHOP_ITEMS.filter(i=>i.kind==='avatar').map(card).join('')}</div>
 <h3>Real rewards</h3>
 ${P.rewards.length?`<p class="note">A grown-up needs to say yes.</p><div class="grid">${P.rewards.map(r=>`<button type="button" class="vcard" data-a="redeem" data-id="${esc(r.id)}" ${k.coins<r.price?'disabled':''}><span class="ve" aria-hidden="true">${esc(r.e)}</span><span class="vw">${esc(r.name)}</span><span class="vw">${coinIco} ${r.price}</span>${need(r.price)}</button>`).join('')}</div>`:'<p class="note">A grown-up can add real rewards in the Parent area.</p>'}`;
}
function redeemReward(id){
 const r=P.rewards.find(x=>x.id===id),k=kid();
 if(!r||k.coins<r.price)return;
 openConfirm({title:`Redeem ${r.name}?`,message:`${k.name} spends ${r.price} coins on "${r.name}".`,confirmLabel:'Redeem',onConfirm:()=>{
  if(spendCoins(k,r.price,`Real reward: ${r.name}`)){go();toast(`${r.e} ${r.name} redeemed!`);}
 }});
}

/* ---- Parent: coins and rewards ---- */
function coinHistoryHtml(k){
 const rows=k.coinLog.slice(-20).reverse();
 return rows.length?`<ul class="coin-log">${rows.map(x=>`<li><span>${esc(x.d)}</span> <b>${x.n>0?'+':''}${x.n}</b> ${coinIco} ${esc(x.why)}</li>`).join('')}</ul>`:'<p class="note">No coins yet.</p>';
}
function coinSummaryHtml(k){
 return `<div class="panel"><h3>${coinDeco} Coins: ${k.coins}</h3><p class="note">Earned in the last 7 days: <b>${earnedThisWeek(k)}</b></p><h4>History (last 20)</h4>${coinHistoryHtml(k)}</div>`;
}
function rCoinsTab(){
 const k=kid();
 return `<h2>Coins &amp; rewards for ${esc(k.name)}</h2>
 <div class="panel"><h3>Balance: ${coinIco} ${k.coins}</h3>
  <p class="note">Earned today: <b>${earnedToday(k)}</b> of ${k.coinCap}.</p>
  ${earnedToday(k)>=k.coinCap?`<p class="warn-note" role="status">${esc(k.name)} reached today's limit of ${k.coinCap} coins, so finishing more pays nothing until tomorrow. Raise the limit below to keep paying today.</p>`:''}
  <p><label for="coinCap">Most coins that can be earned in a day</label><br><input class="nm" id="coinCap" type="number" inputmode="numeric" min="0" max="${COIN_CAP_MAX}" value="${k.coinCap}"> <button type="button" data-a="capsave">Save limit</button></p>
  <p><label for="coinAmt">Coins to add or remove</label><br><input class="nm" id="coinAmt" type="number" inputmode="numeric" min="1" max="1000"></p>
  <p><label for="coinWhy">Reason</label><br><input class="nm" id="coinWhy" maxlength="60" placeholder="e.g. Helped tidy up"></p>
  <div class="row" style="justify-content:flex-start"><button type="button" class="go" data-a="coinadd">+ Add</button><button type="button" class="alt" data-a="coinsub">− Remove</button></div></div>
 <div class="panel"><h3>Real rewards</h3>
  ${P.rewards.map(r=>`<div class="next-item"><span>${esc(r.e)} <b>${esc(r.name)}</b> · ${coinIco} ${r.price}</span><span><button type="button" class="go" data-a="redeem" data-id="${esc(r.id)}" ${k.coins<r.price?'disabled':''}>Redeem for ${esc(k.name)}</button> <button type="button" class="danger" data-a="rwdel" data-id="${esc(r.id)}" aria-label="Delete reward ${esc(r.name)}">Delete</button></span></div>`).join('')||'<p class="note">None yet. Add one, for example "Park trip, 30 coins".</p>'}
  <p><label for="rwName">Reward name</label><br><input class="nm" id="rwName" maxlength="30" placeholder="Park trip"></p>
  <p><label for="rwEmoji">Emoji</label><br><input class="nm" id="rwEmoji" maxlength="8" placeholder="🛝"></p>
  <p><label for="rwPrice">Price in coins</label><br><input class="nm" id="rwPrice" type="number" inputmode="numeric" min="1" max="100000" placeholder="30"></p>
  <button type="button" class="go" data-a="rwadd">+ Add reward</button></div>
 ${ownPanelHtml()}
 <div class="panel"><h3>How coins are earned</h3><ul>${Object.values(COIN_RULES).map(r=>`<li>${esc(r.label)}: ${r.coins}</li>`).join('')}</ul><p class="note">Tracing, letter sounds, single words, Words &amp; talk cards and My world cards and answers pay every time, once for each card shown. Everything else pays once a day for each item. ${esc(k.name)} can earn up to ${k.coinCap} coins a day.</p></div>
 ${coinSummaryHtml(k)}`;
}

function listenSettingsHtml(){
 const k=kid(),l=k.listen,why=listenBlocker(),total=l.right+l.wrong;
 const box=(id,checked,label)=>`<p><label><input type="checkbox" id="${id}" ${checked?'checked':''} style="width:28px;height:28px;vertical-align:middle"> ${label}</label></p>`;
 return `<h2>Interactive reading for ${esc(k.name)}</h2><div class="panel">
  <div class="warn-note"><b>Privacy.</b> When this is on, your child's voice is sent to the browser maker's speech service (Google for Chrome, Apple for Safari) to turn it into text. This app stores no audio.</div>
  ${!hasKid()?'<p class="note">Add a child first.</p>':why?`<p class="note"><b>Not available here.</b> ${esc(why)}</p>${l.allowed?box('rdallow',true,'Interactive reading (uses the microphone)'):''}`
  :`${box('rdallow',l.allowed,'Interactive reading (uses the microphone)')}
   ${l.allowed?`<p class="note">A “Listen to me” switch now shows on each Read sentences story and on the Sight words cards.</p>${box('rdcheckmode',l.check,'Check mode: after each try, tell me if the app was right')}`:''}`}
  <h3>How it is going</h3>
  <p class="note">Sentences read aloud: <b>${l.sentences}</b> · Words the app heard correctly or you accepted: <b>${l.words}</b></p>
  <p class="note">Check mode: app was right <b>${l.right}</b>, wrong <b>${l.wrong}</b>${total?` (${Math.round(100*l.right/total)}% right)`:''}.</p>
  <button type="button" data-a="rdreset">Reset check counts</button></div>`;
}

/* ---- App updates: check, reload once when a new version takes over, repair ---- */
const UPD_EVERY_MS=5*60000, UPD_FLAG='read-together-updated', UPD_CACHE_PREFIX='read-together-';
const UPD={on:false,reg:null,had:false,reloading:false,pending:false,manual:false,tried:0,checked:0,msg:''};
/* True when a reload now would interrupt someone or lose something not yet saved */
function updateBusy(){
 const f=document.activeElement;
 return !!(MODAL||U.section==='parent'||RD.rec||TR.activePtrId!==null
  ||(activePageKey()==='trace'&&((!TR.done&&(TR.step>0||TR.curIdx>1))||TR.freePaths.length))
  ||U.btFull||LULL.track!=='off'||LULL.sleepEnd||SW.playing||(SS&&speechSynthesis.speaking)
  ||(f&&/^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName||'')));
}
function updateReload(){
 if(UPD.reloading)return;
 UPD.reloading=true;
 try{sessionStorage.setItem(UPD_FLAG,'1');}catch(e){}
 location.reload();
}
function updateBanner(){
 if($('#updbanner'))return;
 const b=document.createElement('button');
 b.type='button';b.id='updbanner';b.className='upd-banner';b.textContent='New version ready, tap to update';
 b.addEventListener('click',updateReload);
 document.body.appendChild(b);
 announce(b.textContent);
}
/* A new service worker has taken over this page */
function updateTookOver(){
 const first=!UPD.had;UPD.had=true;
 if(first&&!UPD.manual)return; // the very first install: the page is already current
 UPD.pending=true;
 if(UPD.manual||!updateBusy())updateReload();else updateBanner();
}
/* Own address for each version, so an update does not depend on the browser re-reading version.js */
function registerWorker(v){return navigator.serviceWorker.register('./sw.js?v='+v,{updateViaCache:'none'});}
/* The server's version number, or null when it cannot be reached */
async function latestVersion(){
 try{
  const r=await fetch('./version.js?check='+Date.now(),{cache:'no-store'});
  const m=r.ok&&/APP_VERSION\s*=\s*(\d+)/.exec(await r.text());
  return m?+m[1]:null;
 }catch(e){return null;}
}
function updateWhen(){return UPD.checked?new Date(UPD.checked).toLocaleString():'not yet';}
function updateSay(msg){
 UPD.msg=msg;
 const m=$('#updmsg');if(m)m.textContent=msg;
 const t=$('#updlast');if(t)t.textContent=updateWhen();
}
/* Resolves to 'new', 'latest' or 'offline' */
async function lookForUpdate(){
 UPD.tried=Date.now();
 if(!UPD.reg)UPD.reg=await navigator.serviceWorker.getRegistration().catch(()=>null)||null;
 const latest=await latestVersion();
 try{if(UPD.reg)await UPD.reg.update();}catch(e){}
 if(latest===null)return 'offline';
 UPD.checked=Date.now();
 const busy=()=>!!(UPD.reg&&(UPD.reg.installing||UPD.reg.waiting));
 if(latest!==APP_VERSION&&!busy()){
  try{UPD.reg=await registerWorker(latest);}catch(e){return 'offline';}
 }
 return latest!==APP_VERSION||busy()?'new':'latest';
}
function autoCheck(){
 if(!UPD.on||Date.now()-UPD.tried<UPD_EVERY_MS)return;
 lookForUpdate().then(()=>updateSay(UPD.msg)).catch(()=>{});
}
async function checkNow(){
 if(UPD.pending){updateReload();return;}
 updateSay('Checking…');
 UPD.manual=true;
 const found=await lookForUpdate().catch(()=>'offline');
 if(found==='new'){
  updateSay('Getting the new version…');
  const w=UPD.reg&&(UPD.reg.installing||UPD.reg.waiting);
  if(!w){updateReload();return;} // nothing left to download: this page is just an older copy
  if(w.addEventListener)w.addEventListener('statechange',()=>{
   if(w.state==='redundant'){UPD.manual=false;updateSay('The new version could not be downloaded. Try again.');}
  });
  return;
 }
 UPD.manual=false;
 updateSay(found==='latest'?'You have the latest version.':'Could not check. Connect to the internet and try again.');
}
/* Removes only the downloaded app files. Saved progress and photos are not touched. */
async function fixStuckUpdate(){
 if(await latestVersion()===null){updateSay('You seem to be offline, so nothing was changed. Connect to the internet and try again.');return;}
 try{
  const reg=await navigator.serviceWorker.getRegistration();
  if(reg)await reg.unregister();
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith(UPD_CACHE_PREFIX)).map(k=>caches.delete(k)));
 }catch(e){updateSay('That did not work. Close the app, open it again and retry.');return;}
 location.reload();
}
function updatePanelHtml(){
 return `<div class="panel"><h3>App version</h3><p><b>Version ${APP_VERSION}</b></p>${UPD.on?`
  <p class="note">Last update check: <span id="updlast">${esc(updateWhen())}</span></p>
  <div class="row" style="justify-content:flex-start"><button type="button" data-a="updcheck">Check for update</button><button type="button" class="alt" data-a="updfix">Fix a stuck update</button></div>
  <p class="note" id="updmsg" role="status">${esc(UPD.msg)}</p>`:'<p class="note">Opened without offline support, so reloading the page shows the files you have.</p>'}</div>`;
}
function startUpdates(){
 UPD.on=true;
 UPD.had=!!navigator.serviceWorker.controller;
 navigator.serviceWorker.addEventListener('controllerchange',updateTookOver);
 window.addEventListener('load',()=>{
  registerWorker(APP_VERSION).then(r=>{UPD.reg=r;},()=>{}).then(autoCheck);
 });
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')autoCheck();});
}
/* After an automatic reload, say what happened */
function updateNotice(){
 try{
  if(!sessionStorage.getItem(UPD_FLAG))return;
  sessionStorage.removeItem(UPD_FLAG);
 }catch(e){return;}
 toast(`Updated to the latest version (version ${APP_VERSION})`,true);
}

/* ---- Parent area (Guide, Progress & What to teach next, Profiles, Voice, Backup & Reset) ---- */
function rParent(){return rParentTab()+updatePanelHtml();}
function rParentTab(){
 const k=kid(),pt=U.parentTab;
 const tabs=[['guide','Guide'],['progress','Progress & next'],['coins','Coins & rewards'],['profiles','Children'],['world','My world photos'],['voice','Voice & reading'],['backup','Backup & reset']];
 const head=`<div class="parent-banner"><div><b>⚙️ Parent area</b> — changes here won't be tapped by mistake by your child.</div><button type="button" data-a="parentlock">🔒 Done</button></div>
 ${loadNoticeHtml()}${handAskHtml()}${patienceHtml()}
 <div class="subnav" role="tablist" aria-label="Parent area sections">${tabs.map(t=>`<button type="button" role="tab" aria-selected="${pt===t[0]}" class="${pt===t[0]?'on':''}" data-a="ptab" data-t="${t[0]}">${t[1]}</button>`).join('')}</div>`;
 if(pt==='guide'){
  return `${head}<h2>Parent guide</h2>
  <div class="tip"><b>How to use Read Together.</b> The computer voice is your model. Tap Listen to hear the guide read aloud one sentence at a time.
   <div class="row" style="justify-content:flex-start"><button type="button" class="spk" data-a="listen" data-k="start" aria-label="Listen to the parent guide sentence by sentence">🔊 Listen to the guide</button><button type="button" class="spk" data-a="stopsp">⏹ Stop</button></div></div>
  <div class="panel"><h3>What is phonics?</h3><p>Phonics teaches the sounds letters make, then how to blend them into words. First sounds, then blending, word families, tricky words, meanings, everyday greetings, tracing, numbers, maths within ten, little stories, and calm bedtime stories.</p></div>
  <div class="panel"><h3>The daily 15 minutes (Today tab)</h3><ul><li><b>2 minutes:</b> Review due items (items not yet known 4 days in a row).</li><li><b>5 minutes:</b> One new sound (Reading → Letter sounds).</li><li><b>5 minutes:</b> Blend and read (Reading → Blend it / Read sentences).</li><li><b>3 minutes:</b> A reading game, Numbers, or Add &amp; subtract.</li></ul></div>
  <div class="panel"><h3>Saying clean sounds</h3><p>Keep consonant sounds short and clean—avoid adding an extra "uh" vowel at the end. For each sound, open <b>How to say it</b> to see mouth placement notes.</p></div>
  <div class="panel"><h3>A gentle note</h3><p>Many children start reading between 5 and 7. Every child is different. If you have ongoing worries, talk with their teacher or pediatrician.</p></div>`;
 }
 if(pt==='coins')return head+rCoinsTab();
 if(pt==='world')return head+worldPhotosHtml();
 if(pt==='profiles'){
  return `${head}<h2>Child profiles</h2>
  <div class="panel">${P.kids.map((c,i)=>`<div class="child-card ${i===P.cur?'cur':''}">
   <div><b>${esc(c.av)} ${esc(c.name)}</b> · ${handLabel(c.hand)} · ⭐ ${c.stars} stars${i===P.cur?' <span class="streak-pill solid">Active</span>':''}</div>
   <div class="row" style="margin:0">
    ${i!==P.cur?`<button type="button" data-a="kid" data-i="${i}">Switch</button>`:''}
    <button type="button" class="alt" data-a="editkid" data-i="${i}">Edit</button>
    ${P.kids.length>1?`<button type="button" class="danger" data-a="delkid" data-i="${i}">Remove</button>`:''}
   </div>
   ${U.editingKid===i?`<div style="width:100%;border-top:2px solid var(--line);padding-top:10px;margin-top:6px">
    <p><label for="ekName">Name</label><br><input class="nm" id="ekName" maxlength="20" value="${esc(c.name)}"></p>
    <p>Default writing hand:</p><div class="row" style="justify-content:flex-start"><button type="button" class="chip ${c.hand==='left'?'on':''}" data-a="defhand" data-i="${i}" data-v="left">✋ Left hand</button><button type="button" class="chip ${c.hand==='right'?'on':''}" data-a="defhand" data-i="${i}" data-v="right">🤚 Right hand</button></div>
    <p>Picture:</p><div class="avs row" style="justify-content:flex-start">${AVATARS.map(a=>`<button type="button" data-a="avatar" data-i="${i}" data-v="${a}" class="${a===c.av?'on':''}" aria-label="Choose ${a}">${a}</button>`).join('')}</div>
    <button type="button" class="go" data-a="doneedit">Done editing</button>
   </div>`:''}
  </div>`).join('')}
  <div style="border-top:2px solid var(--line);margin-top:14px;padding-top:14px">
   <h3>Add another child</h3>
   <p><label for="newKidName">Name</label><br><input class="nm" id="newKidName" maxlength="20" placeholder="Child's name"></p>
   <div class="row" style="justify-content:flex-start">
    <button type="button" class="chip ${U.onboardHand==='left'?'on':''}" data-a="obhand" data-v="left">✋ Left hand</button>
    <button type="button" class="chip ${U.onboardHand==='right'?'on':''}" data-a="obhand" data-v="right">🤚 Right hand</button>
   </div>
   <div class="avs row" style="justify-content:flex-start">${AVATARS.map(a=>`<button type="button" data-a="obav" data-v="${a}" class="${U.onboardAv===a?'on':''}" aria-label="Choose ${a}">${a}</button>`).join('')}</div>
   <button type="button" class="go" data-a="addkid">+ Add child</button>
  </div></div>`;
 }
 if(pt==='voice'){
  return `${head}<h2>Voice settings</h2>
  <div class="panel">
   <p><label for="vsel"><b>Voice</b></label><br><select id="vsel" style="font-size:1.1rem;min-height:56px;width:100%;border-radius:14px"></select></p>
   <div class="voice-tip"><b>Tip for natural voices:</b> Voices marked <b>★ Best</b> or <b>★ Enhanced</b> sound much clearer for phonics. On iPad/Mac: <i>Settings → Accessibility → Spoken Content → Voices → English</i>, download an Enhanced or Premium voice (such as Samantha Enhanced), then reload this page.</div>
   <p><label for="vrate"><b>Speed:</b> <span id="vr">${VS.rate}</span></label><br><input type="range" id="vrate" min="0.5" max="1.2" step="0.05" value="${VS.rate}" style="width:100%;height:40px"></p>
   <p><label><input type="checkbox" id="vauto" ${VS.auto?'checked':''} style="width:28px;height:28px;vertical-align:middle"> Auto-speak new cards and game questions</label></p>
   <p><label><input type="checkbox" id="vcoin" ${VS.coinSay?'checked':''} style="width:28px;height:28px;vertical-align:middle"> Say coin messages aloud</label></p>
   <div class="row" style="justify-content:flex-start"><button type="button" class="big go" data-a="vtest">Test voice</button><button type="button" class="spk" data-a="stopsp">⏹ Stop</button></div>
   <p id="vmsg" class="note"></p>
  </div>
  <h2>Tracing tips for ${esc(k.name)}</h2>
  <div class="panel"><p><label for="traceTips"><b>Tracing tips</b></label><br><select id="traceTips" style="font-size:1.1rem;min-height:56px;width:100%;border-radius:14px">
   ${[['short','Short: a few words for each stroke'],['full','Full: the whole sentence'],['off','Off: no spoken or written tips']].map(([v,t])=>`<option value="${v}" ${k.traceTips===v?'selected':''}>${t}</option>`).join('')}</select></p>
   <p class="note">The Hear how button gives the full tip at any setting.</p></div>${listenSettingsHtml()}`;
 }
 if(pt==='backup'){
  const snaps=getSnapshots(),copies=readCopies(CORRUPTKEY);
  return `${head}<h2>Backup &amp; reset</h2>
  <div class="warn-note"><b>Important (Safari):</b> Progress is stored only in this browser on this device. Safari may delete stored site data after <b>7 days without a visit</b>. Download a dated backup file regularly.</div>
  <div class="panel">
   <h3>1. Save a backup</h3>
   ${ownPicCount()?`<p><label><input type="checkbox" id="bkPics" ${U.bkPics?'checked':''} style="width:28px;height:28px;vertical-align:middle"> Include my own pictures (${ownPicCount()}, about ${ownKb()} KB)</label></p>`:''}
   <div class="row" style="justify-content:flex-start">
    <button type="button" class="big go" data-a="bkdl">⬇️ Download dated backup file</button>
    <button type="button" data-a="bkshow">Show backup text</button>
    <button type="button" data-a="bkcopy">Copy text</button>
   </div>
   <h3>2. Restore from a backup</h3>
   <p class="note">You will see a preview before anything is replaced, and your current save is kept locally so you can undo.</p>
   <div class="row" style="justify-content:flex-start">
    <label class="file-btn">📂 Choose backup file<input type="file" id="bkFile" accept=".json,application/json"></label>
    ${snaps.map((s,i)=>`<button type="button" class="alt" data-a="bkundo" data-i="${i}">↩️ ${i===0?'Undo last change':'Older snapshot'} (${esc(copyWhen(s.at))})</button>`).join('')}
   </div>
   ${copies.length?`<p class="note">Kept copies of saves this app could not use:</p>${copyListHtml(copies)}`:''}
   <textarea id="bk" aria-label="Backup text" spellcheck="false" placeholder="Or paste backup JSON text here">${esc(U.bk)}</textarea>
   <div class="row" style="justify-content:flex-start"><button type="button" data-a="bkload">Preview &amp; load from text</button></div>
   <p id="bkmsg" class="note" role="status"></p>
  </div>
  <div class="panel">
   <h3>3. Reset ${esc(k.name)}</h3>
   <p class="note">The sticker boards are kept, with the stickers on them. A local backup snapshot is saved automatically before resetting.</p>
   <button type="button" class="danger" data-a="reset">Reset progress for ${esc(k.name)}</button>
  </div>`;
 }
 // Progress & "What to teach next"
 const due=dueItems(k),nextL=nextUnlearnedSound(k),nextS=nextStory(k);
 const sk=LETTERS.filter(l=>known(l.id)).length,tk=TRICKY.filter(t=>k.tricky[t.w]==='k').length,sr=Object.keys(k.stories).length;
 const gr=Object.keys(k.greetings).length,bt=Object.keys(k.bedtime).length;
 const upList='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),loList='abcdefghijklmnopqrstuvwxyz'.split('');
 const upDone=upList.filter(c=>k.tracing['U:'+c]).length,loDone=loList.filter(c=>k.tracing['L:'+c]).length;
 const swDone=SIGHT_ALL.filter(x=>k.tracing['W:'+x.w]).length,numTrDone=NUM_TRACE_ALL.filter(x=>k.tracing['N:'+x.w]).length;
 const worldPanel=worldProgressHtml(k);
 const nmCDone=Array.from({length:21},(_,i)=>k.numbers['c:'+i]).filter(Boolean).length;
 const nmTDone=TENS_DATA.filter(x=>k.numbers['t:'+x.v]).length;
 const mathSolved=[1,2,3,4,5].reduce((s,lv)=>s+(k.math['L'+lv]||0),0);
 const fTotal=FAMS.reduce((a,f)=>a+f.real.split(' ').length,0);
 const fFound=FAMS.reduce((a,f)=>{const real=f.real.split(' ');return a+(k.found[f.e]||[]).filter(c=>real.includes(c)).length;},0);
 const STK=['🐶','🐱','🦊','🐼','🐯','🦁','🐸','🐙','🦄','🐳','🐰','🐻','🦉','🐝','🚀','🌈'];
 return `${head}<h2>Progress for ${esc(k.av)} ${esc(k.name)}</h2>${tip('prog')}
 <div class="panel"><h3>What to teach next</h3>
  ${nextL?`<div class="next-item"><span><b>New sound:</b> ${nextL.emoji} ${esc(nextL.g)} (${esc(nextL.word)}) — Group ${nextL.grp}</span><button type="button" class="go" data-a="goletter" data-id="${nextL.id}" data-grp="${nextL.grp}">Open</button></div>`:`<div class="next-item"><span>🎉 All ${LETTERS.length} sounds have been marked known!</span></div>`}
  <div class="next-item"><span><b>Next story:</b> ${nextS.e} ${esc(nextS.t)} (Level ${nextS.lv})</span><button type="button" class="alt" data-a="gostory" data-id="${nextS.id}">Open</button></div>
  <h4 style="margin:12px 0 6px">Due for review (${due.length})</h4>
  ${due.length?due.map(it=>`<div class="next-item"><span>${esc(it.label)} <span class="streak-pill due">${esc(it.sub)}</span></span><button type="button" data-a="duego" data-key="${esc(it.key)}">Review</button></div>`).join(''):'<p class="note">No items overdue right now!</p>'}
 </div>
 ${coinSummaryHtml(k)}
 <div class="panel"><h3>Sounds known: ${sk} of ${LETTERS.length}</h3>
  ${[1,2,3,4,5].map(g=>`<p class="note">${GROUPS[g]}</p><div class="grid mini">${LETTERS.filter(l=>l.grp===g).map(l=>{const st=streakDays(k,'sound:'+l.id);return `<div class="lcard ${known(l.id)?'known':''}"><span class="lg">${l.g}</span>${st?`<span class="note">${st}/4d</span>`:''}</div>`;}).join('')}</div>`).join('')}
 </div>
 <div class="panel"><h3>Word families: ${fFound} of ${fTotal} real words</h3>${chipList(FAMS.map(f=>{const real=f.real.split(' '),n=(k.found[f.e]||[]).filter(c=>real.includes(c)).length;return [`-${f.e}`,n===real.length,`${n}/${real.length}`];}))}</div>
 <div class="panel"><h3>Tricky words known: ${tk} of ${TRICKY.length}</h3>${chipList(TRICKY.map(t=>[t.w,k.tricky[t.w]==='k']))}
  <h3>Common words known: ${COMMON.filter(t=>k.tricky[t.w]==='k').length} of ${COMMON.length}</h3>${chipList(COMMON.map(t=>[t.w,k.tricky[t.w]==='k']))}</div>
 <div class="panel"><h3>Sight words known: ${sightKnown(k,SIGHT_ALL)} of ${SIGHT_ALL.length}</h3><p class="note">Reading flash cards (tracing is listed separately below).</p>${chipList(SIGHT_ALL.map(x=>{const st=streakDays(k,'sight:'+x.w);return [x.w,k.sight[x.w]==='k',k.sight[x.w]==='a'?'(practise again)':st?`${st}/4d`:''];}))}</div>
 <div class="panel"><h3>Stories read: ${sr} of ${STORIES.length}</h3>${chipList(STORIES.map(x=>[`${x.e} ${x.t}`,k.stories[x.id]]))}</div>
 <div class="panel"><h3>Greetings practised: ${gr} of ${GREETINGS.length}</h3>${chipList(GREETINGS.map(x=>[`${x.e} ${x.phrase}`,k.greetings[x.id]]))}</div>
 <div class="panel"><h3>Daytime stories read: ${DAYTIME.filter(x=>k.daytime[x.id]).length} of ${DAYTIME.length}</h3>${chipList(DAYTIME.map(x=>[`${x.e} ${x.t}`,k.daytime[x.id]]))}</div>
 <div class="panel"><h3>Bedtime stories read: ${bt} of ${BEDTIME.length}</h3>${chipList(BEDTIME.map(x=>[`${x.e} ${x.t}`,k.bedtime[x.id]]))}</div>
 <div class="panel"><h3>Tracing (${handLabel(k.hand)}): ${upDone+loDone+swDone+numTrDone} of ${TRACE_TOTAL}</h3>
  <p class="note">Uppercase: ${upDone}/26</p>${chipList(upList.map(c=>[c,k.tracing['U:'+c]]))}
  <p class="note">Lowercase: ${loDone}/26</p>${chipList(loList.map(c=>[c,k.tracing['L:'+c]]))}
  <p class="note">Sight words: ${swDone}/${SIGHT_ALL.length}</p>${chipList(SIGHT_ALL.map(x=>[x.w,k.tracing['W:'+x.w]]))}
  <p class="note">Numbers: ${numTrDone}/${NUM_TRACE_ALL.length}</p>${chipList(NUM_TRACE_ALL.map(x=>[x.w,k.tracing['N:'+x.w]]))}</div>
 <div class="panel"><h3>Numbers &amp; Maths</h3>
  <p class="note">Counting (0–20): ${nmCDone}/21</p>${chipList(Array.from({length:21},(_,i)=>[String(i),k.numbers['c:'+i]]))}
  <p class="note">Count by 10s: ${nmTDone}/10</p>${chipList(TENS_DATA.map(x=>[String(x.v),k.numbers['t:'+x.v]]))}
  <p class="note">Add &amp; Subtract solved: ${mathSolved}</p>${chipList([1,2,3,4,5].map(lv=>{const n=k.math['L'+lv]||0,goal=MATH_LV_INFO[lv].goal;return [`Level ${lv}`,n>=goal,`${n}/${goal}`];}))}</div>
 ${worldPanel}
 <div class="panel"><h3>Star chart: ${k.stars} stars</h3><p class="note">Limited to 1 star per item per day to keep progress meaningful.</p><div>${Array.from({length:Math.max(30,Math.ceil(k.stars/10)*10)},(_,i)=>`<span class="star ${i<k.stars?'on':''}" aria-hidden="true">⭐</span>`).join('')}</div><h3>Stickers</h3><div style="font-size:2.4rem">${Math.floor(k.stars/3)?STK.slice(0,Math.min(STK.length,Math.floor(k.stars/3))).join(' '):'<span class="note">Every 3 stars earns a sticker.</span>'}</div></div>`;
}

/* ---- Render & focus preservation ---- */
const PAGE_RENDERERS={board:rBoard,shop:rShop,day:rDaytime,today:rToday,letters:rLetters,blend:rBlend,fam:rFam,tricky:rTricky,sight:rSight,read:rRead,games:rGames,vocab:rVocab,greet:rGreet,trace:rTrace,numbers:rNumbers,math:rMath,bedtime:rBedtime,world:rWorld,parent:rParent};
function focusSelectorOf(el){
 if(!el||el===document.body||el===document.documentElement)return '';
 if(el.id)return `#${el.id}`;
 const a=el.dataset&&el.dataset.a;
 if(!a)return '';
 const parts=[`[data-a="${a}"]`];
 ['id','v','n','i','w','k','s','sub','t','m','ci'].forEach(key=>{if(el.dataset[key]!==undefined)parts.push(`[data-${key}="${el.dataset[key]}"]`);});
 return parts.join('');
}
function go(opts){
 opts=opts||{};
 const prevSel=opts.focusHeading?'':focusSelectorOf(document.activeElement);
 hdr();
 const main=$('#main');
 if(!main)return;
 if(!hasKid()&&U.section!=='parent'){
  main.innerHTML=rOnboard();
  trStopDemo();trStopPulse();
  return;
 }
 const pk=activePageKey();
 const sn=SUB_TABS[U.section]?subnavHtml(U.section):'';
 const fn=PAGE_RENDERERS[pk]||rToday;
 attemptSync();
 main.innerHTML=sn+fn();
 if(LOCK.on&&(LOCK.page!==pk||!strictOn()))releaseLock();
 if(pk==='trace')trMountCanvas();
 else{trStopDemo();trStopPulse();}
 if(U.section==='parent'&&U.parentTab==='voice')fillVoiceSelect();
 if(opts.focusHeading){
  const h=main.querySelector('h2');
  if(h){h.setAttribute('tabindex','-1');if(h.focus)h.focus({preventScroll:true});}
 }else if(prevSel){
  const el=document.querySelector(prevSel);
  if(el&&el.focus)el.focus({preventScroll:true});
 }
}

function fillVoiceSelect(){
 const sel=$('#vsel');if(!sel)return;
 sel.innerHTML=VOICES.map(v=>`<option value="${esc(v.name)}" ${VOICE&&v.name===VOICE.name?'selected':''}>${esc(voiceLabel(v))}</option>`).join('');
 const m=$('#vmsg');if(m)m.innerHTML=VOICES.length?'':'<b>No English voice found.</b> On iPad or Mac: Settings &gt; Accessibility &gt; Spoken Content &gt; Voices &gt; English, download an Enhanced or Premium voice, then reload this page.';
}

/* ---- Canvas pointer events (Apple Pencil & palm-friendly) ---- */
document.addEventListener('pointerdown',e=>{
 const cv=e.target.closest&&e.target.closest('#trCanvas');
 if(!cv||activePageKey()!=='trace')return;
 unlockAudio();
 // Strict mode: nothing is drawn or reset, and the voice carries on
 if(LOCK.on){e.preventDefault();TR.nagged=true;lockNudge();return;}
 if(NUM_LOCK.on&&U.trMode!=='lines'){e.preventDefault();lockNudge();return;}
 if(TR.activePtrId!==null){
  if(e.pointerType==='pen'&&TR.activePtrType!=='pen'){TR.activePtrId=e.pointerId;TR.activePtrType='pen';}
  else return;
 }
 // A touch is always taken at once: stop the talking and any demo, never wait for them.
 // Free writing on the lines may go on while a traced number is being said.
 if(!NUM_LOCK.on)stopSpeech();
 const demoing=!!TR.demoPos;trStopDemo();if(demoing)trRenderCanvas();
 e.preventDefault();
 // Keep the pad position for the whole stroke: the banner above can change height while drawing
 TR.rect=null;TR.rect=cv.getBoundingClientRect();
 try{cv.setPointerCapture(e.pointerId);}catch(err){}
 const pt=trCanvasPoint(cv,e),isMulti=trIsMulti();
 if(U.trMode==='lines'){TR.activePtrId=e.pointerId;TR.activePtrType=e.pointerType||'touch';TR.activeFree=[pt];trRenderCanvas();return;}
 if(TR.done)return;
 const act=TR.strokes[TR.step];if(!act)return;
 if(act.dot){
  if(trDist(pt,act.pts[0])<=(isMulti?40:54))trCompleteStroke();
  else{TR.hintMsg='Tap right on the glowing dot!';trChime('nudge');trUpdateBannerDOM();trRenderCanvas();if(trTips()!=='off')speak('Tap the dot.');}
  return;
 }
 const startPt=TR.curIdx>1?act.pts[TR.curIdx]:act.pts[0],dStart=trDist(pt,startPt),dZero=trDist(pt,act.pts[0]),startTol=isMulti?38:52;
 let nearEarly=-1;
 if(dStart>startTol&&dZero>startTol){
  const limit=Math.min(act.pts.length-1,Math.max(5,Math.floor(act.pts.length*0.25)));
  for(let i=0;i<=limit;i++){if(trDist(pt,act.pts[i])<=startTol*0.82){nearEarly=i;break;}}
 }
 if(dStart<=startTol||dZero<=startTol||nearEarly>=0){
  TR.activePtrId=e.pointerId;TR.activePtrType=e.pointerType||'touch';
  if(nearEarly>TR.curIdx)TR.curIdx=nearEarly;
  trBeginAttempt(pt);TR.trail=[pt];TR.hintMsg='';trUpdateBannerDOM();trRenderCanvas();
 }else{
  TR.hintMsg=`Start on the ${act.cname} dot (${act.strokeNum})!`;trChime('nudge');trUpdateBannerDOM();trRenderCanvas();
  if(trTips()!=='off')speak(trTips()==='full'?`Start on the ${act.cname} dot.`:`${act.cname} dot.`);
 }
},{passive:false});
document.addEventListener('pointermove',e=>{
 if(TR.activePtrId===null||e.pointerId!==TR.activePtrId)return;
 const cv=$('#trCanvas');if(!cv)return;e.preventDefault();
 // Pencil and fast fingers report several positions per event
 const merged=e.getCoalescedEvents?e.getCoalescedEvents():[];
 const points=(merged.length?merged:[e]).map(ev=>trCanvasPoint(cv,ev));
 if(U.trMode==='lines'){if(TR.activeFree){TR.activeFree.push(...points);trRenderCanvas();}return;}
 if(TR.done)return;
 for(const pt of points)if(trFeed(pt)){TR.activePtrId=null;TR.activePtrType='';trCompleteStroke();return;}
 trRenderCanvas();
},{passive:false});
function trEndPointer(e){
 if(TR.activePtrId===null||(e&&e.pointerId!==undefined&&e.pointerId!==TR.activePtrId))return;
 TR.activePtrId=null;TR.activePtrType='';
 if(U.trMode==='lines'){if(TR.activeFree&&TR.activeFree.length){TR.freePaths.push(TR.activeFree);TR.activeFree=null;}trRenderCanvas();return;}
 if(!TR.done&&TR.strokes[TR.step]){
  const act=TR.strokes[TR.step],cv=$('#trCanvas');
  // The lift-off point is part of a quick flick
  if(!act.dot&&cv&&e&&e.type==='pointerup'&&e.clientX!==undefined&&trFeed(trCanvasPoint(cv,e),true)){trCompleteStroke();return;}
  if(!act.dot&&!trAttemptClean(act)){
   TR.curIdx=TR.att.start;TR.att=null;TR.trail=[];TR.hintMsg='Follow the dots from the colored one.';
   trChime('nudge');trUpdateBannerDOM();trRenderCanvas();return;
  }
  if(!act.dot&&TR.curIdx>=Math.floor(act.pts.length*0.78)){trCompleteStroke();return;}
  if(TR.curIdx>1){TR.hintMsg='Nice start! Keep tracing to the red stop dot.';trUpdateBannerDOM();}
  TR.trail=[];trRenderCanvas();
 }
}
document.addEventListener('pointerup',trEndPointer);
document.addEventListener('pointercancel',trEndPointer);

/* ---- Click handler ---- */
const KEEP_TALKING=['lull','bttimer','btfull']; // bedtime comfort controls must not end the story
document.addEventListener('click',async e=>{
 const el=e.target.closest&&e.target.closest('[data-a]');if(!el)return;
 const a=el.dataset.a,d=el.dataset;
 if(!MODAL)U._lastClicked=focusSelectorOf(el);
 // Strict mode: this button is waiting for the question to finish
 if(LOCK.on&&GATED.includes(a)){lockNudge();return;}
 // Numbers: Next and the other tracing buttons wait until the number has been said (Relaxed and Strict)
 if(NUM_LOCK.on&&NUM_GATED.includes(a)){lockNudge();return;}
 if((a==='tknow'||a==='swknow'||a==='vknow'||(a==='practised'&&activePageKey()==='letters'))&&Date.now()-MARKED_AT<MARK_GAP_MS)return;
 // A tap stops the talking. Buttons that speak start their own speech below.
 // While the microphone is on nothing is being said, and stopping would drop what was heard.
 if(!RD.rec&&!KEEP_TALKING.includes(a))stopSpeech();
 switch(a){
 /* modal */
 case 'mclose':closeModal();break;
 case 'mconfirm':{const fn=MODAL&&MODAL.onConfirm;closeModal();if(fn)fn();break;}
 case 'gatecheck':{
  const v=+($('#gateIn')&&$('#gateIn').value);
  if(v===U.gateAns){if(U.gatePass)U.gatePass();}
  else{const m=$('#gatemsg');if(m)m.textContent='Not quite—try the sum again.';}
  break;
 }
 /* onboarding & profiles */
 case 'obav':U.onboardAv=d.v;go();break;
 case 'obhand':U.onboardHand=d.v==='left'?'left':'right';go();break;
 case 'obsave':{
  const nm=($('#obName')&&$('#obName').value.trim())||'';
  if(!nm){toast('Please enter a name.',true);return;}
  P.kids.push(mk(nm,U.onboardAv,U.onboardHand));P.cur=P.kids.length-1;
  kidChanged();save();navigate('today');break;
 }
 case 'addkid':{
  const nm=($('#newKidName')&&$('#newKidName').value.trim())||'';
  if(!nm){toast('Please enter a name.',true);return;}
  P.kids.push(mk(nm,U.onboardAv,U.onboardHand));P.cur=P.kids.length-1;
  kidChanged();save();toast(`Added ${nm}!`,false);go();break;
 }
 case 'editkid':U.editingKid=U.editingKid===+d.i?-1:+d.i;go();break;
 case 'doneedit':U.editingKid=-1;kidChanged();save();go();break;
 case 'delkid':{
  const idx=+d.i,target=P.kids[idx];if(!target||P.kids.length<=1)break;
  openConfirm({title:`Remove ${target.name}?`,message:`This removes ${target.name}'s profile from this device. A snapshot is saved first for Undo.`,confirmLabel:'Remove',danger:true,onConfirm:()=>{
   saveSnapshot(JSON.stringify(P));P.kids.splice(idx,1);P.cur=Math.max(0,Math.min(P.cur,P.kids.length-1));U.editingKid=-1;kidChanged();save();go();toast(`Removed ${target.name}`,true);
  }});
  break;
 }
 /* navigation & parent area */
 case 'sec':navigate(d.s,d.sub);break;
 case 'sub':navigate(d.s,d.sub);break;
 case 'gear':openParentGate();break;
 case 'shop':navigate('shop');break;
 case 'buy':{
  const it=findItem(d.id),k=kid();
  const full=()=>it.kind==='sticker'?ownedCopies(k,it.id)>=COPIES_MAX:k.owned.includes(it.id);
  // The second tap of a double tap must not start another purchase
  if(!it||full()||k.coins<it.price||Date.now()-BOUGHT_AT<BUY_GAP_MS)break;
  const what=it.e||it.name;
  let paid=false;
  openConfirm({title:`Buy ${what}?`,message:`It costs ${it.price} coins. You have ${k.coins}.`,confirmLabel:'Buy',onConfirm:()=>{
   if(paid||full()||!spendCoins(k,it.price,`Shop: ${what}`))return;
   paid=true;BOUGHT_AT=Date.now();
   if(it.kind==='sticker')addCopy(k,it.id);else k.owned.push(it.id);
   save();go();toast(`${what} is yours!`);
  }});
  break;
 }
 case 'stheme':U.stheme=d.k;go();break;
 case 'ownadd':await addOwnSticker();break;
 case 'owndel':deleteOwnSticker(d.id);break;
 case 'useav':{const it=SHOP_ITEMS.find(x=>x.id===d.id),k=kid();if(it&&it.kind==='avatar'&&k.owned.includes(it.id)){k.av=it.e;save();go();}break;}
 case 'redeem':{
  if(U.section==='parent')redeemReward(d.id);
  else if(P.rewards.some(r=>r.id===d.id&&kid().coins>=r.price))openParentGate(()=>redeemReward(d.id));
  break;
 }
 case 'capsave':{const k=kid();k.coinCap=toInt($('#coinCap').value,0,COIN_CAP_MAX,k.coinCap);save();go();toast(`Daily limit: ${k.coinCap} coins`);break;}
 case 'coinadd':case 'coinsub':{
  const amt=toInt($('#coinAmt').value,0,1000,0),why=$('#coinWhy').value.trim().slice(0,60);
  if(!amt||!why){toast('Enter a number of coins and a reason.',true);break;}
  const n=changeCoins(kid(),a==='coinadd'?amt:-amt,`Parent: ${why}`,'parent');
  go();toast(n?`${n>0?'Added':'Removed'} ${Math.abs(n)} coins`:'There are no coins to remove.',!n);break;
 }
 case 'rwadd':{
  const added=normRewards([{id:'r'+Date.now().toString(36)+Math.floor(Math.random()*1000),name:$('#rwName').value,e:$('#rwEmoji').value.trim(),price:$('#rwPrice').value}]);
  if(!added.length||!(+$('#rwPrice').value>=1)){toast('Enter a name and a price.',true);break;}
  if(P.rewards.length>=30){toast('That is the most rewards you can have.',true);break;}
  P.rewards.push(added[0]);save();go();break;
 }
 case 'rwdel':{
  const r=P.rewards.find(x=>x.id===d.id);if(!r)break;
  openConfirm({title:`Delete ${r.name}?`,message:'Coins already spent stay in the history.',confirmLabel:'Delete',danger:true,onConfirm:()=>{P.rewards=P.rewards.filter(x=>x.id!==r.id);save();go();}});
  break;
 }
 case 'ptab':U.parentTab=d.t;go();break;
 case 'patset':setPatience(d.v);break;
 case 'patbadge':{const v=strictOn()?'relaxed':'strict';openParentGate(()=>setPatience(v));break;}
 case 'updcheck':checkNow();break;
 case 'updfix':openConfirm({title:'Fix a stuck update?',message:'This downloads the app again. Progress and photos are NOT deleted. You need to be online.',confirmLabel:'Fix it',onConfirm:fixStuckUpdate});break;
 case 'parentlock':U.parentUnlocked=false;U.editingKid=-1;navigate('today');break;
 case 'kid':
  P.cur=Math.max(0,Math.min(P.kids.length-1,+d.i));
  kidChanged();worldReset();
  if(U.section==='world')worldUrl(); // the old address named the other child's set
  if(activePageKey()==='trace')trBuildScene();
  save();go();if(activePageKey()==='trace')gate(trIntroSpeech(),true);sightAuto();worldAuto();break;
 case 'defhand':{
  const target=d.i!==undefined?P.kids[+d.i]:kid();
  target.hand=d.v==='left'?'left':'right';target.handSet=true;
  if(target===kid()){U.trHand=target.hand;U.trLhBar=(U.trHand==='left');}
  save();go();break;
 }
 case 'avatar':{const target=d.i!==undefined?P.kids[+d.i]:kid();target.av=d.v;save();go();break;}
 /* Today quick jumps */
 case 'goletter':U.grp=+d.grp||1;U.letter=d.id;navigate('reading','letters');autoSpeak(hearParts(LBY[d.id]));break;
 case 'goblend':U.bgrp=+d.grp||1;U.word=d.w;navigate('reading','blend');break;
 case 'gostory':U.story=d.id;navigate('reading','read');U.story=d.id;U.turn=false;go({focusHeading:true});break;
 case 'godaystory':U.daysel=d.id;navigate('stories','day');break;
 case 'gogame':navigate('reading','games');startGame(d.k||'sound');break;
 case 'duego':{
  const key=d.key;
  if(key.startsWith('sound:')){const id=key.slice(6),l=LBY[id];if(l){U.grp=l.grp;U.letter=id;navigate('reading','letters');autoSpeak(hearParts(l));}}
  else if(key.startsWith('sight:'))sightOpen(key.slice(6));
  else if(key.startsWith('tricky:')){const w=key.slice(7),t=SIGHT_DECK.find(x=>x.w===w);if(t){U.tl=t.lv;U.ti=deck().findIndex(x=>x.w===w);navigate('reading','tricky');autoSpeak([w]);}}
  break;
 }
 /* speech */
 case 'vtest':speakSentences('Hello. This is how I sound. Snake. Sun. Sock.');break;
 case 'say':gate(d.hl?talkParts(d.hl,String(d.t)):String(d.t).length>140?splitSentences(d.t).flatMap((x,i)=>i?[220,x]:[x]):[d.t]);break;
 case 'listen':speakSentences(d.k==='start'?START_TEXT:TIPS[d.k]);break;
 case 'slow':speakSeq(d.hl?talkSlow(d.hl,d.w):slowParts(d.w));break;
 case 'sayword':speak(d.w);break;
 case 'stopsp':stopSpeech();break;
 /* letters */
 case 'grp':U.grp=+d.n;U.letter=null;go();break;
 case 'letter':{U.letter=d.id;go();const x=LBY[d.id];autoSpeak(hearParts(x));const p=$('#ldet');if(p&&p.scrollIntoView)p.scrollIntoView({block:'nearest',behavior:'smooth'});break;}
 case 'hear3':speakSeq(hearParts(LBY[d.id]));break;
 case 'same':speakSeq(sameParts(LBY[d.id]));break;
 case 'got':{
  const k=kid(),id=d.id;
  if(!k.sounds[id]){
   MARKED_AT=Date.now(); // "I said it today" appears where "Got it" was
   k.sounds[id]=true;recordPractice('sound:'+id,'sound');payItem('soundItem','sound:'+id);const earned=awardStar('sound:'+id);save();cheer('',earned);go();
  }
  break;
 }
 case 'practised':{
  const k=kid(),key='sound:'+d.id;
  const onCard=activePageKey()==='letters',paid=ATT.paid.has(key); // paid: "Got it" took this view's coin
  if(!k.sounds[d.id]||(paid&&!onCard))break;
  let earned=false;
  if(!paid){recordPractice(key,'review');payItem('soundItem',key);earned=awardStar(key);save();}
  if(onCard)nextSound(d.id,earned);
  else{cheer('',earned);go();}
  break;
 }
 case 'unmark':{
  const k=kid(),id=d.id,l=LBY[id];
  openConfirm({title:`Un-mark "${l?l.g:id}"?`,message:`Are you sure you want to remove "Got it" for "${l?l.g:id}"?`,confirmLabel:'Un-mark',danger:true,onConfirm:()=>{
   delete k.sounds[id];save();go();toast(`Un-marked "${l?l.g:id}"`,true);
  }});
  break;
 }
 /* blend */
 case 'bgrp':U.bgrp=+d.n;U.word=null;go();break;
 case 'bword':U.word=d.w;go();autoSpeak([{t:U.word,r:1}]);break;
 case 'tile':speak(LBY[d.c].word);break;
 case 'blend':doBlend(false);break;
 case 'slowblend':doBlend(true);break;
 case 'unblend':stopSpeech();go();break;
 case 'nextword':{const l=BLENDW.filter(w=>U.bgrp===0||w.grp<=U.bgrp),i=l.findIndex(w=>w.w===U.word);U.word=l[(i+1)%l.length].w;go();break;}
 /* families */
 case 'fam':U.fam=+d.i;U.famres=null;go();break;
 case 'onset':{const f=FAMS[U.fam],real=f.real.split(' ').includes(d.c),w=d.c+f.e;U.famres={e:f.e,c:d.c,w,real};const fd=(kid().found[f.e]=kid().found[f.e]||[]);if(!fd.includes(d.c))fd.push(d.c);recordPractice('fam:'+w,'read');save();go();speakSeq([{t:w,r:.55},500,real?w:'silly word!']);break;}
 /* tricky */
 case 'tl':U.tl=+d.n;U.ti=0;go();autoSpeak([deck()[0].w]);break;
 case 'tnext':case 'tprev':{U.ti+=a==='tnext'?1:-1;go();autoSpeak([deck()[U.ti].w]);break;}
 case 'tknow':{const t=deck()[U.ti];MARKED_AT=Date.now();kid().tricky[t.w]='k';recordPractice('tricky:'+t.w,'review');payItem('trickyItem','tricky:'+t.w);const earned=awardStar('tricky:'+t.w);save();cheer('',earned);U.ti++;go();break;}
 case 'tagain':{const t=deck()[U.ti];kid().tricky[t.w]='a';recordPractice('tricky:'+t.w,'review');save();U.ti++;go();autoSpeak([deck()[U.ti].w]);break;}
 /* vocab */
 case 'theme':U.theme=+d.i;U.vcard=null;go();break;
 case 'vcard':{U.vcard=+d.i;go();const c=VOCAB[U.theme].w[U.vcard];autoSpeak(vocabParts());break;}
 case 'vsay':speakSeq(vocabParts());break;
 case 'vknow':{
  if(U.vcard===null)break;
  const th=VOCAB[U.theme];
  MARKED_AT=Date.now();
  payItem('vocabItem','vocab:'+th.w[U.vcard][1]);
  U.vcard=(U.vcard+1)%th.w.length;go();autoSpeak(vocabParts());break;}
 /* greetings */
 case 'glv':U.glv=+d.n;U.gsel=null;go();break;
 case 'gsel':{U.gsel=d.id;go();autoSpeak(talkParts('wt-phrase',fillName(GBY[d.id].phrase)));const p=$('#gdet');if(p&&p.scrollIntoView)p.scrollIntoView({block:'nearest',behavior:'smooth'});break;}
 case 'gdone':{const k=kid();k.greetings[d.id]=(k.greetings[d.id]||0)+1;recordPractice('greet:'+d.id,'play');payItem('greetItem','greet:'+d.id);const earned=awardStar('greet:'+d.id);save();cheer('',earned);go();break;}
 /* bedtime */
 case 'btlv':U.btlv=+d.n;U.btsel=null;go();break;
 case 'btsel':{stopSpeech();U.btsel=d.id;go({focusHeading:true});window.scrollTo(0,0);break;}
 case 'btback':{stopSpeech();U.btsel=null;go({focusHeading:true});break;}
 case 'btread':readStoryAloud('bedtime',d.id);break;
 case 'daysel':stopSpeech();U.daysel=d.id;go({focusHeading:true});window.scrollTo(0,0);break;
 case 'dayback':stopSpeech();U.daysel=null;go({focusHeading:true});break;
 case 'dayread':readStoryAloud('day',d.id);break;
 case 'daydone':markStoryRead('day',d.id);break;
 case 'btstop':stopSpeech();break;
 case 'btline':speakSeq([{t:d.t,r:.7,p:.95}]);break;
 case 'btdone':markStoryRead('bedtime',d.id);break;
 case 'lull':startLullaby(d.m);go();break;
 case 'bttimer':setSleepTimer(+d.m);go();break;
 case 'btfull':U.btFull=!U.btFull;go();break;
 /* tracing */
 case 'trlv':U.trLv=+d.n;U.trGrp=1;U.trSel=trItemsInGroup(U.trLv,1)[0];trBuildScene();go();gate(trIntroSpeech(),true);break;
 case 'trgrp':U.trGrp=+d.n;U.trSel=trItemsInGroup(U.trLv,U.trGrp)[0];trBuildScene();go();gate(trIntroSpeech(),true);break;
 case 'trsel':U.trSel=d.v;trBuildScene();go();gate(trIntroSpeech(),true);break;
 case 'trmode':U.trMode=d.v;TR.activePtrId=null;TR.trail=[];TR.curIdx=0;TR.hintMsg='';go();break;
 case 'trhand':U.trHand=d.v==='left'?'left':'right';U.trLhBar=(U.trHand==='left');trBuildScene();go();speak(U.trHand==='left'?'Left hand mode. Buttons moved to the right side.':'Right hand mode. Buttons moved to the left side.');break;
 case 'trsavedef':kid().hand=U.trHand;kid().handSet=true;save();go();toast(`${kid().name}'s default: ${U.trHand} hand`,false);break;
 case 'trdemo':unlockAudio();trRunDemo();break;
 case 'trink':U.trInk=d.v;trRenderCanvas();go();break;
 case 'trtonum':{const n=+d.n;U.nmMode=n<=10?'0-10':'11-20';U.nmSel=n;U.nmLit={};navigate('maths','numbers');autoSpeak(numCountParts(n));break;}
 case 'trhear':
  if(U.trMode==='lines'){gate([U.trLv<3?TRACE_GLYPHS[U.trSel].cue:U.trLv===3?`Write the word ${U.trSel}.`:`Write the number ${NUMBER_WORDS[trNumObj(U.trSel).n]}.`]);}
  else gate(trHearHow());
  break;
 case 'trword':
  if(U.trLv===3){const sw=trSightObj(U.trSel);gate([{t:U.trSel,r:.7},450,U.trSel,450,sw.s]);}
  else if(U.trLv===4)gate(numCountParts(trNumObj(U.trSel).n));
  else{const gl=TRACE_GLYPHS[U.trSel];gate([{t:gl.kw,r:.65},450,gl.kw]);}
  break;
 case 'trspell':if(U.trLv===3)gate(U.trSel.split('').flatMap((c,i)=>[i?SIGHT_GAP.letter:0,letterName(c)]).concat(500,U.trSel));break;
 case 'trjump':{const ci=+d.ci,idx=TR.strokes.findIndex(s=>s.ci===ci);if(idx>=0){trStopDemo();TR.done=false;TR.step=idx;TR.curIdx=0;TR.trail=[];TR.hintMsg='';delete TR.letterDone[ci];trUpdateBannerDOM();trRenderCanvas();gate(trStepSpeech(idx),true);}break;}
 case 'trundo':
  trStopDemo();
  if(U.trMode==='lines'){TR.freePaths.pop();trRenderCanvas();}
  else if(TR.done){TR.done=false;TR.step=Math.max(0,TR.strokes.length-1);TR.curIdx=0;TR.trail=[];delete TR.letterDone[TR.strokes[TR.step].ci];trUpdateBannerDOM();trMountCanvas();}
  else if(TR.curIdx>0){TR.curIdx=0;TR.trail=[];TR.hintMsg='';trUpdateBannerDOM();trRenderCanvas();}
  else if(TR.step>0){TR.step--;TR.curIdx=0;TR.trail=[];delete TR.letterDone[TR.strokes[TR.step].ci];trUpdateBannerDOM();trRenderCanvas();}
  break;
 case 'trclear':trStopDemo();trBuildScene();go();break;
 case 'trnext':trAdvanceNext();break;
 case 'trmarkdone':{const k=kid();k.tracing[TR.key]=(k.tracing[TR.key]||0)+1;recordPractice('trace:'+TR.key,'write');payTracing();const earned=awardStar('trace:'+TR.key);save();trChime('done');TR.done=true;if(U.trLv===4)trNumSay(earned);else{trUpdateBannerDOM();cheer(`Nice writing! ${U.trSel}!`,earned);}break;}
 case 'trnumagain':if(TR.done&&U.trLv===4)trNumSay(null);break;
 /* numbers */
 case 'nmmode':stopSpeech();U.nmMode=d.v;U.nmLit={};U.nmTensLit=-1;if(d.v==='cmp'&&!U.nmCmp)newCmpRound();if(d.v==='cnt'&&!U.nmCnt)newCntRound();go();break;
 case 'nmsel':stopSpeech();U.nmSel=+d.n;U.nmLit={};go();autoSpeak(numCountParts(U.nmSel));break;
 case 'nmsay':speakSeq(numCountParts(+d.n));break;
 case 'nmcount':unlockAudio();playCountAloud(+d.n);break;
 case 'nmobj':{const idx=+d.idx;if(!U.nmLit[idx]){const cnt=Object.keys(U.nmLit).length+1;U.nmLit[idx]=cnt;go();speak(NUMBER_WORDS[cnt]||String(cnt));}else speak(NUMBER_WORDS[U.nmLit[idx]]||String(U.nmLit[idx]));break;}
 case 'nmtotrace':{const n=+d.n;U.trLv=4;U.trGrp=n<=9?1:n<=15?2:3;U.trSel=String(n);navigate('writing','trace');break;}
 case 'nmgot':{
  const n=+d.n,k=kid();
  if(k.numbers['c:'+n]){
   openConfirm({title:`Un-mark number ${n}?`,message:`Are you sure you want to remove "Got it" for number ${n}?`,confirmLabel:'Un-mark',danger:true,onConfirm:()=>{
    delete k.numbers['c:'+n];save();go();toast(`Un-marked ${n}`,true);
   }});
  }else{
   k.numbers['c:'+n]=true;recordPractice('num:'+n,'play');const earned=awardStar('num:'+n);save();cheer(`${NUMBER_WORDS[n][0].toUpperCase()+NUMBER_WORDS[n].slice(1)}!`,earned);go();
  }
  break;
 }
 case 'nmtens':{const v=+d.v,td=TENS_DATA.find(x=>x.v===v);kid().numbers['t:'+v]=true;recordPractice('num:t'+v,'play');save();go();if(td)speak(`${td.w}. ${NUMBER_WORDS[td.tens]} ${td.tens===1?'ten':'tens'}.`);break;}
 case 'nmtensplay':unlockAudio();playTensAloud();break;
 case 'nmhchart':U.nmHchart=!U.nmHchart;go();break;
 case 'cmpans':{
  const c=U.nmCmp;if(!c||c.done)break;
  if(d.v===cmpAnswer(c.a,c.b)){
   c.done=true;recordPractice(`cmp:${c.a}:${c.b}`,'play');const earned=awardStar(`cmp:${c.a}:${c.b}`);earnCoins('mathRound',`cmp:${c.a}:${c.b}`);go();
   const hi=NUMBER_WORDS[Math.max(c.a,c.b)],lo=NUMBER_WORDS[Math.min(c.a,c.b)],Cap=w=>w[0].toUpperCase()+w.slice(1);
   cheer(c.a===c.b?`Yes! ${Cap(hi)} and ${lo} are the same!`:`Yes! ${Cap(hi)} is more than ${lo}. ${Cap(lo)} is fewer than ${hi}.`,earned);
  }
  else gentle();
  break;
 }
 case 'cmpnew':newCmpRound();go();break;
 case 'cnttap':{const g=U.nmCnt;if(!g)break;const idx=+d.idx;if(!g.counted[idx]){const cnt=Object.keys(g.counted).length+1;g.counted[idx]=cnt;go();speak(NUMBER_WORDS[cnt]||String(cnt));}break;}
 case 'cntans':{const g=U.nmCnt;if(!g||g.done)break;const v=+d.v;g.pick=v;if(v===g.n){g.done=true;recordPractice(`cnt:${g.n}`,'play');const earned=awardStar(`cnt:${g.n}`);earnCoins('mathRound',`cnt:${g.n}`);go();cheer(`Yes! There are ${NUMBER_WORDS[g.n]} ${g.nm}!`,earned);}else{go();gentle();}break;}
 case 'cntnew':newCntRound();go();break;
 /* math */
 case 'mathlv':stopSpeech();U.mathLv=+d.n;U.mathProb=newMathProb(U.mathLv);U.mathSel=null;U.mathOk=false;go();gate([U.mathProb.spoken],true);break;
 case 'mathsay':if(U.mathProb)gate([U.mathProb.spoken]);break;
 case 'mathhint':U.mathHint=!U.mathHint;go();break;
 case 'mathview':U.mathView=d.v;U.mathHint=true;go();break;
 case 'mathans':{
  const p=U.mathProb;if(!p||U.mathOk)break;const v=+d.v;U.mathSel=v;
  if(v===p.ans){
   U.mathOk=true;kid().math['L'+U.mathLv]=(kid().math['L'+U.mathLv]||0)+1;
   recordPractice(`math:L${U.mathLv}:${p.kind}:${p.a}:${p.op}:${p.b}`,'play');
   const earned=awardStar(`math:L${U.mathLv}:${p.kind}:${p.a}:${p.op}:${p.b}`);
   earnCoins('mathRound',`L${U.mathLv}:${p.kind}:${p.a}:${p.op}:${p.b}`);
   save();go();
   cheer(p.kind==='bond'?`${NUMBER_WORDS[p.p1]} and ${NUMBER_WORDS[p.p2]} make ${NUMBER_WORDS[p.whole]}!`:`${NUMBER_WORDS[p.a]} ${p.op==='+'?'plus':'take away'} ${NUMBER_WORDS[p.b]} equals ${NUMBER_WORDS[p.ans]}!`,earned);
  }else{go();gentle();}
  break;
 }
 case 'mathnext':stopSpeech();U.mathProb=newMathProb(U.mathLv);U.mathSel=null;U.mathOk=false;go();gate([U.mathProb.spoken],true);break;
 /* read */
 case 'story':U.story=d.id;U.turn=false;U.sp=null;RD.id=null;Object.keys(U.storyOrder).forEach(k=>{if(k.startsWith(d.id+':'))delete U.storyOrder[k];});go({focusHeading:true});window.scrollTo(0,0);break;
 case 'sback':stopSpeech();U.story=null;U.turn=false;go({focusHeading:true});break;
 case 'wchip':if(!U.turn){if(U.slow)speakSeq(slowParts(d.w));else speak(d.w);}break;
 case 'slowtog':U.slow=!U.slow;go();break;
 case 'readme':readToMe();break;
 case 'turnon':stopSpeech();U.turn=true;go();break;
 case 'turnoff':U.turn=false;go();break;
 case 'readit':markStoryFinished(U.story);U.turn=false;go();break;
 case 'qans':{const s=STORIES.find(x=>x.id===U.story),a2=s.q[+d.q].a[+d.i];if(a2[2]){el.classList.add('ok');cheer(a2[1],false);storyProgress(s.id).right[+d.q]=true;checkStoryDone(s.id);}else{el.classList.add('soft');gentle();}break;}
 /* interactive reading */
 case 'rdtoggle':{const l=kid().listen;if(!l.allowed)break;stopSpeech();l.on=!l.on;RD.id=null;save();go();break;}
 case 'rdmic':if(RD.rec){try{RD.rec.stop();}catch(e){}}else startListening();break;
 case 'rdright':{const s=currentStory();if(!s||!listenActive())break;stopSpeech();readingState(s);if(RD.finished)break;sentenceWords(s.s[RD.i]).forEach((w,i)=>RD.status[i]='ok');nextSentence(s);break;}
 case 'rdnext':{const s=currentStory();if(!s||!RD.helped)break;stopSpeech();nextSentence(s);break;}
 case 'rdagain':RD.id=null;go();break;
 case 'rdcheck':{
  const s=currentStory(),l=kid().listen;if(!s||!RD.ask)break;
  if(d.v==='right')l.right++;else l.wrong++;
  RD.ask=false;save();
  if(RD.full)nextSentence(s);else go();
  break;
 }
 case 'rdreset':{const l=kid().listen;l.right=0;l.wrong=0;save();go();break;}
 /* games */
 case 'game':U.G=null;startGame(d.k);break;
 case 'gsay':if(U.G)gate(U.G.say);break;
 case 'gnext':startGame(U.gm);break;
 case 'gans':{
  const G=U.G;if(G.done)break;const c=G.choices[+d.i];
  if(c.ok){G.state[+d.i]='ok';G.done=true;G.score++;recordPractice(`game:${G.kind}`,'play');const earned=G.score%5===0?awardStar(`game:${G.kind}:${G.score}`):false;go();cheer(G.after.join(' '),earned);earnCoins('gameRound',G.kind+':'+G.key);}
  else{G.state[+d.i]='soft';go();gentle();}
  break;
 }
 /* backup & reset */
 case 'bkdl':{
  const payload=backupText(2);
  downloadText(`read-together-backup-${todayStr()}.json`,payload);
  const m=$('#bkmsg');if(m)m.textContent=`Downloaded read-together-backup-${todayStr()}.json.`;
  toast('Backup downloaded!',false);
  break;
 }
 case 'bkshow':U.bk=backupText(2);$('#bk').value=U.bk;break;
 case 'bkcopy':{
  const t=$('#bk');if(!t.value){U.bk=backupText();t.value=U.bk;}
  t.select();let ok=false;try{if(navigator.clipboard){await navigator.clipboard.writeText(t.value);ok=true;}}catch(err){}
  if(!ok){try{ok=document.execCommand('copy');}catch(err){}}
  const m=$('#bkmsg');if(m)m.textContent=ok?'Copied.':'Select the text and copy it by hand.';break;
 }
 case 'bkload':openBackupPreview($('#bk')?$('#bk').value:'');break;
 case 'bkundo':{
  const prev=getSnapshots()[+d.i||0];if(!prev){toast('No previous save available.',true);break;}
  openBackupPreview(prev.raw);break;
 }
 case 'copydl':{const c=readCopies(CORRUPTKEY)[+d.i];if(c)downloadText(`read-together-kept-copy-${todayStr()}-${+d.i+1}.json`,c.raw);break;}
 case 'copyhide':hideCopyNotices();go();break;
 case 'reset':{
  const k=kid();
  openConfirm({title:`Reset ${k.name}?`,message:`Reset all progress for ${k.name}? The sticker boards are kept, with the stickers on them. A backup snapshot is saved locally before resetting.`,confirmLabel:'Reset progress',danger:true,onConfirm:()=>{
   saveSnapshot(JSON.stringify(P));
   const fresh=Object.assign(mk(k.name,k.av,k.hand),{ptNames:k.ptNames,sayHidden:k.sayHidden,general:k.general,boards:k.boards,boardAt:k.boardAt,bgV:k.bgV},k.wid?{wid:k.wid}:{});
   normCopies(fresh); // the stickers on the boards stay owned, one copy for each one placed
   P.kids[P.cur]=fresh;save();toast(`Reset ${k.name}`,true);go();
  }});
  break;
 }
 default:if(!boardClick(a,d)&&!worldClick(a,d))sightClick(a,d);
 }
});

document.addEventListener('input',e=>{
 const t=e.target;if(!t)return;
 if(t.id==='trSize'){U.trSize=+t.value||1;const sp=t.nextElementSibling;if(sp)sp.textContent=U.trSize<=0.8?'Fine':U.trSize>=1.3?'Thick':'Med';trRenderCanvas();}
 if(t.id==='ekName'&&U.editingKid>=0&&P.kids[U.editingKid]){P.kids[U.editingKid].name=t.value.slice(0,20)||'Child';save();hdr();}
 if(t.id==='vrate'){VS.rate=+t.value;const vr=$('#vr');if(vr)vr.textContent=VS.rate;saveVS();}
 if(t.id==='vauto'){VS.auto=t.checked;saveVS();}
 if((t.id==='rdallow'||t.id==='rdcheckmode')&&hasKid()){
  const l=kid().listen;
  if(t.id==='rdallow'){l.allowed=t.checked;if(!t.checked){l.on=false;stopListening();}}else l.check=t.checked;
  save();go();
 }
 if(t.id==='vcoin'){VS.coinSay=t.checked;saveVS();}
 if(t.id==='btvol')setLullVol(+t.value);
 if(t.id==='btdimr')setDim(+t.value);
});
document.addEventListener('change',e=>{
 const t=e.target;if(!t)return;
 if(t.id==='vsel'){VS.voice=t.value;saveVS();loadVoices();speakSeq(['Hello. This is how I sound.']);}
 if(t.id==='trLhBar'){U.trLhBar=t.checked;trBuildScene();go();gate(trStepSpeech(TR.step),true);}
 if(t.id==='bkPics'){U.bkPics=t.checked;U.bk='';const b=$('#bk');if(b)b.value='';}
 if(t.id==='traceTips'&&hasKid()){kid().traceTips=TRACE_TIPS.includes(t.value)?t.value:'short';save();}
 if(t.id==='trGhost'){U.trGhost=t.checked;trRenderCanvas();}
 if(t.id==='trSize'){U.trSize=+t.value||1;const sp=t.nextElementSibling;if(sp)sp.textContent=U.trSize<=0.8?'Fine':U.trSize>=1.3?'Thick':'Med';trRenderCanvas();}
 if(t.id==='bkFile'&&t.files&&t.files[0]){
  const reader=new FileReader();
  reader.onload=()=>{openBackupPreview(String(reader.result||''));t.value='';};
  reader.readAsText(t.files[0]);
 }
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&MODAL){closeModal();return;}
 if(e.key==='Tab'&&MODAL){trapTab(e);return;}
 // The flash card is a div with role="button", so give it the button keys
 if(!MODAL&&(e.key==='Enter'||e.key===' ')&&e.target&&e.target.id==='flash'){e.preventDefault();speak(e.target.dataset.w);return;}
 if(e.key==='Enter'&&MODAL&&$('#gateIn')&&document.activeElement===$('#gateIn')){
  const btn=$('[data-a="gatecheck"]');if(btn)btn.click();return;
 }
 if(activePageKey()==='tricky'&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){
  if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'||e.target.tagName==='SELECT'))return;
  U.ti+=e.key==='ArrowRight'?1:-1;go();autoSpeak([deck()[U.ti].w]);
 }
});

let sx=0,sy=0;
document.addEventListener('touchstart',e=>{if(e.target.closest&&e.target.closest('#flash')&&e.touches.length===1){sx=e.touches[0].clientX;sy=e.touches[0].clientY;}},{passive:true});
document.addEventListener('touchend',e=>{if(!sx||!e.target.closest||!e.target.closest('#flash'))return;const t=e.changedTouches[0];const dx=t.clientX-sx,dy=t.clientY-sy;sx=0;sy=0;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)){U.ti+=dx<0?1:-1;go();autoSpeak([deck()[U.ti].w]);}},{passive:true});

const bootBtn=$('#bootBtn');
if(bootBtn)bootBtn.addEventListener('click',()=>{
 unlockAudio();
 // Ask once per visit that the browser keep this site's storage
 try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});}catch(e){}
 if(SS){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance('');u.volume=0;speechSynthesis.speak(u);}catch(e){}}
 const b=$('#boot');if(b)b.remove();
 sightAuto();worldAuto(); // the app may have been opened straight on a card
});

/* ---- Service worker registration (HTTPS / localhost only — never throws on file://) ---- */
if(typeof navigator!=='undefined'&&'serviceWorker' in navigator&&typeof location!=='undefined'){
 if(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1'){
  startUpdates();
 }
}

/* ---- Initial route from hash ---- */
redirectOldHash();
ownLoad().then(list=>{OWN=list;OWN_READY=true;pruneBoards();if(list.length&&['shop','parent','board'].includes(activePageKey()))go();}).catch(()=>{});
worldLoad().then(async list=>{WPH=list;await worldRepairOrphans();if(list.length&&['world','parent'].includes(activePageKey()))go();}).catch(()=>{});
const initRoute=parseHash(typeof location!=='undefined'?location.hash:'');
if(initRoute.section==='parent')U.section='today';
else if(initRoute.section==='world'){U.section='world';U.world=initRoute.sub;worldRoute(initRoute.set,initRoute.card);}
else{U.section=initRoute.section;if(initRoute.sub)U.sub=initRoute.sub;}
SW.all=initRoute.view==='all';
go();
updateNotice();
