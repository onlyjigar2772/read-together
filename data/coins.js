/* ===== COINS: earning rules and the coin shop. Change the numbers here. ===== */
/* Coins reward finishing something, single items included. Each item pays once a day, except rules
   marked repeat, which pay every time (single items: once for each attempt). All earning stops at the child's daily cap,
   and the child is told kindly when that happens. */
const COIN_RULES={
 todayStep:{coins:1,why:'You finished a Today step.',label:'Finish a Today step'},
 todayAll:{coins:3,why:'You finished all of Today!',label:'Finish all four Today steps (bonus)'},
 storyQuiz:{coins:2,why:'You finished the story.',label:'Finish a Read sentences story and its questions'},
 storyListen:{coins:2,why:'You finished the story.',label:'Finish a daytime or bedtime story'},
 readAloud:{coins:2,why:'You read the story aloud.',label:'Read a whole story aloud (Interactive reading)'},
 gameRound:{coins:1,why:'You finished a game round.',label:'Finish a game round'},
 tracing:{coins:1,why:'You finished your tracing.',label:'Finish a tracing item (every time)',repeat:true},
 mathRound:{coins:1,why:'You solved it.',label:'Finish a maths round'},
 soundItem:{coins:1,why:'You practised a sound.',label:'Practise a letter sound: Got it or I said it (every time)',repeat:true},
 sightItem:{coins:1,why:'You read a sight word.',label:'Read a sight word: I can read it (every time)',repeat:true},
 trickyItem:{coins:1,why:'You read a word.',label:'Know a Tricky or Common word: I know it (every time)',repeat:true},
 worldCard:{coins:1,why:'You finished a card.',label:'Finish a My world card: hear it, then Next (every time)',repeat:true},
 worldFind:{coins:1,why:'You found it.',label:'Find the right picture in My world (every time)',repeat:true}
};
const COIN_DAILY_CAP=300;            // default per child; a parent can change it. High so repeated tracing keeps paying
const COIN_OLD_DAILY_CAPS=[20,100];  // saves still on an earlier default (20, then 100) move to the new one
const COIN_CAP_V=3;                  // save marker: the cap move has been done for this child
const OWN_PRICE_DEFAULT=30;          // suggested price for a parent's own sticker
const COIN_CAP_MAX=1000;
const TODAY_STEPS=['review','sound','read','play'];

/* Stickers: [id, emoji or {svg}, price, name]. Ids are stored in saves, so never reuse or rename one.
   Most cost 15 to 45 coins; the special ones cost 60 to 90. All art is emoji or original drawings. */
const STICKER_THEMES=[
 {id:'heroes',name:'Heroes',items:[
  ['hero','🦸',30,'superhero'],
  ['heroine','🦸‍♀️',60,'superheroine'],
  ['heroman','🦸‍♂️',60,'flying hero'],
  ['spider','🕷️',24,'spider'],
  ['web','🕸️',18,'spider web'],
  ['shield','🛡️',30,'shield'],
  ['cape',{svg:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M16 8h16l10 34c-6-4-10 2-14-1s-7-3-10 0-8-2-12 1z" fill="#7048e8"/><path d="M16 8h16l-3 6H19z" fill="#ffd43b"/><circle cx="24" cy="11" r="3" fill="#e8590c"/></svg>'},36,'hero cape'],
  ['mask',{svg:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M4 20c6-7 14-4 20 0 6-4 14-7 20 0-1 12-10 15-16 9-2-2-6-2-8 0-6 6-15 3-16-9z" fill="#0c8599"/><ellipse cx="15" cy="22" rx="5" ry="3.4" fill="#fff"/><ellipse cx="33" cy="22" rx="5" ry="3.4" fill="#fff"/></svg>'},24,'hero mask'],
  ['bolt','⚡',18,'lightning'],
  ['boots',{svg:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 6h14v20l12 5v7H14z" fill="#1c7ed6"/><path d="M14 12h14v4H14z" fill="#ffd43b"/><path d="M14 38h26v3H14z" fill="#343a40"/><path d="M16 41l4 7 3-5 3 5 4-7z" fill="#f76707"/><path d="M4 18h7M2 25h9M5 32h6" stroke="#adb5bd" stroke-width="3" stroke-linecap="round"/></svg>'},75,'rocket boots'],
  ['muscle','💪',21,'strong arm'],
  ['medal','🎖️',30,'bravery medal']
 ]},
 {id:'animals',name:'Animals',items:[
  ['st0','🐶',15,'puppy'],
  ['st1','🐱',15,'kitten'],
  ['st2','🦊',15,'fox'],
  ['st3','🐼',15,'panda'],
  ['st4','🐯',15,'tiger'],
  ['st5','🦁',15,'lion'],
  ['st6','🐸',15,'frog'],
  ['st10','🐰',24,'bunny'],
  ['st11','🐻',24,'bear'],
  ['st12','🦉',24,'owl'],
  ['monkey','🐵',15,'monkey'],
  ['koala','🐨',18,'koala'],
  ['cow','🐮',15,'cow'],
  ['pig','🐷',15,'pig'],
  ['elephant','🐘',27,'elephant'],
  ['giraffe','🦒',30,'giraffe'],
  ['zebra','🦓',30,'zebra'],
  ['horse','🐴',21,'horse'],
  ['penguin','🐧',27,'penguin'],
  ['kangaroo','🦘',30,'kangaroo'],
  ['sloth','🦥',36,'sloth'],
  ['hedgehog','🦔',33,'hedgehog']
 ]},
 {id:'dinos',name:'Dinosaurs',items:[
  ['sauropod','🦕',60,'long neck dinosaur'],
  ['stego',{svg:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 26l4-10 4 7 5-12 5 11 6-8 1 12z" fill="#f08c00"/><ellipse cx="24" cy="31" rx="16" ry="9" fill="#51cf66"/><circle cx="41" cy="30" r="5" fill="#51cf66"/><circle cx="43" cy="28" r="1.2" fill="#222"/><path d="M9 31L2 36l10 1z" fill="#51cf66"/><path d="M15 37h5v7h-5zM30 37h5v7h-5z" fill="#2f9e44"/></svg>'},45,'plated dinosaur'],
  ['trike',{svg:'<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="19" cy="30" rx="15" ry="10" fill="#4dabf7"/><path d="M26 12a13 13 0 0 1 12 20L28 28z" fill="#845ef7"/><circle cx="36" cy="29" r="9" fill="#4dabf7"/><path d="M36 22l8-10-3 12zM42 29l6-3-4 7z" fill="#fff3bf" stroke="#e8590c" stroke-width="1"/><circle cx="37" cy="27" r="1.4" fill="#222"/><path d="M9 36h5v8H9zM24 36h5v8h-5z" fill="#1c7ed6"/></svg>'},45,'horned dinosaur'],
  ['dinoegg','🥚',18,'dinosaur egg'],
  ['volcano','🌋',36,'volcano'],
  ['bone','🦴',15,'fossil bone'],
  ['croc','🐊',30,'crocodile'],
  ['lizard','🦎',24,'lizard']
 ]},
 {id:'sea',name:'Sea',items:[
  ['st7','🐙',15,'octopus'],
  ['st9','🐳',24,'whale'],
  ['fish','🐠',15,'tropical fish'],
  ['puffer','🐡',21,'puffer fish'],
  ['shark','🦈',36,'shark'],
  ['bigwhale','🐋',42,'big whale'],
  ['crab','🦀',21,'crab'],
  ['lobster','🦞',27,'lobster'],
  ['shrimp','🦐',15,'shrimp'],
  ['squid','🦑',27,'squid'],
  ['shell','🐚',15,'shell'],
  ['turtle','🐢',24,'turtle']
 ]},
 {id:'space',name:'Space',items:[
  ['st14','🚀',24,'rocket'],
  ['planet','🪐',45,'ringed planet'],
  ['moon','🌙',18,'moon'],
  ['glowstar','🌟',21,'glowing star'],
  ['comet','☄️',36,'comet'],
  ['ufo','🛸',75,'flying saucer'],
  ['astronaut','🧑‍🚀',60,'astronaut'],
  ['alien','👽',30,'friendly alien'],
  ['earth','🌍',30,'Earth'],
  ['telescope','🔭',27,'telescope'],
  ['satellite','🛰️',33,'satellite']
 ]},
 {id:'vehicles',name:'Vehicles',items:[
  ['car','🚗',15,'car'],
  ['taxi','🚕',18,'taxi'],
  ['bus','🚌',21,'bus'],
  ['police','🚓',30,'police car'],
  ['ambulance','🚑',30,'ambulance'],
  ['firetruck','🚒',36,'fire truck'],
  ['tractor','🚜',27,'tractor'],
  ['train','🚂',36,'steam train'],
  ['plane','✈️',33,'aeroplane'],
  ['helicopter','🚁',42,'helicopter'],
  ['boat','⛵',24,'sail boat'],
  ['bike','🚲',18,'bicycle']
 ]},
 {id:'fairy',name:'Fairy tale',items:[
  ['st8','🦄',24,'unicorn'],
  ['castle','🏰',90,'castle'],
  ['dragon','🐉',75,'dragon'],
  ['wizard','🧙',45,'wizard'],
  ['fairy','🧚',45,'fairy'],
  ['prince','🤴',36,'prince'],
  ['princess','👸',36,'princess'],
  ['mermaid','🧜‍♀️',45,'mermaid'],
  ['crystal','🔮',27,'crystal ball'],
  ['key','🗝️',21,'old key']
 ]},
 {id:'sports',name:'Sports',items:[
  ['soccer','⚽',15,'soccer ball'],
  ['basketball','🏀',15,'basketball'],
  ['football','🏈',18,'football'],
  ['baseball','⚾',15,'baseball'],
  ['tennis','🎾',15,'tennis ball'],
  ['volleyball','🏐',18,'volleyball'],
  ['pingpong','🏓',24,'ping pong'],
  ['goal','🥅',27,'goal net'],
  ['skateboard','🛹',36,'skateboard'],
  ['skate','⛸️',33,'ice skate'],
  ['gold','🥇',45,'gold medal'],
  ['trophy','🏆',90,'trophy']
 ]},
 {id:'food',name:'Food and treats',items:[
  ['apple','🍎',15,'apple'],
  ['banana','🍌',15,'banana'],
  ['strawberry','🍓',15,'strawberry'],
  ['melon','🍉',18,'watermelon'],
  ['grapes','🍇',18,'grapes'],
  ['pizza','🍕',24,'pizza'],
  ['burger','🍔',24,'burger'],
  ['icecream','🍦',30,'ice cream'],
  ['cupcake','🧁',27,'cupcake'],
  ['donut','🍩',27,'donut'],
  ['cookie','🍪',21,'cookie'],
  ['lolly','🍭',21,'lollipop'],
  ['cake','🎂',60,'birthday cake'],
  ['carrot','🥕',15,'carrot']
 ]},
 {id:'bugs',name:'Bugs',items:[
  ['st13','🐝',24,'bee'],
  ['ladybug','🐞',21,'ladybug'],
  ['caterpillar','🐛',18,'caterpillar'],
  ['ant','🐜',15,'ant'],
  ['cricket','🦗',18,'cricket'],
  ['snail','🐌',21,'snail']
 ]},
 {id:'music',name:'Music',items:[
  ['guitar','🎸',30,'guitar'],
  ['drum','🥁',27,'drum'],
  ['piano','🎹',30,'piano'],
  ['trumpet','🎺',27,'trumpet'],
  ['violin','🎻',30,'violin'],
  ['sax','🎷',33,'saxophone'],
  ['banjo','🪕',33,'banjo'],
  ['mic','🎤',24,'microphone'],
  ['headphones','🎧',30,'headphones'],
  ['notes','🎵',15,'music note']
 ]},
 {id:'nature',name:'Weather and nature',items:[
  ['st15','🌈',24,'rainbow'],
  ['sun','☀️',18,'sun'],
  ['cloudsun','⛅',15,'sun and cloud'],
  ['rain','🌧️',15,'rain cloud'],
  ['snowman','⛄',27,'snowman'],
  ['snow','❄️',18,'snowflake'],
  ['tornado','🌪️',36,'tornado'],
  ['blossom','🌸',21,'blossom'],
  ['sunflower','🌻',21,'sunflower'],
  ['cactus','🌵',24,'cactus'],
  ['mushroom','🍄',24,'mushroom'],
  ['tree','🌳',21,'tree'],
  ['leaf','🍁',15,'autumn leaf'],
  ['wave','🌊',30,'wave']
 ]}
];

/* kind 'sticker' is kept in the sticker book; 'avatar' can be used as the child's picture */
const SHOP_ITEMS=[
 ...STICKER_THEMES.flatMap(t=>t.items.map(([id,art,price,name])=>({id:/^st\d+$/.test(id)?id:'sk-'+id,kind:'sticker',theme:t.id,e:typeof art==='string'?art:'',svg:typeof art==='string'?'':art.svg,name,price}))),
 ...[['dino','🦖',30],['flamingo','🦩',30],['butterfly','🦋',30],['dolphin','🐬',36],['dragon','🐲',45],['crown','👑',45]].map(([id,e,price])=>({id:'av-'+id,kind:'avatar',e,price}))
];
