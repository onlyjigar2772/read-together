/* ===== VOCABULARY & GREETINGS DATA ===== */
const VOCAB=[
{t:'Animals',e:'🐶',talk:'Which animal is bigger, a dog or an elephant? Why? Which one would you like as a pet?',w:[
['🐶','dog','a furry pet that barks','The dog runs in the park.'],['🐱','cat','a furry pet that purrs','The cat sleeps on the sofa.'],['🐘','elephant','a huge animal with a long trunk','The elephant drinks with its trunk.'],['🦁','lion','a big wild cat with a loud roar','The lion roars very loudly.'],['🐒','monkey','an animal that climbs trees','The monkey climbs up the tree.'],['🐸','frog','a small green animal that hops','The frog hops into the pond.'],['🐟','fish','an animal that swims in water','The fish swims in the sea.'],['🐦','bird','an animal with wings and feathers','The bird sings in the tree.'],['🐄','cow','a farm animal that gives us milk','The cow eats green grass.'],['🐢','turtle','a slow animal with a hard shell','The turtle walks very slowly.'],['🦒','giraffe','the tallest animal, with a long neck','The giraffe eats leaves from tall trees.'],['🐝','bee','a small insect that makes honey','The bee flies from flower to flower.']]},
{t:'Food',e:'🍎',talk:'What is your favorite food? Is it sweet, sour or salty? What do we eat for breakfast?',w:[
['🍎','apple','a round, crunchy fruit','I eat a red apple.'],['🍌','banana','a long yellow fruit','The banana is soft and sweet.'],['🍞','bread','food made from flour and baked in an oven','We make a sandwich with bread.'],['🥛','milk','a white drink that comes from cows','I drink milk at breakfast.'],['🧀','cheese','a food made from milk','The mouse likes cheese.'],['🥕','carrot','an orange vegetable that grows in the ground','The rabbit eats a carrot.'],['🍚','rice','small white grains that we cook and eat','We eat rice for dinner.'],['🥚','egg','a food that a hen lays','The hen laid an egg.'],['🍇','grapes','small round fruits that grow in bunches','The grapes are sweet.'],['🍕','pizza','a round food with cheese on top','We share a pizza.'],['🍦','ice cream','a cold, sweet treat','The ice cream is cold.'],['💧','water','a clear drink that we need every day','I drink water when I am thirsty.']]},
{t:'Family',e:'👨‍👩‍👧‍👦',talk:'Who is in your family? Who do you hug at bedtime? What do you like to do with them?',w:[
['👩','mom','your mother','My mom reads me a story.'],['👨','dad','your father','My dad plays with me.'],['👶','baby','a very young child','The baby is asleep.'],['👦','brother','a boy who has the same parents as you','My brother is my friend.'],['👧','sister','a girl who has the same parents as you','My sister likes to sing.'],['👵','grandma','the mother of your mom or dad','Grandma tells good stories.'],['👴','grandpa','the father of your mom or dad','Grandpa makes me laugh.'],['👩‍🦱','aunt','the sister of your mom or dad','My aunt gives me a hug.'],['🧔','uncle','the brother of your mom or dad','My uncle plays the drum.'],['🧒','cousin','the child of your aunt or uncle','My cousin comes to play.'],['🧑‍🤝‍🧑','friend','someone you like to play with','I play with my friend.'],['🧑‍🏫','teacher','a person who helps you learn','My teacher is kind.']]},
{t:'Body',e:'🖐️',talk:'What do we use our eyes for? Our ears? Can you touch your nose, then your toes?',w:[
['👀','eyes','we use them to see','I see with my eyes.'],['👂','ear','we use it to hear','I hear music with my ear.'],['👃','nose','we use it to smell','I smell a flower with my nose.'],['👄','mouth','we use it to eat and talk','I open my mouth to eat.'],['🦷','tooth','a small white part in your mouth for biting','I brush every tooth.'],['🖐️','hand','the part at the end of your arm','I wave my hand.'],['🦶','foot','the part at the end of your leg','My foot is in my shoe.'],['🦵','leg','we use it to walk and run','I run on my legs.'],['💪','arm','it joins your hand to your shoulder','I lift the box with my arm.'],['🧠','brain','it is inside your head and helps you think','My brain helps me learn.'],['❤️','heart','it pumps blood around your body','I can feel my heart beat.'],['🧑‍🦱','hair','it grows on your head','I brush my hair.']]},
{t:'Colors',e:'🌈',talk:'Can you find three red things in the room? What is your favorite color? Why?',w:[
['🔴','red','the color of a ripe tomato','The apple is red.'],['🟠','orange','the color of a carrot','The carrot is orange.'],['🟡','yellow','the color of the sun','The sun is yellow.'],['🟢','green','the color of grass','The grass is green.'],['🔵','blue','the color of the sky on a sunny day','The sky is blue.'],['🟣','purple','the color of a grape','The grape is purple.'],['🟤','brown','the color of chocolate','The bear is brown.'],['⚫','black','the color of the night sky','The cat is black.'],['⚪','white','the color of snow','The snow is white.'],['🌸','pink','the color of many flowers','The flower is pink.'],['🌫️','gray','the color of rain clouds','The cloud is gray.'],['🌈','rainbow','many colors in the sky after rain','I see a rainbow after the rain.']]},
{t:'Home',e:'🏠',talk:'Which room do you like best? What do we do in the kitchen? What do we do in the bedroom?',w:[
['🛏️','bed','the place where we sleep','I sleep in my bed.'],['🪑','chair','a seat for one person','I sit on a chair.'],['🛋️','sofa','a long soft seat for many people','We sit on the sofa.'],['🚪','door','we open it to go in or out','I open the door.'],['🪟','window','a glass part of a wall that lets in light','I look out of the window.'],['🍳','kitchen','the room where we cook','Mom cooks in the kitchen.'],['🛁','bath','a big tub where we wash','I have a bath at night.'],['💡','light','it helps us see in the dark','Turn on the light.'],['🪞','mirror','a glass where you can see yourself','I see my face in the mirror.'],['🕐','clock','it tells us the time','The clock is on the wall.'],['🔑','key','it opens a lock','Dad has the key.'],['🏠','house','a building where people live','We live in a house.']]},
{t:'Weather',e:'⛅',talk:'What is the weather today? What should we wear when it is cold? When it rains?',w:[
['☀️','sunny','bright, with the sun in the sky','It is a sunny day.'],['🌧️','rainy','when water falls from the clouds','It is a rainy day.'],['☁️','cloudy','when clouds cover the sky','The sky is cloudy.'],['💨','windy','when the wind blows hard','It is windy today.'],['❄️','snowy','when white snow falls from the sky','It is a snowy day.'],['🌫️','foggy','when thick mist makes it hard to see','It is foggy this morning.'],['⛈️','stormy','with strong wind, rain and thunder','The night is stormy.'],['🌦️','showery','when short bursts of rain come and go','It is a showery day.'],['🥵','hot','very warm','The sun makes me hot.'],['🥶','cold','not warm at all','I wear a coat when it is cold.'],['⚡','lightning','a bright flash in the sky in a storm','I see lightning in the sky.'],['🌩️','thunder','the loud rumbling sound in a storm','I hear the thunder.']]},
{t:'Feelings',e:'😀',talk:'How do you feel right now? What makes you feel happy? What can we do when we feel sad?',w:[
['😀','happy','feeling good and glad','I am happy to see you.'],['😢','sad','feeling unhappy, like you want to cry','I feel sad when I lose my toy.'],['😠','angry','feeling very mad','He is angry about the mess.'],['😨','scared','feeling afraid','I feel scared in the dark.'],['😴','sleepy','feeling ready for bed','I am sleepy at night.'],['😲','surprised','how you feel when something happens that you did not expect','I am surprised by the gift.'],['😊','shy','feeling nervous with new people','The shy girl says hello.'],['🤒','sick','feeling ill in your body','I stay in bed when I am sick.'],['😋','hungry','needing something to eat','I am hungry for lunch.'],['🥰','loved','feeling that people care about you','I feel loved when you hug me.'],['🤩','excited','feeling very happy about something coming','I am excited about the party.'],['😌','calm','feeling quiet and peaceful','I am calm when I breathe slowly.']]},
{t:'Transport',e:'🚗',talk:'Which goes the fastest? Which goes on water? Which can fly? How did we get here today?',w:[
['🚗','car','a road vehicle with four wheels','We go in the car.'],['🚌','bus','a big vehicle that carries many people','The bus stops at the school.'],['🚲','bike','a vehicle with two wheels that you pedal','I ride my bike.'],['✈️','plane','a vehicle that flies in the sky','The plane flies high.'],['🚂','train','a long vehicle that runs on tracks','The train goes choo choo.'],['🚢','ship','a big boat that sails on the sea','The ship sails on the sea.'],['🚁','helicopter','a vehicle with spinning blades that flies','The helicopter spins its blades.'],['🚑','ambulance','a vehicle that takes sick people to the hospital','The ambulance is fast.'],['🚒','fire truck','a red truck that puts out fires','The fire truck has a loud siren.'],['🚜','tractor','a strong farm vehicle','The tractor works on the farm.'],['🚀','rocket','a vehicle that goes up to space','The rocket goes to space.'],['🛴','scooter','a small vehicle you push with one foot','I ride my scooter.']]},
{t:'Opposites',e:'↔️',talk:'What is the opposite of big? Can you think of another pair, like hot and cold?',w:[
['🐘','big','large in size; the opposite of small','An elephant is big.'],['🐭','small','little in size; the opposite of big','A mouse is small.'],['🐇','fast','quick; the opposite of slow','The rabbit is fast.'],['🐢','slow','not quick; the opposite of fast','The turtle is slow.'],['⬆️','up','toward the sky; the opposite of down','The balloon goes up.'],['⬇️','down','toward the ground; the opposite of up','The ball falls down.'],['🔥','hot','very warm; the opposite of cold','The soup is hot.'],['🧊','cold','not warm; the opposite of hot','The ice is cold.'],['☀️','day','when it is light outside','We play in the day.'],['🌙','night','when it is dark outside','We sleep at night.'],['📢','loud','making a big noise; the opposite of quiet','The drum is loud.'],['🤫','quiet','making very little noise; the opposite of loud','The library is quiet.']]},
{t:'Action words',e:'🏃',talk:'Can you act out run, jump and swim? Which action is the hardest? Which one makes you tired?',w:[
['🏃','run','to move fast on your feet','I run in the park.'],['🚶','walk','to move on your feet, not fast','I walk to school.'],['🦘','jump','to push yourself up into the air','The kangaroo can jump.'],['🏊','swim','to move through water','I swim in the pool.'],['🧗','climb','to go up using your hands and feet','I climb the ladder.'],['😴','sleep','to rest with your eyes closed','I sleep at night.'],['🍽️','eat','to put food in your mouth','I eat my lunch.'],['🥤','drink','to take a liquid into your mouth','I drink some water.'],['📖','read','to look at words and say them','I read a book.'],['✍️','write','to make letters with a pen','I write my name.'],['🎨','paint','to make a picture with colors','I paint a big sun.'],['💃','dance','to move your body to music','I dance to the music.']]}
];

const GREET_LV={1:'Level 1: Times of day',2:'Level 2: Hello, goodbye and meeting people',3:'Level 3: Kind and polite'};
const GREETINGS=[
 {id:'gm',lv:1,e:'🌅',phrase:'Good morning',
 claps:[{w:'Good',b:['good']},{w:'morning',b:['morn','ing']}],
 spot:[
 {p:'g · oo · d',n:'Short oo (like book and foot), different from the long oo in spoon (Group 5).'},
 {p:'m · or · n · i · ng',n:'Spot ng from Group 5 (ring). The team or is a new sound, like in fork and corn.'}
 ],
 sents:['Good morning, Mom! Good morning, Dad!','Are you ready? I am happy to see you.'],
 ask:'Good morning! How are you today?',
 replies:['Good morning! I am good, thank you.','I feel excited to play!','I slept well. How are you?']},
 {id:'ga',lv:1,e:'☀️',phrase:'Good afternoon',
 claps:[{w:'Good',b:['good']},{w:'afternoon',b:['af','ter','noon']}],
 spot:[
 {p:'af · ter',n:'The team er is a new sound, like at the end of sister and water.'},
 {p:'n · oo · n',n:'Long oo matches spoon (Group 5)!'}
 ],
 sents:['Good afternoon, teacher.','I like this book. Can we read it?'],
 ask:'Good afternoon! What are you doing right now?',
 replies:['Good afternoon! I am reading a book.','I am playing with my toys.','I am eating a snack.']},
 {id:'ge',lv:1,e:'🌆',phrase:'Good evening',
 claps:[{w:'Good',b:['good']},{w:'evening',b:['eve','ning']}],
 spot:[
 {p:'e · ve',n:'The first e says its letter name, and the last e is quiet.'},
 {p:'n · i · ng',n:'Spot ng from Group 5 (ring).'}
 ],
 sents:['Good evening! Let us eat together.','What did you like today?'],
 ask:'Good evening! What was the best part of your day?',
 replies:['Good evening! I liked playing outside.','I had fun with my family.','My best part was dinner!']},
 {id:'gn',lv:1,e:'🌙',phrase:'Good night',
 claps:[{w:'Good',b:['good']},{w:'night',b:['night']}],
 spot:[
 {p:'g · oo · d',n:'Short oo again (like book), softer than spoon.'},
 {p:'n · igh · t',n:'Three letters (igh) make the long i sound, like light and high.'}
 ],
 sents:['Good night! See you in the morning.','I love you. Sleep well!'],
 ask:'Good night! Are you ready for bed?',
 replies:['Good night! See you tomorrow.','Yes, I am sleepy now.','Good night! One hug, please.']},
 {id:'hi',lv:2,e:'👋',phrase:'Hello',alt:'Hi',
 claps:[{w:'Hello',b:['hel','lo']}],
 spot:[
 {p:'h · e · l · l · o',n:'Double l makes one l sound (lion, Group 3). The final o says its letter name.'},
 {p:'h · i',n:'In Hi, the single vowel i at the end says its letter name.'}
 ],
 sents:['Hello! My name is {name}.','Hi! Come and play with me.'],
 ask:'Hello! What is your name?',
 replies:['Hello! My name is {name}.','Hi! Nice to see you!','Hello! Do you want to play?']},
 {id:'how',lv:2,e:'😊',phrase:'How are you?',
 claps:[{w:'How',b:['how']},{w:'are',b:['are']},{w:'you',b:['you']}],
 spot:[
 {p:'h · ow',n:'The team ow makes the sound in cow and now.'},
 {p:'are · you',n:'Both are Tricky words from Level 3.'}
 ],
 sents:['Hi! How are you today?','I am doing great. What about you?'],
 ask:'Hi! How are you feeling today?',
 replies:['I am happy! How are you?','I am calm and ready to read.','I feel a little sleepy today.']},
 {id:'meet',lv:2,e:'🤝',phrase:'Nice to meet you',
 claps:[{w:'Nice',b:['nice']},{w:'to',b:['to']},{w:'meet',b:['meet']},{w:'you',b:['you']}],
 spot:[
 {p:'m · ee · t',n:'Spot ee from Group 5 (bee)!'},
 {p:'n · i · c · e',n:'Quiet e makes i say its letter name, and c sounds like s before e.'}
 ],
 sents:['Hello! It is nice to meet you.','I am {name}. I like to play!'],
 ask:'Hello, I am your new neighbor. Nice to meet you!',
 replies:['Nice to meet you too!','Hello! My name is {name}.','Hi! Welcome to our street!']},
 {id:'later',lv:2,e:'🙋',phrase:'See you later',
 claps:[{w:'See',b:['see']},{w:'you',b:['you']},{w:'later',b:['la','ter']}],
 spot:[
 {p:'s · ee',n:'Spot ee from Group 5 (bee). You can sound this one out: it is in the Common words group.'},
 {p:'la · ter',n:'Ends with the er team, just like afternoon and water.'}
 ],
 sents:['Goodbye! See you later at home.','We can play again soon.'],
 ask:'Time to go now. Goodbye!',
 replies:['See you later!','Goodbye! Have a good day.','Bye! I had fun with you.']},
 {id:'please',lv:3,e:'🙏',phrase:'Please',
 claps:[{w:'Please',b:['please']}],
 spot:[
 {p:'p · l · ea · se',n:'The team ea makes the long e sound, just like ee in bee (Group 5).'},
 {p:'p · l',n:'Blend p (pig) and l (lion) quickly together.'}
 ],
 sents:['Can I have some water, please?','Please can we read one more?'],
 ask:'What can you say when you ask for something?',
 replies:['Can I have an apple, please?','Please may I have a turn?','Help me, please!']},
 {id:'thanks',lv:3,e:'💛',phrase:'Thank you',
 claps:[{w:'Thank',b:['thank']},{w:'you',b:['you']}],
 spot:[
 {p:'th · a · nk',n:'Spot th from Group 5 (thumb): soft air, tongue between teeth, no voice.'},
 {p:'n · k',n:'Before k, the n hums at the back of your mouth like ng in ring.'}
 ],
 sents:['Thank you for helping me!','Thank you for this gift.'],
 ask:'Here is a book just for you!',
 replies:['Thank you! I like it.','Thank you for sharing with me!','Thank you so much!']},
 {id:'welcome',lv:3,e:'✨',phrase:"You're welcome",
 claps:[{w:"You're",b:["you're"]},{w:'welcome',b:['wel','come']}],
 spot:[
 {p:"you're = you are",n:'The little mark joins two words together into one shorter word.'},
 {p:'wel · come',n:'It is wel + come. Sound out wel (web, egg, lion). Then come is a Tricky word from Level 4.'}
 ],
 sents:["You're welcome! I am glad to help.",'You are a good friend.'],
 ask:'Thank you for helping me clean up!',
 replies:["You're welcome!","I am glad I could help!","Anytime! Let's play now."]},
 {id:'excuse',lv:3,e:'🫶',phrase:'Excuse me',alt:"I'm sorry",
 claps:[{w:'Excuse',b:['ex','cuse']},{w:'me',b:['me']}],
 spot:[
 {p:'e · x',n:'Spot x from Group 4 (fox): it makes the quick k-s sound.'},
 {p:'m · e',n:'me is a Tricky word from Level 2.'}
 ],
 sents:['Excuse me, may I ask a question?','Excuse me, can I pass by?'],
 ask:'You want to walk past someone in a narrow hall. What do you say?',
 replies:['Excuse me, can I pass?','Excuse me, please.','I am sorry! Are you okay?']}
];
