/* ===== PRETEND PLAY in the Reading section: short conversations, one sentence on each card, one tap to go on.
   The sets are PRETEND_SETS from data/pretend.js. Loaded before app.js, so only constants and functions run here at load time. ===== */
// named = the address names the set. lab = the "says" label is being said. hi = position of the word being said. run = the current sentence or question
// act = the round being acted out. step = the answer being said back; hl = the reply being read aloud
// group = the People I know group on screen ('' for a built-in set); set is then the position in that group
const PT={set:0,group:'',i:0,mode:'look',named:false,done:false,doneAt:0,lab:false,hi:null,run:0,playing:false,timer:null,hlTimer:null,msg:'',act:null,step:0,actTimer:null,hl:-1};
/* Raise when lines are rewritten: saved line marks point at positions, so older ones are dropped */
const PT_LINES_V=3;
const PT_CHILD='🧒';
// Added items load after the page opens, so a People I know set that is not there (yet) shows a built-in one
const ptSet=()=>ptPeopleSet()||PRETEND_SETS[Math.min(PT.set,PRETEND_SETS.length-1)];
const ptIndex=set=>Math.min(PT.i,set.lines.length-1);
const ptLine=()=>{const set=ptSet();return set.lines[ptIndex(set)];};
/* Built-in lines have names filled in; a parent's sentence about a person is used as typed */
const ptText=line=>line.person?line.text:ptFill(line.text);
const ptSetName=set=>set.people?set.name:ptFill(set.name);
const ptKey=(set,i)=>`pretend:${set.id}:${i}`;

/* ---- Names: what a parent typed for this child (Parent area), else an item in My world on this device, else a plain word.
   Looked up only when a line is shown or spoken. Only the typed names are saved. ---- */
const PT_NAME_MAX=30;
/* says: the sentence of a My world item on that page that tells who it is (not "my teacher's room") */
const PT_NAME_FIELDS=[
 {key:'teacher',label:"Teacher's name",dflt:'teacher',page:'school',says:/\bmy\s+(class\s+)?teacher\b(?!['’])/i},
 {key:'musicTeacher',label:"Music teacher's name",dflt:'teacher',page:'activities',says:/\b(music|piano)\s+teacher\b(?!['’])/i},
 {key:'mom',label:'What they call Mom',dflt:'Mom',page:'family',says:/\bmy (mom|mommy|mum|mother)\b(?!['’])/i},
 {key:'dad',label:'What they call Dad',dflt:'Dad',page:'family',says:/\bmy (dad|daddy|father)\b(?!['’])/i}
];
const ptCleanName=v=>typeof v==='string'?v.replace(/\s+/g,' ').trim().slice(0,PT_NAME_MAX).trim():'';
const ptNoNames=()=>Object.fromEntries(PT_NAME_FIELDS.map(f=>[f.key,'']));
function normNames(k){
 const n=normObj(k.ptNames);
 k.ptNames=Object.fromEntries(PT_NAME_FIELDS.map(f=>[f.key,ptCleanName(n[f.key])]));
}
/* The name of this child's added item whose sentence says who it is; one made only for this child wins */
function ptOwn(page,says,k){
 const me=(k&&k.wid)||'';
 const l=WPH.filter(p=>p.page===page&&!p.w&&(!p.only||p.only===me)&&says.test(p.sentence)).sort(worldByOrder);
 const it=l.find(p=>p.only)||l[0];
 return it?it.name:'';
}
/* The name in use for one field and one child, and where it came from */
function ptName(f,k){
 const typed=ptCleanName(k.ptNames&&k.ptNames[f.key]);
 if(typed)return {value:typed,from:'typed here'};
 const item=ptOwn(f.page,f.says,k);
 return item?{value:item,from:`from My world: ${item}`}:{value:f.dflt,from:'default'};
}
const ptNames=()=>Object.assign({childName:kid().name},Object.fromEntries(PT_NAME_FIELDS.map(f=>[f.key,ptName(f,kid()).value])));
function ptFill(text){
 const names=ptNames();
 return text.replace(/\{(childName|teacher|musicTeacher|mom|dad)\}/g,(m,key,at)=>at?names[key]:names[key].charAt(0).toUpperCase()+names[key].slice(1));
}

/* ---- Parent area: Names for Pretend play, for each child ---- */
const ptUsedText=(f,k)=>{const n=ptName(f,k);return `Used now: ${n.value} (${n.from})`;};
function ptNamesPanelHtml(){
 return `<h2>Names for Pretend play</h2>
 <p class="note">Type a name to use it in Pretend play. Leave a box empty to use the name from My world, or else the plain word. Typed names are saved on this device and are part of the backup file.</p>
 ${SAVE_LOCK?'<p class="warn-note" role="alert">Names cannot be saved until the save problem is resolved.</p>':''}
 ${P.kids.map((k,i)=>`<div class="panel"><h3><span aria-hidden="true">${esc(k.av)}</span> ${esc(k.name)}</h3>${PT_NAME_FIELDS.map(f=>`<p><label for="ptn-${i}-${f.key}"><b>${esc(f.label)}</b></label><br><input class="nm" id="ptn-${i}-${f.key}" data-ptn="${f.key}" data-i="${i}" maxlength="${PT_NAME_MAX}" autocomplete="off" value="${esc((k.ptNames&&k.ptNames[f.key])||'')}" aria-describedby="ptnu-${i}-${f.key}"><br><span class="note" id="ptnu-${i}-${f.key}">${esc(ptUsedText(f,k))}</span></p>`).join('')}</div>`).join('')}`;
}
/* Saved as it is typed, without redrawing the page, so the cursor stays in the box */
document.addEventListener('input',e=>{
 const t=e.target,key=t&&t.dataset&&t.dataset.ptn,f=key&&PT_NAME_FIELDS.find(x=>x.key===key);
 if(!f||!U.parentUnlocked)return;
 const i=+t.dataset.i,k=P.kids[i];
 if(!k)return;
 k.ptNames=Object.assign(ptNoNames(),k.ptNames,{[key]:ptCleanName(t.value)});
 save();
 const used=$(`#ptnu-${i}-${key}`);
 if(used)used.textContent=ptUsedText(f,k);
});

/* ---- People I know: sets made when shown from this child's added My world items about people.
   Nothing made here is saved; only item ids and marks are. ---- */
const PT_GROUPS=[
 {id:'family',name:'Family',e:'👪'},
 {id:'school',name:'School',e:'🏫'},
 {id:'friends',name:'Friends',e:'🧑‍🤝‍🧑'}
];
const PT_PEOPLE_SIZE=6;
/* A school item is a person only if its sentence says so: not a room, a street or the start time */
const PT_PERSON_WORD=/\b(teachers?|principal|librarian|counsell?or|nurse|coach|friends?)\b(?!['’])/i;
function ptPeopleIn(group,k){
 const me=(k&&k.wid)||'';
 return WPH.filter(p=>p.page===group&&!p.w&&(!p.only||p.only===me)&&(group!=='school'||(PT_PERSON_WORD.test(p.sentence)&&!/^\d/.test(p.name)))).sort(worldByOrder)
  .map(p=>({speaker:'child',person:true,id:p.id,name:p.name,e:p.e||'🧑',photo:p.data,text:p.sentence||worldDefaultSentence(p.name)}));
}
/* Every set for a child, in group order, each group split into sixes in My world order */
function ptPeopleSets(k){
 return PT_GROUPS.flatMap(g=>{
  const all=ptPeopleIn(g.id,k);
  return Array.from({length:Math.ceil(all.length/PT_PEOPLE_SIZE)},(_,n)=>({people:true,group:g.id,n,id:`people-${g.id}-${n+1}`,name:`${g.name} ${n+1}`,e:g.e,re:g.e,lines:all.slice(n*PT_PEOPLE_SIZE,(n+1)*PT_PEOPLE_SIZE)}));
 });
}
/* The People I know set on screen, or null. A number past the end shows the last one and is not written back. */
function ptPeopleSet(){
 if(!PT.group||!hasKid())return null;
 const sets=ptPeopleSets(kid()).filter(s=>s.group===PT.group);
 return sets[Math.min(PT.set,sets.length-1)]||null;
}
/* {read: item id -> 'k' or 'a', acted: item id -> 1 once a Who is it? round with that person is finished} */
function normPeople(k){
 const p=normObj(k.ptPeople),pick=(v,ok)=>Object.fromEntries(Object.entries(normObj(v)).filter(([id,m])=>WORLD_EXTRA_ID.test(id)&&ok(m)).slice(0,500));
 k.ptPeople={read:pick(p.read,m=>m==='k'||m==='a'),acted:pick(p.acted,m=>m===1)};
}
const ptPeopleData=k=>(k.ptPeople=k.ptPeople||{read:{},acted:{}});
const ptPeopleRead=k=>(k.ptPeople&&k.ptPeople.read)||{};
const ptPeopleDone=(k,set)=>set.lines.every(l=>k.ptPeople&&k.ptPeople.acted[l.id]);
const ptKeyFor=(set,i)=>set.people?`pretend:people:${set.lines[i].id}`:ptKey(set,i);
function ptMark(set,i,mark){
 if(set.people)ptPeopleData(kid()).read[set.lines[i].id]=mark;
 else ptData(kid(),set).read[i]=mark;
}

/* ---- Saved per child: set id -> {v: lines version, read: line position -> 'k' (can say it) or 'a' (practise again), done: times acted out}.
   Line marks and their review history from older lines are dropped; coins and times done are kept. ---- */
function normPretend(k){
 normNames(k);
 normPeople(k);
 const p=normObj(k.pretend),history=normObj(k.history),out={};
 for(const set of PRETEND_SETS){
  if(!p[set.id])continue;
  const v=normObj(p[set.id]),current=v.v===PT_LINES_V,was=current?normObj(v.read):{},read={};
  if(!current)Object.keys(history).filter(key=>key.startsWith(`pretend:${set.id}:`)).forEach(key=>delete history[key]);
  set.lines.forEach((l,i)=>{if(l.speaker==='child'&&(was[i]==='k'||was[i]==='a'))read[i]=was[i];});
  out[set.id]={v:PT_LINES_V,read,done:toInt(v.done,0,100000,0)};
 }
 k.pretend=out;
}
const ptData=(k,set)=>(k.pretend[set.id]=k.pretend[set.id]||{v:PT_LINES_V,read:{},done:0});
const ptRead=(k,set)=>(k.pretend[set.id]&&k.pretend[set.id].read)||{};
const ptDone=(k,set)=>!!(k.pretend[set.id]&&k.pretend[set.id].done);

/* ---- Routes: #reading/pretend, #reading/pretend/set/N, #reading/pretend/people/<group>/N, each with /act ---- */
const pretendHash=()=>'#reading/pretend'+(PT.group?`/people/${PT.group}/${PT.set+1}`:PT.named||PT.mode==='act'?`/set/${PT.set+1}`:'')+(PT.mode==='act'?'/act':'');
function ptUrl(){try{history.replaceState(null,'',routeHash());}catch(e){}}
/* The page was opened again: nothing from before is still running */
function pretendEnter(){
 ptClear();clearTimeout(PT.actTimer);
 Object.assign(PT,{lab:false,hi:null,playing:false,msg:'',act:null,hl:-1});PT.run++;PT.step++;
}
/* The set named in the address, counted from 1; 0 means not named */
function pretendRoute(set,view,group){
 pretendEnter();
 const people=PT_GROUPS.some(g=>g.id===group)?group:'';
 if(set){PT.group=people;PT.set=(people?set:Math.min(set,PRETEND_SETS.length))-1;PT.i=0;PT.done=false;}
 else if(PT.group){PT.group='';PT.set=0;PT.i=0;PT.done=false;}
 PT.named=!!set;PT.mode=view==='act'?'act':'look';
}

/* ---- The card: who says it, a short pause, then one sentence, read once, each word lit as it is said ---- */
const ptClear=()=>{clearTimeout(PT.timer);clearTimeout(PT.hlTimer);};
const ptWords=text=>text.split(/\s+/);
const ptWordsHtml=text=>ptWords(text).map((w,i)=>`<span class="pt-w${PT.hi===i?' hl':''}">${esc(w)}</span>`).join(' ');
const PT_LABEL_PAUSE_MS=400;
/* What the label says aloud: who is speaking, or on a People I know card the person's name */
const ptLabelSpoken=()=>ptLine().person?`${ptLine().name}.`:`${ptWho()},`;
/* Who says the card's line: "You say" on the child's line, otherwise the other person, names filled in */
function ptWho(){
 const line=ptLine();
 if(line.speaker==='child')return 'You say';
 const role=ptFill(line.role||ptSet().role);
 return `${role.charAt(0).toUpperCase()+role.slice(1)} says`;
}
/* Updates the label and the sentence without redrawing the page */
function ptPaint(){
 if(activePageKey()!=='pretend'||PT.mode!=='look'||PT.done)return;
 const who=$('#ptWho');
 if(who&&who.classList)who.classList.toggle('hl',PT.lab);
 const s=$('#ptSentence');
 if(s)s.innerHTML=ptWordsHtml(ptText(ptLine()));
}
/* The sentence for speakSeq. The voice's word events move the light; until one arrives (some voices
   send none) a timer moves it, by the length of each word. */
function ptSentenceParts(text,run){
 const words=ptWords(text),starts=[];
 words.reduce((from,w)=>{const at=text.indexOf(w,from);starts.push(at);return at+w.length;},0);
 const light=i=>{if(run!==PT.run)return;PT.hi=i;ptPaint();};
 const tick=i=>{
  if(run!==PT.run)return;
  light(i);
  if(i+1<words.length)PT.hlTimer=setTimeout(()=>tick(i+1),(words[i].length+1)*80/VS.rate);
 };
 const onWord=at=>{
  if(run!==PT.run||!PT.playing)return;
  clearTimeout(PT.hlTimer);
  light(Math.max(0,starts.filter(x=>x<=at).length-1));
 };
 return [()=>tick(0),{t:text,onWord}];
}
/* The label for speakSeq, lit as a whole while it is said, then the pause */
function ptLabelParts(run){
 const light=on=>()=>{if(run!==PT.run)return;PT.lab=on;ptPaint();};
 return [light(true),ptLabelSpoken(),light(false),PT_LABEL_PAUSE_MS];
}
/* Reads the card's label and sentence, then waits for a tap. praise is said first, after "I can read it". */
function ptPlay(praise){
 if(activePageKey()!=='pretend'||PT.mode!=='look'||PT.done||!hasKid())return;
 const run=++PT.run;
 ptClear();PT.lab=false;PT.hi=null;ptPaint();
 if(!SS)return;
 const parts=[...ptLabelParts(run),...ptSentenceParts(ptText(ptLine()),run)];
 if(praise)parts.unshift(praise,300);
 const ms=speechMs(parts)+parts.length*250+2000;
 const done=()=>{
  if(run!==PT.run||!PT.playing)return;
  ptClear();PT.playing=false;PT.lab=false;PT.hi=null;ptPaint();
 };
 PT.playing=true;
 const said=speakSeq(parts).then(done,done);
 // Never stuck, even if the voice never reports the end
 PT.timer=setTimeout(done,Math.max(LOCK_MAX_MS,ms));
 if(strictOn())lockFor(ms,said);else releaseLock();
}
/* Called by stopSpeech: a tap stops the talking and the light */
function pretendStopped(){
 ptClear();
 if(!PT.playing)return;
 PT.run++;PT.playing=false;PT.lab=false;PT.hi=null;PT.hl=-1;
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
 ptClear();PT.run++;
 Object.assign(PT,{lab:false,hi:null,playing:false,msg:''});
 if(i>=ptSet().lines.length){
  Object.assign(PT,{done:true,doneAt:Date.now()});
  go();
  const h=$('#ptDone');if(h&&h.focus)h.focus({preventScroll:true});
  announce('Set done!');
  if(VS.auto)speakSeq(praise?[praise,300,'Set done!']:['Set done!']);
  return;
 }
 PT.done=false;PT.i=Math.max(0,i);
 go();
 if(VS.auto)ptPlay(praise);
}
function ptOpen(n){
 const count=PRETEND_SETS.length;
 pretendEnter();
 Object.assign(PT,{set:((n%count)+count)%count,group:'',i:0,mode:'look',done:false,named:true});
 ptUrl();go();pretendAuto();
}
function ptOpenPeople(group,n){
 pretendEnter();
 Object.assign(PT,{group,set:n,i:0,mode:'look',done:false,named:true});
 ptUrl();go();pretendAuto();
}
/* The set after the one on screen: People I know sets go round among themselves */
function ptOpenNext(){
 const now=ptPeopleSet();
 if(!now){ptOpen(PT.set+1);return;}
 const sets=ptPeopleSets(kid()),next=sets[(sets.findIndex(s=>s.id===now.id)+1)%sets.length];
 ptOpenPeople(next.group,next.n);
}
/* "Next" on the other person's line. The double tap guard covers it, so one card is never skipped. */
function ptNext(){
 if(PT.done||ptLine().speaker!=='other')return;
 MARKED_AT=Date.now();
 ptGo(PT.i+1);
}
/* "Again" plays the label and sentence again; on the child's own line it also marks it for practice */
function ptAgain(){
 if(PT.done)return;
 const set=ptSet(),i=ptIndex(set);
 if(set.lines[i].speaker==='child'){
  ptMark(set,i,'a');
  recordPractice(ptKeyFor(set,i),'review');
  save();go();
 }
 ptPlay();
}
/* "I can read it" pays the line coin and moves on */
function ptKnow(){
 const set=ptSet(),i=ptIndex(set),line=set.lines[i],key=ptKeyFor(set,i);
 if(PT.done||line.speaker!=='child')return;
 ptMark(set,i,'k');
 recordPractice(key,'review');
 MARKED_AT=Date.now();
 payItem('pretendLine',key);
 const earned=awardStar(key);
 save();
 let praise='';
 // With auto-speak on, the praise leads into the next card, which would otherwise cut it off
 if(VS.auto&&SS){praise=pick(PRAISE);toast(earned===false?'👏 '+praise:'🌟 '+praise,false);}
 else cheer('',earned);
 ptGo(i+1,praise);
}
/* Did the child say the line? Names are not asked for, and one missed word is fine in a longer line. */
function ptHeard(line,alts){
 const text=line.person?line.text.split(line.name).join(' '):line.text.replace(/\{\w+\}/g,' ');
 const res=matchReading(text,alts);
 return res.filter(r=>r.read).length>=(res.length>2?res.length-1:res.length);
}
function ptListen(){
 if(!listenActive()||PT.done)return;
 const SR=speechClass(),line=ptLine();
 const here=()=>`${P.cur}:${PT.group}:${PT.set}:${PT.i}`,at=here();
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

/* ---- Act it out: the other person asks, the child taps a reply. There is never a wrong answer.
   On a People I know set it is Who is it?: two pictures and "Where is <name>?". ---- */
/* Another person to stand beside this one: from the set itself, or from another group when the set has only one.
   null when this child has only one person, so there is nobody to choose between. */
function ptDistractor(set,ans,sets){
 const named=list=>list.filter(x=>x.id!==ans.id&&x.name.toLowerCase()!==ans.name.toLowerCase());
 const clear=list=>named(list).filter(x=>(x.photo||x.e)!==(ans.photo||ans.e));
 const others=sets.filter(s=>s.group!==set.group).flatMap(s=>s.lines),all=sets.flatMap(s=>s.lines);
 const near=named(set.lines).length?set.lines:others;
 const pool=[clear(near),named(near),clear(all),named(all)].find(l=>l.length);
 return pool?pick(pool):null;
}
function ptPeopleRounds(set){
 const sets=ptPeopleSets(kid());
 return shuffle(set.lines).map(ans=>{
  const other=ptDistractor(set,ans,sets);
  if(!other)return null;
  const choice=(x,right)=>({id:x.id,name:x.name,e:x.e,photo:x.photo,text:x.text,right});
  return {id:ans.id,prompt:`Where is ${ans.name}?`,choices:shuffle([choice(ans,true),choice(other,false)])};
 }).filter(Boolean);
}
function ptNewRound(){
 clearTimeout(PT.actTimer);PT.step++;
 const set=ptSet();
 const qs=set.people?ptPeopleRounds(set):set.act.map(a=>({prompt:a.prompt,choices:shuffle([{text:a.right,e:a.rightE,right:true},{text:a.other,e:a.otherE,right:false}])}));
 PT.act={id:PT.step,set:set.id,people:!!set.people,qs,q:0,answered:'',done:false};
 PT.hl=-1;
}
function ptPaintChoices(){
 if(activePageKey()!=='pretend'||PT.mode!=='act')return;
 document.querySelectorAll('.pt-choice').forEach((b,i)=>b.classList.toggle('pt-hl',i===PT.hl));
}
/* The question, then both replies, so they can be chosen without reading */
function ptAsk(auto){
 const f=PT.act;
 if(activePageKey()!=='pretend'||PT.mode!=='act'||!f||f.done||f.answered||!f.qs.length||!hasKid()||(auto&&!VS.auto))return;
 const q=f.qs[f.q],run=++PT.run;
 ptClear();PT.hl=-1;
 if(!SS)return;
 const light=n=>()=>{if(run!==PT.run)return;PT.hl=n;ptPaintChoices();};
 // Who is it? says only the question: the choices are pictures
 const parts=f.people?[q.prompt]:[ptFill(q.prompt),700,light(0),ptFill(q.choices[0].text),600,light(1),ptFill(q.choices[1].text),light(-1)];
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
 const answer=q.choices.find(x=>x.right),reply=f.people?(c.right?answer.text:`Here is ${answer.name}.`):ptFill(answer.text);
 let parts=[reply];
 if(c.right){
  const praise=pick(PRAISE);toast('🌟 '+praise,false);
  payItem('pretendAct',f.people?`pretendact:people:${q.id}`:`pretendact:${f.set}:${f.q}`);
  parts=f.people?[praise,300,reply]:[praise,300,ptFill(q.prompt),500,reply];
 }else announce(reply);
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
 if(f.people)f.qs.forEach(q=>ptPeopleData(kid()).acted[q.id]=1);
 else ptData(kid(),ptSet()).done++;
 recordPractice('pretendset:'+f.set,'play');
 awardStar('pretendset:'+f.set);
 save();
 // Finishing a built-in set pays like a game round (the existing gameRound rule), once a day for each set
 if(!f.people)earnCoins('gameRound','pretend-set-'+(PT.set+1));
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
const ptArt=x=>x.photo?`<img class="wd-img" src="${x.photo}" alt="">`:`<span class="wd-emoji" aria-hidden="true">${esc(x.e)}</span>`;
function ptActHtml(){
 const set=ptSet();
 // A round belongs to one set: the added items may have arrived since it was made
 if(!PT.act||PT.act.set!==set.id)ptNewRound();
 const f=PT.act;
 if(!f.qs.length)return '<p class="note" style="text-align:center">Add one more person to play Who is it?</p>';
 if(f.done)return `<div class="wd-card wd-done"><span class="wd-emoji" aria-hidden="true">🎉</span><div class="wd-word" id="ptDone" tabindex="-1">Set done!</div></div>
 <div class="row wd-btns"><button type="button" class="big spk" data-a="ptround">🔁 Play again</button><button type="button" class="big go" data-a="ptnextset">Next set ▶</button></div>`;
 const q=f.qs[f.q];
 if(f.people){
  // Names go under the pictures only when the two pictures look the same
  const same=(q.choices[0].photo||q.choices[0].e)===(q.choices[1].photo||q.choices[1].e);
  return `<div class="pt-ask"><p>${esc(q.prompt)}</p><button type="button" class="spk" data-a="ptask" aria-label="Hear the question">🔊</button></div>
 <div class="wd-two">${q.choices.map((c,i)=>`<button type="button" class="wd-choice pt-choice${f.answered&&c.right?' glow':''}" data-a="ptpick" data-i="${i}" aria-label="${esc(c.name)}">${ptArt(c)}${same?`<span>${esc(c.name)}</span>`:''}</button>`).join('')}</div>
 <p class="note" style="text-align:center">Tap the picture. ${f.q+1} of ${f.qs.length}</p>`;
 }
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
 const read=ptPeopleRead(k),people=ptPeopleSets(k);
 const peopleSets=people.map(set=>[set.name,ptPeopleDone(k,set),`${set.lines.filter(l=>read[l.id]==='k').length}/${set.lines.length} lines`]);
 return `<div class="panel"><h3>Pretend play sets done: ${PRETEND_SETS.filter(s=>ptDone(k,s)).length} of ${PRETEND_SETS.length}</h3><p class="note">A set is done when it has been acted out to the end. Lines counts those marked I can read it.</p>${chipList(sets)}`+
  (people.length?`<h3>People I know sets done: ${people.filter(s=>ptPeopleDone(k,s)).length} of ${people.length}</h3>${chipList(peopleSets)}`:'')+'</div>';
}

/* Review, on the same spacing as sight words */
function pretendDue(k){
 const td=todayStr(),out=[];
 const add=(status,key,line,set,i)=>{
  if(!status)return;
  const h=k.history[key],st=streakDays(k,key);
  const gap=h&&h.last?daysBetween(h.last,td):1;
  const needGap=status==='a'?0:(st>=4?7:1);
  if(gap>=needGap&&(!h||h.last!==td||status==='a'))out.push({key,label:`Pretend play “${ptText(line)}”`,sub:status==='a'?'Practice again':(st?`${st}/4 day streak`:'Due for review'),section:'reading',subTab:'pretend',action:{type:'pretend',set:set.id,i},gap,st});
 };
 PRETEND_SETS.forEach(set=>set.lines.forEach((line,i)=>add(ptRead(k,set)[i],ptKey(set,i),line,set,i)));
 const read=ptPeopleRead(k);
 ptPeopleSets(k).forEach(set=>set.lines.forEach((line,i)=>add(read[line.id],ptKeyFor(set,i),line,set,i)));
 return out;
}
/* The person a pretend:people:<item id> key is about, in the current child's sets, or null */
function ptPersonAt(id){
 for(const set of hasKid()?ptPeopleSets(kid()):[]){
  const i=set.lines.findIndex(l=>l.id===id);
  if(i>=0)return {set,i};
 }
 return null;
}
/* key is pretend:<set id>:<line position>, or pretend:people:<item id> */
function pretendOpen(key){
 const [,id,i]=key.split(':');
 if(id==='people'){
  const at=ptPersonAt(i);
  if(!at)return;
  Object.assign(PT,{group:at.set.group,set:at.set.n,i:at.i,mode:'look',done:false,named:true});
 }else{
  const n=PRETEND_SETS.findIndex(s=>s.id===id);
  if(n<0||!PRETEND_SETS[n].lines[+i])return;
  Object.assign(PT,{set:n,group:'',i:+i,mode:'look',done:false,named:true});
 }
 navigate('reading','pretend'); // opening the page plays the card
}

/* ---- The page ---- */
function ptPickerHtml(k){
 const people=!!ptPeopleSet();
 return `<div class="chips pt-sets" role="group" aria-label="Situations">${PRETEND_SETS.map((set,n)=>{
  const read=ptRead(k,set),mine=set.lines.map((l,i)=>[l,i]).filter(x=>x[0].speaker==='child'),on=mine.filter(x=>read[x[1]]==='k').length;
  const name=ptFill(set.name),done=ptDone(k,set);
  return `<button type="button" class="chip pt-set ${!people&&n===PT.set?'on':''}" data-a="ptset" data-n="${n}" aria-pressed="${!people&&n===PT.set}" aria-label="${esc(name)}. ${on} of ${mine.length} lines read${done?'. Set done':''}"><span class="pt-face" aria-hidden="true">${set.re}</span><span>${esc(name)}${done?' ✓':''}<span class="wd-dots" aria-hidden="true">${mine.map(x=>`<i class="${read[x[1]]==='k'?'on':''}"></i>`).join('')}</span></span></button>`;
 }).join('')}</div>`;
}
function ptPeoplePickerHtml(k){
 const sets=ptPeopleSets(k),read=ptPeopleRead(k),at=ptPeopleSet();
 if(!sets.length)return '<p class="note" style="text-align:center">People I know: Add people in Parent area -> My world photos</p>';
 return PT_GROUPS.map(g=>{
  const mine=sets.filter(s=>s.group===g.id);
  if(!mine.length)return '';
  return `<h3 style="text-align:center">People I know: ${g.name}</h3><div class="chips pt-sets" role="group" aria-label="People I know: ${g.name}">${mine.map(set=>{
   const on=set.lines.filter(l=>read[l.id]==='k').length,done=ptPeopleDone(k,set),sel=!!at&&at.id===set.id,first=set.lines[0];
   return `<button type="button" class="chip pt-set ${sel?'on':''}" data-a="ptpset" data-k="${g.id}" data-n="${set.n}" aria-pressed="${sel}" aria-label="${set.name}. ${on} of ${set.lines.length} lines read${done?'. Set done':''}">${first.photo?`<img class="wd-mini" src="${first.photo}" alt="">`:`<span class="pt-face" aria-hidden="true">${esc(first.e)}</span>`}<span>${set.name}${done?' ✓':''}<span class="wd-dots" aria-hidden="true">${set.lines.map(l=>`<i class="${read[l.id]==='k'?'on':''}"></i>`).join('')}</span></span></button>`;
  }).join('')}</div>`;
 }).join('');
}
const ptActName=()=>ptSet().people?'Who is it?':'Act it out';
function ptEndHtml(){
 return `<div class="wd-card wd-done"><span class="wd-emoji" aria-hidden="true">🎉</span><div class="wd-word" id="ptDone" tabindex="-1">Set done!</div></div>
 <div class="row wd-btns"><button type="button" class="big alt" data-a="ptmode" data-v="act">🎭 ${ptActName()}</button><button type="button" class="big spk" data-a="ptreplay">🔁 Play again</button><button type="button" class="big go" data-a="ptnextset">Next set ▶</button></div>`;
}
function ptLookHtml(k){
 if(PT.done)return ptEndHtml();
 const set=ptSet(),line=ptLine(),mine=line.speaker==='child',n=set.lines.length;
 const who=line.person?`<p class="pt-who"><span class="pt-label${PT.lab?' hl':''}" id="ptWho">${esc(line.name)}</span></p>`
  :`<p class="pt-who"><span class="pt-face" aria-hidden="true">${mine?PT_CHILD:line.re||set.re}</span> <span class="pt-label${PT.lab?' hl':''}" id="ptWho">${esc(ptWho())}:</span></p>`;
 const msg=PT.msg==='Listening...'&&!RD.rec?'':PT.msg;
 const canListen=mine&&k.listen.allowed&&!listenBlocker();
 return `<p class="note" style="text-align:center">Line ${ptIndex(set)+1} of ${n}.</p>
 ${who}
 <div class="sw-line pt-line${line.person?' pt-person':''}" data-a="ptsay" role="button" tabindex="0" id="ptflash">${line.person?ptArt(line):`<span class="pt-face" aria-hidden="true">${line.e}</span>`}<p id="ptSentence">${ptWordsHtml(ptText(line))}</p></div>
 <div class="row">${mine?'<button type="button" class="big go" data-a="ptknow">I can read it</button>':'<button type="button" class="big go" data-a="ptnext">Next ▶</button>'}<button type="button" class="big alt" data-a="ptagain">Again</button></div>
 ${canListen?`<div class="row"><button type="button" class="chip ${k.listen.on?'on':''}" data-a="rdtoggle" aria-pressed="${k.listen.on}">👂 Listen to me: ${k.listen.on?'on':'off'}</button>${listenActive()?`<button type="button" class="big go rd-mic" data-a="ptmic" aria-pressed="${!!RD.rec}">${RD.rec?'🎤 Listening...':'🎤 Tap and read'}</button>`:''}</div>`:''}
 <p class="rd-msg" style="text-align:center">${esc(msg)}</p>`;
}
function rPretend(){
 const k=kid(),set=ptSet();
 const mode=(id,label)=>`<button type="button" class="chip ${PT.mode===id?'on':''}" data-a="ptmode" data-v="${id}" aria-pressed="${PT.mode===id}">${label}</button>`;
 return `<h2>Pretend play</h2>
 <p class="note">Play a little talk together. Tap to go on after each line.</p>
 <p class="note">Names come from Parent area → Names for Pretend play.</p>
 ${ptPickerHtml(k)}
 ${ptPeoplePickerHtml(k)}
 <h3 style="text-align:center"><span aria-hidden="true">${set.e}</span> ${esc(ptSetName(set))}</h3>
 <div class="chips pt-sets" role="group" aria-label="Ways to play">${mode('look','👀 Look and listen')}${mode('act','🎭 '+ptActName())}</div>
 ${PT.mode==='act'?ptActHtml():ptLookHtml(k)}`;
}
function pretendClick(a,d){
 switch(a){
 case 'ptset':ptOpen(toInt(d.n,0,PRETEND_SETS.length-1,0));break;
 case 'ptpset':ptOpenPeople(d.k,toInt(d.n,0,999,0));break;
 case 'ptsay':ptPlay();break;
 case 'ptnext':ptNext();break;
 case 'ptknow':ptKnow();break;
 case 'ptagain':ptAgain();break;
 case 'ptmic':if(RD.rec){try{RD.rec.stop();}catch(e){}}else ptListen();break;
 // The second tap of a double tap must not answer the end screen before anyone has seen it
 case 'ptreplay':if(Date.now()-PT.doneAt>=MARK_GAP_MS){if(ptPeopleSet())ptOpenPeople(PT.group,ptSet().n);else ptOpen(PT.set);}break;
 case 'ptnextset':if(Date.now()-PT.doneAt>=MARK_GAP_MS)ptOpenNext();break;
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
  const by=e.key==='ArrowRight'?1:-1,i=ptIndex(ptSet());
  if(i+by<0)return;
  stopSpeech();ptGo(i+by);
 }
});
