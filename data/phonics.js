/* ===== PHONICS DATA (Letter sounds, Blending, Word families, Tricky words) ===== */
const GROUPS={1:'Group 1: s a t p i n',2:'Group 2: m d g o c k',3:'Group 3: e u r h b f l',4:'Group 4: j v w x y z qu',5:'Group 5: sh ch th ng ck ee oo ai oa'};
const LETTERS=[];
function L(g,grp,word,emoji,st,hint,coach,ex,pos,instr,start){const exs=ex.split(' ');const cap=w=>w[0].toUpperCase()+w.slice(1);LETTERS.push({id:g,g,grp,word,emoji,st,hint,coach,ex:exs,pos,spoken:exs.map(cap).join('. ')+'. '+instr,start:start===undefined?1:start});}
L('s',1,'snake','🐍','sss-nake','Hiss like a snake. Teeth close together, tongue behind them, air flows out.','Say just a hiss: sss. Do not add a vowel at the end (not "suh", not "ess").','snake sun sock','start','Hiss like a snake, with your teeth close together. Do not add a vowel at the end.');
L('a',1,'apple','🍎','aaa-pple','Open your mouth wide, jaw down, like taking a bite of an apple.','Short a as in apple, not "ay" and not "ah". Open wide and keep it short: a, a, apple.','apple ant alligator','start','Open your mouth wide, like taking a bite of an apple. Keep it short. Do not say the name of the letter.');
L('t',1,'tiger','🐯','t-t-tiger (quick tap, no "uh")','Tongue tip taps the ridge behind the top teeth. A tiny puff of air, no voice.','A quick tap, as short as possible: t, not "tuh" or "tee". Hold your hand near your mouth and feel a small puff.','tiger tent top','start','Tap your tongue behind your top teeth. Let out a tiny puff of air, with no voice. Keep it very short.');
L('p',1,'pig','🐷','p-p-pig (quick pop, no "uh")','Lips press together and pop open with a puff of air. No voice.','A quick pop: p, not "pee" or "puh". Hold a tissue near your mouth: it should move.','pig pan pen','start','Press your lips together and pop them open with a puff of air. Keep it very short.');
L('i',1,'insect','🦗','iii-nsect','Mouth only a little open, tongue relaxed and forward. Short and relaxed.','Short i as in insect, not "eye" and not "ee". Relax your mouth: i, i, insect. Different from long ee.','insect igloo itch','start','Open your mouth only a little and relax. Keep it short. It is not the long sound in bee.');
L('n',1,'nest','🪺','nnn-est','Tongue tip up behind the top teeth. Hum through your nose.','Hum it: nnn. Put a finger on your nose and feel it buzz. Do not add "uh".','nest nose net','start','Put your tongue behind your top teeth and hum through your nose.');
L('m',2,'moon','🌙','mmm-oon','Lips together and hum, like when food tastes yummy.','Hum with closed lips: mmm. Do not add "uh" at the end.','moon mouse milk','start','Close your lips and hum, like when food tastes yummy.');
L('d',2,'dog','🐶','d-d-dog (quick tap with voice)','Tongue taps behind the top teeth, with voice. Like t but your throat hums.','Touch your throat: d buzzes, t does not. Quick and short, not "dee".','dog duck door','start','Tap your tongue behind your top teeth and let your throat hum. Keep it short.');
L('g',2,'goat','🐐','g-g-goat (quick hard g, no "uh")','Back of the tongue lifts to the soft palate, then drops, with voice.','Hard g as in goat, not "j". Quick and short, not "gee". Touch your throat: it buzzes.','goat gift gum','start','Lift the back of your tongue and drop it, with your voice. It is the hard sound, not the one in jet.');
L('o',2,'octopus','🐙','ooo-ctopus','Mouth open and rounded a little, jaw low, like at the doctor.','Short o as in octopus and hot, not "oh". Open your jaw: o, o, octopus.','octopus olive ostrich','start','Open your mouth and your jaw wide, with a little round shape. Keep it short.');
L('c',2,'cat','🐱','k-k-cat (quick click, no "uh")','Back of the tongue lifts, then drops, no voice. Same sound as k.','c says k here (cat, cap). Not "see". Quick and short.','cat cup cow','start','Lift the back of your tongue and drop it, with no voice. It is the same sound as at the start of kite.');
L('k',2,'kite','🪁','k-k-kite (quick click, no "uh")','Back of the tongue lifts, then drops, no voice. Same as c.','k is a quick click in the throat, not "kay". Same sound as c in cat.','kite king key','start','Lift the back of your tongue and drop it, with no voice. It is the same sound as at the start of cat.');
L('e',3,'egg','🥚','eee-gg','Mouth half open, smile a little, tongue forward.','Short e as in egg, not "ee" and not "ay". Half smile: e, e, egg.','egg elf elbow','start','Open your mouth halfway and smile a little. Keep it short.');
L('u',3,'umbrella','☂️','uuu-mbrella','Mouth relaxed and half open, a short grunt from the middle of the mouth.','Short u as in up and umbrella, not "oo" and not "you". Relaxed: u, u, up.','umbrella up under','start','Keep your mouth relaxed and half open. Keep it short.');
L('r',3,'rabbit','🐰','rrr-abbit','Lips a little round, tongue pulled back and curled, not touching anything.','Do not roll the r and do not tap it. Tongue does not touch the mouth: rrr, like a growl.','rabbit rain red','start','Pull your tongue back and do not let it touch anything. Do not roll it.');
L('h',3,'hat','🎩','hhh-at','Just a breath out, mouth already shaped for the next sound. Like fogging a mirror.','h is a breath, never silent. Put your hand in front of your mouth and feel warm air: h, h, hat.','hat hen horse','start','Breathe out warm air, like fogging a mirror. It is never silent.');
L('b',3,'ball','⚽','b-b-ball (quick pop with voice)','Lips press together and pop open, with voice.','Like p but with voice: touch your throat, it buzzes. Quick, not "bee".','ball bat bus','start','Press your lips together and pop them open, with your voice.');
L('f',3,'fish','🐟','fff-ish','Top teeth rest on the bottom lip, blow air out. No voice.','Teeth on the lower lip and blow: fff. Not "p" and not "eff". No voice.','fish fan frog','start','Rest your top teeth on your bottom lip and blow air out, with no voice.');
L('l',3,'lion','🦁','lll-ion','Tongue tip touches the ridge behind the top teeth, voice flows around the sides.','Tongue tip up, then sing: lll. Not "el". Do not add "uh".','lion leg lamp','start','Touch your tongue to the ridge behind your top teeth, and let your voice flow.');
L('j',4,'jet','✈️','j-j-jet (quick jump, no "uh")','Lips a little round, tongue touches the roof then releases, with voice.','j as in jet, a jumping sound. Not "ch" (no voice) and not "y". Throat buzzes.','jet jam jump','start','Touch your tongue to the roof of your mouth, then let go, with your voice.');
L('v',4,'van','🚐','vvv-an','Top teeth rest on the bottom lip, and your voice buzzes.','Top teeth on lower lip, buzz: vvv. Not "w": w uses round lips and no teeth.','van vest violin','start','Rest your top teeth on your bottom lip and make your voice buzz.');
L('w',4,'web','🕸️','www-eb','Lips make a small round circle, then open quickly, with voice.','Round lips, no teeth: w, w, web. Not "v": v uses teeth on the lip. Not "double-u".','web wet worm','start','Make your lips into a small circle, then open them. Your teeth do not touch your lip.');
L('x',4,'fox','🦊','fo-ks','Two sounds together: k then s. Tongue clicks, then hisses.','x says k-s, like the end of fox and box. It almost never starts a word.','fox box six','end','It is two sounds quickly together, at the end of the word. Listen to the end of each word.',0);
L('y',4,'yellow','💛','yyy-ellow','Tongue rises near the roof of the mouth, then glides down, with voice.','y as in yes. Not "j" and not "ee". Smile slightly then open.','yellow yes yogurt','start','Raise your tongue near the roof of your mouth and glide down, with your voice.');
L('z',4,'zebra','🦓','zzz-ebra','Teeth close together and your voice buzzes, like a bee.','Like s but with voice: touch your throat, it buzzes: zzz. Not "zed" or "zee".','zebra zoo zip','start','Close your teeth and make your voice buzz, like a bee.');
L('qu',4,'queen','👑','kwww-een','Two sounds: k then w. q is always followed by u.','qu is k-w together, as in queen. Not "koo". Lips round after the k.','queen quilt quack','start','It is two sounds together. Start at the back of your mouth, then round your lips. The letter q is always followed by u.');
L('sh',5,'ship','🚢','shhh-ip','Round your lips a little, teeth close, tongue back, push air out softly.','Like asking someone to be quiet: shhh. Not "s" and not "ch". No voice.','ship shell sheep','start','Round your lips a little and push air out softly, like asking someone to be quiet.');
L('ch',5,'chick','🐤','ch-ch-ick (train puff, no "uh")','Tongue touches the roof, then releases air with a puff, like a train: ch, ch.','ch as in chick, not "sh" (sh keeps flowing, ch stops and pops). No voice.','chick cheese chair','start','Touch your tongue to the roof of your mouth, then let a puff of air out, like a train.');
L('th',5,'thumb','👍','thhh-umb','Tongue tip sits gently between the top and bottom teeth. Blow air softly.','The tongue goes between the teeth. Not "d", not "t" and not "f". Look in a mirror and see your tongue tip. In small common words like the, this, and they, the same letters make a buzzing sound with your voice.','thumb three thin','start','Put the tip of your tongue gently between your teeth and blow air softly. Look in a mirror and see your tongue. In words like the, this, and they, use your voice too so it buzzes.');
L('ng',5,'ring','💍','ri-ng','Back of the tongue rises to the soft palate, hum through your nose. It ends a word.','Say the end of "ring" and keep humming: ng. Do not add a hard g at the end (not "ring-guh").','ring king sing','end','Hum through your nose with the back of your tongue up. It comes at the end of a word. Do not add a hard g.',0);
L('ck',5,'duck','🦆','du-ck','Same sound as k, used at the end of a short word after a short vowel.','ck is just one k sound: duck, sock, back. Say it once, not twice.','duck sock back','end','It is one sound, the same as at the start of kite. Say it once, at the end of the word.',0);
L('ee',5,'bee','🐝','b-eee','Smile wide, tongue high and forward, hold the sound longer.','Long ee, not short i. Smile and hold: eee, as in bee. Compare ship (short i) and sheep (ee).','bee tree see','end','Smile wide and hold it a little longer. It is not the short sound in insect.',0);
L('oo',5,'spoon','🥄','sp-ooo-n','Lips make a small round circle, tongue back, hold the sound.','Long oo as in moon and spoon: lips round and tight. Not "o" as in hot.','spoon moon food','mid','Make your lips into a small, tight circle and hold the sound.',0);
L('ai',5,'rain','🌧️','r-ay-n','Start with the mouth open a little, then glide to a smile. Two letters, one sound.','ai says the name of the letter a: ay. Do not say "a-i" as two sounds.','rain snail tail','mid','Start with your mouth a little open and glide to a smile. Two letters make one sound.',0);
L('oa',5,'boat','⛵','b-oh-t','Lips round and glide a little. Two letters, one sound.','oa says the name of the letter o: oh. Do not say "o-a" as two sounds.','boat coat goat','mid','Round your lips and glide a little. Two letters make one sound.',0);

const PIC={sat:'🪑',sit:'🪑',pin:'📌',tap:'🚰',pat:'🖐️',nap:'😴',tin:'🥫',sip:'🥤',pit:'🕳️',ant:'🐜',pan:'🍳',tip:'👆',
mad:'😠',sad:'😢',dog:'🐶',dig:'⛏️',cat:'🐱',cap:'🧢',mop:'🧹',pig:'🐷',dot:'⚫',dad:'👨',map:'🗺️',man:'🧔',cop:'👮',kit:'🧰',kid:'🧒',pot:'🍲',top:'🔝',tag:'🏷️',cod:'🐟',
bed:'🛏️',hen:'🐔',pen:'🖋️',red:'🔴',leg:'🦵',net:'🥅',bus:'🚌',sun:'☀️',cup:'🍵',bug:'🐛',hut:'🛖',mud:'🟤',hug:'🤗',run:'🏃',fun:'🎉',hat:'🎩',bat:'🦇',rat:'🐀',hot:'🔥',hop:'🐇',log:'🪵',lip:'👄',bin:'🗑️',bag:'👜',nut:'🥜',cub:'🐻',pup:'🐕',tub:'🛁',fan:'💨',mug:'☕',fin:'🦈',
can:'🥫',van:'🚐',zap:'⚡',win:'🏆',pop:'🍿',jug:'🏺',bun:'🍞',jet:'✈️',pet:'🐾',vet:'👩‍⚕️',wet:'💧',ten:'🔟',cot:'🏕️'};

const BLEND={
1:'sat sit pin tap pat nap tin sip pit ant pan tip',
2:'mad sad dog dig cat cap mop pig dot dad map man cop kit kid pot top tag cod',
3:'bed hen pen red leg net bus sun cup bug hut mud hug run fun hat bat rat hot hop log lip bin bag nut cub pup tub fan mug fin'};
const BLENDW=[];for(const g of [1,2,3])BLEND[g].split(' ').forEach(w=>BLENDW.push({w,grp:g}));

const FAMS=[
{e:'at',real:'b c f h m p r s v',silly:'z y'},
{e:'an',real:'b c f m p r t v',silly:'z k'},
{e:'ap',real:'c g l m n t z s',silly:'x k'},
{e:'ig',real:'b d f g j p w',silly:'k h'},
{e:'in',real:'b d f k p t w',silly:'l r'},
{e:'it',real:'b f h k p s',silly:'r y'},
{e:'op',real:'c h m p t',silly:'z v'},
{e:'ot',real:'c d g h l n p r',silly:'z v'},
{e:'ug',real:'b d h j m p r t',silly:'z g'},
{e:'un',real:'b f r s p',silly:'z v'},
{e:'et',real:'b g j l m n p s v w y',silly:'z f'},
{e:'en',real:'t h d m p',silly:'n v'}];

const TRICKY=[];
function T(lv,s){s.split(' ').forEach(w=>TRICKY.push({w,lv}));}
T(1,'the a I to is');
T(2,'was he she we me be my for said has');
T(3,'you they are of have like');
T(4,'come some do go no so');
T(5,'here there what where one all look');
const TRICKY_SET=new Set(TRICKY.map(t=>t.w.toLowerCase()));
/* Frequent words that can be sounded out with the sounds in LETTERS: not "tricky" */
const COMMON=[];
'it in on up with this see can and'.split(' ').forEach(w=>COMMON.push({w,lv:6,common:true}));
const SIGHT_DECK=TRICKY.concat(COMMON);
