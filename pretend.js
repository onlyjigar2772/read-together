/* ===== PRETEND PLAY in the Reading section: short conversations, one line at a time, in the sight word rhythm.
   The sets are PRETEND_SETS from data/pretend.js. Loaded before app.js, so only constants and functions run here at load time. ===== */
// named = the address names the set. shown = the line is on screen. cue = Your turn / Listen is on screen.
// hi = letter index or 'word' being said. run = the current card sequence or question
// act = the round being acted out. step = the answer being said back; hl = the reply being read aloud
const PT={set:0,i:0,mode:'look',named:false,done:false,doneAt:0,card:'',shown:false,cue:false,hi:null,run:0,playing:false,timer:null,msg:'',act:null,step:0,actTimer:null,hl:-1};
const PT_NEXT_MS=1200,PT_TURN_MS=2000;
const PT_CHILD='🧒';
const ptSet=()=>PRETEND_SETS[PT.set];
const ptLine=()=>ptSet().lines[PT.i];
const ptKey=(set,i)=>`pretend:${set.id}:${i}`;

/* ---- Names: taken from My world on this device, only when a line is shown or spoken. Never saved. ---- */
/* The name of this child's added item whose sentence says who it is; one made only for this child wins */
function ptOwn(page,says){
 const me=(hasKid()&&kid().wid)||'';
 const l=WPH.filter(p=>p.page===page&&!p.w&&(!p.only||p.only===me)&&says.test(p.sentence)).sort(worldByOrder);
 const it=l.find(p=>p.only)||l[0];
 return it?it.name:'';
}
const ptNames=()=>({
 childName:kid().name,
 teacher:ptOwn('school',/\bmy teacher\b(?!['’])/i)||'teacher',
 mom:ptOwn('family',/\bmy (mom|mommy|mum|mother)\b(?!['’])/i)||'Mom',
 dad:ptOwn('family',/\bmy (dad|daddy|father)\b(?!['’])/i)||'Dad'
});
function ptFill(text){
 const names=ptNames();
 return text.replace(/\{(childName|teacher|mom|dad)\}/g,(m,key,at)=>at?names[key]:names[key].charAt(0).toUpperCase()+names[key].slice(1));
}

/* ---- Saved per child: set id -> {read: line position -> 'k' (can say it) or 'a' (practise again), done: times acted out} ---- */
function normPretend(k){
 const p=normObj(k.pretend),out={};
 for(const set of PRETEND_SETS){
  if(!p[set.id])continue;
  const v=normObj(p[set.id]),was=normObj(v.read),read={};
  set.lines.forEach((l,i)=>{if(l.speaker==='child'&&(was[i]==='k'||was[i]==='a'))read[i]=was[i];});
  out[set.id]={read,done:toInt(v.done,0,100000,0)};
 }
 k.pretend=out;
}
const ptData=(k,set)=>(k.pretend[set.id]=k.pretend[set.id]||{read:{},done:0});
const ptRead=(k,set)=>(k.pretend[set.id]&&k.pretend[set.id].read)||{};
const ptDone=(k,set)=>!!(k.pretend[set.id]&&k.pretend[set.id].done);

/* ---- Routes: #reading/pretend, #reading/pretend/set/N, #reading/pretend/set/N/act ---- */
const pretendHash=()=>'#reading/pretend'+(PT.named||PT.mode==='act'?`/set/${PT.set+1}`:'')+(PT.mode==='act'?'/act':'');
function ptUrl(){try{history.replaceState(null,'',routeHash());}catch(e){}}
/* The page was opened again: nothing from before is still running */
function pretendEnter(){
 clearTimeout(PT.timer);clearTimeout(PT.actTimer);
 Object.assign(PT,{card:'',playing:false,msg:'',act:null,hl:-1});PT.run++;PT.step++;
}
/* The set named in the address, counted from 1; 0 means not named */
function pretendRoute(set,view){
 pretendEnter();
 if(set){PT.set=Math.min(set,PRETEND_SETS.length)-1;PT.i=0;PT.done=false;}
 PT.named=!!set;PT.mode=view==='act'?'act':'look';
}

/* ---- The card: spell the key word, say it twice, then the line ---- */
function ptParts(line,text,step){
 const parts=[];
 line.key.split('').forEach((c,i)=>parts.push(i?SIGHT_GAP.letter:0,()=>step(i),letterName(c)));
 parts.push(SIGHT_GAP.word,()=>step('word',false,false,line.key),{t:line.key,r:.8},SIGHT_GAP.again,line.key,SIGHT_GAP.sentence);
 if(line.speaker==='child')parts.push(()=>step(null,true,false,text),text,400,()=>step(null,true,true),'Your turn.',PT_TURN_MS);
 else parts.push(()=>step(null,true,true,text),'Listen.',300,text);
 return parts;
}
const ptWordHtml=line=>`<span class="sw-word${PT.hi==='word'?' hl':''}">${line.key.split('').map((c,i)=>`<span class="sw-l${PT.hi===i?' hl':''}">${esc(c)}</span>`).join('')}</span>`;
/* The line with its key word marked */
function ptTextHtml(line,text){
 return text.split(new RegExp(`\\b(${line.key})\\b`,'i')).map((p,i)=>i===1?`<mark>${esc(p)}</mark>`:esc(p)).join('');
}
/* Updates the card without redrawing the page */
function ptPaint(){
 if(activePageKey()!=='pretend'||PT.mode!=='look'||PT.done)return;
 const f=$('#ptflash'),b=$('#ptLineBox'),c=$('#ptCue');
 if(f)f.innerHTML=ptWordHtml(ptLine());
 if(b)b.classList.toggle('wd-wait',!PT.shown);
 if(c)c.classList.toggle('wd-wait',!PT.cue);
}
/* Plays the whole card. praise is said first, after "I can read it". The other person's line moves on by itself. */
function ptPlay(praise){
 if(activePageKey()!=='pretend'||PT.mode!=='look'||PT.done||!hasKid())return;
 const line=ptLine(),run=++PT.run;
 clearTimeout(PT.timer);
 PT.hi=null;PT.shown=PT.cue=!SS;ptPaint();
 if(!SS)return;
 const step=(hi,shown,cue,say)=>{
  if(run!==PT.run)return;
  PT.hi=hi;if(shown)PT.shown=true;if(cue)PT.cue=true;ptPaint();
  if(say)announce(say);
 };
 const parts=ptParts(line,ptFill(line.text),step);
 if(praise)parts.unshift(praise,300);
 const ms=speechMs(parts)+parts.length*250+2000;
 const done=ok=>{
  if(run!==PT.run||!PT.playing)return;
  clearTimeout(PT.timer);
  PT.playing=false;PT.hi=null;PT.shown=PT.cue=true;ptPaint();
  if(ok!==false&&line.speaker==='other')PT.timer=setTimeout(()=>{if(run===PT.run&&activePageKey()==='pretend'&&!MODAL)ptGo(PT.i+1);},PT_NEXT_MS);
 };
 PT.playing=true;
 const said=speakSeq(parts).then(done,()=>done(true));
 // Never stuck, even if the voice never reports the end
 PT.timer=setTimeout(()=>done(true),Math.max(LOCK_MAX_MS,ms));
 if(strictOn())lockFor(ms,said);else releaseLock();
}
/* Called by stopSpeech: a tap stops the talking, and nothing moves on by itself afterwards */
function pretendStopped(){
 clearTimeout(PT.timer);
 if(!PT.playing)return;
 PT.run++;PT.playing=false;PT.hi=null;PT.hl=-1;PT.shown=PT.cue=true;
 ptPaint();ptPaintChoices();
}
/* A card or the page was opened: it speaks by itself, unless auto-speak is off */
function pretendAuto(){
 if(activePageKey()!=='pretend'||!VS.auto||!hasKid())return;
 if(PT.mode==='act')ptAsk(true);else ptPlay();
}
/* Shows line i of the set; past the last line the conversation is over */
function ptGo(i,praise){
 stopListening();
 clearTimeout(PT.timer);PT.run++;
 Object.assign(PT,{card:'',msg:''});
 if(i>=ptSet().lines.length){
  Object.assign(PT,{done:true,doneAt:Date.now()});
  go();
  const h=$('#ptDone');if(h&&h.focus)h.focus({preventScroll:true});
  announce('Great talking!');
  if(VS.auto)speakSeq(praise?[praise,300,'Great talking!']:['Great talking!']);
  return;
 }
 PT.done=false;PT.i=Math.max(0,i);
 go();
 if(VS.auto)ptPlay(praise);
}
function ptOpen(n){
 const count=PRETEND_SETS.length;
 pretendEnter();
 Object.assign(PT,{set:((n%count)+count)%count,i:0,mode:'look',done:false,named:true});
 ptUrl();go();pretendAuto();
}
/* "I can read it" ('k') moves on; "Again" ('a') marks it for practice and plays it from the start */
function ptMark(status){
 const set=ptSet(),line=ptLine(),key=ptKey(set,PT.i);
 if(PT.done||line.speaker!=='child')return;
 ptData(kid(),set).read[PT.i]=status;
 recordPractice(key,'review');
 if(status!=='k'){save();go();ptPlay();return;}
 MARKED_AT=Date.now();
 payItem('pretendLine',key);
 const earned=awardStar(key);
 save();
 let praise='';
 // With auto-speak on, the praise leads into the next card, which would otherwise cut it off
 if(VS.auto&&SS){praise=pick(PRAISE);toast(earned===false?'👏 '+praise:'🌟 '+praise,false);}
 else cheer('',earned);
 ptGo(PT.i+1,praise);
}
/* Did the child say the line? Names are not asked for, and one missed word is fine in a longer line. */
function ptHeard(line,alts){
 const res=matchReading(line.text.replace(/\{\w+\}/g,' '),alts);
 return res.filter(r=>r.read).length>=(res.length>2?res.length-1:res.length);
}
function ptListen(){
 if(!listenActive()||PT.done)return;
 const SR=speechClass(),line=ptLine();
 const here=()=>`${P.cur}:${PT.set}:${PT.i}`,at=here();
 stopSpeech();ptPaint();
 const rec=new SR();
 rec.lang=(VOICE&&/^en/i.test(VOICE.lang))?VOICE.lang.replace('_','-'):'en-US';
 rec.interimResults=false;rec.maxAlternatives=5;rec.continuous=false;
 let alts=[],error='';
 rec.onresult=e=>{alts=heardAlternatives(e.results);};
 rec.onerror=e=>{error=(e&&e.error)||'error';};
 rec.onend=()=>{
  clearTimeout(RD.timer);RD.rec=null;
  if(activePageKey()!=='pretend'||here()!==at)return;
  PT.msg=!alts.length
   ?((error==='not-allowed'||error==='service-not-allowed')?'The microphone is not allowed. Allow it in the browser settings, or turn listening off.'
    :error==='network'?'Listening needs the internet. Check the connection and try again.':'I did not hear anything. Tap and try again.')
   :ptHeard(line,alts)?'You said it! Now tap I can read it.':'Good trying! Listen, then try again.';
  go();announce(PT.msg);
 };
 RD.rec=rec;PT.msg='Listening...';
 try{rec.start();}catch(e){RD.rec=null;PT.msg='The microphone could not start. Tap to try again.';go();return;}
 RD.timer=setTimeout(()=>{try{rec.stop();}catch(e){}},LISTEN_MS);
 go();announce('Listening');
}

/* ---- Act it out: the other person asks, the child taps a reply. There is never a wrong answer. ---- */
function ptNewRound(){
 clearTimeout(PT.actTimer);PT.step++;
 const qs=ptSet().act.map(a=>({prompt:a.prompt,choices:shuffle([{text:a.right,e:a.rightE,right:true},{text:a.other,e:a.otherE,right:false}])}));
 PT.act={id:PT.step,qs,q:0,answered:'',done:false};
 PT.hl=-1;
}
function ptPaintChoices(){
 if(activePageKey()!=='pretend'||PT.mode!=='act')return;
 document.querySelectorAll('.pt-choice').forEach((b,i)=>b.classList.toggle('pt-hl',i===PT.hl));
}
/* The question, then both replies, so they can be chosen without reading */
function ptAsk(auto){
 const f=PT.act;
 if(activePageKey()!=='pretend'||PT.mode!=='act'||!f||f.done||f.answered||!hasKid()||(auto&&!VS.auto))return;
 const q=f.qs[f.q],run=++PT.run;
 clearTimeout(PT.timer);PT.hl=-1;
 if(!SS)return;
 const light=n=>()=>{if(run!==PT.run)return;PT.hl=n;ptPaintChoices();};
 const parts=[ptFill(q.prompt),700,light(0),ptFill(q.choices[0].text),600,light(1),ptFill(q.choices[1].text),light(-1)];
 const ms=speechMs(parts)+parts.length*250+2000;
 const done=()=>{
  if(run!==PT.run||!PT.playing)return;
  clearTimeout(PT.timer);PT.playing=false;PT.hl=-1;ptPaintChoices();
 };
 PT.playing=true;
 const said=speakSeq(parts).then(done,done);
 PT.timer=setTimeout(done,Math.max(LOCK_MAX_MS,ms));
 if(strictOn())lockFor(ms,said);else releaseLock();
}
/* A right reply cheers and the little talk is said once. Otherwise the right reply glows and is said. Both move on. */
function ptPick(i){
 const f=PT.act;
 if(!f||f.done||f.answered)return;
 const q=f.qs[f.q],c=q.choices[i];
 if(!c)return;
 clearTimeout(PT.timer);PT.run++;PT.playing=false;PT.hl=-1;
 f.answered=c.right?'right':'shown';
 go();
 const reply=ptFill(q.choices.find(x=>x.right).text);
 let parts=[reply];
 if(c.right){const praise=pick(PRAISE);toast('🌟 '+praise,false);payItem('pretendAct',`pretendact:${ptSet().id}:${f.q}`);parts=[praise,300,ptFill(q.prompt),500,reply];}
 else announce(reply);
 const step=++PT.step;
 let moved=false;
 const next=()=>{
  if(moved||step!==PT.step||activePageKey()!=='pretend'||PT.mode!=='act')return;
  moved=true;clearTimeout(PT.actTimer);ptActNext();
 };
 // At least two seconds to look, and never stuck waiting for the voice
 Promise.all([speakSeq(parts),sleep(WORLD_SHOW_MS)]).then(next,next);
 PT.actTimer=setTimeout(next,Math.max(WORLD_STEP_MAX_MS,speechMs(parts)+4000));
}
function ptActNext(){
 const f=PT.act;
 f.answered='';
 if(f.q+1<f.qs.length){f.q++;go();ptAsk(true);return;}
 f.done=true;PT.doneAt=Date.now();
 const set=ptSet();
 ptData(kid(),set).done++;
 recordPractice('pretendset:'+set.id,'play');
 awardStar('pretendset:'+set.id);
 save();
 // Finishing a set pays like a game round (the existing gameRound rule), once a day for each set
 earnCoins('gameRound','pretend-set-'+(PT.set+1));
 go();
 const h=$('#ptDone');if(h&&h.focus)h.focus({preventScroll:true});
 announce('Set done!');
 if(VS.auto)speakSeq(['Set done!']);
}
function ptSetMode(mode){
 pretendEnter();
 Object.assign(PT,{mode:mode==='act'?'act':'look',i:0,done:false});
 ptUrl();go();pretendAuto();
}
function ptActHtml(){
 if(!PT.act)ptNewRound();
 const f=PT.act,set=ptSet();
 if(f.done)return `<div class="wd-card wd-done"><span class="wd-emoji" aria-hidden="true">🎉</span><div class="wd-word" id="ptDone" tabindex="-1">Set done!</div></div>
 <div class="row wd-btns"><button type="button" class="big spk" data-a="ptround">🔁 Play again</button><button type="button" class="big go" data-a="ptnextset">Next set ▶</button></div>`;
 const q=f.qs[f.q];
 return `<div class="pt-ask"><span class="pt-face" aria-hidden="true">${set.re}</span><p>${esc(ptFill(q.prompt))}</p><button type="button" class="spk" data-a="ptask" aria-label="Hear the question and both replies">🔊</button></div>
 <div class="wd-two">${q.choices.map((c,i)=>{
  const glow=f.answered&&c.right,text=ptFill(c.text);
  return `<button type="button" class="wd-choice pt-choice${glow?' glow':''}" data-a="ptpick" data-i="${i}"><span class="wd-emoji" aria-hidden="true">${c.e}</span><span>${esc(text)}</span></button>`;
 }).join('')}</div>
 <p class="note" style="text-align:center">Tap your reply. ${f.q+1} of ${f.qs.length}</p>`;
}

function pretendProgressHtml(k){
 const sets=PRETEND_SETS.map(set=>{
  const read=ptRead(k,set),mine=set.lines.map((l,i)=>i).filter(i=>set.lines[i].speaker==='child');
  return [ptFill(set.name),ptDone(k,set),`${mine.filter(i=>read[i]==='k').length}/${mine.length} lines`];
 });
 return `<div class="panel"><h3>Pretend play sets done: ${PRETEND_SETS.filter(s=>ptDone(k,s)).length} of ${PRETEND_SETS.length}</h3><p class="note">A set is done when it has been acted out to the end. Lines counts those marked I can read it.</p>${chipList(sets)}</div>`;
}

/* Review, on the same spacing as sight words */
function pretendDue(k){
 const td=todayStr(),out=[];
 PRETEND_SETS.forEach(set=>set.lines.forEach((line,i)=>{
  const status=ptRead(k,set)[i];
  if(!status)return;
  const key=ptKey(set,i),h=k.history[key],st=streakDays(k,key);
  const gap=h&&h.last?daysBetween(h.last,td):1;
  const needGap=status==='a'?0:(st>=4?7:1);
  if(gap>=needGap&&(!h||h.last!==td||status==='a'))out.push({key,label:`Pretend play “${ptFill(line.text)}”`,sub:status==='a'?'Practice again':(st?`${st}/4 day streak`:'Due for review'),section:'reading',subTab:'pretend',action:{type:'pretend',set:set.id,i},gap,st});
 }));
 return out;
}
/* key is pretend:<set id>:<line position> */
function pretendOpen(key){
 const [,id,i]=key.split(':'),n=PRETEND_SETS.findIndex(s=>s.id===id);
 if(n<0||!PRETEND_SETS[n].lines[+i])return;
 Object.assign(PT,{set:n,i:+i,mode:'look',done:false,named:true});
 navigate('reading','pretend'); // opening the page plays the card
}

/* ---- The page ---- */
function ptPickerHtml(k){
 return `<div class="chips pt-sets" role="group" aria-label="Situations">${PRETEND_SETS.map((set,n)=>{
  const read=ptRead(k,set),mine=set.lines.map((l,i)=>[l,i]).filter(x=>x[0].speaker==='child'),on=mine.filter(x=>read[x[1]]==='k').length;
  const name=ptFill(set.name),done=ptDone(k,set);
  return `<button type="button" class="chip pt-set ${n===PT.set?'on':''}" data-a="ptset" data-n="${n}" aria-pressed="${n===PT.set}" aria-label="${esc(name)}. ${on} of ${mine.length} lines read${done?'. Set done':''}"><span class="pt-face" aria-hidden="true">${set.re}</span><span>${esc(name)}${done?' ✓':''}<span class="wd-dots" aria-hidden="true">${mine.map(x=>`<i class="${read[x[1]]==='k'?'on':''}"></i>`).join('')}</span></span></button>`;
 }).join('')}</div>`;
}
function ptEndHtml(){
 return `<div class="wd-card wd-done"><span class="wd-emoji" aria-hidden="true">🎉</span><div class="wd-word" id="ptDone" tabindex="-1">Great talking!</div></div>
 <div class="row wd-btns"><button type="button" class="big alt" data-a="ptmode" data-v="act">🎭 Act it out</button><button type="button" class="big spk" data-a="ptreplay">🔁 Play again</button><button type="button" class="big go" data-a="ptnextset">Next set ▶</button></div>`;
}
function ptLookHtml(k){
 if(PT.done)return ptEndHtml();
 const set=ptSet(),line=ptLine(),mine=line.speaker==='child',n=set.lines.length;
 // A new card starts with its line hidden
 const card=`${P.cur}:${PT.set}:${PT.i}`;
 if(PT.card!==card){PT.card=card;PT.shown=PT.cue=!SS;PT.hi=null;}
 const role=ptFill(set.role),who=mine?'You say:':`${role.charAt(0).toUpperCase()+role.slice(1)} says:`;
 const text=ptFill(line.text),msg=PT.msg==='Listening...'&&!RD.rec?'':PT.msg;
 const canListen=mine&&k.listen.allowed&&!listenBlocker();
 return `<p class="note" style="text-align:center">Line ${PT.i+1} of ${n}.</p>
 <p class="pt-who"><span aria-hidden="true">${line.e}</span> ${esc(who)}</p>
 <div class="flash" id="ptflash" data-a="ptsay" role="button" tabindex="0" aria-label="${esc(line.key)}. Tap to hear it again.">${ptWordHtml(line)}</div>
 <div class="sw-line pt-line${PT.shown?'':' wd-wait'}" id="ptLineBox"><span class="pt-face" aria-hidden="true">${mine?PT_CHILD:set.re}</span><p>${ptTextHtml(line,text)}</p><button type="button" class="spk" data-a="ptline" aria-label="Hear the line">🔊</button></div>
 <p class="pt-cue${PT.cue?'':' wd-wait'}" id="ptCue">${mine?'<span aria-hidden="true">👂 👄</span> Your turn.':'<span aria-hidden="true">👂</span> Listen.'}</p>
 <div class="row"><button type="button" data-a="ptprev" aria-label="Previous line"${PT.i?'':' disabled'}>◀</button><button type="button" class="spk" data-a="ptsay">🔊 Hear it again</button><button type="button" data-a="ptskip" aria-label="Next line">▶</button></div>
 ${mine?'<div class="row"><button type="button" class="big go" data-a="ptknow">I can read it</button><button type="button" class="big alt" data-a="ptagain">Again</button></div>'
  :'<div class="row"><button type="button" class="big go" data-a="ptskip">Next ▶</button></div>'}
 ${canListen?`<div class="row"><button type="button" class="chip ${k.listen.on?'on':''}" data-a="rdtoggle" aria-pressed="${k.listen.on}">👂 Listen to me: ${k.listen.on?'on':'off'}</button>${listenActive()?`<button type="button" class="big go rd-mic" data-a="ptmic" aria-pressed="${!!RD.rec}">${RD.rec?'🎤 Listening...':'🎤 Tap and read'}</button>`:''}</div>`:''}
 <p class="rd-msg" style="text-align:center">${esc(msg)}</p>`;
}
function rPretend(){
 const k=kid(),set=ptSet();
 const mode=(id,label)=>`<button type="button" class="chip ${PT.mode===id?'on':''}" data-a="ptmode" data-v="${id}" aria-pressed="${PT.mode===id}">${label}</button>`;
 return `<h2>Pretend play</h2>
 <p class="note">Play a little talk together. You can be the other person too.</p>
 ${ptPickerHtml(k)}
 <h3 style="text-align:center"><span aria-hidden="true">${set.e}</span> ${esc(ptFill(set.name))}</h3>
 <div class="chips pt-sets" role="group" aria-label="Ways to play">${mode('look','👀 Look and listen')}${mode('act','🎭 Act it out')}</div>
 ${PT.mode==='act'?ptActHtml():ptLookHtml(k)}`;
}
function pretendClick(a,d){
 switch(a){
 case 'ptset':ptOpen(toInt(d.n,0,PRETEND_SETS.length-1,0));break;
 case 'ptsay':ptPlay();break;
 case 'ptline':gate([ptFill(ptLine().text)]);break;
 case 'ptprev':ptGo(PT.i-1);break;
 case 'ptskip':ptGo(PT.i+1);break;
 case 'ptknow':ptMark('k');break;
 case 'ptagain':ptMark('a');break;
 case 'ptmic':if(RD.rec){try{RD.rec.stop();}catch(e){}}else ptListen();break;
 // The second tap of a double tap must not answer the end screen before anyone has seen it
 case 'ptreplay':if(Date.now()-PT.doneAt>=MARK_GAP_MS)ptOpen(PT.set);break;
 case 'ptnextset':if(Date.now()-PT.doneAt>=MARK_GAP_MS)ptOpen(PT.set+1);break;
 case 'ptmode':ptSetMode(d.v);break;
 case 'ptask':ptAsk();break;
 case 'ptpick':ptPick(+d.i);break;
 case 'ptround':if(Date.now()-PT.doneAt>=MARK_GAP_MS){ptNewRound();go();pretendAuto();}break;
 default:return false;
 }
 return true;
}
document.addEventListener('keydown',e=>{
 if(MODAL||activePageKey()!=='pretend'||PT.mode!=='look'||PT.done)return;
 if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.id==='ptflash'){e.preventDefault();stopSpeech();ptPlay();}
 else if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&!(e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))){
  const by=e.key==='ArrowRight'?1:-1;
  if(PT.i+by<0)return;
  stopSpeech();ptGo(PT.i+by);
 }
});
