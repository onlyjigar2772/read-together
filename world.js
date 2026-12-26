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
/* Saved per child: page -> {seen:{item key:1}, rounds: Find it rounds played} */
function normWorld(k){
 const w=normObj(k.world),out={};
 for(const p of WORLD_PAGES){
  if(!w[p.id])continue;
  const v=normObj(w[p.id]),seen={};
  Object.keys(normObj(v.seen)).filter(key=>p.words.some(x=>x.w===key)||WORLD_EXTRA_ID.test(key)).slice(0,60).forEach(key=>seen[key]=1);
  out[p.id]={seen,rounds:toInt(v.rounds,0,100000,0)};
 }
 k.world=out;
}
/* What is on screen, for the one-coin-per-attempt guard */
const worldView=()=>`${U.world}:${WW.mode}:${WW.mode==='find'&&WW.find?WW.find.id+':'+WW.find.q:WW.i}`;
function worldMarkSeen(x){
 const k=kid(),d=worldPageData(k,U.world);
 if(d.seen[x.key])return;
 d.seen[x.key]=1;recordPractice('world:'+U.world+':'+x.key);save();
}
function worldProgressHtml(k){
 return `<div class="panel"><h3>My world</h3>${WORLD_PAGES.map(p=>{
  const items=p.words.map(x=>[x.w,worldSeen(k,p.id)[x.w]]).concat(worldExtras(p.id).filter(x=>!x.only||x.only===k.wid).map(x=>[x.name,worldSeen(k,p.id)[x.id]]));
  return `<p class="note">${p.name}: ${items.filter(x=>x[1]).length} of ${items.length} cards seen. Find it rounds played: ${worldRounds(k,p.id)}.</p>${chipList(items)}`;
 }).join('')}</div>`;
}
/* Every item on a page for the current child: the built-in words, with the parent's photo where
   there is one (one made only for this child wins), then the items the parent added */
function worldItems(pageId){
 const me=hasKid()&&kid().wid||'',mine=WPH.filter(p=>p.page===pageId&&(!p.only||p.only===me));
 const photo=w=>{const l=mine.filter(p=>p.w===w),p=l.find(p=>p.only)||l[0];return p?p.data:'';};
 return worldPage(pageId).words.map(x=>Object.assign({key:x.w,photo:photo(x.w)},x)).concat(mine.filter(p=>!p.w).map(p=>{
  const n=worldNoun(p.name);
  return {key:p.id,w:p.name,e:'🖼️',s:p.sentence,photo:p.data,ask:`Where is ${n}?`,tell:`Here is ${n}.`};
 }));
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
 const items=worldItems(U.world),x=worldCur();
 worldMarkSeen(x);
 // Only a card that was heard to the end pays
 if(WW.played)payItem('worldCard','card:'+x.key);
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
  WW.card=card;WW.hi=false;WW.playing=false;WW.played=!SS;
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
 case 'wcard':if(!WW.ready&&!WW.playing)worldPlay();break; // otherwise the tap has already stopped the talking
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
 case 'wppage':U.wpPage=worldPage(d.v).id;go();break;
 case 'wpadd':worldAddItem();break;
 case 'wpdel':worldDeletePhoto(d.id);break;
 default:return false;
 }
 return true;
}

/* ---- Parent photos: stored in IndexedDB on this device only ----
   A record is either a photo for a built-in word (w is the word) or a new item (w is '', with a name).
   only is '' (both children) or one child's wid. */
const WORLD_DB=['readtogether.world','photos'];
const WORLD_EXTRA_MAX=20,WORLD_NAME_MAX=30,WORLD_SENT_MAX=80;
const WORLD_KID_ID=/^k[a-z0-9]{1,24}$/,WORLD_EXTRA_ID=/^wx-[a-z0-9]{1,24}$/;
let WPH=[];
const worldPhotoId=(page,w,only)=>`wp-${page}-${w}${only?'-'+only:''}`;
/* A name with a capital letter, or already starting with "the" or "my", is said as typed */
const worldNoun=n=>/^(the|a|an|my)\s/i.test(n)||n.charAt(0)!==n.charAt(0).toLowerCase()?n:'the '+n;
function normWorldPhotos(list){
 const seen=new Set(),count={},out=[];
 for(const raw of Array.isArray(list)?list:[]){
  const x=normObj(raw),page=WORLD_PAGES.find(p=>p.id===x.page);
  if(!page||typeof x.data!=='string'||x.data.length>OWN_DATA_MAX||!OWN_DATA.test(x.data))continue;
  const only=typeof x.only==='string'&&WORLD_KID_ID.test(x.only)?x.only:'';
  if(x.only&&!only)continue;
  let it;
  if(x.w){
   if(!page.words.some(b=>b.w===x.w))continue;
   it={id:worldPhotoId(page.id,x.w,only),page:page.id,w:x.w,name:'',sentence:'',data:x.data,only};
  }else{
   const name=shortStr(x.name,WORLD_NAME_MAX).trim();
   if(!WORLD_EXTRA_ID.test(x.id)||!name||(count[page.id]||0)>=WORLD_EXTRA_MAX)continue;
   it={id:x.id,page:page.id,w:'',name,sentence:shortStr(x.sentence,WORLD_SENT_MAX).trim(),data:x.data,only};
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
 try{await worldRequest('readwrite',st=>st.put(it));}catch(e){toast('This browser could not store the photo.',true);return false;}
 const at=WPH.findIndex(x=>x.id===it.id);
 if(at<0)WPH.push(it);else WPH[at]=it;
 return true;
}
async function worldRead(file){
 try{return await ownResize(file);}catch(e){toast('That picture could not be read. Try a PNG or JPEG.',true);return '';}
}
/* A child's id is made the first time a photo is kept only for them */
function worldScope(){
 if(!U.wpOnly||!hasKid())return '';
 const k=kid();
 if(!k.wid){k.wid='k'+Date.now().toString(36)+Math.floor(Math.random()*1000);save();}
 return k.wid;
}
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
 if(await worldStore(it)){go();toast(`Photo replaced for ${it.name}.`);}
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
  try{await worldRequest('readwrite',st=>st.put(it));}catch(e){failed++;continue;}
  const at=WPH.findIndex(x=>x.id===it.id);
  if(at<0)WPH.push(it);else WPH[at]=it;
 }
 go();
 if(failed)toast(`${failed} of your photos could not be restored.`,true);
}
function worldScopeLabel(only){
 if(!only)return 'Both children';
 const c=P.kids.find(k=>k.wid===only);
 return c?`Only ${c.name}`:'Only a removed child';
}
/* The Parent area tab */
function worldPhotosHtml(){
 const head='<h2>My world photos</h2>';
 if(typeof indexedDB==='undefined')return head+'<div class="panel"><p class="note"><b>Not available in this browser.</b></p></div>';
 const page=worldPage(U.wpPage),only=U.wpOnly?(kid().wid||'-'):'';
 const thumb=p=>`<span class="wp-has"><img class="wp-thumb" src="${p.data}" alt=""> ${esc(worldScopeLabel(p.only))} <button type="button" class="danger" data-a="wpdel" data-id="${p.id}" aria-label="Delete photo of ${esc(p.w||p.name)}, ${esc(worldScopeLabel(p.only))}">Delete</button></span>`;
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
  ${extras.map(p=>`<div class="next-item"><span><b>${esc(p.name)}</b>${p.sentence?' · '+esc(p.sentence):''}</span>${thumb(p)}${file(`data-wpx="${p.id}"`,'Replace photo',p.name)}</div>`).join('')||'<p class="note">None yet.</p>'}
  <p><label for="wpFile">Photo</label><br><input id="wpFile" type="file" accept="image/*"></p>
  <p><label for="wpName">Word or name (start a name with a capital letter)</label><br><input class="nm" id="wpName" maxlength="${WORLD_NAME_MAX}"></p>
  <p><label for="wpSent">Sentence (optional, 3 to 5 words)</label><br><input class="nm" id="wpSent" maxlength="${WORLD_SENT_MAX}" style="width:100%"></p>
  <button type="button" class="go" data-a="wpadd">+ Add to ${page.name}</button></div>`;
}
document.addEventListener('change',e=>{
 const t=e.target;if(!t)return;
 if(t.id==='wpOnly'){U.wpOnly=t.checked;go();return;}
 const d=t.dataset;
 if(!d||!(d.wpword||d.wpx)||!t.files||!t.files[0])return;
 if(d.wpword)worldSetPhoto(worldPage(U.wpPage).id,d.wpword,t.files[0]);
 else worldSwapPhoto(d.wpx,t.files[0]);
});
