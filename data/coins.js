/* ===== COINS: earning rules and the coin shop. Change the numbers here. ===== */
/* Coins reward finishing something. Each item pays once a day, up to the child's daily cap. */
const COIN_RULES={
 todayStep:{coins:1,why:'You finished a Today step.',label:'Finish a Today step'},
 todayAll:{coins:3,why:'You finished all of Today!',label:'Finish all four Today steps (bonus)'},
 storyQuiz:{coins:2,why:'You finished the story.',label:'Finish a Read sentences story and its questions'},
 storyListen:{coins:2,why:'You finished the story.',label:'Finish a daytime or bedtime story'},
 readAloud:{coins:2,why:'You read the story aloud.',label:'Read a whole story aloud (Interactive reading)'},
 gameRound:{coins:1,why:'You finished a game round.',label:'Finish a game round'},
 tracing:{coins:1,why:'You finished your tracing.',label:'Finish a tracing item'},
 mathRound:{coins:1,why:'You solved it.',label:'Finish a maths round'}
};
const COIN_DAILY_CAP=20;     // default per child; a parent can change it
const COIN_CAP_MAX=200;
const TODAY_STEPS=['review','sound','read','play'];

/* Stickers: [id, emoji or {svg}, price, name]. Ids are stored in saves, so never reuse or rename one.
   Most cost 5 to 15 coins; the special ones cost 20 to 30. All art is emoji or original drawings. */
const STICKER_THEMES=[
 {id:'heroes',name:'Heroes',items:[
  ['hero','🦸',10,'superhero'],
  ['heroine','🦸‍♀️',20,'superheroine'],
  ['heroman','🦸‍♂️',20,'flying hero'],
  ['spider','🕷️',8,'spider'],
  ['web','🕸️',6,'spider web'],
  ['shield','🛡️',10,'shield'],
  ['cape',{svg:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M16 8h16l10 34c-6-4-10 2-14-1s-7-3-10 0-8-2-12 1z" fill="#7048e8"/><path d="M16 8h16l-3 6H19z" fill="#ffd43b"/><circle cx="24" cy="11" r="3" fill="#e8590c"/></svg>'},12,'hero cape'],
  ['mask',{svg:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M4 20c6-7 14-4 20 0 6-4 14-7 20 0-1 12-10 15-16 9-2-2-6-2-8 0-6 6-15 3-16-9z" fill="#0c8599"/><ellipse cx="15" cy="22" rx="5" ry="3.4" fill="#fff"/><ellipse cx="33" cy="22" rx="5" ry="3.4" fill="#fff"/></svg>'},8,'hero mask'],
  ['bolt','⚡',6,'lightning'],
  ['boots',{svg:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 6h14v20l12 5v7H14z" fill="#1c7ed6"/><path d="M14 12h14v4H14z" fill="#ffd43b"/><path d="M14 38h26v3H14z" fill="#343a40"/><path d="M16 41l4 7 3-5 3 5 4-7z" fill="#f76707"/><path d="M4 18h7M2 25h9M5 32h6" stroke="#adb5bd" stroke-width="3" stroke-linecap="round"/></svg>'},25,'rocket boots'],
  ['muscle','💪',7,'strong arm'],
  ['medal','🎖️',10,'bravery medal']
 ]},
 {id:'animals',name:'Animals',items:[
  ['st0','🐶',5,'puppy'],
  ['st1','🐱',5,'kitten'],
  ['st2','🦊',5,'fox'],
  ['st3','🐼',5,'panda'],
  ['st4','🐯',5,'tiger'],
  ['st5','🦁',5,'lion'],
  ['st6','🐸',5,'frog'],
  ['st10','🐰',8,'bunny'],
  ['st11','🐻',8,'bear'],
  ['st12','🦉',8,'owl'],
  ['monkey','🐵',5,'monkey'],
  ['koala','🐨',6,'koala'],
  ['cow','🐮',5,'cow'],
  ['pig','🐷',5,'pig'],
  ['elephant','🐘',9,'elephant'],
  ['giraffe','🦒',10,'giraffe'],
  ['zebra','🦓',10,'zebra'],
  ['horse','🐴',7,'horse'],
  ['penguin','🐧',9,'penguin'],
  ['kangaroo','🦘',10,'kangaroo'],
  ['sloth','🦥',12,'sloth'],
  ['hedgehog','🦔',11,'hedgehog']
 ]},
 {id:'dinos',name:'Dinosaurs',items:[
  ['sauropod','🦕',20,'long neck dinosaur'],
  ['stego',{svg:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 26l4-10 4 7 5-12 5 11 6-8 1 12z" fill="#f08c00"/><ellipse cx="24" cy="31" rx="16" ry="9" fill="#51cf66"/><circle cx="41" cy="30" r="5" fill="#51cf66"/><circle cx="43" cy="28" r="1.2" fill="#222"/><path d="M9 31L2 36l10 1z" fill="#51cf66"/><path d="M15 37h5v7h-5zM30 37h5v7h-5z" fill="#2f9e44"/></svg>'},15,'plated dinosaur'],
  ['trike',{svg:'<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="19" cy="30" rx="15" ry="10" fill="#4dabf7"/><path d="M26 12a13 13 0 0 1 12 20L28 28z" fill="#845ef7"/><circle cx="36" cy="29" r="9" fill="#4dabf7"/><path d="M36 22l8-10-3 12zM42 29l6-3-4 7z" fill="#fff3bf" stroke="#e8590c" stroke-width="1"/><circle cx="37" cy="27" r="1.4" fill="#222"/><path d="M9 36h5v8H9zM24 36h5v8h-5z" fill="#1c7ed6"/></svg>'},15,'horned dinosaur'],
  ['dinoegg','🥚',6,'dinosaur egg'],
  ['volcano','🌋',12,'volcano'],
  ['bone','🦴',5,'fossil bone'],
  ['croc','🐊',10,'crocodile'],
  ['lizard','🦎',8,'lizard']
 ]},
 {id:'sea',name:'Sea',items:[
  ['st7','🐙',5,'octopus'],
  ['st9','🐳',8,'whale'],
  ['fish','🐠',5,'tropical fish'],
  ['puffer','🐡',7,'puffer fish'],
  ['shark','🦈',12,'shark'],
  ['bigwhale','🐋',14,'big whale'],
  ['crab','🦀',7,'crab'],
  ['lobster','🦞',9,'lobster'],
  ['shrimp','🦐',5,'shrimp'],
  ['squid','🦑',9,'squid'],
  ['shell','🐚',5,'shell'],
  ['turtle','🐢',8,'turtle']
 ]},
 {id:'space',name:'Space',items:[
  ['st14','🚀',8,'rocket'],
  ['planet','🪐',15,'ringed planet'],
  ['moon','🌙',6,'moon'],
  ['glowstar','🌟',7,'glowing star'],
  ['comet','☄️',12,'comet'],
  ['ufo','🛸',25,'flying saucer'],
  ['astronaut','🧑‍🚀',20,'astronaut'],
  ['alien','👽',10,'friendly alien'],
  ['earth','🌍',10,'Earth'],
  ['telescope','🔭',9,'telescope'],
  ['satellite','🛰️',11,'satellite']
 ]},
 {id:'vehicles',name:'Vehicles',items:[
  ['car','🚗',5,'car'],
  ['taxi','🚕',6,'taxi'],
  ['bus','🚌',7,'bus'],
  ['police','🚓',10,'police car'],
  ['ambulance','🚑',10,'ambulance'],
  ['firetruck','🚒',12,'fire truck'],
  ['tractor','🚜',9,'tractor'],
  ['train','🚂',12,'steam train'],
  ['plane','✈️',11,'aeroplane'],
  ['helicopter','🚁',14,'helicopter'],
  ['boat','⛵',8,'sail boat'],
  ['bike','🚲',6,'bicycle']
 ]},
 {id:'fairy',name:'Fairy tale',items:[
  ['st8','🦄',8,'unicorn'],
  ['castle','🏰',30,'castle'],
  ['dragon','🐉',25,'dragon'],
  ['wizard','🧙',15,'wizard'],
  ['fairy','🧚',15,'fairy'],
  ['prince','🤴',12,'prince'],
  ['princess','👸',12,'princess'],
  ['mermaid','🧜‍♀️',15,'mermaid'],
  ['crystal','🔮',9,'crystal ball'],
  ['key','🗝️',7,'old key']
 ]},
 {id:'sports',name:'Sports',items:[
  ['soccer','⚽',5,'soccer ball'],
  ['basketball','🏀',5,'basketball'],
  ['football','🏈',6,'football'],
  ['baseball','⚾',5,'baseball'],
  ['tennis','🎾',5,'tennis ball'],
  ['volleyball','🏐',6,'volleyball'],
  ['pingpong','🏓',8,'ping pong'],
  ['goal','🥅',9,'goal net'],
  ['skateboard','🛹',12,'skateboard'],
  ['skate','⛸️',11,'ice skate'],
  ['gold','🥇',15,'gold medal'],
  ['trophy','🏆',30,'trophy']
 ]},
 {id:'food',name:'Food and treats',items:[
  ['apple','🍎',5,'apple'],
  ['banana','🍌',5,'banana'],
  ['strawberry','🍓',5,'strawberry'],
  ['melon','🍉',6,'watermelon'],
  ['grapes','🍇',6,'grapes'],
  ['pizza','🍕',8,'pizza'],
  ['burger','🍔',8,'burger'],
  ['icecream','🍦',10,'ice cream'],
  ['cupcake','🧁',9,'cupcake'],
  ['donut','🍩',9,'donut'],
  ['cookie','🍪',7,'cookie'],
  ['lolly','🍭',7,'lollipop'],
  ['cake','🎂',20,'birthday cake'],
  ['carrot','🥕',5,'carrot']
 ]},
 {id:'bugs',name:'Bugs',items:[
  ['st13','🐝',8,'bee'],
  ['ladybug','🐞',7,'ladybug'],
  ['caterpillar','🐛',6,'caterpillar'],
  ['ant','🐜',5,'ant'],
  ['cricket','🦗',6,'cricket'],
  ['snail','🐌',7,'snail']
 ]},
 {id:'music',name:'Music',items:[
  ['guitar','🎸',10,'guitar'],
  ['drum','🥁',9,'drum'],
  ['piano','🎹',10,'piano'],
  ['trumpet','🎺',9,'trumpet'],
  ['violin','🎻',10,'violin'],
  ['sax','🎷',11,'saxophone'],
  ['banjo','🪕',11,'banjo'],
  ['mic','🎤',8,'microphone'],
  ['headphones','🎧',10,'headphones'],
  ['notes','🎵',5,'music note']
 ]},
 {id:'nature',name:'Weather and nature',items:[
  ['st15','🌈',8,'rainbow'],
  ['sun','☀️',6,'sun'],
  ['cloudsun','⛅',5,'sun and cloud'],
  ['rain','🌧️',5,'rain cloud'],
  ['snowman','⛄',9,'snowman'],
  ['snow','❄️',6,'snowflake'],
  ['tornado','🌪️',12,'tornado'],
  ['blossom','🌸',7,'blossom'],
  ['sunflower','🌻',7,'sunflower'],
  ['cactus','🌵',8,'cactus'],
  ['mushroom','🍄',8,'mushroom'],
  ['tree','🌳',7,'tree'],
  ['leaf','🍁',5,'autumn leaf'],
  ['wave','🌊',10,'wave']
 ]}
];

/* kind 'sticker' is kept in the sticker book; 'avatar' can be used as the child's picture */
const SHOP_ITEMS=[
 ...STICKER_THEMES.flatMap(t=>t.items.map(([id,art,price,name])=>({id:/^st\d+$/.test(id)?id:'sk-'+id,kind:'sticker',theme:t.id,e:typeof art==='string'?art:'',svg:typeof art==='string'?'':art.svg,name,price}))),
 ...[['dino','🦖',10],['flamingo','🦩',10],['butterfly','🦋',10],['dolphin','🐬',12],['dragon','🐲',15],['crown','👑',15]].map(([id,e,price])=>({id:'av-'+id,kind:'avatar',e,price}))
];
