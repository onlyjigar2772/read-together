/* ===== PRETEND PLAY: short conversations for practising talk. Original content, generic wording only.
   A line is [speaker, key word, emoji, text]: speaker 'c' is the child, 'o' is the other person.
   The key word is spelled on the card. It is always a plain word of the line, never a name.
   An act entry is [prompt, right reply, its emoji, another kind reply, its emoji].
   {childName}, {teacher}, {mom} and {dad} are filled on the device when shown or spoken, never saved.
   Progress is saved by set id and line position, so add new lines at the end of a set. ===== */
const pretendSet=(id,name,e,role,re,lines,act)=>({id,name,e,role,re,
 lines:lines.map(([who,key,e,text])=>({speaker:who==='c'?'child':'other',key,e,text})),
 act:act.map(([prompt,right,rightE,other,otherE])=>({prompt,right,rightE,other,otherE}))});
const PRETEND_SETS=[
 pretendSet('hello','Hello and bye','👋','Neighbor','🧑',[
  ['c','hello','👋','Hello.'],
  ['o','there','🙂','Hi there!'],
  ['c','morning','🌅','Good morning.'],
  ['o','name','❓','What is your name?'],
  ['c','name','📛','My name is {childName}.'],
  ['c','how','❓','How are you?'],
  ['o','fine','😊','I am fine. You?'],
  ['c','good','👍','I am good.'],
  ['c','see','👋','Bye, see you.']
 ],[
  ['Hello!','Hello.','👋','I like cake.','🍰'],
  ['What is your name?','My name is {childName}.','📛','The bus is big.','🚌'],
  ['How are you?','I am good.','👍','I see a ball.','⚽'],
  ['Bye now!','Bye, see you.','👋','My shoe is red.','👟']
 ]),
 pretendSet('family','With {mom} and {dad}','👪','{mom}','👩',[
  ['c','hungry','🍽️','I am hungry.'],
  ['o','food','🥪','Here is your food.'],
  ['c','water','💧','Can I have water, please?'],
  ['c','help','🤝','I need help.'],
  ['o','help','🙂','I can help you.'],
  ['c','love','❤️','I love you.'],
  ['o','love','🫂','I love you too.'],
  ['c','thank','🙏','Thank you.'],
  ['c','night','🌙','Good night.']
 ],[
  ['Are you hungry?','I am hungry.','🍽️','I see a car.','🚗'],
  ['Here is water.','Thank you.','🙏','I can jump.','🏃'],
  ['Do you need me?','I need help.','🤝','The sky is blue.','🌤️'],
  ['Time for bed.','Good night.','🌙','I like my drum.','🥁']
 ]),
 pretendSet('friends','With friends','🧒','Friend','👧',[
  ['c','friend','👋','Hello, friend.'],
  ['c','play','🎲','Can I play?'],
  ['o','come','🙂','Yes, come play!'],
  ['c','turn','🔁','Your turn.'],
  ['c','share','🍪','Let us share.'],
  ['o','tower','🧱','Ouch, my tower!'],
  ['c','sorry','😔','Sorry.'],
  ['o','oops','😯','Oops! I am sorry.'],
  ['c','that','👌','That is OK.']
 ],[
  ['Hi! I am here.','Hello, friend.','👋','I am sleepy.','😴'],
  ['I have a game.','Can I play?','🎲','My hat is big.','🧢'],
  ['I have one cookie.','Let us share.','🍪','I see a bird.','🐦'],
  ['Oops! I am sorry.','That is OK.','👌','I like trains.','🚂']
 ]),
 pretendSet('bother','When someone bothers me','✋','{teacher}','🧑‍🏫',[
  ['c','stop','✋','Stop, I do not like that.'],
  ['c','walk','🚶','I walk away.'],
  ['c','tell','🗣️','Stop, or I will tell.'],
  ['c','help','🙋','{teacher}, I need help.'],
  ['o','help','🤝','I will help you.'],
  ['o','right','🌟','You did it right.'],
  ['c','thank','🙏','Thank you, {teacher}.']
 ],[
  ['A kid pushes you.','Stop, I do not like that.','✋','I like your shoes.','👟'],
  ['The kid does it again.','I walk away.','🚶','I eat my lunch.','🥪'],
  ['The kid comes after you.','Stop, or I will tell.','🗣️','Let us sing.','🎵'],
  ['The kid will not stop.','{teacher}, I need help.','🙋','Good night.','🌙']
 ]),
 pretendSet('school','At school','🏫','{teacher}','🧑‍🏫',[
  ['o','come','🚪','Good morning! Come in.'],
  ['c','morning','🌅','Good morning, {teacher}.'],
  ['c','help','🙋','I need help, please.'],
  ['o','yes','🙂','Yes, I can help.'],
  ['c','go','🚻','May I go to the bathroom?'],
  ['o','may','👍','Yes, you may.'],
  ['c','turn','🔁','Can I have a turn?'],
  ['c','done','✅','I am done.'],
  ['o','work','🌟','Good work today!'],
  ['c','bye','👋','Bye, {teacher}.']
 ],[
  ['Good morning!','Good morning, {teacher}.','🌅','I like soup.','🍲'],
  ['This one is hard.','I need help, please.','🙋','My dog can run.','🐶'],
  ['Do you need to go?','May I go to the bathroom?','🚻','I see the moon.','🌙'],
  ['Time to go home.','Bye, {teacher}.','👋','I have a ball.','⚽']
 ]),
 pretendSet('doctor','At the doctor','🩺','Doctor','👩‍⚕️',[
  ['c','hello','👋','Hello, doctor.'],
  ['o','what','❓','What is wrong?'],
  ['c','tummy','🤒','My tummy hurts.'],
  ['o','show','👉','Show me where.'],
  ['c','here','👇','Here it is.'],
  ['o','open','😮','Open your mouth.'],
  ['c','it','❓','Is it OK?'],
  ['o','you','👌','You are OK.'],
  ['c','feel','😊','I feel better.'],
  ['c','thank','🙏','Thank you, doctor.']
 ],[
  ['Hello there!','Hello, doctor.','👋','I want a kite.','🪁'],
  ['What is wrong?','My tummy hurts.','🤒','I like cake.','🍰'],
  ['Where does it hurt?','Here it is.','👇','The bus is big.','🚌'],
  ['You are all done.','Thank you, doctor.','🙏','I can swim.','🏊']
 ]),
 pretendSet('music','At music class','🎵','Teacher','👨‍🏫',[
  ['c','hello','👋','Hello, teacher.'],
  ['o','ready','❓','Are you ready?'],
  ['c','ready','🙂','I am ready.'],
  ['c','show','👀','Can you show me?'],
  ['o','like','👐','Do it like this.'],
  ['c','like','❓','Like this?'],
  ['o','try','👍','Yes! Try again.'],
  ['c','did','🎉','I did it!'],
  ['c','thank','🙏','Thank you.']
 ],[
  ['Hello!','Hello, teacher.','👋','I see a fish.','🐟'],
  ['Shall we start?','I am ready.','🙂','My cup is blue.','🥤'],
  ['Here is a new song.','Can you show me?','👀','I ride a bike.','🚲'],
  ['That was great!','Thank you.','🙏','I want a nap.','😴']
 ]),
 pretendSet('feelings','My feelings','😊','{mom}','👩',[
  ['o','feel','❓','How do you feel?'],
  ['c','happy','😊','I am happy.'],
  ['c','sad','😢','I am sad.'],
  ['c','angry','😠','I am angry.'],
  ['c','scared','😨','I am scared.'],
  ['o','here','🙂','I am here.'],
  ['c','hug','🫂','Can I have a hug?'],
  ['o','hug','❤️','Yes, a big hug!'],
  ['c','better','😌','I feel better.']
 ],[
  ['You got a gift!','I am happy.','😊','I see a chair.','🪑'],
  ['Your toy broke.','I am sad.','😢','I like my hat.','🧢'],
  ['That was a loud bang!','I am scared.','😨','The milk is white.','🥛'],
  ['Do you want me?','Can I have a hug?','🫂','I can count.','🔢']
 ])
];
