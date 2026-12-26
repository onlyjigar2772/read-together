/* ===== MY WORLD: a menu tab with six very gentle pages (school, home, family, friends, toys, activities).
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
const WORLD_ROUND=5,WORLD_SHOW_MS=2000,WORLD_STEP_MAX_MS=9000,WORLD_TAP_GAP_MS=600;
let WORLD_NEXT_AT=-Infinity;
/* Saved per child: page -> {seen:{item key:1}, rounds: Find it rounds played, set: the set last chosen} */
function normWorld(k){
 const w=normObj(k.world),out={};
 for(const p of WORLD_PAGES){
  if(!w[p.id])continue;
  const v=normObj(w[p.id]),seen={};
  Object.keys(normObj(v.seen)).filter(key=>p.words.some(x=>x.w===key)||WORLD_EXTRA_ID.test(key)).slice(0,200).forEach(key=>seen[key]=1);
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
  const seen=worldSeen(k,p.id),sets=worldSets(p.id,k),items=[].concat(...sets).map(x=>[x.w,seen[x.key]]);
  return `<p class="note">${p.name}: ${items.filter(x=>x[1]).length} of ${items.length} cards seen. Sets done: ${sets.filter(s=>worldAllSeen(k,p.id,s)).length} of ${sets.length}. Find it rounds played: ${worldRounds(k,p.id)}.</p>${chipList(items)}`;
 }).join('')}</div>`;
}
/* Every item on a page for a child (the current one unless given): first the items the parent added,
   then the built-in words, with the parent's photo where there is one (one made only for this child wins) */
function worldItems(pageId,k){
 const me=k?k.wid||'':hasKid()&&kid().wid||'',mine=WPH.filter(p=>p.page===pageId&&(!p.only||p.only===me));
 const photo=w=>{const l=mine.filter(p=>p.w===w),p=l.find(p=>p.only)||l[0];return p?p.data:'';};
 return mine.filter(p=>!p.w).map(p=>{
  const n=worldNoun(p.name);
  return {key:p.id,w:p.name,e:p.e||'🖼️',s:p.sentence,photo:p.data,ask:`Where is ${n}?`,tell:`Here is ${n}.`};
 }).concat(worldPage(pageId).words.map(x=>Object.assign({key:x.w,photo:photo(x.w)},x)));
}
function worldSets(pageId,k){
 const items=worldItems(pageId,k);
 return Array.from({length:Math.ceil(items.length/WORLD_SET_SIZE)},(_,i)=>items.slice(i*WORLD_SET_SIZE,(i+1)*WORLD_SET_SIZE));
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
/* Find it opens for a set once its cards have been seen, or for every set once every built-in card has */
const worldFindOpen=(k,pageId)=>worldPage(pageId).words.every(x=>worldSeen(k,pageId)[x.w])||worldAllSeen(k,pageId,worldSets(pageId)[worldSetIndex(pageId)]);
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

/* ---- Find it: two pictures, never a wrong answer ---- */
function worldNewRound(){
 const items=worldSetItems(),all=worldItems(U.world),qs=shuffle(items).slice(0,WORLD_ROUND).map(ans=>{
  const named=list=>list.filter(x=>x.key!==ans.key&&x.w.toLowerCase()!==ans.w.toLowerCase());
  // Two pictures that look the same would make the question a guess, so another set lends one if need be
  const clear=list=>named(list).filter(x=>(x.photo||x.e)!==(ans.photo||ans.e));
  const pool=[clear(items),clear(all),named(all)].find(l=>l.length);
  const other=pick(pool);
  return {ans,choices:shuffle([ans,other])};
 });
 WW.find={qs,q:0,answered:'',done:false,id:++WW.run};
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

const worldMini=x=>x.photo?`<img class="wd-mini" src="${x.photo}" alt="">`:`<span class="wd-mini" aria-hidden="true">${esc(x.e)}</span>`;
function worldSetsHtml(k){
 const seen=worldSeen(k,U.world),at=worldSetIndex(U.world);
 return `<div class="chips wd-sets" role="group" aria-label="Sets">${worldSets(U.world).map((s,i)=>`<button type="button" class="chip wd-set ${i===at?'on':''}" data-a="wset" data-n="${i}" aria-pressed="${i===at}" aria-label="Set ${i+1}, ${s.length} card${s.length===1?'':'s'}, ${s.filter(x=>seen[x.key]).length} seen">${worldMini(s[0])}<span>Set ${i+1}</span><span class="wd-dots" aria-hidden="true">${s.map(x=>`<i class="${seen[x.key]?'on':''}"></i>`).join('')}</span></button>`).join('')}</div>`;
}
/* Every card of the set, to open just one */
function worldPicksHtml(){
 const at=WW.done?-1:worldCardIndex();
 return `<div class="wd-picks" role="group" aria-label="Cards in this set">${worldSetItems().map((x,i)=>`<button type="button" class="wd-pick" data-a="wopen" data-n="${i}" aria-label="Open card: ${esc(x.w)}"${i===at?' aria-current="true"':''}>${worldMini(x)}<span>${esc(x.w)}</span></button>`).join('')}</div>`;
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
  <div class="wd-card" data-a="wcard">${worldArt(x)}<div class="wd-word${WW.hi?' hl':''}" id="wdWord">${esc(x.w)}</div>
  <p class="wd-sent${WW.shown?'':' wd-wait'}" id="wdSent">${x.s?worldSentenceHtml(x):''}</p></div>
  <div class="row wd-btns${WW.ready?'':' wd-wait'}" id="wdBtns"><button type="button" class="big" data-a="wback"${i?'':' disabled'}>◀ Back</button><button type="button" class="big spk" id="wdAgain" data-a="wagain">${WW.played?'🔊 Again':'🔊 Hear it'}</button><button type="button" class="big go" data-a="wnext">Next ▶</button></div>`;
}
function worldFindHtml(){
 const f=WW.find;
 if(f.done)return `<div class="wd-card"><span class="wd-emoji" aria-hidden="true">🎉</span><div class="wd-word">You did it!</div></div>
  <div class="row"><button type="button" class="big go" data-a="wround">Play again</button><button type="button" class="big alt" data-a="wmode" data-v="look">Look again</button></div>`;
 const q=f.qs[f.q];
 return `<p class="wd-ask">${esc(q.ans.ask)} <button type="button" class="spk" data-a="wask" aria-label="Hear the question">🔊</button></p>
  <div class="wd-two">${q.choices.map((c,i)=>{
   const glow=f.answered&&c.key===q.ans.key;
   return `<button type="button" class="wd-choice${glow?' glow':''}" data-a="wpick" data-i="${i}" aria-label="${esc(c.w)}">${worldArt(c)}</button>`;
  }).join('')}</div>
  <p class="wd-sent${f.answered?'':' wd-wait'}">${f.answered?esc(q.ans.tell):''}</p>
  <p class="note" style="text-align:center">${f.q+1} of ${f.qs.length}</p>`;
}
/* data-n is the place on the whole page, which is what worldTile reads */
function worldGridHtml(){
 let n=0;
 return `<p class="note">Tap a picture to hear it.</p>${worldSets(U.world).map((s,i)=>`<h3>Set ${i+1}</h3><div class="wd-grid">${s.map(x=>`<button type="button" class="wd-tile" data-a="wtile" data-n="${n++}">${worldArt(x)}<span class="wd-name">${esc(x.w)}</span></button>`).join('')}</div>`).join('')}`;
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
 case 'wdiread':worldOpenImport(($('#wdiText')&&$('#wdiText').value)||'');break;
 case 'wdiadd':worldApplyImport();break;
 case 'wdiexport':worldExportDetails();break;
 default:return false;
 }
 return true;
}

/* ---- Parent photos: stored in IndexedDB on this device only ----
   A record is either a photo for a built-in word (w is the word) or a new item (w is '', with a name).
   A new item may have no photo (data is ''), and may have an emoji (e) and a parent's note.
   only is '' (both children) or one child's wid. */
const WORLD_DB=['readtogether.world','photos'];
const WORLD_EXTRA_MAX=40,WORLD_NAME_MAX=40,WORLD_SENT_MAX=140,WORLD_EMOJI_MAX=8,WORLD_NOTE_MAX=500;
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
   it={id:x.id,page:page.id,w:'',name,sentence:shortStr(x.sentence,WORLD_SENT_MAX).trim(),data,only,e:worldEmoji(x.e),note:shortStr(x.note,WORLD_NOTE_MAX)};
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
async function worldSwapPhoto(id,file){
 const old=WPH.find(x=>x.id===id),data=old&&await worldRead(file);
 if(!data)return;
 const [it]=normWorldPhotos([Object.assign({},old,{data})]);
 if(!it){toast('That picture is too big. Try another one.',true);return;}
 if(await worldStore(it)){go();toast(`Photo ${old.data?'replaced':'saved'} for ${it.name}.`);}
}
const worldExtras=page=>WPH.filter(x=>x.page===page&&!x.w);
async function worldAddItem(){
 const file=$('#wpFile')&&$('#wpFile').files&&$('#wpFile').files[0];
 const page=worldPage(U.wpPage).id,name=($('#wpName').value||'').trim(),sentence=($('#wpSent').value||'').trim();
 if(!file||!name){toast('Choose a photo and type a word or name.',true);return;}
 if(worldExtras(page).length>=WORLD_EXTRA_MAX){toast(`That is the most you can add to this page (${WORLD_EXTRA_MAX}).`,true);return;}
 const data=await worldRead(file);
 if(!data)return;
 const [it]=normWorldPhotos([{id:'wx-'+Date.now().toString(36)+Math.floor(Math.random()*1000),page,w:'',name,sentence,data,only:worldScope()}]);
 if(!it){toast('That picture is too big. Try another one.',true);return;}
 if(await worldStore(it)){go();toast(`${it.name} was added.`);}
}
function worldDeletePhoto(id){
 const it=WPH.find(x=>x.id===id);if(!it)return;
 openConfirm({title:it.w?`Delete the photo for ${it.w}?`:`Delete ${it.name}?`,message:it.w?'The picture symbol is shown again.':'It leaves the page.',confirmLabel:'Delete',danger:true,onConfirm:async()=>{
  try{await worldRequest('readwrite',st=>st.delete(id));}catch(e){toast('This browser could not delete the photo.',true);return;}
  WPH=WPH.filter(x=>x.id!==id);go();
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
/* ---- "My world details": a JSON file the parent keeps on their own device ----
   Export writes the same format that import reads, without photos. */
const WORLD_DETAILS_TYPE='read-together-my-world';
const WORLD_DETAILS_MAX=500,WORLD_DETAILS_CHARS=1000000;
let WIMP=null; // the import being previewed
const worldKey=s=>s.trim().toLowerCase();
const worldDefaultSentence=w=>`This is ${w}.`;
/* The "for" text of an item. '' when it cannot be written without widening who sees it. */
function worldForName(only){
 if(!only)return 'all';
 const c=P.kids.find(k=>k.wid===only);
 return c&&worldKey(c.name)!=='all'?c.name:'';
}
function worldDetails(){
 const at=id=>WORLD_PAGES.findIndex(p=>p.id===id),items=[];
 let left=0;
 for(const p of WPH.filter(x=>!x.w).sort((a,b)=>at(a.page)-at(b.page)||(a.id<b.id?-1:a.id>b.id?1:0))){
  const who=worldForName(p.only);
  if(!who){left++;continue;}
  const o={page:p.page,word:p.name,sentence:p.sentence||worldDefaultSentence(p.name)};
  if(p.e)o.emoji=p.e;
  o.for=who;
  if(p.note)o.note=p.note;
  items.push(o);
 }
 return {file:{type:WORLD_DETAILS_TYPE,version:1,items},left};
}
function worldDetailsMsg(text){
 U.wdiMsg=text;
 const m=$('#wdiMsg');if(m)m.textContent=text;
}
function worldExportDetails(){
 const {file,left}=worldDetails();
 const note=left?` ${left} left out: made for a child who is no longer here.`:'';
 if(!file.items.length){worldDetailsMsg('There are no added items to export yet.'+note);return;}
 const name=`my-world-details-${todayStr()}.json`;
 downloadText(name,JSON.stringify(file,null,2));
 worldDetailsMsg(`Downloaded ${name} with ${file.items.length} item(s).${note} Keep it on your own device.`);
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
 return {item:{page:page.id,word,sentence,e,who:who||'all',note:shortStr(x.note,WORLD_NOTE_MAX)}};
}
function worldParseDetails(raw){
 const fail=err=>({ok:false,err});
 const s=String(raw).replace(/^\uFEFF/,'').trim();
 if(!s)return fail('Choose a file or paste the details first.');
 if(s.length>WORLD_DETAILS_CHARS)return fail('That file is too big to be a My world details file.');
 let j;
 try{j=JSON.parse(s);}catch(e){return fail('That could not be read as JSON. Check for a missing comma, or curly quotes in place of straight ones.');}
 if(!j||typeof j!=='object'||j.type!==WORLD_DETAILS_TYPE)return fail('That is not a My world details file.');
 if(j.version!==1)return fail('This app reads version 1 of My world details only.');
 if(!Array.isArray(j.items)||!j.items.length)return fail('There are no items in that file.');
 if(j.items.length>WORLD_DETAILS_MAX)return fail(`That file has more than ${WORLD_DETAILS_MAX} items.`);
 const items=[],bad=[];
 j.items.forEach((x,i)=>{const r=worldParseItem(x);if(r.err)bad.push(`Item ${i+1}: ${r.err}.`);else items.push(r.item);});
 return {ok:true,items,bad};
}
/* 'all', the position of a child, or '' when the parent still has to choose */
function worldTarget(who,choices){
 const key=worldKey(who);
 if(key==='all')return 'all';
 const found=P.kids.map((k,i)=>[k,String(i)]).filter(([k])=>worldKey(k.name)===key);
 return found.length===1?found[0][1]:choices.get(key)||'';
}
/* What "Add these" would do. Changes nothing. */
function worldPlan(items,choices){
 const add=[],update=[],over=[],wait=[],used=new Set(),count={};
 for(const x of items){
  const to=worldTarget(x.who,choices);
  if(!to){wait.push({x,to});continue;}
  const only=to==='all'?'':P.kids[+to].wid||'new';
  const old=WPH.find(p=>!p.w&&!used.has(p.id)&&p.page===x.page&&p.only===only&&worldKey(p.name)===worldKey(x.word));
  if(old){used.add(old.id);update.push({x,to,old});continue;}
  // The same item twice in one file is one item: the later text wins
  const twin=add.concat(update,over).find(a=>a.to===to&&a.x.page===x.page&&worldKey(a.x.word)===worldKey(x.word));
  if(twin){twin.x=Object.assign({},twin.x,{sentence:x.sentence||twin.x.sentence,e:x.e||twin.x.e,note:x.note||twin.x.note});continue;}
  if(count[x.page]===undefined)count[x.page]=worldExtras(x.page).length;
  if(count[x.page]>=WORLD_EXTRA_MAX){over.push({x,to});continue;}
  count[x.page]++;add.push({x,to});
 }
 return {add,update,over,wait};
}
const worldNewSentence=(x,old)=>x.sentence||(old&&old.sentence)||worldDefaultSentence(old?old.name:x.word);
function worldPlanHtml(){
 const plan=worldPlan(WIMP.items,WIMP.choices);
 const who=to=>to===''?'child not chosen yet':to==='all'?'all children':`only ${P.kids[+to].name}`;
 const row=(r,state)=>`<li><span aria-hidden="true">${esc(r.x.e||(r.old&&r.old.e)||'🖼️')}</span> <b>${esc(r.x.word)}</b> · ${esc(worldNewSentence(r.x,r.old))} · For ${esc(who(r.to))} · <i>${state}</i></li>`;
 const rows=[[plan.add,'new'],[plan.update,'already there, will update the sentence'],[plan.over,`over the limit of ${WORLD_EXTRA_MAX} on this page, will not be added`],[plan.wait,'choose who this is for']];
 const pages=WORLD_PAGES.map(p=>{
  const list=rows.map(([l,state])=>l.filter(r=>r.x.page===p.id).map(r=>row(r,state)).join('')).join('');
  return list?`<p style="margin:10px 0 0"><b>${p.name}</b></p><ul>${list}</ul>`:'';
 }).join('');
 return `<p style="margin:0"><b>${plan.add.length}</b> to add · <b>${plan.update.length}</b> to update · <b>${plan.over.length}</b> over the limit · <b>${WIMP.bad.length}</b> skipped</p>${pages}`+
  (WIMP.bad.length?`<p style="margin:10px 0 0"><b>Skipped</b></p><ul>${WIMP.bad.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:'');
}
function worldOpenImport(raw){
 const r=worldParseDetails(raw);
 if(!r.ok){WIMP=null;worldDetailsMsg(r.err);toast(r.err,true);return;}
 worldDetailsMsg('');
 const unknown=[];
 for(const x of r.items){
  if(!worldTarget(x.who,new Map())&&!unknown.some(n=>worldKey(n)===worldKey(x.who)))unknown.push(x.who);
 }
 WIMP={items:r.items,bad:r.bad,unknown,choices:new Map()};
 const ask=unknown.map((n,i)=>`<p><label for="wdiWho${i}">“${esc(n)}” does not match one child here. Who is this for?</label><br><select class="nm" id="wdiWho${i}" data-wdiname="${i}"><option value="">Choose…</option><option value="all">All children</option>${P.kids.map((k,at)=>`<option value="${at}">Only ${esc(k.name)}</option>`).join('')}</select></p>`).join('');
 showModal({
  title:'Preview My world details',
  bodyHtml:`${ask}<div class="preview-box" id="wdiPlan">${worldPlanHtml()}</div><p class="note" id="wdiNeed" role="alert"></p>`,
  buttonsHtml:'<button type="button" data-a="mclose">Cancel</button><button type="button" class="go" data-a="wdiadd">Add these</button>'
 });
}
async function worldApplyImport(){
 const imp=WIMP;if(!imp)return;
 const plan=worldPlan(imp.items,imp.choices);
 if(plan.wait.length){const m=$('#wdiNeed');if(m)m.textContent='Choose who each name is for first.';return;}
 WIMP=null;closeModal();
 let added=0,updated=0,failed=0,n=0;
 const stamp='wx-'+Date.now().toString(36);
 const newId=()=>{let id;do id=stamp+String(n++).padStart(4,'0');while(WPH.some(p=>p.id===id));return id;};
 const put=async rec=>{const [it]=normWorldPhotos([rec]);const ok=!!it&&await worldStore(it);if(!ok)failed++;return ok;};
 for(const {x,old} of plan.update){
  if(await put(Object.assign({},old,{sentence:worldNewSentence(x,old),e:x.e||old.e||'',note:x.note||old.note||''})))updated++;
 }
 for(const {x,to} of plan.add){
  const only=to==='all'?'':worldKidId(P.kids[+to]);
  if(await put({id:newId(),page:x.page,w:'',name:x.word,sentence:worldNewSentence(x),data:'',only,e:x.e,note:x.note}))added++;
 }
 U.wdi='';
 U.wdiMsg=`Added ${added}, updated ${updated}.${plan.over.length?` ${plan.over.length} over the limit were not added.`:''}${failed?` ${failed} could not be stored.`:''}`;
 go();
 toast(U.wdiMsg,!!failed);
}
function worldDetailsHtml(){
 return `<div class="panel"><h3>My world details</h3>
  <p class="note">Add words and sentences from a file you keep on your own device. You see a preview first, and nothing changes until you tap <b>Add these</b>. Photos can be added afterwards.</p>
  <label class="file-btn">📂 Choose details file<input type="file" id="wdiFile" accept=".json,application/json"></label>
  <p><label for="wdiText">Or paste the details here</label><br><textarea id="wdiText" spellcheck="false" autocapitalize="off" autocorrect="off">${esc(U.wdi)}</textarea></p>
  <div class="row" style="justify-content:flex-start"><button type="button" class="go" data-a="wdiread">Preview pasted details</button><button type="button" data-a="wdiexport">⬇️ Export My world details</button></div>
  <p class="note" id="wdiMsg" role="status">${esc(U.wdiMsg)}</p></div>`;
}

/* The Parent area tab */
function worldPhotosHtml(){
 const head='<h2>My world photos</h2>';
 if(typeof indexedDB==='undefined')return head+'<div class="panel"><p class="note"><b>Not available in this browser.</b></p></div>';
 const page=worldPage(U.wpPage),only=U.wpOnly?(kid().wid||'-'):'';
 const thumb=p=>`<span class="wp-has">${p.data?`<img class="wp-thumb" src="${p.data}" alt="">`:`<span aria-hidden="true">${esc(p.e||'🖼️')}</span>`} ${esc(worldScopeLabel(p.only))} <button type="button" class="danger" data-a="wpdel" data-id="${p.id}" aria-label="${p.w?'Delete photo of':'Delete'} ${esc(p.w||p.name)}, ${esc(worldScopeLabel(p.only))}">Delete</button></span>`;
 const file=(attr,label,name)=>`<label class="file-btn">${label}<input type="file" accept="image/*" ${attr} aria-label="${esc(label)} of ${esc(name)}"></label>`;
 const extras=worldExtras(page.id);
 return `${head}
 <p class="note">Real photos of your own teacher, family, friends and toys help most. A photo is shrunk and stored on this device only.</p>
 <div class="chips" role="group" aria-label="Page">${WORLD_PAGES.map(p=>`<button type="button" class="chip ${p.id===page.id?'on':''}" data-a="wppage" data-v="${p.id}" aria-pressed="${p.id===page.id}">${p.icon} ${p.name}</button>`).join('')}</div>
 <p><label><input type="checkbox" id="wpOnly" ${U.wpOnly?'checked':''} style="width:28px;height:28px;vertical-align:middle"> New photos are only for ${esc(kid().name)}</label></p>
 <div class="panel"><h3>Words on ${page.name}</h3>${page.words.map(x=>{
  const has=WPH.filter(p=>p.page===page.id&&p.w===x.w);
  return `<div class="next-item"><span><span aria-hidden="true">${x.e}</span> <b>${esc(x.w)}</b></span>${has.map(thumb).join('')}${file(`data-wpword="${x.w}"`,has.some(p=>p.only===only)?'Replace photo':'Add photo',x.w)}</div>`;
 }).join('')}</div>
 <div class="panel"><h3>Added by you: ${extras.length} of ${WORLD_EXTRA_MAX}</h3>
  ${extras.map(p=>`<div class="next-item"><span><b>${esc(p.name)}</b>${p.sentence?' · '+esc(p.sentence):''}</span>${thumb(p)}${file(`data-wpx="${p.id}"`,p.data?'Replace photo':'Add photo',p.name)}</div>`).join('')||'<p class="note">None yet.</p>'}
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
 if(!d||!(d.wpword||d.wpx)||!t.files||!t.files[0])return;
 if(d.wpword)worldSetPhoto(worldPage(U.wpPage).id,d.wpword,t.files[0]);
 else worldSwapPhoto(d.wpx,t.files[0]);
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
