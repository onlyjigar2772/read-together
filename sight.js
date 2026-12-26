/* ===== SIGHT WORDS in the Reading section: flash cards for the same words that are traced. =====
   The words and sentences are SIGHT_ALL from data/tracing.js, shown here in sets of 8.
   Loaded before app.js, so only constants and functions run here at load time. */
const SIGHT_SET_SIZE=8;
const SIGHT_GROUPS=Array.from({length:Math.ceil(SIGHT_ALL.length/SIGHT_SET_SIZE)},(_,i)=>SIGHT_ALL.slice(i*SIGHT_SET_SIZE,(i+1)*SIGHT_SET_SIZE));
const SW={set:0,i:0,sent:false,msg:'',all:false}; // all = the All words listening grid
/* Saved as word -> 'k' (can read it) or 'a' (practise again) */
function normSight(k){
 const s=normObj(k.sight),out={};
 for(const x of SIGHT_ALL)if(s[x.w]==='k'||s[x.w]==='a')out[x.w]=s[x.w];
 k.sight=out;
}
const sightKnown=(k,list)=>list.filter(x=>k.sight[x.w]==='k').length;
const sightCard=()=>SIGHT_GROUPS[SW.set][SW.i];
const sightParts=x=>[{t:x.w,r:.7},450,x.w,600,x.s];
function sightSentenceHtml(x){
 return x.s.split(new RegExp(`\\b(${x.w})\\b`,'i')).map((p,i)=>i%2?`<mark>${esc(p)}</mark>`:esc(p)).join('');
}
/* Due for review, on the same spacing as tricky words */
function sightDue(k){
 const td=todayStr(),out=[];
 SIGHT_ALL.forEach(x=>{
  const status=k.sight&&k.sight[x.w];
  if(!status)return;
  const key='sight:'+x.w,h=k.history[key],st=streakDays(k,key);
  const gap=h&&h.last?daysBetween(h.last,td):1;
  const needGap=status==='a'?0:(st>=4?7:1);
  if(gap>=needGap&&(!h||h.last!==td||status==='a'))out.push({key,label:`Sight word "${x.w}"`,sub:status==='a'?'Practice again':(st?`${st}/4 day streak`:'Due for review'),section:'reading',subTab:'sight',action:{type:'sight',w:x.w},gap,st});
 });
 return out;
}
function sightOpen(w){
 const n=SIGHT_ALL.findIndex(x=>x.w===w);if(n<0)return;
 SW.set=Math.floor(n/SIGHT_SET_SIZE);SW.i=n%SIGHT_SET_SIZE;SW.msg='';SW.all=false;
 navigate('reading','sight');autoSpeak(sightParts(sightCard()));
}

/* Set picker, with All words after the last set */
function sightPickerHtml(k){
 const chip=(on,attrs,label)=>`<button type="button" class="chip ${on?'on':''}" ${attrs} aria-pressed="${on}">${label}</button>`;
 return `<div class="chips" role="group" aria-label="Word sets">${SIGHT_GROUPS.map((g,i)=>chip(!SW.all&&i===SW.set,`data-a="swset" data-n="${i}"`,`Set ${i+1} <small>${sightKnown(k,g)}/${g.length}</small>`)).join('')}${chip(SW.all,'data-a="swall"',`All words <small>${SIGHT_ALL.length}</small>`)}</div>`;
}
/* Every word, in set order. A listening reference: it reads progress and never changes it. */
function rSightAll(){
 const k=kid();
 return `<h2>Sight words</h2>
 ${sightPickerHtml(k)}
 <div class="sw-all-head"><h3>All words</h3><button type="button" class="spk" data-a="swhelp" aria-label="Hear: Tap a word to hear it">🔊</button></div>
 <p class="note">Tap a word to hear it. A ✓ marks a word already known.</p>
 <span id="swknown" hidden>Known word</span>
 <div class="sw-all">${SIGHT_ALL.map(x=>{const known=k.sight[x.w]==='k';return `<button type="button" data-a="swword" data-w="${esc(x.w)}" aria-label="Hear the word ${esc(x.w)}"${known?' aria-describedby="swknown"':''}>${esc(x.w)}${known?'<span class="sw-tick" aria-hidden="true">✓</span>':''}</button>`;}).join('')}</div>`;
}
let swHlTimer=null;
function sightSayWord(w){
 clearTimeout(swHlTimer);
 const clear=()=>document.querySelectorAll('.sw-all .hl').forEach(b=>b.classList.remove('hl'));
 clear();
 const btn=document.querySelector(`.sw-all [data-w="${w}"]`);
 if(btn){btn.classList.add('hl');swHlTimer=setTimeout(clear,900);}
 speakSeq([w]);
}
/* #reading/sight/all and #reading/sight */
function sightShowAll(on){
 stopListening();SW.all=on;SW.msg='';
 try{history.replaceState(null,'',routeHash());}catch(e){}
 go();
}

function rSight(){
 if(SW.all)return rSightAll();
 const k=kid(),cards=SIGHT_GROUPS[SW.set],x=sightCard(),st=k.sight[x.w],strk=streakDays(k,'sight:'+x.w);
 const done=sightKnown(k,cards);
 const msg=SW.msg==='Listening...'&&!RD.rec?'':SW.msg;
 const canListen=k.listen.allowed&&!listenBlocker();
 return `<h2>Sight words</h2>
 <p class="note">Words to know at a glance. Let your child try first, then tap the speaker to check.</p>
 ${sightPickerHtml(k)}
 <p class="note">Set ${SW.set+1}: ${done} of ${cards.length} known. Card ${SW.i+1} of ${cards.length}. ${strk?`Streak: <b>${strk} day${strk===1?'':'s'}</b>.`:''}</p>
 <progress class="sw-progress" max="${cards.length}" value="${done}" aria-label="Known words in set ${SW.set+1}">${done} of ${cards.length}</progress>
 <div class="chips"><button type="button" class="chip ${SW.sent?'on':''}" data-a="swmode" aria-pressed="${SW.sent}">📖 Read it in a sentence</button></div>
 <div class="flash ${st==='k'?'k':''} ${SW.sent?'sw-sent':''}" id="sflash" data-a="swsay" role="button" tabindex="0" aria-label="${esc(SW.sent?x.s:x.w)} Tap to hear.">${SW.sent?sightSentenceHtml(x):esc(x.w)}</div>
 <div class="row"><button type="button" data-a="swprev" aria-label="Previous word">◀</button><button type="button" class="spk" data-a="swsay" aria-label="Hear the word, then a sentence">🔊</button><button type="button" data-a="swnext" aria-label="Next word">▶</button></div>
 <div class="row"><button type="button" class="big go" data-a="swknow">I can read it</button><button type="button" class="big alt" data-a="swagain">Again</button></div>
 ${canListen?`<div class="row"><button type="button" class="chip ${k.listen.on?'on':''}" data-a="rdtoggle" aria-pressed="${k.listen.on}">👂 Listen to me: ${k.listen.on?'on':'off'}</button>${listenActive()?`<button type="button" class="big go rd-mic" data-a="swmic" aria-pressed="${!!RD.rec}">${RD.rec?'🎤 Listening...':'🎤 Tap and read'}</button>`:''}</div>`:''}
 <p class="rd-msg" style="text-align:center">${esc(msg)}</p>
 ${st?`<p style="text-align:center">${st==='k'?'✅ marked as known':'🔁 marked to practice'}</p>`:''}`;
}

function sightMove(by){
 stopListening();
 const n=SIGHT_GROUPS[SW.set].length;
 SW.i=(SW.i+by+n)%n;SW.msg='';go();
}
/* Every word in the set read today */
const sightSetDone=cards=>cards.every(x=>kid().sight[x.w]==='k'&&practisedToday(kid(),'sight:'+x.w));
function sightMark(status){
 const x=sightCard(),cards=SIGHT_GROUPS[SW.set],was=sightSetDone(cards);
 kid().sight[x.w]=status;
 recordPractice('sight:'+x.w,'review');
 if(status==='k'){MARKED_AT=Date.now();payItem('sightItem','sight:'+x.w);}
 const earned=status==='k'&&awardStar('sight:'+x.w);
 save();
 if(status==='k'){
  cheer('',earned);
  // Finishing a set pays like a game round (the existing gameRound rule), once a day for each set
  if(!was&&sightSetDone(cards))earnCoins('gameRound','sight-set-'+(SW.set+1));
 }
 sightMove(1);
}
/* Did the child say the sight word? In sentence mode the whole line is matched first. */
function sightHeard(x,sentence,alts){
 const want=sameSoundKey(x.w.toLowerCase());
 return matchReading(sentence?x.s:x.w,alts).some(r=>r.read&&sameSoundKey(r.word)===want);
}
function sightListen(){
 if(!listenActive())return;
 const SR=speechClass(),x=sightCard(),sentence=SW.sent;
 const here=()=>`${P.cur}:${SW.set}:${SW.i}:${SW.sent}`,at=here();
 stopSpeech();
 const rec=new SR();
 rec.lang=(VOICE&&/^en/i.test(VOICE.lang))?VOICE.lang.replace('_','-'):'en-US';
 rec.interimResults=false;rec.maxAlternatives=5;rec.continuous=false;
 let alts=[],error='';
 rec.onresult=e=>{alts=heardAlternatives(e.results);};
 rec.onerror=e=>{error=(e&&e.error)||'error';};
 rec.onend=()=>{
  clearTimeout(RD.timer);RD.rec=null;
  if(activePageKey()!=='sight'||here()!==at)return;
  SW.msg=!alts.length
   ?((error==='not-allowed'||error==='service-not-allowed')?'The microphone is not allowed. Allow it in the browser settings, or turn listening off.'
    :error==='network'?'Listening needs the internet. Check the connection and try again.':'I did not hear anything. Tap and try again.')
   :sightHeard(x,sentence,alts)?`You read “${x.w}”! Now tap I can read it.`:'Good trying! Listen, then try again.';
  go();announce(SW.msg);
 };
 RD.rec=rec;SW.msg='Listening...';
 try{rec.start();}catch(e){RD.rec=null;SW.msg='The microphone could not start. Tap to try again.';go();return;}
 RD.timer=setTimeout(()=>{try{rec.stop();}catch(e){}},LISTEN_MS);
 go();announce('Listening');
}

function sightClick(a,d){
 switch(a){
 case 'swset':SW.set=toInt(d.n,0,SIGHT_GROUPS.length-1,0);SW.i=0;sightShowAll(false);break;
 case 'swall':sightShowAll(true);break;
 case 'swword':sightSayWord(d.w);break;
 case 'swhelp':speakSeq(['Tap a word to hear it.']);break;
 case 'swprev':sightMove(-1);break;
 case 'swnext':sightMove(1);break;
 case 'swmode':stopListening();SW.sent=!SW.sent;SW.msg='';go();break;
 case 'swsay':speakSeq(sightParts(sightCard()));break;
 case 'swknow':sightMark('k');break;
 case 'swagain':sightMark('a');break;
 case 'swmic':if(RD.rec){try{RD.rec.stop();}catch(e){}}else sightListen();break;
 default:return false;
 }
 return true;
}
document.addEventListener('keydown',e=>{
 if(MODAL||SW.all||activePageKey()!=='sight')return; // the grid's buttons handle their own keys
 if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.id==='sflash'){e.preventDefault();speakSeq(sightParts(sightCard()));}
 else if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&!(e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)))sightMove(e.key==='ArrowRight'?1:-1);
});
