/* ===== STICKER BOARD: play with the stickers you own on a background scene. =====
   Loaded before app.js, so only constants and functions run here at load time.
   Positions are fractions of the board (x, y from 0 to 1), so a board looks the same on any screen.
   The order of items is the stacking order: the last one is on top. */
const BOARD_SLOTS=6,BOARD_CAP=60,BOARD_SC_MIN=0.5,BOARD_SC_MAX=3.5;
const BOARD_SIZE=0.11; // sticker width at size 1, as a share of the board width (matches .bd-item in styles.css)

/* ---- Scenes: original simple shapes on a 400 x 300 picture ---- */
/* Every drawing gets its own gradient id, so any number of scenes can be on the page together */
let BD_UID=0;
const bdSky=(name,top,bottom,id=`${name}-${++BD_UID}`)=>`<defs><linearGradient id="bg-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs><rect width="400" height="300" fill="url(#bg-${id})"/>`;
const bdCircle=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const bdRect=(x,y,w,h,f,rx)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx||0}" fill="${f}"/>`;
const bdPath=(d,f)=>`<path d="${d}" fill="${f}"/>`;
const bdCloud=(x,y)=>bdCircle(x,y,16,'#fff')+bdCircle(x+18,y-8,20,'#fff')+bdCircle(x+38,y,15,'#fff')+bdRect(x,y,38,16,'#fff');
const bdTree=(x,y)=>bdRect(x-6,y,12,42,'#8d5524')+bdCircle(x,y-8,28,'#2f9e44')+bdCircle(x-18,y+6,18,'#37b24d')+bdCircle(x+18,y+6,18,'#2b8a3e');
const bdLine=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const bdDots=(list,f)=>list.map(([x,y,r])=>bdCircle(x,y,r,f)).join('');
const BOARD_STARS=[[30,30,2],[75,62,1.5],[120,25,2.5],[170,80,1.5],[215,35,2],[260,95,1.5],[300,20,2],[345,70,2.5],[380,30,1.5],[50,120,1.5],[140,135,2],[330,140,1.5],[240,160,1.5]];
const BOARD_SCENES={
 park:()=>bdSky('park','#74c0fc','#e7f5ff')+bdCircle(350,48,28,'#ffd43b')+bdCloud(60,55)+bdCloud(210,40)
  +bdPath('M0 190Q100 150 200 190T400 185V300H0z','#8ce99a')+bdPath('M0 215Q140 195 260 225T400 215V300H0z','#51cf66')
  +bdPath('M150 300Q215 250 190 212h18Q260 250 250 300z','#f3d9a4')+bdTree(55,170)+bdTree(345,180)
  +bdDots([[100,265,5],[130,285,5],[290,262,5],[320,282,5]],'#f783ac'),
 beach:()=>bdSky('beach','#66d9e8','#fff9db')+bdCircle(62,55,30,'#ffd43b')+bdCloud(240,48)
  +bdRect(0,150,400,70,'#228be6')+bdPath('M0 160q25-8 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0v8H0z','#74c0fc')
  +bdPath('M0 205Q100 188 200 207T400 200V300H0z','#ffe8a3')+bdRect(328,150,8,100,'#8d5524')
  +bdPath('M332 150q-40-20-58 8q30-10 58-2q28-8 58 2q-18-28-58-8z','#2f9e44')+bdPath('M70 250a42 42 0 0 1 84 0z','#ff6b6b')+bdRect(110,250,4,32,'#495057')
  +bdDots([[230,265,3],[255,280,3],[180,285,3]],'#e8a33d'),
 space:()=>bdSky('space','#0b0f33','#3b1f6b')+bdDots(BOARD_STARS,'#fff')+bdCircle(310,82,34,'#ff922b')
  +`<ellipse cx="310" cy="82" rx="58" ry="11" fill="none" stroke="#ffd8a8" stroke-width="5"/>`+bdCircle(70,70,18,'#e9ecef')+bdDots([[64,65,4],[77,77,3]],'#adb5bd')
  +bdPath('M0 250Q90 215 190 245T400 235V300H0z','#868e96')+`<ellipse cx="90" cy="272" rx="28" ry="8" fill="#5c636a"/><ellipse cx="270" cy="262" rx="38" ry="10" fill="#5c636a"/>`,
 sea:()=>bdSky('sea','#4dabf7','#0b3d6e')+bdPath('M60 0h35L40 300H0zM230 0h25L220 300h-45z','#ffffff22')
  +bdDots([[60,90,7],[72,65,4],[340,130,8],[325,100,5],[350,75,3],[200,60,4]],'#d0ebffaa')
  +bdPath('M0 255Q120 230 220 258T400 245V300H0z','#f3d9a4')+bdPath('M40 265q-18-40 2-70q-4 34 12 68zM58 265q22-30 6-85q28 40 8 85z','#2f9e44')
  +bdPath('M335 262v-50h12v18h10v-30h12v62z','#ff8787')+bdCircle(160,272,12,'#868e96')+bdCircle(178,276,9,'#adb5bd'),
 farm:()=>bdSky('farm','#91d5ff','#fff4e6')+bdCircle(340,50,26,'#ffd43b')+bdCloud(150,50)
  +bdPath('M0 180Q120 140 240 180T400 170V300H0z','#a9e34b')+bdRect(0,215,400,85,'#74b816')
  +bdRect(40,130,100,90,'#c92a2a')+bdPath('M30 132L90 88l60 44z','#862e1c')+bdRect(72,170,36,50,'#fff4e6')+bdLine('M72 170l36 50M108 170l-36 50','#c92a2a',4)+bdRect(78,142,24,18,'#fff4e6')
  +[200,232,264,296,328,360,392].map(x=>bdRect(x,205,7,40,'#f1e3c6')).join('')+bdRect(195,213,205,6,'#f1e3c6')+bdRect(195,230,205,6,'#f1e3c6')
  +bdDots([[170,262,14],[190,265,12]],'#f59f00'),
 city:()=>bdSky('city','#a5d8ff','#ffe8cc')+bdCircle(330,45,22,'#ffd43b')+bdCloud(90,45)
  +[[10,100,60,'#5c7cfa'],[78,150,48,'#ff8787'],[132,70,62,'#845ef7'],[202,130,52,'#20c997'],[262,95,58,'#ffa94d'],[328,140,62,'#4c6ef5']].map(([x,y,w,f])=>{let out=bdRect(x,y,w,240-y,f,3);for(let wy=y+12;wy<220;wy+=24)for(let wx=x+9;wx<x+w-10;wx+=18)out+=bdRect(wx,wy,9,12,'#fff3bf');return out;}).join('')
  +bdRect(0,240,400,60,'#495057')+[15,85,155,225,295,365].map(x=>bdRect(x,267,35,6,'#fff')).join(''),
 jungle:()=>bdSky('jungle','#c0eb75','#2b8a3e')+bdPath('M0 0h400v40q-30 30-60 0q-30 34-70 2q-34 34-70 0q-34 34-70 0q-34 32-70 0q-30 30-60 4z','#2b8a3e')
  +[40,360].map(x=>bdRect(x-12,30,24,250,'#8d5524')+bdCircle(x,60,40,'#37b24d')+bdCircle(x,95,28,'#2f9e44')).join('')
  +bdPath('M100 0q14 70-6 130h-5q18-66 4-130zM290 0q-14 60 8 110h5q-18-54-6-110z','#5c940d')
  +bdPath('M0 245Q100 215 200 245T400 240V300H0z','#2f9e44')+bdPath('M110 300q-6-50-50-60q46-4 58 36q6-44 52-48q-36 26-38 72zM260 300q4-46 50-56q-44-6-56 30q-8-38-48-44q32 26 36 70z','#74b816')
  +bdDots([[190,268,7],[330,275,7],[90,280,6]],'#f06595'),
 snow:()=>bdSky('snow','#141c4a','#4263eb')+bdCircle(330,55,24,'#fff9db')+bdCircle(320,48,21,'#1c2860')+bdDots(BOARD_STARS,'#fff')
  +bdPath('M0 200Q110 150 230 205T400 190V300H0z','#dbe4ff')+bdPath('M0 240Q150 210 280 250T400 235V300H0z','#fff')
  +[[60,215],[350,225]].map(([x,y])=>bdPath(`M${x} ${y-80}l28 40h-14l26 36h-16l24 32h-96l24-32h-16l26-36h-14z`,'#2b6e4f')+bdRect(x-6,y+28,12,16,'#8d5524')).join('')
  +bdRect(180,200,62,48,'#a5673f')+bdPath('M172 202l39-34 39 34z','#fff')+bdRect(190,215,16,16,'#ffd43b')+bdRect(216,220,16,28,'#5c3317'),
 desert:()=>bdSky('desert','#ff922b','#ffe8a3')+bdCircle(200,95,46,'#fff3bf')
  +bdPath('M0 185Q90 130 200 190T400 165V300H0z','#f08c4b')+bdPath('M0 225Q130 180 260 232T400 215V300H0z','#ffc078')
  +[[55,150],[335,170]].map(([x,y])=>bdRect(x,y,20,90,'#2b8a3e',10)+bdLine(`M${x} ${y+45}h-16v-24M${x+20} ${y+58}h16v-28`,'#2b8a3e',11)).join('')
  +bdCircle(150,270,11,'#a5673f')+bdCircle(167,274,8,'#8d5524')+bdCircle(268,280,9,'#a5673f'),
 rainbow:()=>bdSky('rainbow','#b197fc','#ffdeeb')+['#fa5252','#ff922b','#ffd43b','#51cf66','#339af0','#7048e8'].map((c,i)=>bdLine(`M${30+i*14} 230A${170-i*14} ${170-i*14} 0 0 1 ${370-i*14} 230`,c,15)).join('')
  +bdCloud(10,220)+bdCloud(335,220)+bdPath('M0 232Q100 205 200 232T400 228V300H0z','#c0eb75')
  +[[30,265,'#f06595'],[75,285,'#fff'],[125,258,'#ffd43b'],[180,280,'#f06595'],[235,262,'#fff'],[290,286,'#ffd43b'],[345,264,'#f06595'],[385,285,'#fff']].map(([x,y,f])=>bdDots([[x-7,y,6],[x+7,y,6],[x,y-7,6],[x,y+7,6]],f)+bdCircle(x,y,4,'#f76707')).join(''),
 castle:()=>bdSky('castle','#5f3dc4','#ffa8a8')+bdDots(BOARD_STARS.slice(0,7),'#fff')+bdPath('M0 235Q200 180 400 235V300H0z','#5c940d')
  +bdRect(120,130,160,100,'#adb5bd')+[120,150,180,210,240,265].map(x=>bdRect(x,117,15,15,'#adb5bd')).join('')
  +[[85,95],[270,95]].map(([x,y])=>bdRect(x,y,45,140,'#ced4da')+bdPath(`M${x-8} ${y}L${x+22} ${y-50}L${x+53} ${y}z`,'#e03131')+bdLine(`M${x+22} ${y-50}v-20`,'#495057',3)+bdPath(`M${x+23} ${y-70}l22 7-22 7z`,'#ffd43b')+bdRect(x+15,y+25,15,24,'#495057',7)).join('')
  +bdPath('M175 230v-35q25-34 50 0v35z','#8d5524')+bdPath('M178 230h44l22 70h-88z','#e9c46a')+bdRect(145,150,16,24,'#495057',8)+bdRect(239,150,16,24,'#495057',8),
 playground:()=>bdSky('playground','#66d9e8','#fff9db')+bdCircle(45,45,24,'#ffd43b')+bdCloud(170,40)
  +[0,32,64,96,128,160,192,224,256,288,320,352,384].map(x=>bdRect(x,165,12,50,'#fff',5)).join('')+bdRect(0,178,400,8,'#fff')+bdRect(0,210,400,90,'#e8a87c')
  +bdLine('M30 250L60 110M90 250L60 110M60 110H170M170 110L140 250M170 110L200 250','#1c7ed6',8)+bdLine('M95 112v95M135 112v95','#495057',3)+bdRect(86,205,58,10,'#e03131',4)
  +bdLine('M262 250V135M296 250V135M262 165h34M262 195h34M262 225h34','#5f3dc4',7)+bdRect(258,128,44,14,'#ffd43b',4)+bdPath('M298 134q34 12 48 66t46 52l-6 14q-42-4-56-60t-32-54z','#fa5252')
  +bdPath('M180 290l18-34 18 34z','#495057')+bdLine('M140 272L256 240','#2f9e44',10),
 reef:()=>bdSky('reef','#15aabf','#1b1f5e')+bdPath('M0 0h400v300h-30q10-130-50-190q-50-65-120-60q-80 0-125 65q-45 70-35 185H0z','#3b2355')
  +bdPath('M120 0l14 48 14-48zM200 0l10 34 12-34zM262 0l16 52 12-52z','#3b2355')+bdPath('M0 262Q110 240 220 266T400 255V300H0z','#e9c46a')
  +bdLine('M70 265v-60M70 235l-22-24v-18M70 225l22-22v-22','#f783ac',11)+bdLine('M325 265v-45M325 240l-20-18v-20M325 232l22-16v-24','#ff922b',11)
  +bdPath('M150 270a32 26 0 0 1 64 0z','#be4bdb')+bdLine('M245 268q-14-30 4-52M262 268q18-26 2-60','#51cf66',8)
  +bdDots([[130,130,6],[142,108,4],[270,150,7],[282,125,4],[200,90,5]],'#e3fafc99'),
 rain:()=>bdSky('rain','#5c677d','#b8c4d0')+[[25,45],[110,30],[190,52],[280,32],[345,50]].map(([x,y])=>bdDots([[x,y,24],[x+25,y-12,28],[x+50,y,22]],'#868e96')+bdRect(x,y,50,24,'#868e96')).join('')
  +Array.from({length:36},(_,i)=>bdLine(`M${18+(i%9)*45+(i%2)*12} ${95+Math.floor(i/9)*38+(i%3)*8}l-6 16`,'#d0ebff',4)).join('')
  +bdPath('M0 240Q130 220 260 245T400 238V300H0z','#2b8a3e')+bdPath('M40 272a48 9 0 1 0 96 0a48 9 0 1 0-96 0zM270 284a42 8 0 1 0 84 0a42 8 0 1 0-84 0z','#74c0fc')
  +bdLine('M205 195v68q0 14-14 12','#343a40',6)+bdPath('M145 198q60-90 120 0q-20-16-40 0q-20-16-40 0q-20-16-40 0z','#fa5252')
};
const bdPlain=c=>()=>bdRect(0,0,400,300,c);
Object.assign(BOARD_SCENES,{white:bdPlain('#ffffff'),sky:bdPlain('#d0ebff'),pink:bdPlain('#ffdeeb'),mint:bdPlain('#d3f9d8'),lemon:bdPlain('#fff3bf')});
/* Each of the BOARD_SLOTS boards starts on its own scene */
const BOARD_FIRST=['park','beach','space','sea','farm','jungle'];
const BOARD_BG_V=1; // save marker: untouched boards have been given their own scene
const BOARD_BGS=[['park','Park'],['beach','Beach'],['space','Space'],['sea','Under the sea'],['farm','Farm'],['city','City'],['jungle','Jungle'],['snow','Snowy night'],['desert','Desert'],['rainbow','Rainbow meadow'],['castle','Castle'],['playground','Playground'],['reef','Coral cave'],['rain','Rainy day'],['white','Plain white'],['sky','Plain blue'],['pink','Plain pink'],['mint','Plain green'],['lemon','Plain yellow']];
function bdScene(id,w,h){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" preserveAspectRatio="none"${w?` width="${w}" height="${h}"`:''} aria-hidden="true">${(BOARD_SCENES[id]||BOARD_SCENES.park)()}</svg>`;}

/* ---- Copies: one purchase is one sticker ----
   k.copies[id] is how many the child bought. A sticker on any board uses one; taking it off gives it back. */
const COPIES_MAX=99;
const isStickerId=id=>OWN_ID.test(id)||SHOP_ITEMS.some(i=>i.id===id&&i.kind==='sticker');
const ownedCopies=(k,id)=>k.owned.includes(id)?(k.copies&&k.copies[id])||1:0;
const placedCopies=(k,id)=>(k.boards||[]).reduce((n,b)=>n+b.items.filter(i=>i.s===id).length,0);
const copiesLeft=(k,id)=>Math.max(0,ownedCopies(k,id)-placedCopies(k,id));
const ALL_USED='All used. Buy another in the Coin shop.';
function addCopy(k,id){
 const n=ownedCopies(k,id);
 if(!k.owned.includes(id))k.owned.push(id);
 k.copies=normObj(k.copies);k.copies[id]=Math.min(COPIES_MAX,n+1);
}
/* Called by normKid after normBoards. An older save has no counts: each owned sticker becomes one copy,
   or as many as are already on the boards. A placed sticker is never removed to fit a count. */
function normCopies(k){
 const saved=normObj(k.copies),placed={},out={};
 for(const b of k.boards)for(const i of b.items)placed[i.s]=(placed[i.s]||0)+1;
 for(const id of new Set([...k.owned,...Object.keys(saved),...Object.keys(placed)].filter(isStickerId))){
  const n=Math.max(toInt(saved[id],0,COPIES_MAX,k.owned.includes(id)?1:0),placed[id]||0);
  if(!n)continue;
  out[id]=n;if(!k.owned.includes(id))k.owned.push(id);
 }
 k.copies=out;
 k.owned=k.owned.filter(id=>!isStickerId(id)||out[id]);
}

/* ---- Saved data ---- */
const bdClamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const bdRound=v=>Math.round(v*10000)/10000;
function bdItem(s,x,y,sc,r){
 return {s,x:bdRound(bdClamp(x,0,1)),y:bdRound(bdClamp(y,0,1)),sc:bdRound(bdClamp(Number.isFinite(sc)?sc:1,BOARD_SC_MIN,BOARD_SC_MAX)),r:((Math.round(r)||0)%360+360)%360};
}
/* Called by normKid for every save that is loaded or restored. Unknown stickers are dropped; normCopies then counts the rest.
   Own pictures are checked later (pruneBoards), because they load after the save does. */
function normBoards(k){
 const ok=id=>typeof id==='string'&&isStickerId(id);
 k.boards=(Array.isArray(k.boards)?k.boards:[]).slice(0,BOARD_SLOTS).map((b,n)=>{
  b=normObj(b);
  const items=(Array.isArray(b.items)?b.items:[]).map(normObj).filter(i=>ok(i.s)&&Number.isFinite(i.x)&&Number.isFinite(i.y)).slice(-BOARD_CAP).map(i=>bdItem(i.s,i.x,i.y,i.sc,i.r));
  // Once per save: every board used to start as the park, so an empty park board moves to its own scene
  const untouched=k.bgV!==BOARD_BG_V&&b.bg==='park'&&!items.length;
  return {bg:!untouched&&BOARD_BGS.some(x=>x[0]===b.bg)?b.bg:BOARD_FIRST[n],items};
 });
 k.bgV=BOARD_BG_V;
 k.boardAt=toInt(k.boardAt,0,BOARD_SLOTS-1,0);
}
/* True once the parent's own pictures have been read, so a missing one really is missing */
let OWN_READY=false;
function pruneBoards(){
 if(!OWN_READY)return;
 let changed=false;
 for(const k of P.kids)for(const b of k.boards||[]){
  const keep=b.items.filter(i=>!OWN_ID.test(i.s)||OWN.some(x=>x.id===i.s));
  if(keep.length!==b.items.length){b.items=keep;changed=true;}
 }
 if(changed)save();
}
function getBoard(){
 const k=kid(),n=k.boardAt||0;
 k.boards=k.boards||[];
 while(k.boards.length<=n)k.boards.push({bg:BOARD_FIRST[k.boards.length],items:[]});
 return k.boards[n];
}
const bdOwned=()=>stickerItems().filter(i=>kid().owned.includes(i.id));

/* ---- Page ---- */
const BD={sel:-1,where:'',ptrs:new Map(),drag:null,pinch:null,swallow:0};
function bdStyle(it){return `left:${it.x*100}%;top:${it.y*100}%;--sc:${it.sc};transform:translate(-50%,-50%) rotate(${it.r}deg)`;}
function bdItemHtml(it,i,total){
 const def=findItem(it.s);
 return `<div class="bd-item${i===BD.sel?' sel':''}" data-i="${i}" tabindex="0" role="button" aria-pressed="${i===BD.sel}" aria-describedby="bdHelp" aria-label="${def?esc(def.name):'sticker'}, ${i+1} of ${total}" style="${bdStyle(it)}">${def?stickerArt(def):''}</div>`;
}
function rBoard(){
 const k=kid(),owned=bdOwned();
 if(!owned.length)return `<h2>Sticker board</h2><div class="panel" style="text-align:center"><p style="font-size:3rem;margin:0" aria-hidden="true">🖼️</p><p><b>You do not have any stickers yet.</b><br>Win coins, then pick a sticker in the Coin shop. It will wait for you here.</p><button type="button" class="big go" data-a="shop">${coinDeco} Go to the Coin shop</button></div>`;
 const b=getBoard(),where=`${P.cur}:${k.boardAt}`;
 if(BD.where!==where){BD.where=where;BD.sel=-1;}
 if(BD.sel>=b.items.length)BD.sel=-1;
 const off=BD.sel<0?'disabled':'';
 const tool=(a,icon,label,need)=>`<button type="button" data-a="${a}" ${need?'data-need="1" '+off:''}><span aria-hidden="true">${icon}</span> ${label}</button>`;
 return `<h2>Sticker board</h2>
 <div class="chips" role="group" aria-label="My boards">${Array.from({length:BOARD_SLOTS},(_,n)=>{const c=k.boards[n]?k.boards[n].items.length:0;return `<button type="button" class="chip bd-pick ${n===k.boardAt?'on':''}" data-a="bdslot" data-n="${n}" aria-pressed="${n===k.boardAt}" aria-label="Board ${n+1}, ${c} stickers">${bdScene(k.boards[n]?k.boards[n].bg:BOARD_FIRST[n])}Board ${n+1}${c?' ⭐':''}</button>`;}).join('')}</div>
 <div class="bd-wrap"><div class="bd-board" id="bdBoard" role="group" aria-label="Board ${k.boardAt+1}, ${b.items.length} stickers" tabindex="-1">${bdScene(b.bg)}${b.items.map((it,i)=>bdItemHtml(it,i,b.items.length)).join('')}</div></div>
 <div class="row bd-tools" role="group" aria-label="Sticker tools">${tool('bdsmaller','➖','Smaller',1)}${tool('bdbigger','➕','Bigger',1)}${tool('bdturn','🔄','Turn',1)}${tool('bddel','🗑️','Bin',1)}${tool('bdclear','🧹','Clear board')}${tool('bdpng','💾','Save picture')}</div>
 <div class="bd-tray" id="bdTray" role="group" aria-label="My stickers">${owned.map(i=>{const n=copiesLeft(k,i.id);return `<button type="button" data-a="bdadd" data-id="${i.id}" ${n?'':'class="used" aria-disabled="true" '}aria-label="${n?`Put ${esc(i.name)} on the board, ${n} left`:`${esc(i.name)}: ${ALL_USED}`}">${stickerArt(i)}<span class="bd-count" aria-hidden="true">x${n}</span></button>`;}).join('')}</div>
 ${owned.some(i=>!copiesLeft(k,i.id))?`<p class="note">A grey sticker is on your boards already. ${ALL_USED}</p>`:''}
 <p class="note" id="bdHelp">Drag a sticker up onto the picture, or tap it. Drag to move, pinch with two fingers to resize. Keyboard: arrow keys move, plus and minus resize, R turns, Delete removes.</p>
 <h3>Background</h3>
 <div class="chips" role="group" aria-label="Backgrounds">${BOARD_BGS.map(([id,name])=>`<button type="button" class="chip bd-pick ${id===b.bg?'on':''}" data-a="bdbg" data-k="${id}" aria-pressed="${id===b.bg}">${bdScene(id)}${name}</button>`).join('')}</div>`;
}
/* Updates positions and the selection in place, so dragging never redraws the page */
function bdPaint(){
 const el=$('#bdBoard');if(!el)return;
 const items=getBoard().items;
 el.querySelectorAll('.bd-item').forEach(x=>{
  const i=+x.dataset.i,it=items[i];if(!it)return;
  x.setAttribute('style',bdStyle(it));x.setAttribute('aria-pressed',String(i===BD.sel));
  x.classList.toggle('sel',i===BD.sel);
 });
 document.querySelectorAll('[data-need="1"]').forEach(x=>{x.disabled=BD.sel<0;});
}
const bdSelected=()=>BD.sel<0?null:getBoard().items[BD.sel]||null;
function bdPlace(id,x,y){
 if(!bdOwned().some(i=>i.id===id))return false;
 if(!copiesLeft(kid(),id)){toast(ALL_USED,true);return false;}
 const b=getBoard();
 if(b.items.length>=BOARD_CAP){toast(`This board is full (${BOARD_CAP} stickers).`,true);return false;}
 b.items.push(bdItem(id,x,y,1,0));BD.sel=b.items.length-1;save();go();
 return true;
}
function bdChange(fn){
 const it=bdSelected();if(!it)return;
 Object.assign(it,fn(it));
 Object.assign(it,bdItem(it.s,it.x,it.y,it.sc,it.r));
 save();bdPaint();
}
function bdRemove(){
 if(!bdSelected())return;
 getBoard().items.splice(BD.sel,1);BD.sel=-1;save();go();announce('Sticker removed');
}
/* Moves the sticker just touched to the top of the stack */
function bdRaise(it){
 const items=getBoard().items,i=items.indexOf(it),board=$('#bdBoard');
 if(i<0)return;
 if(i<items.length-1){
  items.splice(i,1);items.push(it);
  if(board){
   const nodes=Array.from(board.querySelectorAll('.bd-item')),node=nodes[i];
   if(node){board.appendChild(node);nodes.splice(i,1);nodes.push(node);nodes.forEach((n,j)=>n.setAttribute('data-i',String(j)));}
  }
 }
 BD.sel=items.length-1;bdPaint();
}

function boardClick(a,d){
 switch(a){
 case 'bdslot':kid().boardAt=toInt(d.n,0,BOARD_SLOTS-1,0);getBoard();save();go();break;
 case 'bdbg':if(BOARD_BGS.some(x=>x[0]===d.k)){getBoard().bg=d.k;save();go();}break;
 case 'bdadd':{
  if(Date.now()-BD.swallow<400)break; // the end of a drag, already handled
  const n=getBoard().items.length;
  bdPlace(d.id,0.5+((n%5)-2)*0.07,0.5+((Math.floor(n/5)%3)-1)*0.1);
  break;
 }
 case 'bdsmaller':bdChange(it=>({sc:it.sc/1.2}));break;
 case 'bdbigger':bdChange(it=>({sc:it.sc*1.2}));break;
 case 'bdturn':bdChange(it=>({r:it.r+15}));break;
 case 'bddel':bdRemove();break;
 case 'bdclear':{
  const b=getBoard();if(!b.items.length)break;
  openConfirm({title:'Clear board?',message:'All stickers come off this board and go back to your sticker tray.',confirmLabel:'Clear board',danger:true,onConfirm:()=>{b.items=[];BD.sel=-1;save();go();}});
  break;
 }
 case 'bdpng':bdSavePicture().catch(()=>toast('The picture could not be saved on this device.',true));break;
 default:return false;
 }
 return true;
}

/* ---- Fingers, Pencil and mouse ---- */
function bdPoint(e){
 const r=$('#bdBoard').getBoundingClientRect();
 return {x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height,inside:e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom};
}
const bdSpread=()=>{const [a,b]=[...BD.ptrs.values()];return Math.hypot(a[0]-b[0],a[1]-b[1]);};
function bdDown(e){
 if(!e.target.closest||activePageKey()!=='board'||e.button>0)return;
 const tray=e.target.closest('#bdTray [data-id]');
 if(tray){if(!copiesLeft(kid(),tray.dataset.id))return; // none left: the click says so
  BD.drag={type:'tray',id:tray.dataset.id,pid:e.pointerId,sx:e.clientX,sy:e.clientY,moved:false,ghost:null};return;}
 if(!e.target.closest('#bdBoard'))return;
 e.preventDefault();
 if(BD.ptrs.size>=2)return;
 BD.ptrs.set(e.pointerId,[e.clientX,e.clientY]);
 if(BD.ptrs.size===2){
  // A second finger: pinch the selected sticker
  const it=bdSelected();
  if(it){BD.pinch={it,d:bdSpread()||1,sc:it.sc};BD.drag=null;}
  return;
 }
 const node=e.target.closest('.bd-item'),base={pid:e.pointerId,sx:e.clientX,sy:e.clientY,moved:false};
 if(!node){BD.drag=Object.assign(base,{type:'bg'});return;}
 BD.sel=+node.dataset.i;
 const it=bdSelected(),p=bdPoint(e);if(!it)return;
 BD.drag=Object.assign(base,{type:'item',it,ox:p.x-it.x,oy:p.y-it.y});
 bdPaint();
}
function bdMove(e){
 if(BD.ptrs.has(e.pointerId))BD.ptrs.set(e.pointerId,[e.clientX,e.clientY]);
 if(BD.pinch){
  if(BD.ptrs.size===2){BD.pinch.it.sc=bdRound(bdClamp(BD.pinch.sc*bdSpread()/BD.pinch.d,BOARD_SC_MIN,BOARD_SC_MAX));bdPaint();}
  return;
 }
 const g=BD.drag;if(!g||g.pid!==e.pointerId)return;
 if(!g.moved&&Math.hypot(e.clientX-g.sx,e.clientY-g.sy)<(g.type==='tray'?12:4))return;
 g.moved=true;
 if(g.type==='item'){
  if(!$('#bdBoard'))return;
  const p=bdPoint(e);
  g.it.x=bdRound(bdClamp(p.x-g.ox,0,1));g.it.y=bdRound(bdClamp(p.y-g.oy,0,1));bdPaint();
 }else if(g.type==='tray'){
  if(!g.ghost){
   const def=findItem(g.id);if(!def)return;
   g.ghost=document.createElement('div');g.ghost.className='bd-ghost';g.ghost.innerHTML=stickerArt(def);
   document.body.appendChild(g.ghost);
  }
  g.ghost.style.left=e.clientX+'px';g.ghost.style.top=e.clientY+'px';
 }
}
/* cancelled: the browser took the touch over (for example to scroll the tray) */
function bdUp(e,cancelled){
 BD.ptrs.delete(e.pointerId);
 if(BD.pinch){
  if(BD.ptrs.size<2){BD.pinch=null;BD.drag=null;save();}
  return;
 }
 const g=BD.drag;if(!g||g.pid!==e.pointerId)return;
 BD.drag=null;
 if(g.ghost)g.ghost.remove();
 if(g.type==='tray'){
  if(!g.moved||cancelled)return; // a tap is handled by the click
  BD.swallow=Date.now();
  if(activePageKey()==='board'&&$('#bdBoard')){const p=bdPoint(e);if(p.inside)bdPlace(g.id,p.x,p.y);}
 }else if(g.type==='item'){
  bdRaise(g.it);save();
 }else if(!g.moved&&!cancelled){BD.sel=-1;bdPaint();}
}
function bdKey(e){
 if(MODAL||activePageKey()!=='board'||!e.target.closest)return;
 const node=e.target.closest('.bd-item');if(!node)return;
 BD.sel=+node.dataset.i;
 const step=e.shiftKey?0.1:0.02;
 const moves={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]};
 if(moves[e.key])bdChange(it=>({x:it.x+moves[e.key][0],y:it.y+moves[e.key][1]}));
 else if(e.key==='+'||e.key==='=')bdChange(it=>({sc:it.sc*1.2}));
 else if(e.key==='-'||e.key==='_')bdChange(it=>({sc:it.sc/1.2}));
 else if(e.key==='r'||e.key==='R')bdChange(it=>({r:it.r+15}));
 else if(e.key==='Delete'||e.key==='Backspace'){bdRemove();const b=$('#bdBoard');if(b&&b.focus)b.focus();}
 else return;
 e.preventDefault();
}
document.addEventListener('pointerdown',bdDown);
document.addEventListener('pointermove',bdMove);
document.addEventListener('pointerup',e=>bdUp(e,false));
document.addEventListener('pointercancel',e=>bdUp(e,true));
document.addEventListener('keydown',bdKey);
document.addEventListener('focusin',e=>{
 const node=e.target&&e.target.closest&&e.target.closest('.bd-item');
 if(node){BD.sel=+node.dataset.i;bdPaint();}
});

/* ---- Save picture: draws the board on a canvas and downloads a PNG ---- */
const bdImage=src=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('picture'));i.src=src;});
const bdSvgUrl=svg=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
async function bdSavePicture(){
 const b=getBoard(),W=1200,H=900,n=kid().boardAt+1;
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;
 const ctx=cv.getContext('2d');
 ctx.drawImage(await bdImage(bdSvgUrl(bdScene(b.bg,W,H))),0,0,W,H);
 for(const it of b.items){
  const def=findItem(it.s);if(!def)continue;
  const size=BOARD_SIZE*it.sc*W;
  const pic=def.img?await bdImage(def.img):def.svg?await bdImage(bdSvgUrl(def.svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" '))):null;
  ctx.save();ctx.translate(it.x*W,it.y*H);ctx.rotate(it.r*Math.PI/180);
  if(pic){
   const k=size/Math.max(pic.width||1,pic.height||1),w=(pic.width||1)*k,h=(pic.height||1)*k;
   ctx.drawImage(pic,-w/2,-h/2,w,h);
  }else{
   ctx.font=`${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#000';
   ctx.fillText(def.e,0,0);
  }
  ctx.restore();
 }
 const blob=await new Promise((res,rej)=>cv.toBlob(x=>x?res(x):rej(new Error('no picture')),'image/png'));
 const url=URL.createObjectURL(blob),link=document.createElement('a');
 link.href=url;link.download=`sticker-board-${n}-${todayStr()}.png`;
 document.body.appendChild(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
 toast('Picture saved!');
}
