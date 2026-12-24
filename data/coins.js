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

/* kind 'sticker' is kept in the sticker book; 'avatar' can be used as the child's picture */
const SHOP_ITEMS=[
 ...['🐶','🐱','🦊','🐼','🐯','🦁','🐸','🐙'].map((e,i)=>({id:'st'+i,kind:'sticker',e,price:5})),
 ...['🦄','🐳','🐰','🐻','🦉','🐝','🚀','🌈'].map((e,i)=>({id:'st'+(i+8),kind:'sticker',e,price:8})),
 ...[['dino','🦖',10],['flamingo','🦩',10],['butterfly','🦋',10],['dolphin','🐬',12],['dragon','🐲',15],['crown','👑',15]].map(([id,e,price])=>({id:'av-'+id,kind:'avatar',e,price}))
];
