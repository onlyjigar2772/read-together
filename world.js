/* ===== MY WORLD: a menu tab with five very gentle pages (school, home, family, friends, toys).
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
   card = which card is on screen. shown = its sentence is visible. ready = Again and Next are offered.
   hi = the word is highlighted. played = the whole sequence was heard. run = the current sequence or game step */
const WW={mode:'look',i:0,card:'',shown:false,ready:false,hi:false,played:false,playing:false,run:0,timer:null,find:null};
const WORLD_RATE=0.85; // of the parent's voice speed, never faster
const WORLD_ROUND=5,WORLD_SHOW_MS=2000,WORLD_STEP_MAX_MS=9000,WORLD_TAP_GAP_MS=600;
let WORLD_NEXT_AT=-Infinity;
/* Every item on a page: the built-in words */
function worldItems(pageId){
 return worldPage(pageId).words.map(x=>Object.assign({key:x.w},x));
}
const worldCur=()=>{const items=worldItems(U.world);if(WW.i>=items.length)WW.i=0;return items[WW.i];};
const worldSeen=(k,pageId)=>(k.world&&k.world[pageId]&&k.world[pageId].seen)||{};
const worldRounds=(k,pageId)=>(k.world&&k.world[pageId]&&k.world[pageId].rounds)||0;
const worldPageData=(k,pageId)=>(k.world[pageId]=k.world[pageId]||{seen:{},rounds:0});
/* Find it opens once every built-in card of the page has been seen */
const worldFindOpen=(k,pageId)=>worldPage(pageId).words.every(x=>worldSeen(k,pageId)[x.w]);
function worldReset(){
 clearTimeout(WW.timer);
 Object.assign(WW,{mode:'look',i:0,card:'',playing:false,find:null});
 WW.run++;
}
const worldSay=t=>({t,r:WORLD_RATE});
function worldArt(x){return x.photo?`<img class="wd-img" src="${x.photo}" alt="">`:`<span class="wd-emoji">${x.e}</span>`;}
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
 if(activePageKey()!=='world'||WW.mode!=='look'||!hasKid())return;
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
function worldMove(){
 const items=worldItems(U.world);
 WW.i=(WW.i+1)%items.length;WW.card='';WW.run++;
 go();
 if(WW.i===0)toast('You saw them all! 🎉',false);
 worldAuto();
}

/* ---- Find it: two pictures, never a wrong answer ---- */
function worldNewRound(){
 const items=worldItems(U.world),qs=shuffle(items).slice(0,WORLD_ROUND).map(ans=>{
  const other=pick(items.filter(x=>x.key!==ans.key&&x.w.toLowerCase()!==ans.w.toLowerCase()));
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
 if(right){line=pick(PRAISE);toast('🌟 '+line,false);}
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

function worldDotsHtml(k,items){
 const seen=worldSeen(k,U.world),n=items.filter(x=>seen[x.key]).length;
 return `<div class="wd-dots" role="img" aria-label="${n} of ${items.length} cards seen">${items.map((x,i)=>`<i class="${seen[x.key]?'on':''}${WW.mode==='look'&&i===WW.i?' now':''}"></i>`).join('')}</div>`;
}
function worldLookHtml(){
 const x=worldCur(),card=`${P.cur}:${U.world}:${x.key}`;
 // A new card starts with its sentence and buttons hidden, unless nothing will play by itself
 if(WW.card!==card){
  WW.card=card;WW.hi=false;WW.playing=false;WW.played=false;
  WW.shown=WW.ready=!SS||!VS.auto;
 }
 return `<div class="wd-card" data-a="wcard">${worldArt(x)}<div class="wd-word${WW.hi?' hl':''}" id="wdWord">${esc(x.w)}</div>
  <p class="wd-sent${WW.shown?'':' wd-wait'}" id="wdSent">${x.s?worldSentenceHtml(x):''}</p></div>
  <div class="row wd-btns${WW.ready?'':' wd-wait'}" id="wdBtns"><button type="button" class="big spk" id="wdAgain" data-a="wagain">${WW.played?'🔊 Again':'🔊 Hear it'}</button><button type="button" class="big go" data-a="wnext">Next ▶</button></div>`;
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
function worldGridHtml(items){
 return `<p class="note">Tap a picture to hear it.</p><div class="wd-grid">${items.map((x,i)=>`<button type="button" class="wd-tile" data-a="wtile" data-n="${i}">${worldArt(x)}<span class="wd-name">${esc(x.w)}</span></button>`).join('')}</div>`;
}
function rWorld(){
 const k=kid(),p=worldPage(U.world),items=worldItems(p.id),open=worldFindOpen(k,p.id);
 if(WW.mode==='find'&&!WW.find)worldNewRound();
 const mode=(id,label,extra)=>`<button type="button" class="chip ${WW.mode===id?'on':''}" data-a="wmode" data-v="${id}" aria-pressed="${WW.mode===id}"${extra||''}>${label}</button>`;
 return `<h2><span aria-hidden="true">${p.icon}</span> ${p.name}</h2>
 <div class="chips" role="group" aria-label="Ways to play">${mode('look','👀 Look and listen')}${mode('find',`${open?'🔎':'🔒'} Find it`,open?'':' aria-describedby="wdLocked"')}${mode('grid','🖼️ All pictures')}</div>
 ${open?'':'<span id="wdLocked" class="sr-only">Opens after all the cards have been seen</span>'}
 ${worldDotsHtml(k,items)}
 ${WW.mode==='find'?worldFindHtml():WW.mode==='grid'?worldGridHtml(items):worldLookHtml()}`;
}
function worldClick(a,d){
 switch(a){
 case 'wmenu':worldMenuSet(!WORLD_MENU);break;
 case 'wmode':worldSetMode(d.v);break;
 case 'wcard':break; // the tap has already stopped the talking
 case 'wagain':worldPlay();break;
 case 'wnext':{
  // The second tap of a double tap must not skip the next card
  if(!WW.ready||Date.now()-WORLD_NEXT_AT<WORLD_TAP_GAP_MS)break;
  WORLD_NEXT_AT=Date.now();
  worldMove();break;
 }
 case 'wround':worldNewRound();go();worldAuto();break;
 case 'wask':worldAsk();break;
 case 'wpick':worldPick(+d.i);break;
 case 'wtile':worldTile(+d.n);break;
 default:return false;
 }
 return true;
}
