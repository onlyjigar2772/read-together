/* ===== MY WORLD: very common words for the child's own world. Original content, American English.
   Each word is [word, emoji, sentence, name, ask, tell]. The sentence is 3 to 5 words (My calendar: 4 to 7)
   and contains the word.
   name is used in "Where is …?" and "Here is …." (default "the word"). ask and tell replace those lines.
   Emoji are Unicode 13 or earlier, so iOS 14.2 and later draws each one as a single picture.
   Words are saved in progress and photos, so do not rename one. ===== */
const worldWords=list=>list.map(([w,e,s,name,ask,tell])=>({w,e,s,ask:ask||`Where is ${name||'the '+w}?`,tell:tell||`Here is ${name||'the '+w}.`}));
/* My food cards: g is the group, and each group starts a new set */
const foodWords=(g,list)=>worldWords(list).map(x=>Object.assign(x,{g}));
/* My calendar cards. g is the group (days, months, seasons, time words): each group starts a new set.
   kind marks days and months, which are listed in their real order for Find it "What comes after …?" */
const calendarWords=(g,kind,list)=>list.map(([w,e,s])=>({w,e,s,g,kind,ask:`Find ${w}.`,tell:`This is ${w}.`}));
const WORLD_PAGES=[
 {id:'school',name:'My school',icon:'🏫',words:worldWords([
  ['teacher','🧑‍🏫','This is my teacher.'],
  ['book','📖','I read a book.'],
  ['bag','🎒','This is my bag.'],
  ['pencil','✏️','I hold the pencil.'],
  ['crayon','🖍️','My crayon is red.'],
  ['chair','🪑','I sit on a chair.'],
  ['paint','🎨','I like to paint.','the paint'],
  ['friend','🧑‍🤝‍🧑','This is my friend.'],
  ['bus','🚌','I ride the bus.'],
  ['lunch','🥪','I eat my lunch.']
 ])},
 {id:'home',name:'My home',icon:'🏠',words:worldWords([
  ['bed','🛏️','I sleep in my bed.'],
  ['door','🚪','Open the door.'],
  ['window','🪟','Look out the window.'],
  ['sofa','🛋️','I sit on the sofa.'],
  ['cup','🥤','This is my cup.'],
  ['spoon','🥄','I eat with a spoon.'],
  ['plate','🍽️','Food goes on the plate.'],
  ['bath','🛁','I take a bath.'],
  ['toothbrush','🪥','This is my toothbrush.'],
  ['light','💡','Turn on the light.']
 ])},
 /* Vegetarian only. Each group starts a new set, in sets of six. */
 {id:'food',name:'My food',icon:'🍎',grouped:true,words:[].concat(
  foodWords(0,[ // fruits
   ['apple','🍎','I like to eat apples.'],
   ['banana','🍌','A banana is yellow.'],
   ['mango','🥭','A mango is sweet.'],
   ['grapes','🍇','I eat green grapes.','the grapes','Where are the grapes?','Here are the grapes.'],
   ['orange','🍊','I peel my orange.'],
   ['watermelon','🍉','Watermelon is red inside.']
  ]),
  foodWords(1,[ // vegetables
   ['tomato','🍅','A tomato is red.'],
   ['cucumber','🥒','A cucumber is green.'],
   ['corn','🌽','I like to eat corn.'],
   ['broccoli','🥦','Broccoli looks like a tree.'],
   ['pepper','🫑','A pepper is crunchy.'],
   ['spinach','🥬','Spinach makes me strong.'],
   ['potato','🥔','I like to eat potato.'],
   ['carrot','🥕','A carrot is orange.'],
   ['onion','🧅','An onion has layers.'],
   ['sweet potato','🍠','A sweet potato is yummy.'],
   ['beetroot','🟣','A beetroot is purple.'],
   ['radish','🔴','A radish is crunchy.']
  ]),
  foodWords(2,[ // grains and bread
   ['rice','🍚','I eat my rice.'],
   ['roti','🫓','The roti is warm.'],
   ['bread','🍞','I eat soft bread.'],
   ['pasta','🍝','I like to eat pasta.'],
   ['oats','🌾','I eat oats for breakfast.','the oats','Where are the oats?','Here are the oats.'],
   ['puri','🟠','A puri is round.']
  ]),
  foodWords(3,[ // dairy
   ['milk','🥛','I drink my milk.'],
   ['yogurt','🥣','Yogurt is cold and white.'],
   ['cheese','🧀','I like to eat cheese.'],
   ['paneer','⬜','Paneer is soft and white.'],
   ['butter','🧈','I put butter on bread.'],
   ['ghee','🥄','We put ghee on roti.']
  ]),
  foodWords(4,[ // Indian food at home
   ['dal','🍲','We eat dal with rice.'],
   ['khichdi','🍛','Khichdi is warm and soft.'],
   ['dhokla','🟨','Dhokla is soft and yellow.'],
   ['thepla','🟩','I like to eat thepla.'],
   ['idli','⚪','An idli is round.'],
   ['dosa','🫓','A dosa is thin and crispy.']
  ]),
  foodWords(5,[ // snacks and drinks
   ['water','💧','I drink my water.'],
   ['juice','🧃','I drink some juice.'],
   ['lemonade','🍋','Lemonade is sweet and sour.'],
   ['crackers','🍘','I eat some crackers.','the crackers','Where are the crackers?','Here are the crackers.'],
   ['popcorn','🍿','Popcorn goes pop, pop, pop.'],
   ['cookies','🍪','I like to eat cookies.','the cookies','Where are the cookies?','Here are the cookies.']
  ])
 )},
 {id:'family',name:'My family',icon:'👪',words:worldWords([
  ['mom','👩','I love my mom.','mom'],
  ['dad','👨','I love my dad.','dad'],
  ['baby','👶','The baby is little.'],
  ['brother','👦','This is my brother.'],
  ['sister','👧','This is my sister.'],
  ['grandma','👵','Grandma reads to me.','grandma'],
  ['grandpa','👴','Grandpa plays with me.','grandpa'],
  ['home','🏠','We are at home.','home']
 ])},
 {id:'friends',name:'My friends',icon:'🧑‍🤝‍🧑',words:worldWords([
  ['friend','🧑‍🤝‍🧑','This is my friend.'],
  ['hello','🙋','I say hello.','','Find hello.','This is hello.'],
  ['run','🏃','I can run fast.','','Find run.','This is run.'],
  ['ball','⚽','Throw the ball.'],
  ['help','🤝','I can help you.','','Find help.','This is help.'],
  ['smile','😊','I smile at you.']
 ])},
 {id:'toys',name:'My toys',icon:'🧸',words:worldWords([
  ['ball','⚽','I kick the ball.'],
  ['car','🚗','I like my car.'],
  ['teddy','🧸','I hug my teddy.'],
  ['blocks','🧱','I stack the blocks.','the blocks','Where are the blocks?','Here are the blocks.'],
  ['doll','🪆','This is my doll.'],
  ['train','🚂','The train goes fast.'],
  ['puzzle','🧩','I do a puzzle.'],
  ['kite','🪁','My kite flies high.'],
  ['drum','🥁','I tap the drum.'],
  ['balloon','🎈','My balloon is red.']
 ])},
 {id:'activities',name:'My activities',icon:'🤸',words:worldWords([
  ['piano','🎹','I play the piano.'],
  ['music','🎵','I like the music.','music'],
  ['swim','🏊','I like to swim.','','Find swim.','This is swim.'],
  ['dance','💃','I like to dance.','','Find dance.','This is dance.'],
  ['soccer','⚽','I play soccer.','soccer'],
  ['ball','🏀','I throw the ball.'],
  ['coach','🧑‍🏫','My coach helps me.'],
  ['class','🏫','I go to class.'],
  ['shoes','👟','These are my shoes.','','Where are the shoes?','Here are the shoes.'],
  ['water bottle','🧴','This is my water bottle.']
 ])},
 {id:'calendar',name:'My calendar',icon:'📅',calendar:true,words:[].concat(
  calendarWords(0,'day',[
   ['Sunday','🔴','Sunday comes after Saturday.'],
   ['Monday','🟠','Monday comes after Sunday.'],
   ['Tuesday','🟡','Tuesday comes after Monday.'],
   ['Wednesday','🟢','Wednesday comes after Tuesday.'],
   ['Thursday','🔵','Thursday comes after Wednesday.'],
   ['Friday','🟣','Friday comes after Thursday.'],
   ['Saturday','🟤','Saturday is a weekend day.']
  ]),
  calendarWords(1,'month',[
   ['January','⛄','January is cold and snowy.'],
   ['February','💝','February is cold in winter.'],
   ['March','🌬️','March is windy in spring.'],
   ['April','🌧️','April has rain in spring.'],
   ['May','🌷','May has flowers in spring.'],
   ['June','😎','June is sunny and warm.'],
   ['July','🍉','July is hot in summer.'],
   ['August','🏖️','August is hot in summer.'],
   ['September','🍎','September is when school starts.'],
   ['October','🎃','October has big orange pumpkins.'],
   ['November','🍁','November is cool in fall.'],
   ['December','❄️','December is cold in winter.']
  ]),
  calendarWords(2,'',[
   ['spring','🌱','Flowers grow in the spring.'],
   ['summer','☀️','Summer is hot and sunny.'],
   ['fall','🍂','Leaves drop down in fall.'],
   ['winter','🧣','Winter is cold and snowy.']
  ]),
  calendarWords(3,'',[
   ['today','👇','Today is a new day.'],
   ['tomorrow','⏭️','Tomorrow comes after today.'],
   ['yesterday','⏮️','Yesterday was before today.'],
   ['morning','🌅','I wake up in the morning.'],
   ['afternoon','🌤️','I play in the afternoon.'],
   ['evening','🌇','We eat dinner in the evening.'],
   ['night','🌙','I sleep at night.'],
   ['week','7️⃣','A week has seven days.'],
   ['month','🗓️','A year has twelve months.'],
   ['year','🎆','A year is very long.'],
   ['birthday','🎂','My birthday comes once a year.']
  ])
 )}
];

/* "Things I can say": whole sentences the child can use, shown after the parent's own items and before the words.
   Each is [key word, emoji, sentence of 4 to 7 words]. {childName}, {teacher}, {musicTeacher}, {mom} and {dad}
   are filled for each child when shown or spoken, never saved. Progress is saved as say-<key word>, so do not rename one. */
const WORLD_PHRASES={
 food:[
  ['veg','🥗','We eat vegetarian food.'],
  ['hungry','😋','I am very hungry.'],
  ['thirsty','🥵','I am very thirsty.'],
  ['water','🚰','Can I have some water, please?']
 ],
 school:[
  ['hello','🙋','Hello, good morning, {teacher}.'],
  ['help','🆘','I need help, please.'],
  ['go','🚻','May I go to the bathroom?'],
  ['turn','🔁','Can I have a turn, please?'],
  ['done','✅','I am all done now.'],
  ['stop','✋','Stop, I do not like that.'],
  ['tell','🗣️','I will tell my teacher.']
 ],
 home:[
  ['feel','😊','I feel happy today.'],
  ['sad','😢','I feel sad, I need a hug.'],
  ['scared','😨','I feel scared, please help.']
 ],
 family:[
  ['hungry','🍽️','{mom}, I am hungry, please.'],
  ['water','💧','Can I have water, please?'],
  ['hurts','🤒','{mom}, my tummy hurts.'],
  ['love','🥰','I love you, {dad}.'],
  ['hug','🤗','Can I have a hug?'],
  ['night','🌙','Good night, {mom} and {dad}.']
 ],
 friends:[
  ['name','📛','My name is {childName}.'],
  ['play','🪀','Can I play with you?'],
  ['share','🖐️','I can share with you.'],
  ['sorry','🙏','I am sorry, are you OK?'],
  ['stop','✋','Stop, I do not like that.'],
  ['bye','🚶','Bye, see you tomorrow.']
 ],
 activities:[
  ['ready','🙂','I am ready, {musicTeacher}.'],
  ['show','👀','Can you show me how?'],
  ['did','🌟','Look, I did it!']
 ]
};
for(const p of WORLD_PAGES)p.say=(WORLD_PHRASES[p.id]||[]).map(([w,e,s])=>({key:'say-'+w,w,e,s}));
