/* ===== MY WORLD: very common words for the child's own world. Original content, American English.
   Each word is [word, emoji, sentence, name, ask, tell]. The sentence is 3 to 5 words and contains the word.
   name is used in "Where is …?" and "Here is …." (default "the word"). ask and tell replace those lines.
   Emoji are Unicode 13 or earlier, so iOS 14.2 and later draws each one as a single picture.
   Words are saved in progress and photos, so do not rename one. ===== */
const worldWords=list=>list.map(([w,e,s,name,ask,tell])=>({w,e,s,ask:ask||`Where is ${name||'the '+w}?`,tell:tell||`Here is ${name||'the '+w}.`}));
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
 {id:'family',name:'My family',icon:'👪',words:worldWords([
  ['mom','👩','I love my mom.','mom'],
  ['dad','👨','I love my dad.','dad'],
  ['baby','👶','The baby is little.'],
  ['brother','👦','This is my brother.'],
  ['sister','👧','This is my sister.'],
  ['grandma','👵','Grandma reads to me.','grandma'],
  ['grandpa','👴','Grandpa plays with me.','grandpa'],
  ['hug','🫂','I give a hug.'],
  ['home','🏠','We are at home.','home'],
  ['love','❤️','I love you.','love']
 ])},
 {id:'friends',name:'My friends',icon:'🧑‍🤝‍🧑',words:worldWords([
  ['friend','🧑‍🤝‍🧑','This is my friend.'],
  ['play','🎲','I play with my friend.','','Find play.','This is play.'],
  ['share','🍪','We share the cookie.','','Find share.','This is share.'],
  ['hello','🙋','I say hello.','','Find hello.','This is hello.'],
  ['bye','👋','I say bye.','','Find bye.','This is bye.'],
  ['run','🏃','I can run fast.','','Find run.','This is run.'],
  ['ball','⚽','Throw the ball.'],
  ['help','🤝','I can help you.','','Find help.','This is help.'],
  ['smile','😊','I smile at you.'],
  ['sorry','😔','I am sorry.','','Find sorry.','This is sorry.']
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
 ])}
];
