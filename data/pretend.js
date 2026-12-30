/* ===== PRETEND PLAY: little scripts for practising talk. Original content, generic wording only.
   A line is [speaker, emoji, text]: speaker 'c' is the child, 'o' is the other person.
   Each set is one short scene of 4 to 6 lines: speakers take turns, starting with 'o', and every line answers the one before.
   Every line is one full sentence of 4 words or more, best 5 or more.
   A line may add [name, picture] when someone other than the set's usual person is speaking.
   An act entry is [prompt, right reply, its emoji, another kind reply, its emoji].
   {childName}, {teacher}, {musicTeacher}, {mom} and {dad} are filled on the device when shown or spoken, never saved.
   Progress is saved by set id and line position: after rewriting lines, raise PT_LINES_V in pretend.js. ===== */
const pretendSet=(id,name,e,role,re,lines,act)=>({id,name,e,role,re,
 lines:lines.map(([who,e,text,as,asE])=>Object.assign({speaker:who==='c'?'child':'other',e,text},as?{role:as,re:asE}:null)),
 act:act.map(([prompt,right,rightE,other,otherE])=>({prompt,right,rightE,other,otherE}))});
const PRETEND_SETS=[
 pretendSet('hello','Hello and bye with Sam','👋','Sam','👦',[
  ['o','👋','Hi, my name is Sam, what is yours?'],
  ['c','📛','My name is {childName}, hi Sam.'],
  ['o','🎲','Do you want to play with me?'],
  ['c','😊','Yes, I want to play with you.'],
  ['o','🏠','That was fun, but I must go.'],
  ['c','👋','Bye Sam, see you next time.']
 ],[
  ['My name is Sam, what is yours?','My name is {childName}.','📛','I like to eat cake.','🍰'],
  ['Do you want to play with me?','Yes, I want to play.','🎲','My shoe is bright red.','👟'],
  ['I have to go home now.','Bye, see you next time.','👋','I see a round ball.','⚽']
 ]),
 pretendSet('family','With {mom} and {dad}','👪','{mom}','👩',[
  ['o','🏠','You are home, are you hungry?'],
  ['c','🍽️','Yes {mom}, I am very hungry.'],
  ['o','🥪','Here is some food for you.'],
  ['c','💧','Thank you, can I have water?'],
  ['o','🥛','Yes, here is your cup of water.','{dad}','👨'],
  ['c','❤️','Thank you {dad}, I love you.']
 ],[
  ['Are you hungry right now?','Yes, I am very hungry.','🍽️','I see a fast car.','🚗'],
  ['Here is some food for you.','Thank you for the food.','🥪','I can jump very high.','🏃'],
  ['Here is your cup of water.','Thank you for the water.','💧','The sky is so blue.','🌤️']
 ]),
 pretendSet('friends','With friends','🧒','Friend','👧',[
  ['o','🧱','Look, I am making a big tower.'],
  ['c','🤝','Can I help you make it?'],
  ['o','🙂','Yes, you can have a turn.'],
  ['c','🔝','I put my block on top.'],
  ['o','😯','Oh no, our tower falls down!'],
  ['c','👌','It is OK, we can fix it.']
 ],[
  ['I am making a big tower.','Can I help you, please?','🤝','I want to sleep now.','😴'],
  ['Yes, you can have a turn.','Thank you, I like turns.','🔁','My hat is very big.','🧢'],
  ['Oh no, our tower falls down!','It is OK, we can fix it.','👌','I like the long train.','🚂']
 ]),
 pretendSet('bother','When someone bothers me','✋','{teacher}','🧑‍🏫',[
  ['o','⚽','Give me your ball, or I push.','Kid','👦'],
  ['c','✋','Stop, I do not like that.'],
  ['o','😠','I want it, so I will follow you.','Kid','👦'],
  ['c','🚶','I walk away, and I will tell.'],
  ['o','👂','You can tell me, what is wrong?'],
  ['c','🙋','{teacher}, I need help with my ball.']
 ],[
  ['Give me your ball, or I push.','Stop, I do not like that.','✋','I like your new shoes.','👟'],
  ['I want it, so I will follow you.','I walk away, and I will tell.','🚶','I like to eat lunch.','🥪'],
  ['The kid will not stop.','{teacher}, I need help, please.','🙋','The moon is up high.','🌙']
 ]),
 pretendSet('school','At school with {teacher}','🏫','{teacher}','🧑‍🏫',[
  ['o','🚪','Good morning, are you ready to work?'],
  ['c','🌅','Good morning {teacher}, I am ready.'],
  ['o','📄','Here is your work, please sit down.'],
  ['c','🙋','This is hard, can you help me?'],
  ['o','🙂','Yes, I can help you with it.'],
  ['c','🙏','Thank you {teacher}, now I can do it.']
 ],[
  ['Good morning, are you ready?','Good morning, I am ready.','🌅','I like hot soup best.','🍲'],
  ['Here is your work, sit down.','OK, I will sit down.','📄','My dog can run fast.','🐶'],
  ['This one is very hard.','Can you help me, please?','🙋','I see the big moon.','🌙']
 ]),
 pretendSet('doctor','At the doctor','🩺','Doctor','👩‍⚕️',[
  ['o','👋','Hello there, how do you feel today?'],
  ['c','🤒','Hello doctor, my tummy hurts today.'],
  ['o','👉','Show me where it hurts, please.'],
  ['c','👇','It hurts right here, doctor.'],
  ['o','💧','Drink some water and rest your tummy.'],
  ['c','🙏','OK doctor, thank you for helping me.']
 ],[
  ['Hello, how do you feel today?','My tummy hurts today, doctor.','🤒','I want to fly a kite.','🪁'],
  ['Show me where it hurts, please.','It hurts right here, doctor.','👇','The bus is very big.','🚌'],
  ['Drink some water and rest.','OK, I will drink water.','💧','I can swim very well.','🏊']
 ]),
 pretendSet('music','At music class with {musicTeacher}','🎵','{musicTeacher}','👨‍🏫',[
  ['o','🎤','Today we sing a new song.'],
  ['c','👀','Can you show me how, please?'],
  ['o','👏','Yes, clap your hands like this.'],
  ['c','❓','Am I doing it like you?'],
  ['o','🌟','Yes, you clap so very well.'],
  ['c','🙏','Thank you {musicTeacher}, I like music.']
 ],[
  ['Today we sing a new song.','Can you show me how?','👀','I see a little fish.','🐟'],
  ['Clap your hands like this.','OK, I can clap too.','👏','My cup is light blue.','🥤'],
  ['You clap so very well.','Thank you, I like music.','🙏','I want to take a nap.','😴']
 ]),
 pretendSet('feelings','My feelings with {mom}','😊','{mom}','👩',[
  ['o','❓','You look sad, what is wrong?'],
  ['c','😢','I feel sad, my toy is lost.'],
  ['o','🔍','I can help you find your toy.'],
  ['c','🛏️','Look, here it is by my bed!'],
  ['o','🙂','Good, how do you feel now?'],
  ['c','😊','I feel happy now, thank you {mom}.']
 ],[
  ['You look sad, what is wrong?','I feel sad about my toy.','😢','I like my new hat.','🧢'],
  ['I can help you find it.','Thank you for helping me.','🔍','The milk is very white.','🥛'],
  ['How do you feel now?','I feel very happy now.','😊','I can count to ten.','🔢']
 ])
];
