/* ===== STORIES, BEDTIME, LULLABIES & PARENT GUIDE DATA ===== */
const STORIES=[
{id:'cat',lv:1,t:'A Cat',e:'🐱',s:['A cat sat.','Pat the cat.','The cat is in a tin.'],q:[{q:'Where is the cat?',a:[['🥫','in a tin',1],['🛏️','in a bed',0],['🌳','in a tree',0]]}]},
{id:'pig',lv:1,t:'The Pig',e:'🐷',s:['A pig and a dog.','The dog can dig.','The dog is in a pit.','The pig sat on top.'],q:[{q:'Who can dig?',a:[['🐶','the dog',1],['🐷','the pig',0],['🐱','the cat',0]]}]},
{id:'ben',lv:2,t:'Ben and the Bug',e:'🐛',s:['Ben has a red hat.','A bug sat on the hat.','Ben said, "Run, bug, run!"','The bug did not run.'],q:[{q:'What sat on the hat?',a:[['🐛','a bug',1],['🐶','a dog',0],['🐟','a fish',0]]}]},
{id:'hen',lv:2,t:'The Hen',e:'🐔',s:['The hen is in a pen.','The hen has a bed.','She sat in the bed and had a nap.'],q:[{q:'What did the hen do?',a:[['😴','had a nap',1],['🏃','ran',0],['🏊','swam',0]]}]},
{id:'van',lv:3,t:'Zed and the Van',e:'🚐',s:['Zed has a red van.','Jim and Zed hop in the van.','The van went on and on.','It went up and up.'],q:[{q:'What has Zed got?',a:[['🚐','a van',1],['🚲','a bike',0],['🚢','a ship',0]]}]},
{id:'fox',lv:3,t:'The Fox',e:'🦊',s:['A fox is in a box.','Zip, zap! The fox can jump.','The fox is on a log.','Jim can pat the fox.'],q:[{q:'What is the fox on?',a:[['🪵','a log',1],['🌊','the sea',0],['⛰️','a hill',0]]}]},
{id:'duck',lv:4,t:'The Duck',e:'🦆',s:['A duck sat on a rock.','A chick sat with the duck.','They had a chat.','The duck and the chick had fish and chips!'],q:[{q:'What did they eat?',a:[['🐟','fish and chips',1],['🍕','pizza',0],['🍦','ice cream',0]]}]},
{id:'ship',lv:4,t:'Seth and the Ship',e:'🚢',s:['Seth has a big ship.','The ship has a bell.','Ding, dong! The ship went on a long trip.'],q:[{q:'What has the ship got?',a:[['🔔','a bell',1],['🍎','an apple',0],['🎸','a guitar',0]]}]},
{id:'goat',lv:5,t:'The Goat in the Boat',e:'🐐',s:['A goat sat in a boat.','The goat can see the moon.','Soon the rain fell on the boat.','The goat got wet, but the goat had fun!'],q:[{q:'What fell on the boat?',a:[['🌧️','rain',1],['☀️','sun',0],['❄️','snow',0]]},{q:'Who sat in the boat?',a:[['🐐','a goat',1],['🐘','an elephant',0],['🦒','a giraffe',0]]}]},
{id:'sheep',lv:5,t:'Sheep and Frog',e:'🐑',s:['A sheep is in the green grass.','A frog sat in a deep pool.','The frog can jump, and the sheep can run.','They go on a trip, and have fun!'],q:[{q:'Who sat in a deep pool?',a:[['🐸','the frog',1],['🐑','the sheep',0],['🐘','an elephant',0]]}]}
];
const LEVEL_NOTE={1:'Level 1 uses groups 1 and 2',2:'Level 2 uses groups 1 to 3',3:'Level 3 uses groups 1 to 4',4:'Level 4 adds sh ch th ng ck',5:'Level 5 adds ee oo ai oa'};

const TIPS={
letters:'Teach one group at a time. Press Hear it: the voice says the keyword slowly, then normally. Press Same sound words when you want three words that share the sound. Listen and copy the voice. Press How to say it for a note about the mouth and the common mistakes. Press Got it only when the child can say the sound without help.',
blend:'First tap each letter: the voice says the keyword of that letter. Let the child find the first sound of the keyword. Then press Blend to join the letters and hear the word. If blending is hard, press Say it slowly to highlight each letter left to right and hear the whole word slowly then normally. Slide your finger under the letters from left to right.',
fam:'Keep the ending fixed and change only the first letter. Let the child tap a letter, listen, and then say the new word. If the voice says silly word, laugh together. Silly words are part of the game.',
tricky:'In a tricky word, only part of the word does not follow the sounds. Point to the part your child can sound out, then tell them the tricky part. The Common words group holds words you can sound out all the way. Show a few at a time. Press I know it once the child reads the word without help on four days in a row.',
vocab:'Say the word, then the meaning, then the sentence, and let the voice do it first. Then use Talk about it. Talking about words and their meanings builds the language children need for reading.',
greet:'Start with one greeting a day and use it in real life too. Press Hear it to listen together, clap the beats, and spot familiar sounds in the yellow box. Yellow words in sentences are Tricky words you already know. Practice the short talk at the bottom, then press We practiced it only after saying it aloud together.',
daytime:'Read a daytime story together at any time of day. Press Read aloud, or read it yourself and point to the words. Afterwards, choose a question under Talk about it and let your child answer in their own way.',
bedtime:'Use Bedtime stories to wind down calmly. Narration plays 30% slower than normal. Pick a soft lullaby track, dim the screen, set a sleep timer, and tap Full screen for a cozy dark view. No rushing — breathe slowly together.',
trace:'Follow the numbered color dots in order: start at Green 1, then Blue 2, then Orange 3, following the arrows to the red stop dot. Level 4 lets children trace numbers 0 to 20! Press Show me to watch first, and Hear directions to listen together. You can pick fun ink colors and line size too. For left-handed writers, tilt the iPad slightly to the right (clockwise), keep the wrist straight under the line, and buttons stay on the right side away from the writing hand. For right-handed writers, tilt slightly to the left (counterclockwise) and buttons stay on the left.',
numbers:'Start with 0 to 10, tapping each picture one by one to count aloud together. Show how a full ten-frame holds 10! Then explore teen numbers (11 to 20) as one ten rod plus extra ones, and practice counting by tens from 10 to 100. Finish with More, Fewer, or Same.',
math:'All problems stay gently within 10. Let the child use the pictures, ten-frame, number line, or number bond before guessing. Start at Level 1 (add to 5), then build up to Make 10, subtraction within 10, and short story problems together.',
read:'Let the child try before the voice. Press Read to me to hear the sentence with each word lit up, then ask the child to read it again. Use Your turn, and press Read it only when the child has read it by themselves. Praise effort, not speed.',
games:'Keep it short and happy. Wrong answers just try again. Stop while the child is still having fun.',
prog:'Progress is saved in this browser on this device only. Safari may clear stored data after 7 days without a visit, so download a dated backup file from time to time.'};

const BEDTIME_LV={1:'Level 1: Short and gentle',2:'Level 2: Slow drifting tales'};
const BEDTIME=[
 {id:'milo',lv:1,e:'🐭',t:'Milo the Mouse',
  lines:[
   'Soft gray evening settled over the quiet oak tree.',
   'Inside his warm little hollow, Milo the mouse swept away three tiny crumbs.',
   'He peeked out the round doorway and whispered, "Good night, silver moon."',
   'The wind brushed the leaves like a gentle lullaby.',
   'Milo pulled his soft clover blanket up to his whiskers and closed his eyes.',
   'Good night, Milo. Good night, {name}.'
  ]},
 {id:'pip',lv:1,e:'🕷️',t:'Pip the Spider',
  lines:[
   'High in the quiet garden corner, Pip the little spider finished her silver web.',
   'One tiny dewdrop hung on the thread and caught the glow of the first star.',
   'Pip swayed gently, back and forth, back and forth, as the night breeze hummed.',
   'The daisies folded their white petals for sleep.',
   'Pip tucked all eight tired legs softly beneath her chin and drifted off to dream.'
  ]},
 {id:'cloud',lv:1,e:'☁️',t:'Sleepy Cloud',
  lines:[
   'A fluffy white cloud floated slowly across the pale evening sky.',
   'All day long it had shaded the sunny meadow and drifted over gentle hills.',
   'Now the sky turned soft blue, then lavender, then deep sleepy navy.',
   'The sleepy cloud yawned a tiny puff of cool air and settled low over the pines.',
   'Everything below grew still and quiet, safe beneath the soft night sky.'
  ]},
 {id:'firefly',lv:2,e:'✨',t:'Firefly',
  lines:[
   'As twilight faded along the pond, one little firefly floated between the tall reeds.',
   'Blink, blink went her warm golden lantern, lighting one soft blade of grass at a time.',
   'She flew gently past the sleepy frogs resting on smooth round stones.',
   '"Time to rest," hummed the quiet breeze across the water.',
   'So the little firefly dimmed her lantern softer, and softer, until it was just a warm glow.',
   'She curled up inside a velvet leaf and slept peacefully through the quiet night.',
   'Sweet dreams, little light. Sweet dreams, {name}.'
  ]},
 {id:'owl',lv:2,e:'🦉',t:'The Little Owl Who Counted Stars',
  lines:[
   'On the wide branch of a cedar tree sat a fluffy young owl named Willow.',
   'Her eyes felt heavy, so she decided to count the stars overhead.',
   '"One star over the barn. Two stars near the hill. Three bright stars in a row."',
   'The wind moved softly through the cedar needles, humming a slow, steady tune.',
   '"Four... five..." Willow gave a very big, very slow yawn.',
   'Before she could reach six, she tucked her beak warmly beneath her wing and fell asleep.'
  ]},
 {id:'lantern',lv:2,e:'⛵',t:'Lantern Boat',
  lines:[
   'At the edge of a calm pond floated a small folded paper boat with a gentle amber light.',
   'Tiny ripples nudged it smoothly past sleeping lily pads and quiet rushes.',
   'Above the water, the round moon watched over its slow, steady path.',
   'Each gentle wave rocked the boat like a soft wooden cradle.',
   'Soon the paper boat drifted safely into the grassy bank and rested under the willow leaves.',
   'All around the pond, the night stayed calm, warm, and still.'
  ]}
];

const LULLABIES=[
 {id:'off',name:'Off',e:'🔇'},
 {id:'twinkle',name:'Twinkle Box',e:'🎵'},
 {id:'cradle',name:'Cradle Hum',e:'🎶'},
 {id:'starlight',name:'Starlight Pad',e:'🌌'}
];

const START_TEXT='Welcome. Phonics means teaching a child the sounds that letters make, so they can blend the sounds to read words. Each day, take about fifteen minutes on the Today screen. Two minutes to review. Five minutes for one new sound. Five minutes to blend and read. Three minutes for a game or maths. You can also visit Reading, Words and talk, Writing, Maths, and Stories, which has daytime and bedtime stories. Listen to the voice and copy it. Praise effort, and stop while it is still fun. Move on when the child knows an item four days in a row. Many children start to read between five and seven. If you have ongoing worries, talk to their teacher or doctor.';
