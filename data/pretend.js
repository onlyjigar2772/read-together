/* ===== PRETEND PLAY: little scripts for practising talk. Original content, generic wording only.
   A line is [speaker, emoji, text]: speaker 'c' is the child, 'o' is the other person.
   Speakers take turns, starting with 'o'. Every line is one full sentence of 4 words or more, best 5 or more.
   A line may add [name, picture] when someone other than the set's usual person is speaking.
   An act entry is [prompt, right reply, its emoji, another kind reply, its emoji].
   {childName}, {teacher}, {mom} and {dad} are filled on the device when shown or spoken, never saved.
   Progress is saved by set id and line position: after rewriting lines, raise PT_LINES_V in pretend.js. ===== */
const pretendSet=(id,name,e,role,re,lines,act)=>({id,name,e,role,re,
 lines:lines.map(([who,e,text,as,asE])=>Object.assign({speaker:who==='c'?'child':'other',e,text},as?{role:as,re:asE}:null)),
 act:act.map(([prompt,right,rightE,other,otherE])=>({prompt,right,rightE,other,otherE}))});
const PRETEND_SETS=[
 pretendSet('hello','Hello and bye','👋','Sam','👦',[
  ['o','👋','Hello, how are you today?'],
  ['c','👍','Hello, I am good, thank you.'],
  ['o','❓','What is your name, please?'],
  ['c','📛','My name is {childName}, what is yours?'],
  ['o','🤝','My name is Sam, nice to meet you.'],
  ['c','🙂','Nice to meet you too, Sam.'],
  ['o','🎲','Do you want to play with me?'],
  ['c','😊','Yes, I want to play with you.'],
  ['o','🏠','It is time to go home now.'],
  ['c','👋','Bye, see you next time.']
 ],[
  ['Hello, how are you today?','I am good, thank you.','👍','The bus is very big.','🚌'],
  ['What is your name, please?','Yes, my name is {childName}.','📛','I like to eat cake.','🍰'],
  ['Do you want to play?','Yes, I want to play.','🎲','My shoe is bright red.','👟'],
  ['I have to go now.','Bye, see you next time.','👋','I see a round ball.','⚽']
 ]),
 pretendSet('family','With {mom} and {dad}','👪','{mom}','👩',[
  ['o','🏠','Hi, I am happy you are home.'],
  ['c','🍽️','{mom}, I am hungry, I want to eat.'],
  ['o','🥪','Yes, here is some food for you.'],
  ['c','💧','{dad}, can I have some water, please?'],
  ['o','🥛','Yes, here is your cup of water.','{dad}','👨'],
  ['c','🤝','{mom}, can you help me, please?'],
  ['o','🙂','Yes, I can help you now.'],
  ['c','❤️','Thank you, {mom}, I love you.'],
  ['o','🌙','I love you too, good night.'],
  ['c','🛏️','Good night, {mom} and {dad}.']
 ],[
  ['Are you hungry right now?','Yes, I want to eat.','🍽️','I see a fast car.','🚗'],
  ['Here is your cup of water.','Thank you for the water.','💧','I can jump very high.','🏃'],
  ['Do you need me now?','Yes, please help me now.','🤝','The sky is so blue.','🌤️'],
  ['It is time for bed.','Good night, I love you.','🌙','I like my little drum.','🥁']
 ]),
 pretendSet('friends','With friends','🧒','Friend','👧',[
  ['o','👋','Hi, it is good to see you.'],
  ['c','🎲','Hello, can I play with you?'],
  ['o','🙂','Yes, come and play with me.'],
  ['c','🔁','Can I have a turn, please?'],
  ['o','🧱','Yes, we can take turns now.'],
  ['c','🍪','Here, I can share my snack.'],
  ['o','😯','Thank you, oh, my tower falls down!'],
  ['c','😔','Oh no, I am so sorry.'],
  ['o','👌','It is OK, we can fix it.'],
  ['c','👋','Thank you, bye, see you soon.']
 ],[
  ['Hi, I am over here.','Hello, can I play too?','👋','I want to sleep now.','😴'],
  ['I have a new game.','Can I have a turn?','🎲','My hat is very big.','🧢'],
  ['I do not have a snack.','I can share with you.','🍪','I see a little bird.','🐦'],
  ['Oh, I am so sorry.','It is OK, my friend.','👌','I like the long train.','🚂']
 ]),
 pretendSet('bother','When someone bothers me','✋','{teacher}','🧑‍🏫',[
  ['o','⚽','Hi, I want your ball now.','Kid','👦'],
  ['c','✋','Stop, I do not like that.'],
  ['o','😠','I want it, so I push you.','Kid','👦'],
  ['c','🚶','I do not push, I walk away.'],
  ['o','🏃','I come to take your ball.','Kid','👦'],
  ['c','🗣️','Stop, or I will tell {teacher}.'],
  ['o','👂','I am here, what is wrong?'],
  ['c','🙋','{teacher}, I need your help, please.'],
  ['o','🤗','I will help you, you are safe.'],
  ['c','🙏','Thank you for your help, {teacher}.']
 ],[
  ['A kid pushes you hard.','Stop, I do not like that.','✋','I like your new shoes.','👟'],
  ['The kid does it again.','I will walk away now.','🚶','I like to eat lunch.','🥪'],
  ['The kid comes after you.','Stop, or I will tell.','🗣️','Let us sing a song.','🎵'],
  ['The kid will not stop.','{teacher}, I need help, please.','🙋','The moon is up high.','🌙']
 ]),
 pretendSet('school','At school','🏫','{teacher}','🧑‍🏫',[
  ['o','🚪','Good morning, please come in.'],
  ['c','🌅','Good morning, {teacher}, I am here.'],
  ['o','📚','Sit down, it is time to work.'],
  ['c','🙋','I need help with this, please.'],
  ['o','🙂','Yes, I can help you now.'],
  ['c','🚻','May I go to the bathroom, please?'],
  ['o','👍','Yes, you may go, come back soon.'],
  ['c','🔁','Can I have a turn now, please?'],
  ['o','🌟','Yes, you can have a turn now.'],
  ['c','✅','I am all done, bye, {teacher}.']
 ],[
  ['Good morning to you all!','Good morning to you, {teacher}.','🌅','I like hot soup best.','🍲'],
  ['This one is very hard.','I need some help, please.','🙋','My dog can run fast.','🐶'],
  ['Do you need to go?','May I go to the bathroom?','🚻','I see the big moon.','🌙'],
  ['It is time to go home.','Bye, see you soon, {teacher}.','👋','I have a red ball.','⚽']
 ]),
 pretendSet('doctor','At the doctor','🩺','Doctor','👩‍⚕️',[
  ['o','👋','Hello there, how do you feel?'],
  ['c','🤒','Hello, doctor, my tummy hurts today.'],
  ['o','👉','Show me where it hurts, please.'],
  ['c','👇','It hurts right here, doctor.'],
  ['o','🩺','I will check your tummy now.'],
  ['c','❓','Will I be OK, doctor?'],
  ['o','💧','Yes, you are OK, drink some water.'],
  ['c','😊','Good, I feel much better now.'],
  ['o','🌟','You are so brave, see you soon.'],
  ['c','🙏','Thank you, doctor, bye for now.']
 ],[
  ['Hello, how are you today?','Hello, my tummy hurts today.','🤒','I want to fly a kite.','🪁'],
  ['Where does your tummy hurt?','It hurts right here, doctor.','👇','The bus is very big.','🚌'],
  ['I will check you now.','OK, you can check me.','🩺','I like to eat cake.','🍰'],
  ['You are all done now.','Thank you, doctor, bye now.','🙏','I can swim very well.','🏊']
 ]),
 pretendSet('music','At music class','🎵','Teacher','👨‍🏫',[
  ['o','👋','Hello, it is time for music.'],
  ['c','🙂','Hello, teacher, I am ready now.'],
  ['o','🎤','Good, we can sing a new song.'],
  ['c','👀','Can you show me how, please?'],
  ['o','👏','Yes, clap your hands like this.'],
  ['c','❓','Is this how you do it?'],
  ['o','👍','Yes, that is good, try again.'],
  ['c','🎉','Look, I did it by myself!'],
  ['o','🌟','You do so well, good job.'],
  ['c','🙏','Thank you, teacher, bye for now.']
 ],[
  ['Hello, are you all ready?','Yes, I am ready now.','🙂','I see a little fish.','🐟'],
  ['Here is a new song.','Can you show me how?','👀','I can ride my bike.','🚲'],
  ['Clap your hands like this.','Is this how I clap?','👏','My cup is light blue.','🥤'],
  ['You did a great job!','Thank you so much, teacher.','🙏','I want to take a nap.','😴']
 ]),
 pretendSet('feelings','My feelings','😊','{mom}','👩',[
  ['o','❓','Hi, how do you feel today?'],
  ['c','😢','I feel sad because my toy is lost.'],
  ['o','🔍','I can help you find your toy.'],
  ['c','😠','I feel angry because I want it.'],
  ['o','🙂','It is OK, do you feel scared?'],
  ['c','😨','I feel scared because it is dark.'],
  ['o','🏠','I am right here with you.'],
  ['c','🫂','Can I have a hug, {mom}?'],
  ['o','❤️','Yes, here is a big hug.'],
  ['c','😌','I feel better and happy now, thank you.']
 ],[
  ['You get a new gift!','I feel very happy now.','😊','I see a small chair.','🪑'],
  ['Your best toy is broken.','I feel sad about it.','😢','I like my new hat.','🧢'],
  ['That is a very loud bang!','I feel scared of that.','😨','The milk is very white.','🥛'],
  ['Do you want me to stay?','Can I have a hug?','🫂','I can count to ten.','🔢']
 ])
];
