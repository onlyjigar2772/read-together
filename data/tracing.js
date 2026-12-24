/* ===== TRACING DATA (Uppercase, Lowercase, Pre-K Sight words, Numbers 0-20) ===== */
const TR_COLORS=['#2b8a3e','#1c7ed6','#e8590c','#862e9c'];
const TR_CNAMES=['green','blue','orange','purple'];
const TR_SKY=14,TR_MID=44,TR_BASE=74,TR_WORM=92;

function tLine(x1,y1,x2,y2,n){
 n=n||20;const p=[];
 for(let i=0;i<=n;i++)p.push([+(x1+(x2-x1)*i/n).toFixed(1),+(y1+(y2-y1)*i/n).toFixed(1)]);
 return p;
}
function tArc(cx,cy,rx,ry,a0,a1,n){
 n=n||28;const p=[];
 for(let i=0;i<=n;i++){
  const a=(a0+(a1-a0)*i/n)*Math.PI/180;
  p.push([+(cx+rx*Math.cos(a)).toFixed(1),+(cy+ry*Math.sin(a)).toFixed(1)]);
 }
 return p;
}
function tJoin(){
 const out=[];
 for(let k=0;k<arguments.length;k++){
  const s=arguments[k];
  for(let i=0;i<s.length;i++){
   const p=s[i];
   if(!out.length||Math.abs(out[out.length-1][0]-p[0])>0.2||Math.abs(out[out.length-1][1]-p[1])>0.2)out.push(p);
  }
 }
 return out;
}
function tS(pts,dir,opts){
 opts=opts||{};
 return Object.assign({pts:pts,dir:dir},opts);
}

/* Uppercase A-Z: Sky=14, Grass=44, Ground=74 */
/* Lowercase a-z: Grass=44, Ground=74, Ascender=14 (t=22), Descender=92 */
const TRACE_GLYPHS={
 'A':{w:52,kw:'apple',e:'🍎',cue:'Two tall slanted sides meeting at a point, then a bridge across the middle.',s:[
  tS(tLine(26,14,8,74),'Start at the sky dot in the middle. Slide down to the left ground line.'),
  tS(tLine(26,14,44,74),'Go back to the sky dot. Slide down to the right ground line.'),
  tS(tLine(15,49,37,49),'Start on the left line and go straight across to the right.',{hbar:1,dirL:'Start on the right line and pull straight across to the left.'})
 ]},
 'B':{w:48,kw:'ball',e:'⚽',cue:'One tall line down, then two round bumps on the right.',s:[
  tS(tLine(11,14,11,74),'Start at the top left. Go straight down to the ground line.'),
  tS(tJoin(tLine(11,14,25,14,8),tArc(25,29,12,15,-90,90,22),tLine(25,44,11,44,8)),'Go back to the top. Go right and bump around to the middle grass line.'),
  tS(tJoin(tLine(11,44,27,44,8),tArc(27,59,13,15,-90,90,22),tLine(27,74,11,74,8)),'Start at the middle. Go right and bump around to the bottom ground line.')
 ]},
 'C':{w:48,kw:'cat',e:'🐱',cue:'Magic C curves up, around to the left, and down to the ground.',s:[
  tS(tArc(26,44,18,30,315,45,36),'Start near the top right. Curve up, around to the left, and down to the bottom right.')
 ]},
 'D':{w:50,kw:'dog',e:'🐶',cue:'One tall stick down, then one big curve around the right.',s:[
  tS(tLine(11,14,11,74),'Start at the top left. Go straight down to the ground line.'),
  tS(tJoin(tLine(11,14,21,14,8),tArc(21,44,21,30,-90,90,32),tLine(21,74,11,74,8)),'Go back to the top. Curve all the way around to the right and close at the bottom.')
 ]},
 'E':{w:46,kw:'egg',e:'🥚',cue:'Tall line down, then three little shelves across.',s:[
  tS(tLine(11,14,11,74),'Start at the top left. Go straight down to the ground line.'),
  tS(tLine(11,14,37,14),'Start at the top left and go straight across the sky line.',{hbar:1,dirL:'Start at the top right and pull straight left along the sky line.'}),
  tS(tLine(11,44,32,44),'Start at the middle left and go across the grass line.',{hbar:1,dirL:'Start at the middle right and pull straight left along the grass line.'}),
  tS(tLine(11,74,37,74),'Start at the bottom left and go across the ground line.',{hbar:1,dirL:'Start at the bottom right and pull straight left along the ground line.'})
 ]},
 'F':{w:45,kw:'fish',e:'🐟',cue:'Tall line down, then two shelves: sky and grass.',s:[
  tS(tLine(11,14,11,74),'Start at the top left. Go straight down to the ground line.'),
  tS(tLine(11,14,37,14),'Start at the top left and go across the sky line.',{hbar:1,dirL:'Start at the top right and pull straight left along the sky line.'}),
  tS(tLine(11,44,31,44),'Start at the middle left and go across the grass line.',{hbar:1,dirL:'Start at the middle right and pull straight left along the grass line.'})
 ]},
 'G':{w:52,kw:'goat',e:'🐐',cue:'Start with a magic C, then add a little line inside at the grass line.',s:[
  tS(tArc(27,44,18,30,315,0,40),'Start near the top right. Curve around like a big C, down to the ground, and up to the grass line.'),
  tS(tLine(25,44,45,44),'Go across the grass line from the inside to the right edge.',{hbar:1,dirL:'Start on the right edge at the grass line and pull straight left inside.'})
 ]},
 'H':{w:50,kw:'hat',e:'🎩',cue:'Two tall sides down, then connect them with a bridge.',s:[
  tS(tLine(11,14,11,74),'Start at the top left. Go straight down to the ground line.'),
  tS(tLine(39,14,39,74),'Start at the top right. Go straight down to the ground line.'),
  tS(tLine(11,44,39,44),'Start on the left line and go across the grass line to the right.',{hbar:1,dirL:'Start on the right line and pull straight left across the grass line.'})
 ]},
 'I':{w:36,kw:'insect',e:'🦗',cue:'Tall stick down the center, with a little hat and shoes.',s:[
  tS(tLine(18,14,18,74),'Start at the sky line in the middle. Go straight down to the ground.'),
  tS(tLine(7,14,29,14),'Draw the little line across the top sky line.',{hbar:1,dirL:'Start at the top right and pull left across the sky line.'}),
  tS(tLine(7,74,29,74),'Draw the little line across the bottom ground line.',{hbar:1,dirL:'Start at the bottom right and pull left across the ground line.'})
 ]},
 'J':{w:40,kw:'jet',e:'✈️',cue:'Down and hook left like a candy cane, then a top hat.',s:[
  tS(tJoin(tLine(25,14,25,60,18),tArc(16,60,9,14,0,165,18)),'Start at the top. Go straight down and curve around left at the ground line.'),
  tS(tLine(10,14,33,14),'Draw the top line across the sky line.',{hbar:1,dirL:'Start at the top right and pull left across the sky line.'})
 ]},
 'K':{w:48,kw:'kite',e:'🪁',cue:'Tall line down, slide in to the middle, then kick out to the ground.',s:[
  tS(tLine(11,14,11,74),'Start at the top left. Go straight down to the ground line.'),
  tS(tLine(38,14,11,46),'Start at the top right. Slide down and left to the middle line.'),
  tS(tLine(19,36,39,74),'Start on the slanted line. Kick down and right to the ground line.')
 ]},
 'L':{w:44,kw:'lion',e:'🦁',cue:'Straight down to the ground, then right along the ground line.',s:[
  tS(tLine(11,14,11,74),'Start at the top left. Go straight down to the ground line.'),
  tS(tLine(11,74,36,74),'Start at the bottom corner. Go straight right along the ground line.')
 ]},
 'M':{w:60,kw:'moon',e:'🌙',cue:'Big straight down, slant down to the middle ground, slant up, straight down.',s:[
  tS(tLine(9,14,9,74),'Start at the top left. Go straight down to the ground line.'),
  tS(tLine(9,14,30,68),'Go back to the top left. Slide down to the center near the ground.'),
  tS(tLine(30,68,51,14),'From the center bottom, slide up to the top right sky line.'),
  tS(tLine(51,14,51,74),'From the top right, go straight down to the ground line.')
 ]},
 'N':{w:50,kw:'nest',e:'🪺',cue:'Down, jump back to top and slide across, then straight down on the right.',s:[
  tS(tLine(11,14,11,74),'Start at the top left. Go straight down to the ground line.'),
  tS(tLine(11,14,39,74),'Go back to the top left. Slide down and right to the ground.'),
  tS(tLine(39,14,39,74),'Start at the top right. Go straight down to the ground line.')
 ]},
 'O':{w:52,kw:'octopus',e:'🐙',cue:'Start at the top and go left all the way around to close the circle.',s:[
  tS(tArc(26,44,19,30,270,-90,48),'Start at the top sky dot. Curve to the left, down to the ground, and back up to the top.')
 ]},
 'P':{w:48,kw:'pig',e:'🐷',cue:'Tall line down, then one big bump at the top.',s:[
  tS(tLine(11,14,11,74),'Start at the top left. Go straight down to the ground line.'),
  tS(tJoin(tLine(11,14,25,14,8),tArc(25,29,14,15,-90,90,22),tLine(25,44,11,44,8)),'Go back to the top. Go right and bump around to the grass line.')
 ]},
 'Q':{w:52,kw:'queen',e:'👑',cue:'Make a big O first, then add a little kick tail at the bottom right.',s:[
  tS(tArc(26,44,19,30,270,-90,48),'Start at the top sky dot. Curve left all the way around like an O.'),
  tS(tLine(29,56,46,75),'Start inside near the bottom right and slide down a little tail.')
 ]},
 'R':{w:48,kw:'rabbit',e:'🐰',cue:'Tall line down, bump to the middle, then kick a leg down to the ground.',s:[
  tS(tLine(11,14,11,74),'Start at the top left. Go straight down to the ground line.'),
  tS(tJoin(tLine(11,14,25,14,8),tArc(25,29,13,15,-90,90,22),tLine(25,44,11,44,8)),'Go back to the top. Bump around to the right and back to the grass line.'),
  tS(tLine(21,44,39,74),'Start at the grass line under the bump. Kick down and right to the ground line.')
 ]},
 'S':{w:46,kw:'snake',e:'🐍',cue:'Slither like a snake: little curve left, then swing back right and curl.',s:[
  tS(tJoin(tArc(23,29,13,15,325,90,22),tArc(23,59,14,15,270,505,24)),'Start near the top right. Curve left to the grass line, then swing down and right to curl at the ground.')
 ]},
 'T':{w:46,kw:'tiger',e:'🐯',cue:'Tall line straight down the middle, then a big hat across the sky.',s:[
  tS(tLine(23,14,23,74),'Start at the top middle. Go straight down to the ground line.'),
  tS(tLine(6,14,40,14),'Start at the top left and go straight across the sky line.',{hbar:1,dirL:'Start at the top right and pull straight left across the sky line.'})
 ]},
 'U':{w:50,kw:'umbrella',e:'☂️',cue:'Down, gentle smile along the ground, and straight back up to the sky.',s:[
  tS(tJoin(tLine(10,14,10,54,16),tArc(25,54,15,20,180,0,24),tLine(40,54,40,14,16)),'Start at the top left. Go down, curve along the ground line, and climb straight up to the sky.')
 ]},
 'V':{w:50,kw:'van',e:'🚐',cue:'Slide down to a point on the ground, then slide right back up.',s:[
  tS(tLine(8,14,25,74),'Start at the top left. Slide down to the middle on the ground line.'),
  tS(tLine(25,74,42,14),'From the bottom point, slide up to the top right sky line.')
 ]},
 'W':{w:62,kw:'web',e:'🕸️',cue:'Four slanted zig-zag slides: down, up, down, up.',s:[
  tS(tLine(6,14,17,74),'Start at the top left. Slide down to the ground line.'),
  tS(tLine(17,74,31,20),'Slide up to the top middle near the sky line.'),
  tS(tLine(31,20,45,74),'Slide down to the ground line again.'),
  tS(tLine(45,74,56,14),'Slide all the way up to the top right sky line.')
 ]},
 'X':{w:48,kw:'fox',e:'🦊',cue:'Two criss-cross slides from top corners to bottom corners.',s:[
  tS(tLine(9,14,39,74),'Start at the top left corner. Slide down and right to the ground corner.'),
  tS(tLine(39,14,9,74),'Start at the top right corner. Slide down and left to cross through the middle.')
 ]},
 'Y':{w:48,kw:'yellow',e:'💛',cue:'Little V on top to the grass line, then one straight stick down.',s:[
  tS(tLine(9,14,24,44),'Start at the top left. Slide down to the middle grass line.'),
  tS(tLine(39,14,24,44),'Start at the top right. Slide down to meet at the middle grass line.'),
  tS(tLine(24,44,24,74),'From the middle dot, go straight down to the ground line.')
 ]},
 'Z':{w:46,kw:'zebra',e:'🦓',cue:'Across the sky, slide down to the left, and across the ground.',s:[
  tS(tLine(9,14,37,14),'Start at the top left. Go straight across the sky line to the right.'),
  tS(tLine(37,14,9,74),'From the top right, slide diagonally down to the bottom left corner.'),
  tS(tLine(9,74,37,74),'From the bottom left, go straight right across the ground line.')
 ]},

 /* Lowercase a-z */
 'a':{w:40,kw:'apple',e:'🍎',cue:'Make a little magic C between grass and ground, then a short stick down.',s:[
  tS(tArc(19,59,12,15,320,40,30),'Start just below the grass line. Curve left like a little C and touch the ground.'),
  tS(tLine(31,44,31,74),'Start at the grass line on the right. Go straight down to the ground.')
 ]},
 'b':{w:40,kw:'ball',e:'⚽',cue:'Tip: b starts with the tall bat FIRST, then the round ball on the right.',s:[
  tS(tLine(10,14,10,74),'Start at the top sky line. Go straight down to the ground line.'),
  tS(tArc(21,59,11,15,205,515,30),'Start near the grass line on the left stick. Curve around right and close at the ground.')
 ]},
 'c':{w:36,kw:'cat',e:'🐱',cue:'Little magic C tucked between the grass line and the ground.',s:[
  tS(tArc(20,59,12,15,318,42,30),'Start just under the grass line. Curve up, left, and down to the ground.')
 ]},
 'd':{w:40,kw:'dog',e:'🐶',cue:'Tip: d starts with the round magic C FIRST, then the tall stick down.',s:[
  tS(tArc(19,59,12,15,320,40,30),'Start just below the grass line. Curve left like a little C to the ground.'),
  tS(tLine(31,14,31,74),'Start high at the sky line. Go straight down past the C to the ground.')
 ]},
 'e':{w:38,kw:'egg',e:'🥚',cue:'Hit the ball across the middle, then run up and around like a C!',s:[
  tS(tJoin(tLine(8,59,30,59,12),tArc(19,59,11,15,0,-320,34)),'Start in the middle left. Go straight right, then curve up and around to the left and down.')
 ]},
 'f':{w:30,kw:'fish',e:'🐟',cue:'Hook at the sky, go straight down to the ground, then cross the grass line.',s:[
  tS(tJoin(tArc(21,23,9,9,330,180,16),tLine(12,23,12,74,20)),'Start just below the sky line on the right. Hook over left, then go straight down to the ground.'),
  tS(tLine(4,44,24,44),'Cross straight across on the grass line.',{hbar:1,dirL:'Start on the right of the grass line and pull straight left.'})
 ]},
 'g':{w:40,kw:'goat',e:'🐐',cue:'Little magic C first, then dive down to the worm line and hook left!',s:[
  tS(tArc(19,59,12,15,320,40,30),'Start just under the grass line. Curve left like a little C to the ground.'),
  tS(tJoin(tLine(31,44,31,80,18),tArc(20,80,11,12,0,160,18)),'Go straight down from the grass line past the ground to the worm line, and hook left.')
 ]},
 'h':{w:40,kw:'hat',e:'🎩',cue:'Tall line down from the sky, then jump up and hop over to the ground.',s:[
  tS(tLine(10,14,10,74),'Start at the sky line. Go straight down to the ground line.'),
  tS(tJoin(tArc(20,56,10,12,180,360,18),tLine(30,56,30,74,10)),'Go up the stick, curve over the grass line to the right, and go straight down to the ground.')
 ]},
 'i':{w:24,kw:'insect',e:'🦗',cue:'Short line down from grass to ground, then tap a dot above the grass.',s:[
  tS(tLine(12,44,12,74),'Start at the grass line. Go straight down to the ground line.'),
  tS([[12,30],[12.5,30]],'Tap the dot floating just above the grass line.',{dot:1})
 ]},
 'j':{w:26,kw:'jet',e:'✈️',cue:'Dive down to the worm line and hook left, then tap the dot above.',s:[
  tS(tJoin(tLine(17,44,17,80,16),tArc(9,80,8,12,0,160,16)),'Start at the grass line. Go straight down to the worm line and hook left.'),
  tS([[17,30],[17.5,30]],'Tap the dot floating just above the grass line.',{dot:1})
 ]},
 'k':{w:38,kw:'kite',e:'🪁',cue:'Tall line down from sky, then a little slide in and kick down on the grass.',s:[
  tS(tLine(10,14,10,74),'Start at the sky line. Go straight down to the ground line.'),
  tS(tLine(29,44,10,60),'Start at the grass line on the right. Slide down and left to touch the stick.'),
  tS(tLine(18,53,30,74),'From that spot, kick down and right to the ground line.')
 ]},
 'l':{w:24,kw:'lion',e:'🦁',cue:'One tall straight line from the sky all the way to the ground.',s:[
  tS(tLine(12,14,12,74),'Start at the sky line. Go straight down to the ground line.')
 ]},
 'm':{w:52,kw:'moon',e:'🌙',cue:'Short stick down, then two smooth hills over to the right.',s:[
  tS(tLine(8,44,8,74),'Start at the grass line. Go straight down to the ground line.'),
  tS(tJoin(tArc(17,56,9,12,180,360,16),tLine(26,56,26,74,10)),'Curve up and over the first hill, then straight down to the ground.'),
  tS(tJoin(tArc(35,56,9,12,180,360,16),tLine(44,56,44,74,10)),'Curve up and over the second hill, then straight down to the ground.')
 ]},
 'n':{w:40,kw:'nest',e:'🪺',cue:'Short stick down, then one smooth hill over and down.',s:[
  tS(tLine(10,44,10,74),'Start at the grass line. Go straight down to the ground line.'),
  tS(tJoin(tArc(20,56,10,12,180,360,18),tLine(30,56,30,74,10)),'Curve up and over the hill, then straight down to the ground.')
 ]},
 'o':{w:40,kw:'octopus',e:'🐙',cue:'Small circle between the grass line and the ground, starting at the top.',s:[
  tS(tArc(20,59,12.5,15,270,-90,40),'Start at the grass line dot. Curve left, down to the ground, and back up to close it.')
 ]},
 'p':{w:40,kw:'pig',e:'🐷',cue:'Dive down to the worm line first, then add the round belly on the right.',s:[
  tS(tLine(10,44,10,92),'Start at the grass line. Go straight down past the ground to the worm line.'),
  tS(tArc(21,59,11,15,205,515,30),'Go back up near the grass line. Curve right around the belly and close at the ground.')
 ]},
 'q':{w:40,kw:'queen',e:'👑',cue:'Little magic C first, then dive straight down to the worm line.',s:[
  tS(tArc(19,59,12,15,320,40,30),'Start just below the grass line. Curve left like a little C to the ground.'),
  tS(tJoin(tLine(31,44,31,92,20),tLine(31,92,35,88,5)),'Start at the grass line on the right. Dive straight down to the worm line with a tiny flick right.')
 ]},
 'r':{w:30,kw:'rabbit',e:'🐰',cue:'Short stick down, then curve over just a little at the grass line.',s:[
  tS(tLine(10,44,10,74),'Start at the grass line. Go straight down to the ground line.'),
  tS(tArc(19,55,9,11,180,320,16),'Go back up near the top of the stick and curve slightly right along the grass line.')
 ]},
 's':{w:36,kw:'snake',e:'🐍',cue:'Little slithery snake curve between grass and ground.',s:[
  tS(tJoin(tArc(18,51.5,9,7.5,325,90,18),tArc(18,66.5,9.5,7.5,270,505,18)),'Start just under the grass line on the right. Curve left, cross the middle, and curl at the ground.')
 ]},
 't':{w:28,kw:'tiger',e:'🐯',cue:'Start above the grass line, go straight down, then cross right on the grass line.',s:[
  tS(tLine(14,22,14,74),'Start above the grass line. Go straight down to the ground line.'),
  tS(tLine(5,44,23,44),'Cross straight across on the grass line.',{hbar:1,dirL:'Start on the right side of the grass line and pull straight left.'})
 ]},
 'u':{w:40,kw:'umbrella',e:'☂️',cue:'Down, curve across the ground like a smile, up to the grass, then stick down.',s:[
  tS(tJoin(tLine(10,44,10,60,10),tArc(20,60,10,14,180,0,20),tLine(30,60,30,44,10)),'Start at the grass line. Go down, curve across the ground, and go up to the grass line.'),
  tS(tLine(30,44,30,74),'From the top right of the curve, go straight down to the ground.')
 ]},
 'v':{w:38,kw:'van',e:'🚐',cue:'Little slant down to the ground, then slant right back up to the grass.',s:[
  tS(tLine(7,44,19,74),'Start at the grass line on the left. Slide down to the middle on the ground.'),
  tS(tLine(19,74,31,44),'Slide up to the right grass line.')
 ]},
 'w':{w:52,kw:'web',e:'🕸️',cue:'Four little slides between grass and ground: down, up, down, up.',s:[
  tS(tLine(6,44,15,74),'Slide down to the ground line.'),
  tS(tLine(15,74,26,46),'Slide up to the grass line in the middle.'),
  tS(tLine(26,46,37,74),'Slide down to the ground line again.'),
  tS(tLine(37,74,46,44),'Slide up to the right grass line.')
 ]},
 'x':{w:38,kw:'fox',e:'🦊',cue:'Two tiny criss-cross slides between the grass line and the ground.',s:[
  tS(tLine(8,44,30,74),'Start at the left grass line. Slide down and right to the ground.'),
  tS(tLine(30,44,8,74),'Start at the right grass line. Slide down and left across the middle.')
 ]},
 'y':{w:38,kw:'yellow',e:'💛',cue:'Little slide down to the ground, then a long slide down to the worm line.',s:[
  tS(tLine(8,44,19,72),'Start at the left grass line. Slide down to the middle on the ground line.'),
  tS(tLine(30,44,9,92),'Start at the right grass line. Slide all the way down past the ground to the worm line.')
 ]},
 'z':{w:38,kw:'zebra',e:'🦓',cue:'Across the grass line, slant down to the ground left, then across the ground.',s:[
  tS(tLine(8,44,30,44),'Go straight right along the grass line.'),
  tS(tLine(30,44,8,74),'Slide diagonally down to the left, to the ground line.'),
  tS(tLine(8,74,30,74),'Go straight right along the ground line.')
 ]},

 /* Digits 0-9 (Level 4: Sky=14, Grass=44, Ground=74) */
 '0':{w:46,kw:'zero',e:'0️⃣',cue:'Start at the sky dot. Curve left around like a tall egg back to the top.',s:[
  tS(tArc(23,44,15,30,270,-90,48),'Start at the top sky dot. Curve left, down to the ground, and back up to close zero.')
 ]},
 '1':{w:30,kw:'one',e:'1️⃣',cue:'One straight tall line from the sky right down to the ground.',s:[
  tS(tLine(15,14,15,74),'Start at the top sky dot. Go straight down to the ground line.')
 ]},
 '2':{w:46,kw:'two',e:'2️⃣',cue:'Curve over the sky, slide down to the bottom left, then go straight across the ground.',s:[
  tS(tJoin(tArc(23,29,14,15,205,390,26),tLine(35,36.5,9,74,24)),'Start near the sky on the left. Curve up and right, then slide down to the bottom left corner.'),
  tS(tLine(9,74,38,74),'Start at the bottom left and go straight right along the ground line.',{hbar:1,dirL:'Start at the bottom right and pull straight left along the ground line.'})
 ]},
 '3':{w:46,kw:'three',e:'3️⃣',cue:'Around a tree and around a tree, that is how you make a three!',s:[
  tS(tJoin(tArc(21,29,14,15,215,450,24),tArc(21,59,15,15,-90,145,26)),'Start near the top left. Curve right and around to the middle grass line, then curve around again to the ground.')
 ]},
 '4':{w:48,kw:'four',e:'4️⃣',cue:'Short line down to the grass, across the grass line, then a tall line down on the right.',s:[
  tS(tLine(14,14,14,44),'Start at the sky on the left. Go straight down to the middle grass line.'),
  tS(tLine(14,44,39,44),'Go straight right along the grass line.',{hbar:1,dirL:'Start on the right of the grass line and pull straight left.'}),
  tS(tLine(32,14,32,74),'Start at the sky on the right. Go straight down all the way to the ground line.')
 ]},
 '5':{w:46,kw:'five',e:'5️⃣',cue:'Short neck down to the grass, big round belly to the ground, then a hat across the sky.',s:[
  tS(tLine(12,14,12,44),'Start at the sky on the left. Go straight down to the grass line.'),
  tS(tArc(21,57,15,17,225,495,34),'Curve right around the big round belly and touch the ground.'),
  tS(tLine(12,14,36,14),'Go back to the top sky line and put a hat straight across to the right.',{hbar:1,dirL:'Start at the top right and pull the hat straight left along the sky line.'})
 ]},
 '6':{w:46,kw:'six',e:'6️⃣',cue:'Slide down and curl around a little loop on the ground.',s:[
  tS(tJoin(tLine(27,14,10,56,22),tArc(23,58,13,16,185,-175,38)),'Start near the top right sky line. Slide down to the left and curl around into a small circle on the ground.')
 ]},
 '7':{w:46,kw:'seven',e:'7️⃣',cue:'Across the sky line, then slide straight down to the ground.',s:[
  tS(tLine(9,14,37,14),'Start at the top left. Go straight across the sky line to the right.',{hbar:1,dirL:'Start at the top right and pull straight left along the sky line.'}),
  tS(tLine(37,14,17,74),'From the top right corner, slide diagonally down to the ground line.')
 ]},
 '8':{w:46,kw:'eight',e:'8️⃣',cue:'Make a little snake down to the ground, then loop back up to close the gate!',s:[
  tS(tJoin(tArc(23,29,12,15,320,90,22),tArc(23,59,14,15,270,450,22),tArc(23,59,14,15,90,270,22),tArc(23,29,12,15,90,-40,22)),'Start near the top right. Curve like a snake down to the ground, then loop up and right back to the start.')
 ]},
 '9':{w:46,kw:'nine',e:'9️⃣',cue:'Make a little circle at the top, then one straight line down to the ground.',s:[
  tS(tArc(21,30,13,15,320,-40,36),'Start near the top right. Curve left around a small circle between the sky and grass line.'),
  tS(tLine(34,14,34,74),'Start at the top right sky line. Go straight down past the circle to the ground line.')
 ]}
};

/* Level 3: All 40 Dolch Pre-K Sight Words (4 sets of 10) */
const SIGHT_SETS=[
 {n:1,t:'Set 1: Starter words',w:[
  {w:'a',e:'🍎',s:'I see a red apple.'},
  {w:'I',e:'🙋',s:'I like to read books.'},
  {w:'the',e:'📖',s:'The cat sat on the mat.'},
  {w:'to',e:'➡️',s:'We walk to school.'},
  {w:'in',e:'📦',s:'The toy is in the box.'},
  {w:'is',e:'✨',s:'Today is a sunny day.'},
  {w:'it',e:'🧸',s:'I found it under the bed.'},
  {w:'me',e:'😊',s:'Please read to me.'},
  {w:'my',e:'❤️',s:'This is my favorite book.'},
  {w:'we',e:'👫',s:'We play together.'}
 ]},
 {n:2,t:'Set 2: Short Pre-K words',w:[
  {w:'go',e:'🟢',s:'Ready, set, go!'},
  {w:'up',e:'⬆️',s:'The balloon floats up.'},
  {w:'and',e:'➕',s:'You and I are friends.'},
  {w:'can',e:'💪',s:'I can write my name.'},
  {w:'see',e:'👁️',s:'I see a big bird.'},
  {w:'big',e:'🐘',s:'An elephant is very big.'},
  {w:'red',e:'🔴',s:'The fire truck is red.'},
  {w:'not',e:'🚫',s:'It is not raining today.'},
  {w:'one',e:'1️⃣',s:'I have one hat.'},
  {w:'two',e:'2️⃣',s:'I have two shoes.'}
 ]},
 {n:3,t:'Set 3: Everyday Pre-K words',w:[
  {w:'you',e:'👉',s:'Thank you for helping.'},
  {w:'for',e:'🎁',s:'This gift is for you.'},
  {w:'run',e:'🏃',s:'I can run very fast.'},
  {w:'play',e:'🛝',s:'Let us play outside.'},
  {w:'look',e:'👀',s:'Look at the rainbow!'},
  {w:'come',e:'👋',s:'Come and sit with me.'},
  {w:'down',e:'⬇️',s:'The ball rolls down.'},
  {w:'help',e:'🤝',s:'Can you help me, please?'},
  {w:'here',e:'📍',s:'Put your book right here.'},
  {w:'said',e:'💬',s:'Mom said good night.'}
 ]},
 {n:4,t:'Set 4: Bigger Pre-K words',w:[
  {w:'jump',e:'🦘',s:'The frog can jump high.'},
  {w:'make',e:'🎨',s:'Let us make a card.'},
  {w:'away',e:'👋',s:'The bird flew away.'},
  {w:'blue',e:'🔵',s:'The sky is blue.'},
  {w:'find',e:'🔍',s:'Can you find the dot?'},
  {w:'funny',e:'😂',s:'That is a funny joke!'},
  {w:'three',e:'3️⃣',s:'I see three ducks.'},
  {w:'where',e:'❓',s:'Where is my cup?'},
  {w:'little',e:'🐭',s:'The mouse is little.'},
  {w:'yellow',e:'🟡',s:'The sun is yellow.'}
 ]}
];
const SIGHT_ALL=SIGHT_SETS.flatMap(g=>g.w.map(x=>Object.assign({set:g.n},x)));
const UPPER_GROUPS=[{n:1,t:'A–I',letters:'ABCDEFGHI'.split('')},{n:2,t:'J–R',letters:'JKLMNOPQR'.split('')},{n:3,t:'S–Z',letters:'STUVWXYZ'.split('')}];
const LOWER_GROUPS=[{n:1,t:'a–i',letters:'abcdefghi'.split('')},{n:2,t:'j–r',letters:'jklmnopqr'.split('')},{n:3,t:'s–z',letters:'stuvwxyz'.split('')}];
/* Level 4: Numbers 0-20 (3 sets) */

const NUM_TRACE_SETS=[
 {n:1,t:'0–9 (Digits)',w:[0,1,2,3,4,5,6,7,8,9].map(n=>({w:String(n),n,e:NUMBER_EMOJI[n],s:n===0?'Zero means none at all.':n===1?'I see one apple.':`Count to ${NUMBER_WORDS[n]}: ${Array.from({length:n},(_,i)=>i+1).join(', ')}.`}))},
 {n:2,t:'10–15 (Teens)',w:[10,11,12,13,14,15].map(n=>({w:String(n),n,e:NUMBER_EMOJI[n],s:`${NUMBER_WORDS[n][0].toUpperCase()+NUMBER_WORDS[n].slice(1)} is one ten and ${NUMBER_WORDS[n-10]} ${n-10===1?'one':'ones'}.`}))},
 {n:3,t:'16–20 (Up to 20)',w:[16,17,18,19,20].map(n=>({w:String(n),n,e:NUMBER_EMOJI[n],s:n===20?'Twenty is two tens!':`${NUMBER_WORDS[n][0].toUpperCase()+NUMBER_WORDS[n].slice(1)} is one ten and ${NUMBER_WORDS[n-10]} ones.`}))}
];
const NUM_TRACE_ALL=NUM_TRACE_SETS.flatMap(g=>g.w.map(x=>Object.assign({set:g.n},x)));
const TR_INKS=[
 {id:'guided',name:'Stroke colors',hex:''},
 {id:'navy',name:'Navy',hex:'#1b2a4a'},
 {id:'blue',name:'Blue',hex:'#1c7ed6'},
 {id:'green',name:'Green',hex:'#2b8a3e'},
 {id:'pink',name:'Pink',hex:'#d6336c'},
 {id:'orange',name:'Orange',hex:'#e8590c'},
 {id:'purple',name:'Purple',hex:'#7048e8'},
 {id:'rainbow',name:'Rainbow',hex:'rainbow'}
];
const TRACE_TOTAL=26+26+SIGHT_ALL.length+NUM_TRACE_ALL.length;
