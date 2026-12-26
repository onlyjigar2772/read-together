/* ===== SIGHT WORDS in the Reading section: flash cards for the same words that are traced. =====
   The words and sentences are SIGHT_ALL from data/tracing.js, shown here in sets of 8.
   Loaded before app.js, so only constants and functions run here at load time. */
const SIGHT_SET_SIZE=8;
const SIGHT_GROUPS=Array.from({length:Math.ceil(SIGHT_ALL.length/SIGHT_SET_SIZE)},(_,i)=>SIGHT_ALL.slice(i*SIGHT_SET_SIZE,(i+1)*SIGHT_SET_SIZE));
// all = the All words listening grid. shown = the sentence is on screen. hi = letter index or 'word' being said. run = the current card sequence
const SW={set:0,i:0,msg:'',all:false,card:'',shown:false,hi:null,run:0,playing:false};
/* Letter names as the voice should say them: a lone letter is not always read as its name. The screen keeps the letter. */
const SIGHT_LETTER_NAMES={a:'ay',b:'bee',c:'see',d:'dee',e:'ee',f:'eff',g:'jee',h:'aitch',i:'eye',j:'jay',k:'kay',l:'el',m:'em',n:'en',o:'oh',p:'pee',q:'cue',r:'ar',s:'ess',t:'tee',u:'you',v:'vee',w:'double you',x:'ex',y:'why',z:'zee'};
const SIGHT_GAP={letter:400,word:700,again:500,sentence:600};
/* Saved as word -> 'k' (can read it) or 'a' (practise again) */
function normSight(k){
 const s=normObj(k.sight),out={};
 for(const x of SIGHT_ALL)if(s[x.w]==='k'||s[x.w]==='a')out[x.w]=s[x.w];
 k.sight=out;
}
const sightKnown=(k,list)=>list.filter(x=>k.sight[x.w]==='k').length;
const sightCard=()=>SIGHT_GROUPS[SW.set][SW.i];
/* The card read in order: spell it, say the word twice, then show and read the sentence.
   step(hi, shown, say) moves the screen with the voice; the functions run between the utterances in speakSeq. */
function sightParts(x,step){
 const parts=[];
 x.w.split('').forEach((c,i)=>parts.push(i?SIGHT_GAP.letter:0,()=>step(i,false),SIGHT_LETTER_NAMES[c.toLowerCase()]||c));
 parts.push(SIGHT_GAP.word,()=>step('word',false,x.w),{t:x.w,r:.8},SIGHT_GAP.again,x.w,SIGHT_GAP.sentence,()=>step(null,true,x.s),x.s);
 return parts;
}
const sightWordHtml=x=>`<span class="sw-word${SW.hi==='word'?' hl':''}">${x.w.split('').map((c,i)=>`<span class="sw-l${SW.hi===i?' hl':''}">${esc(c)}</span>`).join('')}</span>`;
/* Updates the card without redrawing the page */
function sightPaint(){
 const f=$('#sflash');if(f)f.innerHTML=sightWordHtml(sightCard());
 const b=$('#swSentBox');if(b)b.hidden=!SW.shown;
}
/* Plays the whole card. praise is said first, after "I can read it". In Strict the answer buttons wait for the end. */
function sightPlay(praise){
 if(activePageKey()!=='sight'||SW.all||!hasKid())return;
 const x=sightCard(),run=++SW.run;
 SW.hi=null;SW.shown=!SS;sightPaint();
 if(!SS)return;
 const step=(hi,shown,say)=>{
  if(run!==SW.run)return;
  SW.hi=hi;if(shown)SW.shown=true;sightPaint();
  if(say)announce(say);
 };
 const parts=sightParts(x,step);
 if(praise)parts.unshift(praise,300);
 const end=()=>{if(run!==SW.run)return;SW.playing=false;SW.hi=null;sightPaint();};
 SW.playing=true;
 const said=speakSeq(parts).then(end,end);
 // Allow for the voice starting each short utterance
 if(strictOn())lockFor(speechMs(parts)+parts.length*250+2000,said);else releaseLock();
}
/* A card was opened: it reads itself, unless auto-speak is off */
function sightAuto(praise){if(VS.auto)sightPlay(praise);}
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
 SW.set=Math.floor(n/SIGHT_SET_SIZE);SW.i=n%SIGHT_SET_SIZE;SW.msg='';SW.all=false;SW.card='';
 navigate('reading','sight'); // opening the page reads the card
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
 SW.card='';SW.run++;
 try{history.replaceState(null,'',routeHash());}catch(e){}
 go();
 if(!on)sightAuto();
}

function rSight(){
 if(SW.all)return rSightAll();
 const k=kid(),cards=SIGHT_GROUPS[SW.set],x=sightCard(),st=k.sight[x.w],strk=streakDays(k,'sight:'+x.w);
 const done=sightKnown(k,cards);
 // A new card starts with its sentence hidden
 const card=`${P.cur}:${SW.set}:${SW.i}`;
 if(SW.card!==card){SW.card=card;SW.shown=!SS;SW.hi=null;}
 const msg=SW.msg==='Listening...'&&!RD.rec?'':SW.msg;
 const canListen=k.listen.allowed&&!listenBlocker();
 return `<h2>Sight words</h2>
 <p class="note">Words to know at a glance. Let your child try first, then tap the speaker to check.</p>
 ${sightPickerHtml(k)}
 <p class="note">Set ${SW.set+1}: ${done} of ${cards.length} known. Card ${SW.i+1} of ${cards.length}. ${strk?`Streak: <b>${strk} day${strk===1?'':'s'}</b>.`:''}</p>
 <progress class="sw-progress" max="${cards.length}" value="${done}" aria-label="Known words in set ${SW.set+1}">${done} of ${cards.length}</progress>
 <div class="flash ${st==='k'?'k':''}" id="sflash" data-a="swsay" role="button" tabindex="0" aria-label="${esc(x.w)}. Tap to hear it again.">${sightWordHtml(x)}</div>
 <div class="sw-line" id="swSentBox"${SW.shown?'':' hidden'}><p>${sightSentenceHtml(x)}</p><button type="button" class="spk" data-a="swsent" aria-label="Hear the sentence">🔊</button></div>
 <div class="row"><button type="button" data-a="swprev" aria-label="Previous word">◀</button><button type="button" class="spk" data-a="swsay">🔊 Hear it again</button><button type="button" data-a="swnext" aria-label="Next word">▶</button></div>
 <div class="row"><button type="button" class="big go" data-a="swknow">I can read it</button><button type="button" class="big alt" data-a="swagain">Again</button></div>
 ${canListen?`<div class="row"><button type="button" class="chip ${k.listen.on?'on':''}" data-a="rdtoggle" aria-pressed="${k.listen.on}">👂 Listen to me: ${k.listen.on?'on':'off'}</button>${listenActive()?`<button type="button" class="big go rd-mic" data-a="swmic" aria-pressed="${!!RD.rec}">${RD.rec?'🎤 Listening...':'🎤 Tap and read'}</button>`:''}</div>`:''}
 <p class="rd-msg" style="text-align:center">${esc(msg)}</p>
 ${st?`<p style="text-align:center">${st==='k'?'✅ marked as known':'🔁 marked to practice'}</p>`:''}`;
}

function sightMove(by,praise){
 stopListening();
 const n=SIGHT_GROUPS[SW.set].length;
 SW.i=(SW.i+by+n)%n;SW.msg='';SW.card='';SW.run++;go();
 sightAuto(praise);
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
 let praise='';
 if(status==='k'){
  // With auto-speak on, the praise leads into the next card, which would otherwise cut it off
  if(VS.auto&&SS){praise=pick(PRAISE);toast(earned===false?'👏 '+praise:'🌟 '+praise,false);}
  else cheer('',earned);
  // Finishing a set pays like a game round (the existing gameRound rule), once a day for each set
  if(!was&&sightSetDone(cards))earnCoins('gameRound','sight-set-'+(SW.set+1));
 }
 sightMove(1,praise);
}
/* Did the child say the sight word? Alone, or inside the whole line once it is on screen. */
function sightHeard(x,sentence,alts){
 const want=sameSoundKey(x.w.toLowerCase());
 return matchReading(sentence?x.s:x.w,alts).some(r=>r.read&&sameSoundKey(r.word)===want);
}
function sightListen(){
 if(!listenActive())return;
 const SR=speechClass(),x=sightCard();
 const here=()=>`${P.cur}:${SW.set}:${SW.i}`,at=here();
 stopSpeech();sightPaint();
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
   :sightHeard(x,false,alts)||(SW.shown&&sightHeard(x,true,alts))?`You read “${x.w}”! Now tap I can read it.`:'Good trying! Listen, then try again.';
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
 case 'swsay':sightPlay();break;
 case 'swsent':SW.run++;gate([sightCard().s]);break;
 case 'swknow':sightMark('k');break;
 case 'swagain':sightMark('a');break;
 case 'swmic':if(RD.rec){try{RD.rec.stop();}catch(e){}}else sightListen();break;
 default:return false;
 }
 return true;
}
document.addEventListener('keydown',e=>{
 if(MODAL||SW.all||activePageKey()!=='sight')return; // the grid's buttons handle their own keys
 if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.id==='sflash'){e.preventDefault();stopSpeech();sightPlay();}
 else if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&!(e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))){stopSpeech();sightMove(e.key==='ArrowRight'?1:-1);}
});
