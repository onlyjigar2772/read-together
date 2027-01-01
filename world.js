/* ===== MY WORLD: a menu tab with eight very gentle pages (school, home, food, family, friends, toys, activities, calendar).
   Loaded before app.js, so only constants, functions and listeners are set up here at load time. ===== */
const worldPage=id=>WORLD_PAGES.find(p=>p.id===id)||WORLD_PAGES[0];

/* ---- The "My world" menu in the main tabs ---- */
let WORLD_MENU=false;
function worldTabHtml(t){
 const here=U.section==='world';
 return `<div class="dd"><button type="button" class="dd-tab${here?' active':''}" id="ddWorld" data-a="wmenu" aria-haspopup="true" aria-expanded="${WORLD_MENU}" aria-controls="ddWorldMenu"${here?' aria-current="page"':''}><span class="ti" aria-hidden="true">${t[2]}</span>${t[1]} <span aria-hidden="true">▾</span></button>`+
  `<div class="dd-menu" id="ddWorldMenu" role="menu" aria-labelledby="ddWorld"${WORLD_MENU?'':' hidden'}>${WORLD_PAGES.map(p=>`<button type="button" role="menuitem" class="${here&&U.world===p.id?'sel':''}" data-a="sec" data-s="world" data-sub="${p.id}"><span aria-hidden="true">${p.icon}</span> ${p.name}</button>`).join('')}</div></div>`;
}
/* Changes the menu in place, so focus is not lost to a redraw */
function worldMenuSet(open){
 WORLD_MENU=open;
 const m=$('#ddWorldMenu'),b=$('#ddWorld');
 if(m)m.hidden=!open;
 if(b)b.setAttribute('aria-expanded',String(open));
}
const worldMenuItems=()=>[...document.querySelectorAll('#ddWorldMenu [role="menuitem"]')];
function worldMenuFocus(i){
 const items=worldMenuItems();
 if(items.length)items[(i+items.length)%items.length].focus();
}
document.addEventListener('pointerdown',e=>{
 if(WORLD_MENU&&!(e.target&&e.target.closest&&e.target.closest('.dd')))worldMenuSet(false);
});
document.addEventListener('keydown',e=>{
 if(MODAL)return;
 const t=e.target,onTab=!!t&&t.id==='ddWorld',inMenu=!!(t&&t.closest&&t.closest('#ddWorldMenu'));
 if(e.key==='Escape'&&WORLD_MENU){worldMenuSet(false);const b=$('#ddWorld');if(b)b.focus();return;}
 if(e.key==='Tab'&&inMenu){worldMenuSet(false);return;}
 if(!onTab&&!inMenu)return;
 const items=worldMenuItems(),at=items.indexOf(t);
 let to=null;
 if(e.key==='ArrowDown'||(inMenu&&e.key==='ArrowRight'))to=onTab?0:at+1;
 else if(e.key==='ArrowUp'||(inMenu&&e.key==='ArrowLeft'))to=onTab?-1:at-1;
 else if(inMenu&&e.key==='Home')to=0;
 else if(inMenu&&e.key==='End')to=-1;
 else return;
 e.preventDefault();
 worldMenuSet(true);worldMenuFocus(to);
});

/* ---- The page: Look and listen, Find it, All pictures ----
   A page is split into sets. set = the chosen set, or null for the one remembered for this child.
   i = the card within the set. deep = the address names the card. done = "Set done!" is on screen.
   card = which card is on screen. shown = its sentence is visible. ready = Again and Next are offered.
   hi = the word is highlighted. played = the whole sequence was heard. run = the current sequence or game step */
const WW={mode:'look',set:null,i:0,deep:false,done:false,card:'',shown:false,ready:false,hi:false,played:false,playing:false,run:0,timer:null,find:null};
const WORLD_RATE=0.85; // of the parent's voice speed, never faster
const WORLD_SET_SIZE=6;
/* The cards made from the device date (and a child's saved times and birthday). Only these keys are ever saved, never the date. */
const WORLD_NOW_KEYS=['now-today','now-year','now-class','now-school','now-age','now-birthday'];
const WORLD_DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const WORLD_DAY_NAMES=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const WORLD_MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
/* "Mon" or "Monday" in a list -> the short names, in week order. null when something in it is not a day. */
function worldReadDays(v){
 if(!Array.isArray(v))return null;
 const found=new Set();
 for(const d of v){
  const t=typeof d==='string'?d.trim().toLowerCase():'';
  const i=WORLD_DAY_NAMES.findIndex((n,at)=>t===n.toLowerCase()||t===WORLD_DAYS[at].toLowerCase());
  if(i<0)return null;
  found.add(i);
 }
 return [...found].sort().map(i=>WORLD_DAYS[i]);
}
/* A time as typed, such as "3:00" or "3:00 PM"; '' for anything else */
const worldCleanTime=v=>{const t=typeof v==='string'?v.trim():'';return /^([01]?\d|2[0-3]):[0-5]\d( ?[ap]\.?m\.?)?$/i.test(t)?t:'';};
/* A real date written YYYY-MM-DD; '' for anything else */
function worldCleanBirthday(v){
 const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(typeof v==='string'?v.trim():'');
 if(!m||+m[1]<1900)return '';
 const d=new Date(+m[1],+m[2]-1,+m[3]);
 return d.getMonth()===+m[2]-1&&d.getDate()===+m[3]?m[0]:'';
}
const WORLD_ROUND=5,WORLD_SHOW_MS=2000,WORLD_STEP_MAX_MS=9000,WORLD_TAP_GAP_MS=600;
let WORLD_NEXT_AT=-Infinity;
/* Saved per child: page -> {seen:{item key:1}, rounds: Find it rounds played, set: the set last chosen} */
function normWorld(k){
 const w=normObj(k.world),out={};
 for(const p of WORLD_PAGES){
  if(!w[p.id])continue;
  const v=normObj(w[p.id]),seen={};
  Object.keys(normObj(v.seen)).filter(key=>p.words.some(x=>x.w===key)||p.say.some(x=>x.key===key)||WORLD_NOW_KEYS.includes(key)||WORLD_EXTRA_ID.test(key)).slice(0,200).forEach(key=>seen[key]=1);
  out[p.id]={seen,rounds:toInt(v.rounds,0,100000,0),set:toInt(v.set,0,99,0)};
 }
 k.world=out;
}
/* What is on screen, for the one-coin-per-attempt guard */
const worldView=()=>`${U.world}:${WW.mode}:${WW.mode==='find'&&WW.find?WW.find.id+':'+WW.find.q:worldSetIndex(U.world)+':'+(WW.done?'done':worldCardIndex())}`;
function worldMarkSeen(x){
 const k=kid(),d=worldPageData(k,U.world);
 if(d.seen[x.key])return;
 d.seen[x.key]=1;recordPractice('world:'+U.world+':'+x.key);save();
}
function worldProgressHtml(k){
 return `<div class="panel"><h3>My world</h3>${WORLD_PAGES.map(p=>{
  const seen=worldSeen(k,p.id),sets=worldSets(p.id,k),items=[].concat(...sets).map(x=>[x.tag||(x.say?`${x.w} (say)`:x.w),seen[x.key]]);
  return `<p class="note">${p.name}: ${items.filter(x=>x[1]).length} of ${items.length} cards seen. Sets done: ${sets.filter(s=>worldAllSeen(k,p.id,s)).length} of ${sets.length}. Find it rounds played: ${worldRounds(k,p.id)}.</p>${chipList(items)}`;
 }).join('')}</div>`;
}
/* The "Things I can say" of a page for one child, names filled in. None when the parent hid them for that child. */
function worldPhrasesFor(pageId,k){
 if(!k||(k.sayHidden&&k.sayHidden[pageId]))return [];
 return worldPage(pageId).say.map(x=>{const s=worldFill(x.s,k);return {key:x.key,w:x.w,e:x.e,s,say:true,photo:'',ask:`Find ${x.w}.`,tell:s};});
}
/* The items the parent added to a page that this child sees */
const worldOwn=(pageId,k)=>{const me=(k&&k.wid)||'';return WPH.filter(p=>p.page===pageId&&!p.w&&(!p.only||p.only===me)).sort(worldByOrder);};
/* My food and My calendar are sets to learn, so their cards always show */
const worldKeepsWords=p=>!!(p.calendar||p.grouped);
/* Elsewhere, built-in words are left out of a page that has the parent's own items, unless the parent asks for them */
function worldGeneralOn(pageId,k){
 if(worldKeepsWords(worldPage(pageId)))return true;
 const v=k&&k.general&&k.general[pageId];
 return v===undefined?!worldOwn(pageId,k).length:!!v;
}
/* A clock time as minutes, to list classes in order: an hour before 7 with no "am" is in the afternoon */
function worldMinutes(t){
 const m=/^(\d+):(\d\d)\s*([ap])?/i.exec(t||'');
 if(!m)return 1e4;
 let h=+m[1];
 const half=(m[3]||'').toLowerCase();
 if(half)h=h%12+(half==='p'?12:0);else if(h<7)h+=12;
 return h*60+ +m[2];
}
/* Cards worked out from the device date each time they are shown:
   My calendar: today and this year. My activities: today's classes. My school: is it a school day.
   My home: the child's age and birthday. */
function worldNowCards(pageId,k){
 const d=new Date(),today=d.getDay(),day=WORLD_DAY_NAMES[today],info=(k&&k.ptNames)||{};
 const card=(key,tag,w,e,s,photo)=>({key,tag,w,e,s,now:true,photo:photo||'',ask:`Find ${w}.`,tell:s});
 if(worldPage(pageId).calendar){
  const year=String(d.getFullYear());
  return [card('now-today','Today',day,'📌',`Today is ${day}, ${WORLD_MONTHS[d.getMonth()]} ${d.getDate()}.`),card('now-year','This year',year,'🎊',`This year is ${year}.`)]
   .map(x=>Object.assign(x,{g:0}));
 }
 if(!k)return [];
 if(pageId==='activities'){
  // Only once some activity has its days, or "No class today" would be a guess
  const timed=worldOwn(pageId,k).filter(x=>x.days);
  if(!timed.length)return [];
  const now=timed.filter(x=>x.days.includes(WORLD_DAYS[today])).sort((a,b)=>worldMinutes(a.time)-worldMinutes(b.time));
  const said=now.length?now.map(x=>x.time?`I go to ${x.name} at ${x.time}.`:`I go to ${x.name}.`).join(' '):'No class today.';
  return [card('now-class','Today',day,now.length?now[0].e||'🗓️':'🏠',`Today is ${day}. ${said}`,now.length?now[0].data:'')];
 }
 if(pageId==='school'){
  if(today===0||today===6)return [card('now-school','Today','school day','🏠','Today is not a school day.')];
  const more=info.busTime?` The bus comes at ${info.busTime}.`:info.schoolStart?` School starts at ${info.schoolStart}.`:'';
  return [card('now-school','Today','school day','🏫',`Today is a school day.${more}`)];
 }
 if(pageId==='home'){
  const born=worldCleanBirthday(info.birthday);
  if(!born)return [];
  const [y,m,dd]=born.split('-').map(Number),month=d.getMonth()+1,date=d.getDate();
  const age=d.getFullYear()-y-(month<m||(month===m&&date<dd)?1:0);
  if(age<0)return [];
  const birthday=card('now-birthday','My birthday','birthday','🎉',month===m&&date===dd?'Today is my birthday!':`My birthday is ${WORLD_MONTHS[m-1]} ${dd}.`);
  return (age?[card('now-age','My age',String(age),'🎂',`I am ${age} year${age===1?'':'s'} old.`)]:[]).concat(birthday);
 }
 return [];
}
/* Every item on a page for a child (the current one unless given): today's cards, the items the parent added,
   the "Things I can say", then the built-in words, with the parent's photo where there is one (one made only for
   this child wins). My calendar and My food keep their own items and phrases first, then their groups.
   A built-in word with the parent's photo is personal, so it stays when the general words are off. */
function worldItems(pageId,k){
 const who=k||(hasKid()?kid():null),me=(who&&who.wid)||'',page=worldPage(pageId);
 const mine=WPH.filter(p=>p.page===pageId&&p.w&&(!p.only||p.only===me));
 const photo=w=>{const l=mine.filter(p=>p.w===w),p=l.find(p=>p.only)||l[0];return p?p.data:'';};
 const own=worldOwn(pageId,who).map(p=>{
  const n=worldNoun(p.name);
  return {key:p.id,w:p.name,e:p.e||'🖼️',s:p.sentence,photo:p.data,ask:`Where is ${n}?`,tell:`Here is ${n}.`};
 });
 const say=worldPhrasesFor(pageId,who),now=worldNowCards(pageId,who);
 // A page is never left with nothing to ask about
 const general=worldGeneralOn(pageId,who)||!(own.length+say.length);
 const words=page.words.map(x=>Object.assign({key:x.w,photo:photo(x.w)},x)).filter(x=>general||x.photo);
 return worldKeepsWords(page)?own.concat(say,now,words):now.concat(own,say,words);
}
function worldSets(pageId,k){
 const items=worldItems(pageId,k),page=worldPage(pageId);
 const chunk=list=>Array.from({length:Math.ceil(list.length/WORLD_SET_SIZE)},(_,i)=>list.slice(i*WORLD_SET_SIZE,(i+1)*WORLD_SET_SIZE));
 if(!worldKeepsWords(page))return chunk(items);
 // The parent's items and phrases, then each group of words (days, months … fruits, vegetables …) starting a new set
 return [undefined,...new Set(page.words.map(x=>x.g))].flatMap(g=>chunk(items.filter(x=>x.g===g)));
}
/* The set and card on screen. A number past the end is shown as the nearest one and not written back:
   an address can be opened before the added items have loaded. */
function worldSetIndex(pageId){
 const saved=hasKid()&&kid().world&&kid().world[pageId];
 return Math.min(WW.set!==null?WW.set:(saved&&saved.set)||0,worldSets(pageId).length-1);
}
const worldSetItems=()=>worldSets(U.world)[worldSetIndex(U.world)];
const worldCardIndex=()=>WW.i<worldSetItems().length?WW.i:0;
const worldCur=()=>worldSetItems()[worldCardIndex()];
const worldSeen=(k,pageId)=>(k.world&&k.world[pageId]&&k.world[pageId].seen)||{};
const worldRounds=(k,pageId)=>(k.world&&k.world[pageId]&&k.world[pageId].rounds)||0;
const worldPageData=(k,pageId)=>(k.world[pageId]=k.world[pageId]||{seen:{},rounds:0,set:0});
const worldAllSeen=(k,pageId,items)=>items.every(x=>worldSeen(k,pageId)[x.key]);
/* Find it opens for a set once its cards have been seen, or for every set once every built-in card has
   (where the general words are shown) */
const worldFindOpen=(k,pageId)=>(worldGeneralOn(pageId,k)&&worldPage(pageId).words.every(x=>worldSeen(k,pageId)[x.w]))||worldAllSeen(k,pageId,worldSets(pageId,k)[worldSetIndex(pageId)]);
function worldReset(){
 clearTimeout(WW.timer);
 Object.assign(WW,{mode:'look',set:null,i:0,deep:false,done:false,card:'',playing:false,find:null});
 WW.run++;
}
function worldRemember(n){
 if(!hasKid())return;
 const d=worldPageData(kid(),U.world);
 if(d.set===n)return;
 d.set=n;save();
}
/* The set and card named in the address, counted from 1; 0 means not named */
function worldRoute(set,card){
 if(!set)return;
 WW.set=set-1;worldRemember(WW.set);
 if(card){WW.i=card-1;WW.deep=true;}
}
const worldHash=()=>`#world/${U.world}`+(WW.set===null?'':`/set/${WW.set+1}`+(WW.deep?`/card/${WW.i+1}`:''));
function worldUrl(){try{history.replaceState(null,'',routeHash());}catch(e){}}
const worldSay=t=>({t,r:WORLD_RATE});
function worldArt(x){return x.photo?`<img class="wd-img" src="${x.photo}" alt="">`:`<span class="wd-emoji">${esc(x.e)}</span>`;}
/* The sentence with its word marked */
function worldSentenceHtml(x){
 const at=x.s.toLowerCase().indexOf(x.w.toLowerCase());
 if(at<0)return esc(x.s);
 return `${esc(x.s.slice(0,at))}<mark>${esc(x.s.slice(at,at+x.w.length))}</mark>${esc(x.s.slice(at+x.w.length))}`;
}
/* Updates the card without redrawing the page */
function worldPaint(){
 if(activePageKey()!=='world'||WW.mode!=='look')return;
 const w=$('#wdWord'),s=$('#wdSent'),b=$('#wdBtns'),a=$('#wdAgain');
 if(w)w.classList.toggle('hl',WW.hi);
 if(s)s.classList.toggle('wd-wait',!WW.shown);
 if(b)b.classList.toggle('wd-wait',!WW.ready);
 if(a)a.textContent=WW.played?'🔊 Again':'🔊 Hear it';
}
/* The talking is over, finished or stopped: offer the buttons */
function worldSettle(){
 clearTimeout(WW.timer);
 WW.playing=false;WW.hi=false;WW.shown=true;WW.ready=true;
 worldPaint();
}
function worldFinished(){
 WW.played=true;
 worldSettle();
 if(activePageKey()!=='world'||WW.mode!=='look'||!hasKid())return;
 worldMarkSeen(worldCur());
 go(); // the dot fills in, and Find it may open
}
/* Called by stopSpeech: a tap stops the talking */
function worldStopped(){
 if(!WW.playing)return;
 WW.run++;
 worldSettle();
}
/* The word, a pause, the word again, a pause, then the sentence appears and is read once */
function worldParts(x,step){
 const parts=[()=>step(true,false),worldSay(x.w),()=>step(false,false),700,()=>step(true,false),worldSay(x.w),()=>step(false,false)];
 if(x.s)parts.push(600,()=>step(true,true),worldSay(x.s));
 return parts;
}
function worldPlay(){
 if(activePageKey()!=='world'||WW.mode!=='look'||WW.done||!hasKid())return;
 const x=worldCur(),run=++WW.run;
 clearTimeout(WW.timer);
 if(!SS){worldFinished();return;} // nothing to wait for
 Object.assign(WW,{playing:true,ready:false,shown:false,hi:false});worldPaint();
 const step=(hi,shown)=>{
  if(run!==WW.run)return;
  WW.hi=hi;if(shown)WW.shown=true;worldPaint();
 };
 const parts=worldParts(x,step),ms=speechMs(parts)+parts.length*250+2000;
 const done=ok=>{if(run!==WW.run||!WW.playing)return;if(ok===false)worldSettle();else worldFinished();};
 const said=speakSeq(parts).then(done,()=>done(true));
 // The buttons always come back, even if the voice never reports the end
 WW.timer=setTimeout(()=>done(true),Math.max(LOCK_MAX_MS,ms));
 if(strictOn())lockFor(ms,said);else releaseLock();
}
/* A card, a question or the page was opened: it speaks by itself, unless auto-speak is off */
function worldAuto(){
 if(activePageKey()!=='world'||!VS.auto)return;
 if(WW.mode==='look')worldPlay();
 else if(WW.mode==='find')worldAsk(true);
}
/* Shows card i of the set on screen and lets it play */
function worldShow(i){
 const set=worldSetIndex(U.world);
 Object.assign(WW,{set,i,deep:true,done:false,card:''});WW.run++;
 worldRemember(set);worldUrl();
 go();
 worldAuto();
}
function worldMove(){
 const n=worldSetItems().length,i=worldCardIndex(),x=worldCur();
 worldMarkSeen(x);
 // Only a card that was heard to the end pays
 if(WW.played)payItem('worldCard','card:'+x.key);
 if(i+1<n){worldShow(i+1);return;}
 clearTimeout(WW.timer);
 Object.assign(WW,{set:worldSetIndex(U.world),i,done:true,card:''});WW.run++;
 go();
 const h=$('#wdDone');if(h&&h.focus)h.focus({preventScroll:true});
 announce('Set done!');
 if(VS.auto)speakSeq([worldSay('Set done!')]);
}
/* A set was chosen: it starts at its first card. Find it stays on if it is open for that set. */
function worldOpenSet(n){
 const count=worldSets(U.world).length;
 clearTimeout(WW.timer);
 Object.assign(WW,{set:((n%count)+count)%count,i:0,deep:false,done:false,card:'',playing:false,find:null});WW.run++;
 worldRemember(WW.set);
 if(WW.mode==='find'&&worldFindOpen(kid(),U.world))worldNewRound();else WW.mode='look';
 worldUrl();
 go();
 worldAuto();
}

/* The date may have changed while the app was away */
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&!MODAL&&hasKid()&&activePageKey()==='world'&&worldNowCards(U.world,kid()).length)go();
});

/* ---- Find it: two pictures, never a wrong answer ---- */
function worldNewRound(){
 // The date cards are never asked about, nor offered as the other picture
 const inSet=worldSetItems().filter(x=>!x.now),all=worldItems(U.world).filter(x=>!x.now),items=inSet.length?inSet:all;
 // Built-in words that are off can still be the other picture when a page has almost nothing else
 const spare=worldPage(U.world).words.map(x=>Object.assign({key:x.w,photo:''},x));
 const qs=shuffle(items).slice(0,WORLD_ROUND).map(ans=>{
  if(ans.kind)return worldOrderQuestion(ans,all);
  const named=list=>list.filter(x=>x.key!==ans.key&&x.w.toLowerCase()!==ans.w.toLowerCase());
  // Two pictures that look the same would make the question a guess, so another set lends one if need be
  const clear=list=>named(list).filter(x=>(x.photo||x.e)!==(ans.photo||ans.e));
  const pool=[clear(items),clear(all),clear(spare),named(all),named(spare)].find(l=>l.length);
  const other=pick(pool);
  return {ans,choices:shuffle([ans,other])};
 });
 WW.find={qs,q:0,answered:'',done:false,id:++WW.run};
}
/* "What comes after Monday?": the next day or month (the last goes round to the first) and one other */
function worldOrderQuestion(from,all){
 const list=all.filter(x=>x.kind===from.kind),next=list[(list.findIndex(x=>x.key===from.key)+1)%list.length];
 const ans=Object.assign({},next,{ask:`What comes after ${from.w}?`,tell:`${next.w} comes after ${from.w}.`});
 const other=pick(list.filter(x=>x.key!==next.key&&x.key!==from.key));
 return {ans,choices:shuffle([ans,other]),order:from.kind==='day'?'Days in order':'Months in order'};
}
function worldAsk(auto){
 const f=WW.find;
 if(activePageKey()!=='world'||WW.mode!=='find'||!f||f.done)return;
 gate([worldSay(f.qs[f.q].ans.ask)],auto);
}
/* Either tap moves on. A wrong one only shows where it is. */
function worldPick(i){
 const f=WW.find;
 if(!f||f.done||f.answered)return;
 const q=f.qs[f.q],c=q.choices[i];
 if(!c)return;
 const right=c.key===q.ans.key;
 f.answered=right?'right':'shown';
 go();
 let line=q.ans.tell;
 if(right){line=pick(PRAISE);toast('🌟 '+line,false);payItem('worldFind','find:'+q.ans.key);}
 else announce(line);
 const step=++WW.run;
 let moved=false;
 const next=()=>{
  if(moved||step!==WW.run||activePageKey()!=='world')return;
  moved=true;clearTimeout(WW.timer);worldFindNext();
 };
 clearTimeout(WW.timer);
 // At least two seconds to look, and never stuck waiting for the voice
 Promise.all([speakSeq([worldSay(line)]),sleep(WORLD_SHOW_MS)]).then(next,next);
 WW.timer=setTimeout(next,WORLD_STEP_MAX_MS);
}
function worldFindNext(){
 const f=WW.find;
 f.answered='';
 if(f.q+1<f.qs.length){f.q++;go();worldAsk(true);return;}
 f.done=true;
 worldPageData(kid(),U.world).rounds++;save();
 go();
 if(VS.auto)speakSeq([worldSay('You did it!')]);
}
function worldSetMode(mode){
 const k=kid();
 if(mode==='find'&&!worldFindOpen(k,U.world)){
  toast('Look at all the cards first 🙂',true);
  if(VS.auto)speakSeq([worldSay('Look at all the cards first.')]);
  return;
 }
 clearTimeout(WW.timer);
 if(WW.done){WW.done=false;WW.i=0;WW.deep=false;worldUrl();}
 WW.mode=mode;WW.run++;WW.card='';WW.playing=false;WW.find=null;
 if(mode==='find')worldNewRound();
 go();
 worldAuto();
}
/* All pictures: hear the word, then its sentence */
function worldTile(n){
 const x=worldItems(U.world)[n];
 if(!x)return;
 document.querySelectorAll('.wd-tile.hl').forEach(b=>b.classList.remove('hl'));
 const b=document.querySelector(`.wd-tile[data-n="${n}"]`);
 if(b)b.classList.add('hl');
 speakSeq(x.s?[worldSay(x.w),500,worldSay(x.s)]:[worldSay(x.w)]);
}

const worldSayLabel=x=>x.say||x.tag?`<span class="wd-say">${x.tag||'Things I can say'}</span>`:'';
const worldMini=x=>x.photo?`<img class="wd-mini" src="${x.photo}" alt="">`:`<span class="wd-mini" aria-hidden="true">${esc(x.e)}</span>`;
function worldSetsHtml(k){
 const seen=worldSeen(k,U.world),at=worldSetIndex(U.world);
 return `<div class="chips wd-sets" role="group" aria-label="Sets">${worldSets(U.world).map((s,i)=>`<button type="button" class="chip wd-set ${i===at?'on':''}" data-a="wset" data-n="${i}" aria-pressed="${i===at}" aria-label="Set ${i+1}, ${s.length} card${s.length===1?'':'s'}, ${s.filter(x=>seen[x.key]).length} seen">${worldMini(s[0])}<span>Set ${i+1}</span><span class="wd-dots" aria-hidden="true">${s.map(x=>`<i class="${seen[x.key]?'on':''}"></i>`).join('')}</span></button>`).join('')}</div>`;
}
/* Every card of the set, to open just one */
function worldPicksHtml(){
 const at=WW.done?-1:worldCardIndex();
 return `<div class="wd-picks" role="group" aria-label="Cards in this set">${worldSetItems().map((x,i)=>`<button type="button" class="wd-pick" data-a="wopen" data-n="${i}" aria-label="Open card: ${esc(x.w)}${x.say?', Things I can say':x.tag?', '+x.tag:''}"${i===at?' aria-current="true"':''}>${worldMini(x)}<span>${esc(x.w)}</span>${worldSayLabel(x)}</button>`).join('')}</div>`;
}
function worldDoneHtml(k){
 const open=worldFindOpen(k,U.world);
 return `<div class="wd-card wd-done"><span class="wd-emoji" aria-hidden="true">🎉</span><div class="wd-word" id="wdDone" tabindex="-1">Set done!</div></div>
  <div class="row wd-btns"><button type="button" class="big spk" data-a="wset" data-n="${worldSetIndex(U.world)}">🔁 Play this set again</button><button type="button" class="big go" data-a="wnextset">Next set ▶</button><button type="button" class="big alt" data-a="wmode" data-v="find">${open?'🔎':'🔒'} Find it</button></div>`;
}
function worldLookHtml(){
 const x=worldCur(),card=`${P.cur}:${U.world}:${x.key}`;
 // A new card starts with its sentence and buttons hidden, unless nothing will play by itself
 if(WW.card!==card){
  WW.card=card;WW.hi=false;WW.playing=false;WW.played=!SS;
  WW.shown=WW.ready=!SS||!VS.auto;
 }
 const i=worldCardIndex(),n=worldSetItems().length;
 return `<p class="note" style="text-align:center">Set ${worldSetIndex(U.world)+1}. Card ${i+1} of ${n}.</p>
  <div class="wd-card" data-a="wcard">${worldSayLabel(x)}${worldArt(x)}<div class="wd-word${WW.hi?' hl':''}" id="wdWord">${esc(x.w)}</div>
  <p class="wd-sent${WW.shown?'':' wd-wait'}" id="wdSent">${x.s?worldSentenceHtml(x):''}</p></div>
  <div class="row wd-btns${WW.ready?'':' wd-wait'}" id="wdBtns"><button type="button" class="big" data-a="wback"${i?'':' disabled'}>◀ Back</button><button type="button" class="big spk" id="wdAgain" data-a="wagain">${WW.played?'🔊 Again':'🔊 Hear it'}</button><button type="button" class="big go" data-a="wnext">Next ▶</button></div>`;
}
function worldFindHtml(){
 const f=WW.find;
 if(f.done)return `<div class="wd-card"><span class="wd-emoji" aria-hidden="true">🎉</span><div class="wd-word">You did it!</div></div>
  <div class="row"><button type="button" class="big go" data-a="wround">Play again</button><button type="button" class="big alt" data-a="wmode" data-v="look">Look again</button></div>`;
 const q=f.qs[f.q];
 return `${q.order?`<p class="note" style="text-align:center">${q.order}</p>`:''}<p class="wd-ask">${esc(q.ans.ask)} <button type="button" class="spk" data-a="wask" aria-label="Hear the question">🔊</button></p>
  <div class="wd-two">${q.choices.map((c,i)=>{
   const glow=f.answered&&c.key===q.ans.key;
   return `<button type="button" class="wd-choice${q.order?' wd-order':''}${glow?' glow':''}" data-a="wpick" data-i="${i}" aria-label="${esc(c.w)}">${worldArt(c)}${q.order?`<span class="wd-name">${esc(c.w)}</span>`:''}</button>`;
  }).join('')}</div>
  <p class="wd-sent${f.answered?'':' wd-wait'}">${f.answered?esc(q.ans.tell):''}</p>
  <p class="note" style="text-align:center">${f.q+1} of ${f.qs.length}</p>`;
}
/* data-n is the place on the whole page, which is what worldTile reads */
function worldGridHtml(){
 let n=0;
 return `<p class="note">Tap a picture to hear it.</p>${worldSets(U.world).map((s,i)=>`<h3>Set ${i+1}</h3><div class="wd-grid">${s.map(x=>`<button type="button" class="wd-tile" data-a="wtile" data-n="${n++}">${worldArt(x)}<span class="wd-name">${esc(x.w)}</span>${worldSayLabel(x)}</button>`).join('')}</div>`).join('')}`;
}
function rWorld(){
 const k=kid(),p=worldPage(U.world),open=worldFindOpen(k,p.id);
 if(WW.mode==='find'&&!WW.find)worldNewRound();
 const mode=(id,label,extra)=>`<button type="button" class="chip ${WW.mode===id?'on':''}" data-a="wmode" data-v="${id}" aria-pressed="${WW.mode===id}"${extra||''}>${label}</button>`;
 return `<h2><span aria-hidden="true">${p.icon}</span> ${p.name}</h2>
 <div class="chips" role="group" aria-label="Ways to play">${mode('look','👀 Look and listen')}${mode('find',`${open?'🔎':'🔒'} Find it`,open?'':' aria-describedby="wdLocked"')}${mode('grid','🖼️ All pictures')}</div>
 ${open?'':'<span id="wdLocked" class="sr-only">Opens after all the cards in this set have been seen</span>'}
 ${worldSetsHtml(k)}
 ${WW.mode==='find'?worldFindHtml():WW.mode==='grid'?worldGridHtml():(WW.done?worldDoneHtml(k):worldLookHtml())+worldPicksHtml()}`;
}
function worldClick(a,d){
 switch(a){
 case 'wmenu':worldMenuSet(!WORLD_MENU);break;
 case 'wmode':worldSetMode(d.v);break;
 case 'wcard':if(!WW.ready&&!WW.playing)worldPlay();break; // otherwise the tap has already stopped the talking
 case 'wagain':worldPlay();break;
 case 'wnext':{
  // The second tap of a double tap must not skip the next card
  if(!WW.ready||Date.now()-WORLD_NEXT_AT<WORLD_TAP_GAP_MS)break;
  WORLD_NEXT_AT=Date.now();
  worldMove();break;
 }
 case 'wback':{
  const i=worldCardIndex();
  if(!WW.ready||!i||Date.now()-WORLD_NEXT_AT<WORLD_TAP_GAP_MS)break;
  WORLD_NEXT_AT=Date.now();
  worldShow(i-1);break;
 }
 case 'wopen':worldShow(+d.n);break;
 // Nor may it answer "Set done!" before anyone has seen it
 case 'wset':if(!WW.done||Date.now()-WORLD_NEXT_AT>=WORLD_TAP_GAP_MS)worldOpenSet(+d.n);break;
 case 'wnextset':if(Date.now()-WORLD_NEXT_AT>=WORLD_TAP_GAP_MS)worldOpenSet(worldSetIndex(U.world)+1);break;
 case 'wround':worldNewRound();go();worldAuto();break;
 case 'wask':worldAsk();break;
 case 'wpick':worldPick(+d.i);break;
 case 'wtile':worldTile(+d.n);break;
 case 'wppage':U.wpPage=worldPage(d.v).id;go();break;
 case 'wpadd':worldAddItem();break;
 case 'wpdel':worldDeletePhoto(d.id);break;
 case 'wpundo':worldUndo();break;
 case 'wpedit':worldEditOpen(d.id);break;
 case 'wpsave':worldEditSave();break;
 case 'wpmove':worldMoveItem(d.id,d.v==='up'?-1:1);break;
 case 'wpemoji':{const i=$('#weEmoji');if(i){i.value=d.v;worldEditCheck();worldEditPaint();}break;}
 case 'wpnophoto':if(WEDIT){WEDIT.data='';WEDIT.changed=true;const f=$('#weFile');if(f)f.value='';worldEditPaint();}break;
 case 'wphear':{const w=($('#weWord')&&$('#weWord').value||'').trim(),t=($('#weSent')&&$('#weSent').value||'').trim();if(w||t)speakSeq([worldSay(t||worldDefaultSentence(w))]);break;}
 case 'wptext':worldTextFill();go();{const t=$('#wpText');if(t)t.focus();}break;
 case 'wptextclose':WTXT=null;go();break;
 case 'wptextcheck':worldTextCheck();worldTextMsg('');break;
 case 'wptextsave':worldTextSave();break;
 case 'wdiread':worldOpenImport(($('#wdiText')&&$('#wdiText').value)||'');break;
 case 'wdiadd':worldApplyImport();break;
 case 'wdiexport':worldExportDetails();break;
 case 'wdiexport1':worldExportDetails(true);break;
 case 'wporph':{const sel=$('#wpOrph'+d.n);if(!sel||!sel.value){toast('Choose who these items are for first.',true);break;}worldGiveOrphans(d.v,sel.value);break;}
 default:return false;
 }
 return true;
}

/* ---- Names: what a parent typed for this child (Parent area), else an item in My world on this device, else a plain word.
   Looked up only when a sentence is shown or spoken. Only the typed names are saved, in the child's ptNames
   (the field keeps its first name, so older saves and backups still read). ---- */
const WORLD_CALL_MAX=30;
/* says: the sentence of a My world item on that page that tells who it is (not "my teacher's room") */
const WORLD_CALL_FIELDS=[
 {key:'teacher',label:'Teacher',dflt:'teacher',page:'school',says:/\bmy\s+(class\s+)?teacher\b(?!['’])/i},
 {key:'musicTeacher',label:'Music teacher',dflt:'teacher',page:'activities',says:/\b(music|piano)\s+teacher\b(?!['’])/i},
 {key:'mom',label:'What they call Mom',dflt:'Mom',page:'family',says:/\bmy (mom|mommy|mum|mother)\b(?!['’])/i},
 {key:'dad',label:'What they call Dad',dflt:'Dad',page:'family',says:/\bmy (dad|daddy|father)\b(?!['’])/i}
];
const worldCleanCall=v=>typeof v==='string'?v.replace(/\s+/g,' ').trim().slice(0,WORLD_CALL_MAX).trim():'';
/* Facts for the date cards, kept with the names (ptNames) but never filled into a sentence by {…} */
const WORLD_INFO_FIELDS=[
 {key:'birthday',label:'Birthday',type:'date',clean:worldCleanBirthday,needs:'a date written YYYY-MM-DD'},
 {key:'schoolStart',label:'School starts at',hint:'Type a time like 8:00.',clean:worldCleanTime,needs:'a time like 8:00'},
 {key:'busTime',label:'Bus comes at',hint:'Type a time like 7:15.',clean:worldCleanTime,needs:'a time like 7:15'}
];
const WORLD_NAME_FIELDS=WORLD_CALL_FIELDS.concat(WORLD_INFO_FIELDS);
const worldCleanField=(f,v)=>(f.clean||worldCleanCall)(v);
const worldNoCalls=()=>Object.fromEntries(WORLD_NAME_FIELDS.map(f=>[f.key,'']));
function normCallNames(k){
 const n=normObj(k.ptNames);
 k.ptNames=Object.fromEntries(WORLD_NAME_FIELDS.map(f=>[f.key,worldCleanField(f,n[f.key])]));
 // general: page -> 1 or 0 where the parent chose to show or hide the built-in words
 const g=normObj(k.general);
 k.general=Object.fromEntries(WORLD_PAGES.filter(p=>g[p.id]===0||g[p.id]===1).map(p=>[p.id,g[p.id]]));
 // sayHidden: page -> 1 where the parent hid "Things I can say" for this child (shown unless listed)
 const h=normObj(k.sayHidden);
 k.sayHidden=Object.fromEntries(WORLD_PAGES.filter(p=>p.say.length&&h[p.id]).map(p=>[p.id,1]));
}
/* The name of this child's added item whose sentence says who it is; one made only for this child wins */
function worldOwnCall(page,says,k){
 const me=(k&&k.wid)||'';
 const l=WPH.filter(p=>p.page===page&&!p.w&&(!p.only||p.only===me)&&says.test(p.sentence)).sort(worldByOrder);
 const it=l.find(p=>p.only)||l[0];
 return it?it.name:'';
}
/* The name in use for one field and one child, and where it came from */
function worldCall(f,k){
 const typed=worldCleanCall(k.ptNames&&k.ptNames[f.key]);
 if(typed)return {value:typed,from:'typed here'};
 const item=worldOwnCall(f.page,f.says,k);
 return item?{value:item,from:`from My world: ${item}`}:{value:f.dflt,from:'default'};
}
/* Fills {childName}, {teacher}, {musicTeacher}, {mom} and {dad} for one child, only for showing or speaking */
function worldFill(text,k){
 const names=Object.assign({childName:k.name},Object.fromEntries(WORLD_CALL_FIELDS.map(f=>[f.key,worldCall(f,k).value])));
 return text.replace(/\{(childName|teacher|musicTeacher|mom|dad)\}/g,(m,key,at)=>at?names[key]:names[key].charAt(0).toUpperCase()+names[key].slice(1));
}

/* ---- Parent area -> My world photos -> Names, for each child ---- */
const worldUsedText=(f,k)=>{const n=worldCall(f,k);return `Used now: ${n.value} (${n.from})`;};
const worldInfoText=(f,k)=>{const v=k.ptNames&&k.ptNames[f.key];return v?`Saved: ${v}`:`Not set.${f.hint?' '+f.hint:''}`;};
const worldFieldNote=(f,k)=>f.clean?worldInfoText(f,k):worldUsedText(f,k);
function worldCallsHtml(){
 return `<div class="panel"><h3>Names, times and birthday</h3>
 <p class="note">Type a name to use it in My world sentences. Leave a box empty to use the name from your added items, or else the plain word. Birthday and times are used by the Today and birthday cards. Everything typed here is saved on this device and is part of the backup file.</p>
 ${SAVE_LOCK?'<p class="warn-note" role="alert">Names cannot be saved until the save problem is resolved.</p>':''}
 ${P.kids.map((k,i)=>`<h4><span aria-hidden="true">${esc(k.av)}</span> ${esc(k.name)}</h4>${WORLD_NAME_FIELDS.map(f=>`<p><label for="wcall-${i}-${f.key}"><b>${esc(f.label)}</b></label><br><input class="nm" type="${f.type||'text'}" id="wcall-${i}-${f.key}" data-wcall="${f.key}" data-i="${i}" maxlength="${WORLD_CALL_MAX}" autocomplete="off" value="${esc((k.ptNames&&k.ptNames[f.key])||'')}" aria-describedby="wcallu-${i}-${f.key}"><br><span class="note" id="wcallu-${i}-${f.key}">${esc(worldFieldNote(f,k))}</span></p>`).join('')}<fieldset class="wd-shows"><legend>Show Things I can say for ${esc(k.name)}</legend>${WORLD_PAGES.filter(p=>p.say.length).map(p=>`<label><input type="checkbox" data-wsay="${p.id}" data-i="${i}" ${k.sayHidden&&k.sayHidden[p.id]?'':'checked'}> ${p.name}</label>`).join('')}</fieldset><fieldset class="wd-shows"><legend>Show general words for ${esc(k.name)} (off when you have added your own items)</legend>${WORLD_PAGES.filter(p=>!worldKeepsWords(p)).map(p=>`<label><input type="checkbox" data-wgen="${p.id}" data-i="${i}" ${worldGeneralOn(p.id,k)?'checked':''}> ${p.name}</label>`).join('')}</fieldset>`).join('')}</div>`;
}
document.addEventListener('change',e=>{
 const t=e.target,page=t&&t.dataset&&t.dataset.wsay,k=page&&P.kids[+t.dataset.i];
 if(!k||!U.parentUnlocked)return;
 k.sayHidden=Object.assign({},k.sayHidden);
 if(t.checked)delete k.sayHidden[page];else k.sayHidden[page]=1;
 save();
});
document.addEventListener('change',e=>{
 const t=e.target,page=t&&t.dataset&&t.dataset.wgen,k=page&&P.kids[+t.dataset.i];
 if(!k||!U.parentUnlocked)return;
 k.general=Object.assign({},k.general,{[page]:t.checked?1:0});
 save();
});
/* Saved as it is typed, without redrawing the page, so the cursor stays in the box */
document.addEventListener('input',e=>{
 const t=e.target,key=t&&t.dataset&&t.dataset.wcall,f=key&&WORLD_NAME_FIELDS.find(x=>x.key===key);
 if(!f||!U.parentUnlocked)return;
 const i=+t.dataset.i,k=P.kids[i];
 if(!k)return;
 k.ptNames=Object.assign(worldNoCalls(),k.ptNames,{[key]:worldCleanField(f,t.value)});
 save();
 // Untouched "Edit all as text" follows the names
 if(WTXT&&WTXT.text===WTXT.gen){worldTextFill();const box=$('#wpText');if(box)box.value=WTXT.text;}
 const used=$(`#wcallu-${i}-${key}`);
 if(used)used.textContent=worldFieldNote(f,k);
});

/* ---- Parent photos: stored in IndexedDB on this device only ----
   A record is either a photo for a built-in word (w is the word) or a new item (w is '', with a name).
   A new item may have no photo (data is ''), and may have an emoji (e) and a parent's note.
   only is '' (both children) or one child's wid. */
const WORLD_DB=['readtogether.world','photos'];
const WORLD_EXTRA_MAX=40,WORLD_NAME_MAX=40,WORLD_SENT_MAX=140,WORLD_EMOJI_MAX=8,WORLD_NOTE_MAX=500;
const WORLD_ORDER_MAX=9999;
/* The order of added items on a page: the parent's order first, the rest as they were added (ids start with a time) */
const worldByOrder=(a,b)=>(a.order??WORLD_ORDER_MAX+1)-(b.order??WORLD_ORDER_MAX+1)||(a.id<b.id?-1:a.id>b.id?1:0);
const WORLD_KID_ID=/^k[a-z0-9]{1,24}$/,WORLD_EXTRA_ID=/^wx-[a-z0-9]{1,24}$/;
let WPH=[];
const worldPhotoId=(page,w,only)=>`wp-${page}-${w}${only?'-'+only:''}`;
/* A name with a capital letter, or already starting with "the" or "my", is said as typed */
const worldNoun=n=>/^(the|a|an|my)\s/i.test(n)||n.charAt(0)!==n.charAt(0).toLowerCase()?n:'the '+n;
/* Up to 8 characters, counted as whole code points; anything longer is not an emoji */
const worldEmoji=v=>typeof v==='string'&&[...v.trim()].length<=WORLD_EMOJI_MAX?v.trim():'';
function normWorldPhotos(list){
 const seen=new Set(),count={},out=[];
 for(const raw of Array.isArray(list)?list:[]){
  const x=normObj(raw),page=WORLD_PAGES.find(p=>p.id===x.page);
  const data=x.data===undefined?'':x.data;
  if(!page||typeof data!=='string'||(data&&(data.length>OWN_DATA_MAX||!OWN_DATA.test(data))))continue;
  const only=typeof x.only==='string'&&WORLD_KID_ID.test(x.only)?x.only:'';
  if(x.only&&!only)continue;
  let it;
  if(x.w){
   if(!data||!page.words.some(b=>b.w===x.w))continue;
   it={id:worldPhotoId(page.id,x.w,only),page:page.id,w:x.w,name:'',sentence:'',data,only};
  }else{
   const name=shortStr(x.name,WORLD_NAME_MAX).trim();
   if(!WORLD_EXTRA_ID.test(x.id)||!name||(count[page.id]||0)>=WORLD_EXTRA_MAX)continue;
   // Records saved before src existed: an imported id ends in a time and a 4-digit counter
   const src=x.src==='import'||x.src==='added'?x.src:/^wx-[a-z0-9]{8}\d{4}$/.test(x.id)?'import':'added';
   it={id:x.id,page:page.id,w:'',name,sentence:shortStr(x.sentence,WORLD_SENT_MAX).trim(),data,only,e:worldEmoji(x.e),note:shortStr(x.note,WORLD_NOTE_MAX),src};
   // days and time are only there when the item has them
   const days=worldReadDays(x.days),time=worldCleanTime(x.time);
   if(days&&days.length)it.days=days;
   if(time)it.time=time;
   // order is only there once a parent has moved something on the page
   if(Number.isInteger(x.order)&&x.order>=0&&x.order<=WORLD_ORDER_MAX)it.order=x.order;
  }
  if(seen.has(it.id))continue;
  seen.add(it.id);out.push(it);
  if(!it.w)count[page.id]=(count[page.id]||0)+1;
 }
 return out;
}
const worldRequest=(mode,run)=>ownRequest(mode,run,...WORLD_DB);
const worldLoad=()=>worldRequest('readonly',st=>st.getAll()).then(normWorldPhotos);
/* Saves one record and keeps the list in step. Returns false, with a message, when it cannot. */
async function worldStore(it){
 try{await worldRequest('readwrite',st=>st.put(it));}catch(e){toast(it.data?'This browser could not store the photo.':'This browser could not store that.',true);return false;}
 const at=WPH.findIndex(x=>x.id===it.id);
 if(at<0)WPH.push(it);else WPH[at]=it;
 return true;
}
async function worldRead(file){
 try{return await ownResize(file);}catch(e){toast('That picture could not be read. Try a PNG or JPEG.',true);return '';}
}
/* A child's id is made the first time a photo is kept only for them */
function worldKidId(k){
 if(!k.wid){
  let id;
  do id='k'+Date.now().toString(36)+Math.floor(Math.random()*1000);while(P.kids.some(c=>c.wid===id));
  k.wid=id;save();
 }
 return k.wid;
}
const worldScope=()=>U.wpOnly&&hasKid()?worldKidId(kid()):'';
async function worldSetPhoto(page,w,file){
 const data=await worldRead(file);
 if(!data)return;
 const only=worldScope(),[it]=normWorldPhotos([{page,w,data,only}]);
 if(!it){toast('That picture is too big. Try another one.',true);return;}
 if(await worldStore(it)){go();toast(`Photo saved for ${w}.`);}
}
const worldExtras=page=>WPH.filter(x=>x.page===page&&!x.w).sort(worldByOrder);
async function worldAddItem(){
 const file=$('#wpFile')&&$('#wpFile').files&&$('#wpFile').files[0];
 const page=worldPage(U.wpPage).id,name=($('#wpName').value||'').trim(),sentence=($('#wpSent').value||'').trim();
 if(!file||!name){toast('Choose a photo and type a word or name.',true);return;}
 if(worldExtras(page).length>=WORLD_EXTRA_MAX){toast(`That is the most you can add to this page (${WORLD_EXTRA_MAX}).`,true);return;}
 const data=await worldRead(file);
 if(!data)return;
 const [it]=normWorldPhotos([{id:'wx-'+Date.now().toString(36)+Math.floor(Math.random()*1000),page,w:'',name,sentence,data,only:worldScope(),src:'added'}]);
 if(!it){toast('That picture is too big. Try another one.',true);return;}
 if(await worldStore(it)){go();toast(`${it.name} was added.`);}
}
function worldDeletePhoto(id){
 const it=WPH.find(x=>x.id===id);if(!it)return;
 openConfirm({title:it.w?`Delete the photo for ${it.w}?`:`Delete ${it.name}?`,message:it.w?'The picture symbol is shown again.':'It leaves the page.',confirmLabel:'Delete',danger:true,onConfirm:async()=>{
  try{await worldRequest('readwrite',st=>st.delete(id));}catch(e){toast('This browser could not delete the photo.',true);return;}
  WPH=WPH.filter(x=>x.id!==id);worldChanged();
  worldUndoBar(it);
 }});
}
async function restoreWorldPhotos(list){
 let failed=0;
 for(const it of list){
  const isNew=!WPH.some(x=>x.id===it.id);
  if(isNew&&!it.w&&worldExtras(it.page).length>=WORLD_EXTRA_MAX){failed++;continue;}
  // A backup made without pictures must not wipe a photo that is already here
  const old=WPH.find(x=>x.id===it.id),rec=!it.data&&old&&old.data?Object.assign({},it,{data:old.data}):it;
  try{await worldRequest('readwrite',st=>st.put(rec));}catch(e){failed++;continue;}
  const at=WPH.findIndex(x=>x.id===rec.id);
  if(at<0)WPH.push(rec);else WPH[at]=rec;
 }
 go();
 if(failed)toast(`${failed} of your photos could not be restored.`,true);
}
function worldScopeLabel(only){
 if(!only)return 'Both children';
 const c=P.kids.find(k=>k.wid===only);
 return c?`Only ${c.name}`:'Only a removed child';
}
/* An item made only for a child who is not on this device (removed, or whose id was lost before version 21) */
const worldOrphan=p=>!!p.only&&!P.kids.some(k=>k.wid===p.only);

/* ---- Items that point to a child who is not here ----
   Re-pointed to a child, or to both, by writing each record again. A photo for a built-in word has the child in its
   id, so it is written under its new id and the old one is removed; if that child already has a photo for the word,
   the old one is left as it is. Returns how many moved. */
async function worldRepoint(list,only){
 let n=0;
 for(const p of list){
  const rec=Object.assign({},p,{only});
  if(p.w){
   rec.id=worldPhotoId(p.page,p.w,only);
   if(WPH.some(x=>x.id===rec.id))continue;
   if(!await worldStore(rec))continue;
   try{await worldRequest('readwrite',st=>st.delete(p.id));WPH=WPH.filter(x=>x.id!==p.id);}catch(e){}
  }else if(!await worldStore(rec))continue;
  n++;
 }
 return n;
}
/* The orphans, grouped by the id they point to, with the name that id had on this device when that is known */
function worldOrphanGroups(){
 const groups=new Map();
 for(const p of WPH.filter(worldOrphan)){
  if(!groups.has(p.only))groups.set(p.only,[]);
  groups.get(p.only).push(p);
 }
 const known=knownKidIds();
 return [...groups].map(([wid,items])=>({wid,items,was:known.get(wid)||''}));
}
/* After the items load: a group whose old id is known to belong to a name that one child here has goes back to that child */
async function worldRepairOrphans(){
 for(const g of worldOrphanGroups()){
  if(!g.was)continue;
  const to=P.kids.filter(k=>kidKey(k.name)===kidKey(g.was));
  if(to.length!==1)continue;
  const n=await worldRepoint(g.items,to[0].wid);
  if(n)KID_REPAIRS.push(`${n} My world item${n===1?' was':'s were'} made for ${g.was} with an id from an earlier save, and now show for ${to[0].name} again.`);
 }
}
/* The parent chose who a group of orphans is for */
async function worldGiveOrphans(wid,to){
 const list=WPH.filter(p=>p.only===wid&&worldOrphan(p));
 if(!list.length||to==='')return;
 const only=to==='all'?'':worldKidId(P.kids[+to]);
 const n=await worldRepoint(list,only);
 worldChanged();
 const left=list.length-n;
 toast(`${n} item${n===1?'':'s'} now for ${to==='all'?'both children':P.kids[+to].name}.${left?` ${left} photo${left===1?'':'s'} left as they are: that child already has one for the same word.`:''}`,!!left);
}
function worldOrphansHtml(){
 const groups=worldOrphanGroups(),notes=KID_REPAIRS;
 if(!groups.length&&!notes.length)return '';
 const sel=i=>`<select class="nm" id="wpOrph${i}"><option value="">Choose…</option><option value="all">Both children</option>${P.kids.map((k,at)=>`<option value="${at}">Only ${esc(k.name)}</option>`).join('')}</select>`;
 return `<div class="panel" role="status"><h3>Check: who items are for</h3>
  ${notes.map(t=>`<p class="note">✅ ${esc(t)}</p>`).join('')}
  ${groups.map((g,i)=>`<div class="warn-note"><p style="margin:0"><b>⚠️ ${g.items.length} item${g.items.length===1?' is':'s are'} for a child who is not on this device${g.was?` (it was called ${esc(g.was)})`:''}.</b> No child sees ${g.items.length===1?'it':'them'} now: ${esc(g.items.slice(0,6).map(p=>p.name||p.w).join(', '))}${g.items.length>6?', …':''}.</p>
   <p style="margin:6px 0 0"><label for="wpOrph${i}">Give ${g.items.length===1?'it':'these'} to</label><br>${sel(i)} <button type="button" class="go" data-a="wporph" data-v="${g.wid}" data-n="${i}">Give</button></p>
   <p class="note" style="margin:6px 0 0">Or import your details file again: items it names are matched by page and word and given to the child it says.</p></div>`).join('')}</div>`;
}

/* ---- "My world details": a JSON file the parent keeps on their own device ----
   Version 2 (written by Export and by Edit all as text): items under "shared" are for every child; under
   "children", each child's name holds that child's items and names. Version 1 (one list of items,
   each with a "for") is still read, and can still be exported for older copies of the app. No photos. */
const WORLD_DETAILS_TYPE='read-together-my-world';
const WORLD_DETAILS_MAX=500,WORLD_DETAILS_CHARS=1000000;
let WIMP=null; // the import being previewed
const worldKey=s=>s.trim().toLowerCase();
const worldDefaultSentence=w=>`This is ${w}.`;
/* A child's key in a version 2 file: the name, made different when two children share one */
function worldChildKey(k){
 const same=P.kids.filter(c=>kidKey(c.name)===kidKey(k.name));
 return same.length>1?`${k.name} (${same.indexOf(k)+1})`:k.name;
}
/* The "for" text of an item. '' when it cannot be written without widening who sees it. */
function worldForName(only){
 if(!only)return 'all';
 const c=P.kids.find(k=>k.wid===only);
 return c&&worldKey(c.name)!=='all'?c.name:'';
}
/* One added item as a version 1 file writes it */
function worldDetailItem(p,who){
 const o={id:p.id,page:p.page,word:p.name,sentence:p.sentence||worldDefaultSentence(p.name)};
 if(p.e)o.emoji=p.e;
 if(p.days)o.days=p.days.slice();
 if(p.time)o.time=p.time;
 o.for=who;
 if(p.note)o.note=p.note;
 return o;
}
/* One added item as a version 2 file writes it: the page and the child are where it sits */
function worldDetailItem2(p){
 const o={id:p.id,word:p.name,sentence:p.sentence||worldDefaultSentence(p.name)};
 if(p.e)o.emoji=p.e;
 if(p.days)o.days=p.days.slice();
 if(p.time)o.time=p.time;
 if(p.note)o.note=p.note;
 return o;
}
const worldNoPages=()=>Object.fromEntries(WORLD_PAGES.map(p=>[p.id,[]]));
/* {file, left: items left out (made for a child who is not here), count: items written} */
function worldDetailsV1(){
 const items=[];
 let left=0;
 for(const page of WORLD_PAGES){
  for(const p of worldExtras(page.id)){
   const who=worldForName(p.only);
   if(who)items.push(worldDetailItem(p,who));else left++;
  }
 }
 return {file:{type:WORLD_DETAILS_TYPE,version:1,items},left,count:items.length};
}
function worldDetails(){
 const shared=worldNoPages(),children={};
 let left=0,count=0;
 for(const k of P.kids)children[worldChildKey(k)]=Object.assign({names:Object.fromEntries(WORLD_NAME_FIELDS.map(f=>[f.key,(k.ptNames&&k.ptNames[f.key])||'']))},worldNoPages());
 for(const page of WORLD_PAGES){
  for(const p of worldExtras(page.id)){
   const c=p.only&&P.kids.find(k=>k.wid===p.only);
   if(p.only&&!c){left++;continue;}
   (c?children[worldChildKey(c)]:shared)[page.id].push(worldDetailItem2(p));count++;
  }
 }
 const names=P.kids.some(k=>WORLD_NAME_FIELDS.some(f=>k.ptNames&&k.ptNames[f.key]));
 return {file:{type:WORLD_DETAILS_TYPE,version:2,shared,children},left,count,names};
}
function worldDetailsMsg(text){
 U.wdiMsg=text;
 const m=$('#wdiMsg');if(m)m.textContent=text;
}
function worldExportDetails(v1){
 const {file,left,count,names}=v1?worldDetailsV1():worldDetails();
 const note=left?` ${left} left out: made for a child who is no longer here.`:'';
 if(!count&&!names){worldDetailsMsg('There are no added items to export yet.'+note);return;}
 const name=`my-world-details-${todayStr()}${v1?'-v1':''}.json`;
 downloadText(name,JSON.stringify(file,null,2));
 worldDetailsMsg(`Downloaded ${name} (version ${file.version}) with ${count} item(s).${note} Keep it on your own device.`);
}
/* One entry of the file: {item} or {err} */
function worldParseItem(raw){
 const x=normObj(raw),text=v=>v===undefined||v===null?'':typeof v==='string'?v.trim():null;
 const page=WORLD_PAGES.find(p=>p.id===x.page),word=text(x.word),sentence=text(x.sentence),e=text(x.emoji),who=text(x.for);
 if(!page)return {err:`page must be one of ${WORLD_PAGES.map(p=>p.id).join(', ')}`};
 if(!word||word.length>WORLD_NAME_MAX)return {err:`word must be 1 to ${WORLD_NAME_MAX} characters`};
 if(sentence===null||sentence.length>WORLD_SENT_MAX)return {err:`sentence must be text of up to ${WORLD_SENT_MAX} characters`};
 if(e===null||[...e].length>WORLD_EMOJI_MAX)return {err:`emoji must be up to ${WORLD_EMOJI_MAX} characters`};
 if(who===null)return {err:'for must be "all" or a child\'s name'};
 const days=x.days===undefined||x.days===null?[]:worldReadDays(x.days),time=text(x.time);
 if(!days)return {err:'days must be a list such as ["Mon", "Thu"]'};
 if(time===null||(time&&!worldCleanTime(time)))return {err:'time must be like "3:00"'};
 const id=typeof x.id==='string'&&WORLD_EXTRA_ID.test(x.id)?x.id:'';
 const item={id,page:page.id,word,sentence,e,who:who||'all',hasWho:!!who,note:shortStr(x.note,WORLD_NOTE_MAX)};
 if(days.length)item.days=days;
 if(time)item.time=time;
 return {item};
}
/* The iPad keyboard types curly quotes. Single ones are always made straight; double ones only when the
   text does not read as it stands, so quotes inside a sentence are left alone. Lines do not move. */
function worldStraightQuotes(raw){
 const s=String(raw).replace(/^\uFEFF/,'').replace(/[\u2018\u2019\u201A\u201B\u2032]/g,"'");
 try{JSON.parse(s);return s;}catch(e){}
 return s.replace(/[\u201C\u201D\u201E\u201F\u2033]/g,'"');
}
/* The line of the first JSON mistake. Browsers do not all say where it is (Safari does not). */
function worldJsonErrorLine(s){
 let i=0;
 const fail=()=>{throw i;};
 const token=re=>{re.lastIndex=i;const m=re.exec(s);if(m)i=re.lastIndex;return !!m;};
 const space=()=>token(/\s*/y);
 const string=()=>token(/"(?:[^"\\\u0000-\u001f]|\\(?:["\\\/bfnrt]|u[0-9a-fA-F]{4}))*"/y);
 const value=depth=>{
  space();
  const c=s[i];
  if((c==='{'||c==='[')&&depth<20){
   const end=c==='{'?'}':']';
   i++;space();
   if(s[i]===end){i++;return;}
   for(;;){
    if(c==='{'){space();if(!string())fail();space();if(s[i]!==':')fail();i++;}
    value(depth+1);space();
    if(s[i]===','){i++;continue;}
    if(s[i]!==end)fail();
    i++;return;
   }
  }
  if(!string()&&!token(/true|false|null|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y))fail();
 };
 try{value(0);space();if(i<s.length)fail();return 0;}catch(at){return s.slice(0,at).split('\n').length;}
}
const worldIsObj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
/* Version 2: {shared:{page:[items]}, children:{name:{names:{...}, page:[items]}}} -> the same items as version 1
   (each with the child's name as its "for"), plus names: [{who, names:{key:value}}] */
function worldParseV2(j,fail){
 if(j.shared!==undefined&&!worldIsObj(j.shared))return fail('"shared" must hold the pages, like "shared": { "school": [ ... ] }.');
 if(j.children!==undefined&&!worldIsObj(j.children))return fail('"children" must hold each child\'s name, like "children": { "Name": { ... } }.');
 const items=[],bad=[],names=[],pageIds=WORLD_PAGES.map(p=>p.id).join(', ');
 const pages=(obj,where,who)=>{
  for(const [key,list] of Object.entries(obj)){
   if(key==='names')continue;
   const page=WORLD_PAGES.find(p=>p.id===key);
   if(!page){bad.push(`${where}: "${key}" is not a page. Use ${pageIds}${who==='all'?'':', or names'}.`);continue;}
   if(!Array.isArray(list)){bad.push(`${where}, ${page.name}: must be a list in [ ].`);continue;}
   list.forEach((raw,i)=>{
    const r=worldParseItem(Object.assign({},normObj(raw),{page:page.id,for:who}));
    if(r.err)bad.push(`${where}, ${page.name}, item ${i+1}: ${r.err}.`);else items.push(r.item);
   });
  }
 };
 if(j.shared){
  if(j.shared.names!==undefined)bad.push('shared: names go under a child, in "children".');
  pages(j.shared,'shared','all');
 }
 for(const [key,c] of Object.entries(j.children||{})){
  const who=key.replace(/\s+/g,' ').trim(),where=`children "${key}"`;
  if(!who){bad.push('children: a child\'s name is empty.');continue;}
  if(!worldIsObj(c)){bad.push(`${where}: must hold that child's pages in { }.`);continue;}
  pages(c,where,who);
  if(c.names===undefined)continue;
  if(!worldIsObj(c.names)){bad.push(`${where}, names: must be in { }.`);continue;}
  const set={};
  for(const [f,v] of Object.entries(c.names)){
   const field=WORLD_NAME_FIELDS.find(x=>x.key===f);
   if(!field){bad.push(`${where}, names: "${f}" is not a name. Use ${WORLD_NAME_FIELDS.map(x=>x.key).join(', ')}.`);continue;}
   if(typeof v!=='string'||v.replace(/\s+/g,' ').trim().length>WORLD_CALL_MAX){bad.push(`${where}, names, ${f}: must be text of up to ${WORLD_CALL_MAX} characters.`);continue;}
   // An empty name leaves the one on this device as it is
   if(!v.trim())continue;
   const clean=worldCleanField(field,v);
   if(clean)set[f]=clean;else bad.push(`${where}, names, ${f}: must be ${field.needs}.`);
  }
  if(Object.keys(set).length)names.push({who,names:set});
 }
 return {items,bad,names};
}
/* opts.empty: a file with no items is allowed (the text editor, where every item was removed) */
function worldParseDetails(raw,opts){
 const fail=err=>({ok:false,err});
 const s=worldStraightQuotes(raw);
 if(!s.trim())return fail('Choose a file or paste the details first.');
 if(s.length>WORLD_DETAILS_CHARS)return fail('That file is too big to be a My world details file.');
 let j;
 try{j=JSON.parse(s);}catch(e){
  const line=worldJsonErrorLine(s);
  return fail(`That could not be read as JSON.${line?` Look at line ${line}, or just above it.`:''} Check for a missing comma or quote.`);
 }
 if(!j||typeof j!=='object'||j.type!==WORLD_DETAILS_TYPE)return fail('That is not a My world details file.');
 if(j.version===2){
  const r=worldParseV2(j,fail);
  if(r.ok===false)return r;
  if(!r.items.length&&!r.names.length&&!r.bad.length&&!(opts&&opts.empty))return fail('There are no items or names in that file.');
  if(r.items.length>WORLD_DETAILS_MAX)return fail(`That file has more than ${WORLD_DETAILS_MAX} items.`);
  return {ok:true,version:2,items:r.items,bad:r.bad,names:r.names};
 }
 if(j.version!==1)return fail('This app reads version 1 and version 2 of My world details only.');
 if(!Array.isArray(j.items)||(!j.items.length&&!(opts&&opts.empty)))return fail('There are no items in that file.');
 if(j.items.length>WORLD_DETAILS_MAX)return fail(`That file has more than ${WORLD_DETAILS_MAX} items.`);
 const items=[],bad=[];
 j.items.forEach((x,i)=>{const r=worldParseItem(x);if(r.err)bad.push(`Item ${i+1}: ${r.err}.`);else items.push(r.item);});
 return {ok:true,version:1,items,bad,names:[]};
}
/* 'all', the position of a child, or '' when the parent still has to choose */
function worldTarget(who,choices){
 const key=worldKey(who);
 if(key==='all')return 'all';
 const found=P.kids.map((k,i)=>[k,String(i)]).filter(([k])=>worldKey(k.name)===key);
 if(found.length===1)return found[0][1];
 // Two children with one name are written as "Name (1)" and "Name (2)"
 const keyed=P.kids.map((k,i)=>[k,String(i)]).filter(([k])=>worldKey(worldChildKey(k))===key);
 return keyed.length===1?keyed[0][1]:choices.get(key)||'';
}
/* Like worldTarget, but an item whose "for" has not changed keeps its child, even if two share a name */
function worldResolve(x,old,choices){
 if(old){
  const name=worldForName(old.only);
  if(name&&worldKey(x.who)===worldKey(name))return old.only?String(P.kids.findIndex(k=>k.wid===old.only)):'all';
 }
 return worldTarget(x.who,choices);
}
/* What "Add these" would do. Changes nothing. An id that is known here updates that item;
   any other entry is matched by page, word and child. When that child has no such item, an item with the same
   page and word that points to a child who is not here, or (for an imported item shared by both) that an earlier
   import made for both, is taken and given to the child the file names. A shared copy an earlier import left
   behind, without a photo, is removed (drop) when the file has that word only for children. */
function worldPlan(items,choices){
 const add=[],update=[],over=[],wait=[],drop=[],used=new Set(),count={},byId=new Map();
 const total=page=>count[page]===undefined?(count[page]=worldExtras(page).length):count[page];
 // Ids first, so a renamed item is not taken by another entry's word
 for(const x of items){
  const old=x.id&&WPH.find(p=>!p.w&&p.id===x.id&&!used.has(p.id));
  if(old){used.add(old.id);byId.set(x,old);}
 }
 const same=(p,x)=>!p.w&&!used.has(p.id)&&p.page===x.page&&worldKey(p.name)===worldKey(x.word);
 const sharedToo=x=>items.some(y=>y!==x&&y.page===x.page&&worldKey(y.word)===worldKey(x.word)&&worldTarget(y.who,choices)==='all');
 for(const x of items){
  const mine=byId.get(x);
  // A file that says nothing about "for" never widens who sees an item
  const keep=mine&&!x.hasWho&&worldForName(mine.only);
  const to=worldResolve(keep?Object.assign({},x,{who:keep}):x,mine,choices);
  if(!to){wait.push({x,to});continue;}
  if(mine){
   if(mine.page!==x.page){
    if(total(x.page)>=WORLD_EXTRA_MAX){over.push({x,to});continue;}
    count[x.page]++;count[mine.page]=total(mine.page)-1;
   }
   update.push({x,to,old:mine,byId:true});continue;
  }
  const only=to==='all'?'':P.kids[+to].wid||'new';
  let old=WPH.find(p=>same(p,x)&&p.only===only),scope='';
  if(!old){old=WPH.find(p=>same(p,x)&&worldOrphan(p));scope='orphan';}
  const stale=p=>same(p,x)&&!p.only&&p.src==='import';
  if(!old&&to!=='all'&&!sharedToo(x)){old=WPH.find(stale);scope='narrow';}
  if(old){
   used.add(old.id);update.push({x,to,old,scope});
   const left=to!=='all'&&scope!=='narrow'&&!sharedToo(x)&&WPH.find(p=>stale(p)&&!p.data);
   if(left){used.add(left.id);drop.push({x,to:'all',old:left,for:to});count[left.page]=total(left.page)-1;}
   continue;
  }
  // The same item twice in one file is one item: the later text wins
  const twin=add.concat(update,over).find(a=>a.to===to&&a.x.page===x.page&&worldKey(a.x.word)===worldKey(x.word));
  if(twin){twin.x=Object.assign({},twin.x,{sentence:x.sentence||twin.x.sentence,e:x.e||twin.x.e,note:x.note||twin.x.note,days:x.days||twin.x.days,time:x.time||twin.x.time});continue;}
  if(total(x.page)>=WORLD_EXTRA_MAX){over.push({x,to});continue;}
  count[x.page]++;add.push({x,to});
 }
 return {add,update,over,wait,drop};
}
/* What the names in a version 2 file would change: [{k, i, rows:[{f, from, to}]}], and the names still waiting for a child.
   "all" (chosen for a name that matches no child) gives the names to every child. */
function worldNamesPlan(names,choices){
 const per=new Map(),wait=[];
 for(const n of names){
  const to=worldTarget(n.who,choices);
  if(!to){wait.push(n);continue;}
  for(const i of to==='all'?P.kids.map((_,i)=>i):[+to]){
   const set=per.get(i)||{};
   per.set(i,Object.assign(set,n.names));
  }
 }
 const kids=[...per].sort((a,b)=>a[0]-b[0]).map(([i,set])=>{
  const k=P.kids[i];
  const rows=WORLD_NAME_FIELDS.filter(f=>set[f.key]!==undefined).map(f=>({f,from:(k.ptNames&&k.ptNames[f.key])||'',to:set[f.key]}));
  return {k,i,rows,change:rows.filter(r=>r.from!==r.to)};
 });
 return {kids,wait};
}
const worldNewSentence=(x,old,byId)=>x.sentence||(old&&old.sentence)||worldDefaultSentence(old&&!byId?old.name:x.word);
/* Who an item will be for, for the preview */
const worldToLabel=to=>to===''?'child not chosen yet':to==='all'?'both children':`only ${P.kids[+to].name}`;
function worldPlanHtml(){
 const plan=worldPlan(WIMP.items,WIMP.choices),np=worldNamesPlan(WIMP.names,WIMP.choices);
 const onlyOf=to=>to==='all'?'':P.kids[+to].wid||'new';
 const was=r=>r.scope==='orphan'?'a child who is not on this device':r.scope==='narrow'?'both children':r.byId&&(r.old.only||'')!==onlyOf(r.to)?(r.old.only?worldScopeLabel(r.old.only).replace(/^Only /,'only '):'both children'):'';
 const state=(r,base)=>was(r)?`${base}: it was for ${esc(was(r))}`:base;
 const row=(r,label)=>`<li><span aria-hidden="true">${esc(r.x.e||(r.old&&r.old.e)||'🖼️')}</span> <b>${esc(r.x.word)}</b> · ${esc(worldNewSentence(r.x,r.old,r.byId))} · <i>${label}</i></li>`;
 const rows=[[plan.add,()=>'new'],[plan.update,r=>state(r,'already there, will update')],[plan.drop,r=>`a copy from an earlier import, will be removed: the file has it only for ${esc(P.kids[+r.for].name)}`],[plan.over,()=>`over the limit of ${WORLD_EXTRA_MAX} on this page, will not be added`],[plan.wait,()=>'choose who this is for']];
 // One part for both children, one for each child, and one for names still to be chosen
 const groups=[['all','For both children']].concat(P.kids.map((k,i)=>[String(i),`Only ${k.name}`]),[['','Who is this for? Choose above']]);
 const parts=groups.map(([to,title])=>{
  const pages=WORLD_PAGES.map(p=>{
   const list=rows.map(([l,label])=>l.filter(r=>r.to===to&&r.x.page===p.id).map(r=>row(r,label(r))).join('')).join('');
   return list?`<p style="margin:6px 0 0">${p.icon} ${p.name}</p><ul>${list}</ul>`:'';
  }).join('');
  const nk=to!==''&&to!=='all'&&np.kids.find(n=>n.i===+to);
  const names=nk?`<p style="margin:6px 0 0">Names</p><ul>${nk.rows.map(r=>`<li>${esc(r.f.label)}: ${r.from===r.to?`<b>${esc(r.to)}</b> · <i>already set</i>`:`${r.from?`“${esc(r.from)}” → `:''}<b>${esc(r.to)}</b> · <i>${r.from?'will change':'new'}</i>`}</li>`).join('')}</ul>`:'';
  const waiting=to===''&&np.wait.length?`<p style="margin:6px 0 0">Names for ${np.wait.map(n=>`“${esc(n.who)}”`).join(', ')}</p>`:'';
  return pages||names||waiting?`<div class="wdi-group"><p style="margin:10px 0 0"><b>${esc(title)}</b></p>${pages}${names}${waiting}</div>`:'';
 }).join('');
 const nNames=np.kids.reduce((n,k)=>n+k.change.length,0);
 return `<p style="margin:0"><b>${plan.add.length}</b> to add · <b>${plan.update.length}</b> to update${plan.drop.length?` · <b>${plan.drop.length}</b> old shared cop${plan.drop.length===1?'y':'ies'} to remove`:''} · <b>${nNames}</b> name${nNames===1?'':'s'} to set · <b>${plan.over.length}</b> over the limit · <b>${WIMP.bad.length}</b> skipped</p>${parts}`+
  (WIMP.bad.length?`<p style="margin:10px 0 0"><b>Skipped</b></p><ul>${WIMP.bad.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:'');
}
function worldOpenImport(raw){
 const r=worldParseDetails(raw);
 if(!r.ok){WIMP=null;worldDetailsMsg(r.err);toast(r.err,true);return;}
 worldDetailsMsg('');
 const unknown=[];
 for(const x of r.items.concat(r.names)){
  if(!worldTarget(x.who,new Map())&&!unknown.some(n=>worldKey(n)===worldKey(x.who)))unknown.push(x.who);
 }
 WIMP={items:r.items,names:r.names,bad:r.bad,unknown,choices:new Map(),version:r.version};
 const ask=unknown.map((n,i)=>`<p><label for="wdiWho${i}">“${esc(n)}” does not match one child here. Who is this for?</label><br><select class="nm" id="wdiWho${i}" data-wdiname="${i}"><option value="">Choose…</option><option value="all">All children</option>${P.kids.map((k,at)=>`<option value="${at}">Only ${esc(k.name)}</option>`).join('')}</select></p>`).join('');
 showModal({
  title:'Preview My world details',
  bodyHtml:`<p class="note" style="margin:0">Version ${r.version} file.</p>${ask}<div class="preview-box" id="wdiPlan">${worldPlanHtml()}</div><p class="note" id="wdiNeed" role="alert"></p>`,
  buttonsHtml:'<button type="button" data-a="mclose">Cancel</button><button type="button" class="go" data-a="wdiadd">Add these</button>'
 });
}
let WORLD_NEW_N=0;
function worldNewId(){
 let id;
 do id='wx-'+Date.now().toString(36)+String(WORLD_NEW_N++%10000).padStart(4,'0');while(WPH.some(p=>p.id===id));
 return id;
}
const worldOnly=to=>to==='all'?'':worldKidId(P.kids[+to]);
/* Writes the names of a names plan; returns how many changed */
function worldApplyNames(np){
 let n=0;
 for(const {k,change} of np.kids){
  if(!change.length)continue;
  k.ptNames=Object.assign(worldNoCalls(),k.ptNames);
  for(const r of change){k.ptNames[r.f.key]=r.to;n++;}
 }
 if(n)save();
 return n;
}
async function worldApplyImport(){
 const imp=WIMP;if(!imp)return;
 const plan=worldPlan(imp.items,imp.choices),np=worldNamesPlan(imp.names,imp.choices);
 if(plan.wait.length||np.wait.length){const m=$('#wdiNeed');if(m)m.textContent='Choose who each name is for first.';return;}
 WIMP=null;closeModal();
 let added=0,updated=0,failed=0,dropped=0;
 for(const {old} of plan.drop){
  try{await worldRequest('readwrite',st=>st.delete(old.id));WPH=WPH.filter(p=>p.id!==old.id);dropped++;}catch(e){failed++;}
 }
 for(const {x,to,old,byId,scope} of plan.update){
  const rec=Object.assign({},old,{sentence:worldNewSentence(x,old,byId),e:x.e||old.e||'',note:x.note||old.note||'',days:x.days||old.days,time:x.time||old.time});
  if(byId)Object.assign(rec,{page:x.page,name:x.word,only:worldOnly(to)});
  else if(scope)rec.only=worldOnly(to);
  if(await worldSaveItem(old,rec))updated++;else failed++;
 }
 for(const {x,to} of plan.add){
  // A version 2 file keeps its ids on a device that does not have them, so export and import give the same file
  const id=imp.version===2&&x.id&&!WPH.some(p=>p.id===x.id)?x.id:worldNewId();
  const [it]=normWorldPhotos([{id,page:x.page,w:'',name:x.word,sentence:worldNewSentence(x),data:'',only:worldOnly(to),e:x.e,note:x.note,days:x.days,time:x.time,src:'import'}]);
  if(it&&await worldStore(it))added++;else failed++;
 }
 const names=worldApplyNames(np);
 U.wdi='';
 U.wdiMsg=`Added ${added}, updated ${updated}.${dropped?` ${dropped} old shared cop${dropped===1?'y':'ies'} removed.`:''}${names?` ${names} name${names===1?'':'s'} set.`:''}${plan.over.length?` ${plan.over.length} over the limit were not added.`:''}${failed?` ${failed} could not be stored.`:''}`;
 worldChanged();
 toast(U.wdiMsg,!!failed);
}

/* ---- Editing added items ---- */
/* The list, a card, a set or a question may show the old item */
function worldChanged(){
 WW.find=null;WW.card='';
 // Text that has not been typed in follows the list
 if(WTXT&&WTXT.text===WTXT.gen)worldTextFill();
 go();
}
/* Gives the items these places, 0 upwards, saving only those that change */
async function worldNumber(list){
 let ok=true;
 for(let i=0;i<list.length;i++){
  if(list[i].order!==i&&!await worldStore(Object.assign({},list[i],{order:i})))ok=false;
 }
 return ok;
}
/* What a child has seen goes with an item to its new page */
function worldMoveProgress(id,from,to){
 for(const k of P.kids){
  const a=k.world&&k.world[from];
  if(a&&a.seen&&a.seen[id]){worldPageData(k,to).seen[id]=1;delete a.seen[id];}
  const h=k.history&&k.history[`world:${from}:${id}`];
  if(h){k.history[`world:${to}:${id}`]=h;delete k.history[`world:${from}:${id}`];}
 }
 save();
}
/* Writes an edited item under the same id. On a new page it goes to the end. */
async function worldSaveItem(old,rec){
 const next=Object.assign({},rec),moved=old.page!==next.page;
 // Read at the time of writing: an earlier save may have renumbered the page
 if(!moved){if(old.order===undefined)delete next.order;else next.order=old.order;}
 if(moved){
  const there=worldExtras(next.page);
  if(there.length>=WORLD_EXTRA_MAX){toast(`That page is full (${WORLD_EXTRA_MAX} added items).`,true);return false;}
  delete next.order;
  if(!await worldNumber(there))return false;
  next.order=there.length;
 }
 const [it]=normWorldPhotos([next]);
 if(!it||!await worldStore(it))return false;
 if(moved)worldMoveProgress(it.id,old.page,it.page);
 return true;
}
/* The nearest item above (-1) or below (1) that shares a child, so that a move always shows in a set */
function worldNeighbor(it,dir){
 const list=worldExtras(it.page);
 for(let i=list.findIndex(x=>x.id===it.id)+dir;i>=0&&i<list.length;i+=dir){
  if(!it.only||!list[i].only||it.only===list[i].only)return i;
 }
 return -1;
}
let WORLD_MOVING=false;
async function worldMoveItem(id,dir){
 const it=WPH.find(x=>x.id===id&&!x.w);
 const to=it?worldNeighbor(it,dir):-1;
 if(to<0||WORLD_MOVING)return;
 WORLD_MOVING=true;
 const list=worldExtras(it.page),from=list.findIndex(x=>x.id===id);
 list.splice(to,0,list.splice(from,1)[0]);
 await worldNumber(list);
 WORLD_MOVING=false;
 worldChanged();
 const b=$(`[data-a="wpmove"][data-id="${id}"][data-v="${dir<0?'up':'down'}"]`);
 const other=$(`[data-a="wpmove"][data-id="${id}"][data-v="${dir<0?'down':'up'}"]`);
 if(b&&!b.disabled)b.focus();else if(other)other.focus();
 announce(`${it.name} moved ${dir<0?'up':'down'}.`);
}

/* Undo for 8 seconds after a delete. The toast itself cannot be tapped, so this is its own bar. */
const WORLD_UNDO_MS=8000;
let WUNDO=null,WUNDO_TIMER=null;
function worldUndoClose(){
 clearTimeout(WUNDO_TIMER);WUNDO=null;
 const el=$('#wpUndo');if(el)el.remove();
}
function worldUndoBar(rec){
 worldUndoClose();
 WUNDO=rec;
 const name=rec.w?`The photo for ${rec.w}`:rec.name;
 const d=document.createElement('div');
 d.id='wpUndo';d.className='wp-undo';d.setAttribute('role','status');
 d.innerHTML=`<span>${esc(name)} was deleted.</span> <button type="button" class="go" data-a="wpundo">Undo</button>`;
 document.body.appendChild(d);
 announce(`${name} was deleted. Undo is offered for 8 seconds.`);
 WUNDO_TIMER=setTimeout(worldUndoClose,WORLD_UNDO_MS);
}
async function worldUndo(){
 const rec=WUNDO;
 worldUndoClose();
 if(!rec)return;
 if(!rec.w&&worldExtras(rec.page).length>=WORLD_EXTRA_MAX){toast('That page is full now.',true);return;}
 if(await worldStore(rec)){worldChanged();toast(`${rec.w||rec.name} is back.`);}
}

/* ---- Edit one item ---- */
const WORLD_EMOJI_PICK=[...'👩👨👧👦👶👵👴🧑🏫🏠🚌🚗🚲📚✏️🎒🖍️🎨⚽🏀🏊💃🎹🎵🧸🧩🎈🐶🐱🐰🐠🌳🌸☀️⭐❤️🍎🍌🍪🎂🛏️'.match(/\p{Extended_Pictographic}\uFE0F?/gu)];
let WEDIT=null; // the item being edited: nothing is stored until Save
function worldEditErrors(word,sentence,emoji,time){
 const w=word.trim(),s=sentence.trim(),n=[...emoji.trim()].length;
 return {
  Word:!w?'Please type a word or name.':w.length>WORLD_NAME_MAX?`That word is too long: ${w.length} of ${WORLD_NAME_MAX} characters.`:'',
  Sent:s.length>WORLD_SENT_MAX?`That sentence is too long: ${s.length} of ${WORLD_SENT_MAX} characters. Short is best.`:'',
  Emoji:n>WORLD_EMOJI_MAX?'Use one emoji, or leave this empty.':'',
  Time:time.trim()&&!worldCleanTime(time)?'Type a time like 3:00, or leave this empty.':''
 };
}
function worldEditCheck(){
 if(!$('#weWord'))return false;
 const errors=worldEditErrors($('#weWord').value,$('#weSent').value,$('#weEmoji').value,$('#weTime').value);
 for(const [f,text] of Object.entries(errors)){
  const input=$('#we'+f),msg=$(`#we${f}Err`);
  if(msg)msg.textContent=text;
  if(input&&input.setAttribute)input.setAttribute('aria-invalid',String(!!text));
 }
 return !Object.values(errors).some(Boolean);
}
const worldEditPhotoHtml=(data,e)=>data?`<img class="wp-preview" src="${data}" alt="Photo of this item">`:`<span class="wp-preview" aria-hidden="true">${esc(e||'🖼️')}</span><span class="note">No photo</span>`;
function worldEditPaint(){
 const box=$('#wePhoto'),rm=$('#weRemove');
 if(box)box.innerHTML=worldEditPhotoHtml(WEDIT.data,$('#weEmoji').value.trim());
 if(rm)rm.disabled=!WEDIT.data;
}
function worldEditOpen(id){
 const it=WPH.find(x=>x.id===id&&!x.w);if(!it)return;
 WEDIT={id,data:it.data,changed:false,busy:null};
 const gone=it.only&&!P.kids.some(k=>k.wid===it.only);
 const opt=(v,label,on)=>`<option value="${v}"${on?' selected':''}>${esc(label)}</option>`;
 const field=(f,label,control)=>`<p><label for="we${f}">${label}</label><br>${control}</p><p class="wp-err" id="we${f}Err" role="alert"></p>`;
 showModal({
  title:'Edit item',
  bodyHtml:field('Word',`Word or name (1 to ${WORLD_NAME_MAX})`,`<input class="nm" id="weWord" value="${esc(it.name)}" autocomplete="off">`)+
   field('Sent',`Sentence (up to ${WORLD_SENT_MAX})`,`<textarea id="weSent" class="wp-sent-in">${esc(it.sentence)}</textarea><br><button type="button" class="spk" data-a="wphear">🔊 Hear it</button>`)+
   field('Emoji','Emoji (shown when there is no photo)',`<input class="nm" id="weEmoji" value="${esc(it.e||'')}" autocomplete="off">`)+
   `<div class="wp-emojis" role="group" aria-label="Common emoji">${WORLD_EMOJI_PICK.map(e=>`<button type="button" data-a="wpemoji" data-v="${e}" aria-label="Use ${e}">${e}</button>`).join('')}</div>`+
   `<fieldset class="wd-shows"><legend>Days (for the Today card on My activities)</legend>${WORLD_DAYS.map(d=>`<label><input type="checkbox" class="we-day" value="${d}"${(it.days||[]).includes(d)?' checked':''}> ${d}</label>`).join('')}</fieldset>`+
   field('Time','Time, such as 3:00 (optional)',`<input class="nm" id="weTime" value="${esc(it.time||'')}" autocomplete="off">`)+
   `<p><label for="wePage">Page</label><br><select class="nm" id="wePage">${WORLD_PAGES.map(p=>opt(p.id,p.name,p.id===it.page)).join('')}</select></p>`+
   `<p><label for="weFor">For</label><br><select class="nm" id="weFor">${opt('all','Both',!it.only)}${P.kids.map((k,i)=>opt(i,k.name,!!it.only&&k.wid===it.only)).join('')}${gone?opt('keep','Only a removed child',true):''}</select></p>`+
   `<p><label for="weNote">Note (for the parent only)</label><br><textarea id="weNote" class="wp-sent-in" maxlength="${WORLD_NOTE_MAX}">${esc(it.note||'')}</textarea></p>`+
   `<div id="wePhoto">${worldEditPhotoHtml(it.data,it.e)}</div><p><label for="weFile">Choose a new photo</label><br><input id="weFile" type="file" accept="image/*"></p>`+
   `<button type="button" id="weRemove" data-a="wpnophoto"${it.data?'':' disabled'}>Remove photo</button>`,
  buttonsHtml:'<button type="button" data-a="mclose">Cancel</button><button type="button" class="go" data-a="wpsave">Save</button>'
 });
 const cancel=$('#modal-bg [data-a="mclose"]');if(cancel)cancel.focus();
}
async function worldEditPhoto(file){
 const ed=WEDIT;if(!ed)return;
 ed.busy=worldRead(file);
 const data=await ed.busy;
 if(WEDIT!==ed||!data||!$('#wePhoto'))return;
 if(data.length>OWN_DATA_MAX||!OWN_DATA.test(data)){toast('That picture is too big. Try another one.',true);return;}
 ed.data=data;ed.changed=true;worldEditPaint();
}
async function worldEditSave(){
 const ed=WEDIT;if(!ed||!$('#weWord'))return;
 if(ed.busy)await ed.busy;
 if(WEDIT!==ed||!$('#weWord'))return;
 if(!worldEditCheck()){
  const bad=$('#modal-bg [aria-invalid="true"]');if(bad)bad.focus();
  return;
 }
 const old=WPH.find(x=>x.id===ed.id);
 if(!old){WEDIT=null;closeModal();return;}
 const page=worldPage($('#wePage').value).id,who=$('#weFor').value;
 if(page!==old.page&&worldExtras(page).length>=WORLD_EXTRA_MAX){toast(`That page is full (${WORLD_EXTRA_MAX} added items).`,true);return;}
 const rec=Object.assign({},old,{page,name:$('#weWord').value.trim(),sentence:$('#weSent').value.trim(),e:$('#weEmoji').value.trim(),note:$('#weNote').value.slice(0,WORLD_NOTE_MAX),
  only:who==='keep'?old.only:worldOnly(who),data:ed.changed?ed.data:old.data,
  days:[...document.querySelectorAll('#modal-bg .we-day:checked')].map(c=>c.value),time:$('#weTime').value.trim()});
 WEDIT=null;closeModal();
 if(!await worldSaveItem(old,rec))return;
 worldChanged();
 toast(`Saved ${rec.name}.`);
}

/* ---- Edit all as text ----
   The same format as export. base = the items the text started from: only those can be removed,
   and items made for a removed child are not in it. */
let WTXT=null; // {text, gen, base, hidden, checked, msg, plan}
function worldTextFill(){
 const {file,left}=worldDetails();
 const text=JSON.stringify(file,null,2);
 const ids=[].concat(...Object.values(file.shared),...Object.values(file.children).map(c=>[].concat(...WORLD_PAGES.map(p=>c[p.id]))));
 WTXT={text,gen:text,base:ids.map(x=>x.id),hidden:left,checked:'',msg:'',out:''};
}
/* The page in the wanted order. Each group (in version 2 text, the items of one child, or the shared ones) keeps the
   places its items have on the page and is put in the text's order within them, so items for different children
   that are mixed on the page stay mixed. Items not in the text keep their places. */
function worldMergeOrder(list,wanted,groupOf){
 const ids=list.map(p=>p.id),want=wanted.filter(id=>ids.includes(id)),out=list.slice(),groups=new Map();
 for(const id of want){const g=groupOf(list[ids.indexOf(id)]);if(!groups.has(g))groups.set(g,[]);groups.get(g).push(id);}
 for(const [g,order] of groups){
  const at=list.map((p,i)=>want.includes(p.id)&&groupOf(p)===g?i:-1).filter(i=>i>=0);
  at.forEach((pos,j)=>{out[pos]=list[ids.indexOf(order[j])];});
 }
 return out;
}
/* What "Save changes" would do. Changes nothing. */
function worldTextPlan(text){
 const r=worldParseDetails(text,{empty:true});
 if(!r.ok)return {ok:false,errors:[r.err]};
 const errors=r.bad.slice(),base=new Set(WTXT.base),mine=WPH.filter(p=>!p.w&&base.has(p.id)),match=new Map(),used=new Set();
 const claim=(x,old)=>{if(old&&!match.has(x)&&!used.has(old.id)){match.set(x,old);used.add(old.id);}};
 const byId=x=>x.id?mine.find(p=>p.id===x.id&&!used.has(p.id)):null;
 const onlyOf=to=>to===''?null:to==='all'?'':P.kids[+to].wid||'new';
 const same=(x,p)=>x.page===p.page&&x.word===p.name&&x.sentence===(p.sentence||worldDefaultSentence(p.name))&&x.e===(p.e||'')&&x.note===(p.note||'')&&(x.days||[]).join()===(p.days||[]).join()&&(x.time||'')===(p.time||'');
 // A copied block keeps its id: the untouched one is the item, the edited copy is new
 for(const x of r.items){const p=byId(x);if(p&&same(x,p))claim(x,p);}
 for(const x of r.items)claim(x,byId(x));
 // An entry whose id was deleted or mistyped still finds its item, so its photo stays
 for(const x of r.items){
  if(!match.has(x))claim(x,mine.find(p=>!used.has(p.id)&&p.page===x.page&&worldKey(p.name)===worldKey(x.word)&&p.only===onlyOf(worldResolve(x,p,new Map()))));
 }
 const add=[],change=[],keep=[],seq={},count={},finalOnly=new Map();
 const whoLabel=only=>!only?'Both':worldScopeLabel(only).replace(/^Only (?!a removed)/,'');
 r.items.forEach(x=>{
  const old=match.get(x),to=worldResolve(x,old,new Map());
  count[x.page]=(count[x.page]||0)+1;
  if(!to){errors.push(r.version===2?`“${x.word}”: no one child is called “${x.who}”. Put it under ${P.kids.map(k=>`"${worldChildKey(k)}"`).join(', ')} in "children", or under "shared".`:`“${x.word}”: no one child is called “${x.who}”. Use "all"${P.kids.length?' or '+P.kids.map(k=>`"${k.name}"`).join(', '):''}.`);return;}
  const only=onlyOf(to),list=seq[x.page]=seq[x.page]||[];
  if(!old){const a={x,to};add.push(a);list.push(a);return;}
  list.push(old.id);
  const sentence=!old.sentence&&x.sentence===worldDefaultSentence(old.name)?'':x.sentence||worldDefaultSentence(x.word);
  const fields=[['page',worldPage(old.page).name,worldPage(x.page).name],['word',old.name,x.word],
   ['sentence',old.sentence||worldDefaultSentence(old.name),sentence||worldDefaultSentence(old.name)],['emoji',old.e||'',x.e],
   ['for',whoLabel(old.only),to==='all'?'Both':P.kids[+to].name],['note',old.note||'',x.note],
   ['days',(old.days||[]).join(', '),(x.days||[]).join(', ')],['time',old.time||'',x.time||'']].filter(f=>f[1]!==f[2]);
  finalOnly.set(old.id,only);
  if(!fields.length&&only===old.only)keep.push(old);
  else change.push({old,to,fields,rec:Object.assign({},old,{page:x.page,name:x.word,sentence,e:x.e,note:x.note,days:x.days,time:x.time})});
 });
 const names=worldNamesPlan(r.names,new Map());
 for(const n of names.wait)errors.push(`Names for “${n.who}”: no one child is called that. Use ${P.kids.map(k=>`"${worldChildKey(k)}"`).join(', ')}.`);
 const remove=mine.filter(p=>!used.has(p.id));
 // Items the text does not hold (made for a removed child, or added since it was opened) count towards the limit
 for(const page of WORLD_PAGES){
  const n=(count[page.id]||0)+worldExtras(page.id).filter(p=>!base.has(p.id)).length;
  if(n>WORLD_EXTRA_MAX)errors.push(`${page.name} would have ${n} added items. The limit is ${WORLD_EXTRA_MAX}.`);
 }
 // New items join the end of their page
 const scoped=r.version===2,groupOf=p=>scoped?(finalOnly.has(p.id)?finalOnly.get(p.id):p.only):'';
 const order=WORLD_PAGES.filter(page=>{
  const now=worldExtras(page.id),wanted=(seq[page.id]||[]).filter(v=>typeof v==='string');
  return worldMergeOrder(now,wanted,groupOf).map(p=>p.id).join()!==now.map(p=>p.id).join();
 }).map(p=>p.id);
 const nameChanges=names.kids.filter(n=>n.change.length);
 return {ok:!errors.length,errors,add,change,remove,same:keep,seq,order,scoped,names:nameChanges};
}
const worldItemLabel=p=>`${p.name||p.word} (${worldPage(p.page).name})`;
function worldTextPlanHtml(plan){
 if(!plan.ok)return `<p style="margin:0"><b>Please fix this first. Nothing has been changed.</b></p><ul>${plan.errors.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`;
 const part=(title,rows)=>rows.length?`<p style="margin:10px 0 0"><b>${title}</b></p><ul>${rows.map(t=>`<li>${t}</li>`).join('')}</ul>`:'';
 return `<p style="margin:0"><b>${plan.add.length}</b> added · <b>${plan.change.length}</b> changed · <b>${plan.remove.length}</b> removed · <b>${plan.same.length}</b> unchanged</p>`+
  part('Added',plan.add.map(a=>esc(worldItemLabel(a.x))))+
  part('Changed',plan.change.map(c=>`${esc(worldItemLabel(c.old))}: ${c.fields.map(([f,a,b])=>`${f} “${esc(a)}” → “${esc(b)}”`).join('; ')}`))+
  part('Removed',plan.remove.map(p=>esc(worldItemLabel(p))))+
  part('Order changed',plan.order.map(id=>esc(worldPage(id).name)))+
  part('Names',[].concat(...plan.names.map(n=>n.change.map(c=>`${esc(n.k.name)}, ${esc(c.f.label)}: ${c.from?`“${esc(c.from)}” → `:''}“${esc(c.to)}”`))))+
  part('Unchanged',plan.same.map(p=>esc(worldItemLabel(p))));
}
/* What the preview showed, to notice if anything moved since */
const worldTextSig=plan=>JSON.stringify([plan.add.map(a=>[a.x,a.to]),plan.change.map(c=>[c.rec,c.to]),plan.remove.map(p=>p.id),plan.order,plan.names.map(n=>[n.i,n.change.map(c=>[c.f.key,c.to])])]);
function worldTextCheck(){
 if(!WTXT)return null;
 const plan=worldTextPlan(WTXT.text);
 WTXT.out=worldTextPlanHtml(plan);
 WTXT.checked=plan.ok?worldTextSig(plan):'';
 const box=$('#wpTextPlan');if(box){box.innerHTML=WTXT.out;box.hidden=false;}
 announce(plan.ok?`${plan.add.length} added, ${plan.change.length} changed, ${plan.remove.length} removed, ${plan.same.length} unchanged.`:plan.errors[0]);
 return plan;
}
function worldTextMsg(text){
 if(WTXT)WTXT.msg=text;
 const m=$('#wpTextMsg');if(m)m.textContent=text;
}
function worldTextSave(){
 if(!WTXT)return;
 const seen=WTXT.checked,plan=worldTextCheck();
 if(!plan.ok){worldTextMsg('Nothing was saved.');return;}
 if(!plan.add.length&&!plan.change.length&&!plan.remove.length&&!plan.order.length&&!plan.names.length){worldTextMsg('There is nothing to change.');return;}
 // Save only what has been shown
 if(seen!==WTXT.checked){worldTextMsg('Look over the changes below, then tap Save changes again.');return;}
 if(!plan.remove.length){worldTextApply(plan);return;}
 const n=plan.remove.length;
 showModal({
  title:`Remove ${n} item${n===1?'':'s'}?`,
  bodyHtml:`<p>Saving removes:</p><ul>${plan.remove.map(p=>`<li>${esc(worldItemLabel(p))}${p.data?' and its photo':''}</li>`).join('')}</ul>`,
  buttonsHtml:'<button type="button" data-a="mclose">Cancel</button><button type="button" class="danger" data-a="mconfirm">Remove and save</button>',
  onConfirm:()=>worldTextApply(plan)
 });
}
async function worldTextApply(plan){
 WTXT=null;
 let failed=0;
 // Removals first, so that a full page has room
 for(const p of plan.remove){
  try{await worldRequest('readwrite',st=>st.delete(p.id));WPH=WPH.filter(x=>x.id!==p.id);}catch(e){failed++;}
 }
 // Items leaving a page go before items arriving on it
 const changes=plan.change.slice().sort((a,b)=>(a.old.page!==a.rec.page?0:1)-(b.old.page!==b.rec.page?0:1));
 for(const {old,rec,to} of changes){
  const now=WPH.find(p=>p.id===old.id)||old;
  if(!await worldSaveItem(now,Object.assign({},rec,{data:now.data,only:worldOnly(to)})))failed++;
 }
 for(const a of plan.add){
  const x=a.x,id=worldNewId();
  const [it]=normWorldPhotos([{id,page:x.page,w:'',name:x.word,sentence:x.sentence||worldDefaultSentence(x.word),data:'',only:worldOnly(a.to),e:x.e,note:x.note,days:x.days,time:x.time,src:'added'}]);
  if(it&&await worldStore(it))a.id=id;else failed++;
 }
 for(const page of plan.order){
  const wanted=(plan.seq[page]||[]).filter(v=>typeof v==='string');
  if(!await worldNumber(worldMergeOrder(worldExtras(page),wanted,p=>plan.scoped?p.only:'')))failed++;
 }
 const names=worldApplyNames({kids:plan.names});
 // New items on a page with a set order join at its end
 for(const page of WORLD_PAGES){
  const list=worldExtras(page.id);
  if(list.some(p=>p.order!==undefined)&&!await worldNumber(list))failed++;
 }
 const msg=`Saved: ${plan.add.length} added, ${plan.change.length} changed, ${plan.remove.length} removed.${names?` ${names} name${names===1?'':'s'} set.`:''}${failed?` ${failed} could not be stored.`:''}`;
 U.wdiMsg=msg;
 worldChanged();
 toast(msg,!!failed);
}

/* ---- The list of added items ---- */
function worldListHtml(){
 const q=U.wpq.trim().toLowerCase();
 return WORLD_PAGES.map(page=>{
  const all=worldExtras(page.id),list=q?all.filter(p=>p.name.toLowerCase().includes(q)||p.sentence.toLowerCase().includes(q)):all;
  const rows=list.map(p=>{
   const gone=worldOrphan(p),who=!p.only?'both':gone?'a child not on this device':P.kids.find(k=>k.wid===p.only).name;
   // The same word on this page also for both children: one child sees it twice
   const twice=p.only&&!gone&&all.some(o=>o!==p&&!o.only&&worldKey(o.name)===worldKey(p.name));
   const move=(v,dir,label)=>`<button type="button" data-a="wpmove" data-id="${p.id}" data-v="${v}" aria-label="Move ${label.toLowerCase()}: ${esc(p.name)}"${q||worldNeighbor(p,dir)<0?' disabled':''}>${label==='Up'?'▲':'▼'} Move ${label.toLowerCase()}</button>`;
   return `<li class="next-item wp-row"><span class="wp-item">${p.data?`<img class="wp-thumb" src="${p.data}" alt="">`:`<span class="wp-thumb" aria-hidden="true">${esc(p.e||'🖼️')}</span>`} <b>${esc(p.name)}</b>${p.sentence?' · '+esc(p.sentence):''} · <b class="wp-for">For: ${esc(who)}</b> <span class="streak-pill">${p.src==='import'?'imported':'added'}</span>${gone?' <span class="streak-pill wp-warn" role="img" aria-label="Warning: no child sees this item">⚠️ child not here</span>':''}${twice?' <span class="streak-pill wp-warn">⚠️ also for both</span>':''}</span>`+
    `<span class="wp-acts"><button type="button" data-a="wpedit" data-id="${p.id}" aria-label="Edit ${esc(p.name)}">Edit</button>${move('up',-1,'Up')}${move('down',1,'Down')}<button type="button" class="danger" data-a="wpdel" data-id="${p.id}" aria-label="Delete ${esc(p.name)}">Delete</button></span></li>`;
  }).join('');
  return `<h4>${page.icon} ${page.name}: ${all.length} of ${WORLD_EXTRA_MAX}${q?` (${list.length} match)`:''}</h4>${rows?`<ul class="wp-list">${rows}</ul>`:`<p class="note">${q&&all.length?'No matches.':'None yet.'}</p>`}`;
 }).join('');
}
function worldTextHtml(){
 if(!WTXT)return '<button type="button" data-a="wptext">✏️ Edit all as text</button>';
 return `<p><label for="wpText">All added items, and each child's names, as text. Change, add or delete entries, then Check.</label><br><textarea id="wpText" class="wp-text" spellcheck="false" autocapitalize="off" autocorrect="off">${esc(WTXT.text)}</textarea></p>
  ${WTXT.hidden?`<p class="note">${WTXT.hidden} item(s) made for a removed child are not in this text and stay as they are.</p>`:''}
  <div class="row" style="justify-content:flex-start"><button type="button" data-a="wptextclose">Close</button><button type="button" data-a="wptextcheck">Check</button><button type="button" class="go" data-a="wptextsave">Save changes</button></div>
  <p class="note" id="wpTextMsg" role="status">${esc(WTXT.msg)}</p>
  <div class="preview-box" id="wpTextPlan"${WTXT.out?'':' hidden'}>${WTXT.out}</div>`;
}
document.addEventListener('input',e=>{
 const t=e.target;if(!t)return;
 if(t.id==='wpSearch'){U.wpq=t.value;const list=$('#wpList');if(list)list.innerHTML=worldListHtml();return;}
 if(t.id==='wpText'&&WTXT){
  WTXT.text=t.value;WTXT.checked='';WTXT.out='';
  const box=$('#wpTextPlan');if(box){box.innerHTML='';box.hidden=true;}
  worldTextMsg('');return;
 }
 if(t.id==='weWord'||t.id==='weSent'||t.id==='weEmoji'||t.id==='weTime'){worldEditCheck();if(t.id==='weEmoji'&&WEDIT)worldEditPaint();}
});
document.addEventListener('change',e=>{
 const t=e.target;
 if(t&&t.id==='weFile'&&t.files&&t.files[0])worldEditPhoto(t.files[0]);
});
function worldDetailsHtml(){
 return `<div class="panel"><h3>My world details</h3>
  <p class="note">Add words and sentences from a file you keep on your own device. You see a preview first, and nothing changes until you tap <b>Add these</b>. Photos can be added afterwards.</p>
  <label class="file-btn">📂 Choose details file<input type="file" id="wdiFile" accept=".json,application/json"></label>
  <p><label for="wdiText">Or paste the details here</label><br><textarea id="wdiText" spellcheck="false" autocapitalize="off" autocorrect="off">${esc(U.wdi)}</textarea></p>
  <div class="row" style="justify-content:flex-start"><button type="button" class="go" data-a="wdiread">Preview pasted details</button><button type="button" data-a="wdiexport">⬇️ Export My world details</button></div>
  <p class="note" style="margin:4px 0 0"><button type="button" class="linkish" data-a="wdiexport1">Export as version 1</button> (for older copies of this app)</p>
  <p class="note" id="wdiMsg" role="status">${esc(U.wdiMsg)}</p></div>`;
}

/* The Parent area tab */
function worldPhotosHtml(){
 const head='<h2>My world photos</h2>';
 if(typeof indexedDB==='undefined')return head+'<div class="panel"><p class="note"><b>Photos are not available in this browser.</b></p></div>'+worldCallsHtml();
 const page=worldPage(U.wpPage),only=U.wpOnly?(kid().wid||'-'):'';
 const thumb=p=>`<span class="wp-has">${p.data?`<img class="wp-thumb" src="${p.data}" alt="">`:`<span aria-hidden="true">${esc(p.e||'🖼️')}</span>`} ${esc(worldScopeLabel(p.only))} <button type="button" class="danger" data-a="wpdel" data-id="${p.id}" aria-label="Delete photo of ${esc(p.w)}, ${esc(worldScopeLabel(p.only))}">Delete</button></span>`;
 const file=(attr,label,name)=>`<label class="file-btn">${label}<input type="file" accept="image/*" ${attr} aria-label="${esc(label)} of ${esc(name)}"></label>`;
 return `${head}
 <p class="note">Real photos of your own teacher, family, friends and toys help most. A photo is shrunk and stored on this device only.</p>
 <div class="panel"><h3>Added by you</h3>
  <p><label for="wpSearch">Search words and sentences</label><br><input class="nm" id="wpSearch" type="search" value="${esc(U.wpq)}"></p>
  ${worldTextHtml()}
  <div id="wpList">${worldListHtml()}</div></div>
 ${worldOrphansHtml()}
 ${worldCallsHtml()}
 <div class="chips" role="group" aria-label="Page">${WORLD_PAGES.map(p=>`<button type="button" class="chip ${p.id===page.id?'on':''}" data-a="wppage" data-v="${p.id}" aria-pressed="${p.id===page.id}">${p.icon} ${p.name}</button>`).join('')}</div>
 <p><label><input type="checkbox" id="wpOnly" ${U.wpOnly?'checked':''} style="width:28px;height:28px;vertical-align:middle"> New photos are only for ${esc(kid().name)}</label></p>
 <div class="panel"><h3>Words on ${page.name}</h3>${page.words.map(x=>{
  const has=WPH.filter(p=>p.page===page.id&&p.w===x.w);
  return `<div class="next-item"><span><span aria-hidden="true">${x.e}</span> <b>${esc(x.w)}</b></span>${has.map(thumb).join('')}${file(`data-wpword="${x.w}"`,has.some(p=>p.only===only)?'Replace photo':'Add photo',x.w)}</div>`;
 }).join('')}</div>
 <div class="panel"><h3>Add to ${page.name}</h3>
  <p><label for="wpFile">Photo</label><br><input id="wpFile" type="file" accept="image/*"></p>
  <p><label for="wpName">Word or name (start a name with a capital letter)</label><br><input class="nm" id="wpName" maxlength="${WORLD_NAME_MAX}"></p>
  <p><label for="wpSent">Sentence (optional, short is best)</label><br><input class="nm" id="wpSent" maxlength="${WORLD_SENT_MAX}" style="width:100%"></p>
  <button type="button" class="go" data-a="wpadd">+ Add to ${page.name}</button></div>
 ${worldDetailsHtml()}`;
}
document.addEventListener('change',e=>{
 const t=e.target;if(!t)return;
 if(t.id==='wpOnly'){U.wpOnly=t.checked;go();return;}
 if(t.id==='wdiFile'){
  const f=t.files&&t.files[0];
  if(!f)return;
  t.value='';
  if(f.size>WORLD_DETAILS_CHARS*4){worldDetailsMsg('That file is too big to be a My world details file.');return;}
  const reader=new FileReader();
  reader.onload=()=>worldOpenImport(String(reader.result||''));
  reader.onerror=()=>worldDetailsMsg('That file could not be read.');
  reader.readAsText(f);
  return;
 }
 const d=t.dataset;
 if(!d||!d.wpword||!t.files||!t.files[0])return;
 worldSetPhoto(worldPage(U.wpPage).id,d.wpword,t.files[0]);
});
document.addEventListener('input',e=>{if(e.target&&e.target.id==='wdiText')U.wdi=e.target.value;});
/* A child chosen for an unknown name: the preview is worked out again */
document.addEventListener('change',e=>{
 const t=e.target;
 if(!WIMP||!t||!t.dataset||t.dataset.wdiname===undefined)return;
 WIMP.choices.set(worldKey(WIMP.unknown[+t.dataset.wdiname]),t.value);
 const box=$('#wdiPlan'),need=$('#wdiNeed');
 if(box)box.innerHTML=worldPlanHtml();
 if(need)need.textContent='';
});
