/* ===== NUMBERS & MATHS DATA ===== */
const NUMBER_WORDS=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
const NUMBER_EMOJI=['🫙','🍎','🦆','⭐','🐸','🌸','🎈','🍓','🐞','🦋','🚀','🍇','🍪','🐟','🐢','🍊','💎','🐝','🍒','🐚','🎉'];

const TENS_DATA=[
 {v:10,w:'ten',tens:1},{v:20,w:'twenty',tens:2},{v:30,w:'thirty',tens:3},
 {v:40,w:'forty',tens:4},{v:50,w:'fifty',tens:5},{v:60,w:'sixty',tens:6},
 {v:70,w:'seventy',tens:7},{v:80,w:'eighty',tens:8},{v:90,w:'ninety',tens:9},
 {v:100,w:'one hundred',tens:10}
];
/* [emoji, one, many] */
const CMP_EMOJIS=[['🍎','apple','apples'],['🦆','duck','ducks'],['⭐','star','stars'],['🐸','frog','frogs'],['🍓','berry','berries'],['🎈','balloon','balloons'],['🍪','cookie','cookies'],['🐟','fish','fish'],['🌸','flower','flowers'],['🐞','bug','bugs']];
/* Level 5 story problems strictly within 10 */
const MATH_STORIES=[
 {id:'s1',op:'+',a:2,b:1,e:'🍎',t:'{name} has 2 apples. Mom gives 1 more apple. How many apples altogether?'},
 {id:'s2',op:'+',a:3,b:2,e:'🦆',t:'3 ducks swim in the pond. 2 more ducks hop in. How many ducks are in the pond?'},
 {id:'s3',op:'+',a:4,b:3,e:'🎈',t:'{name} holds 4 balloons. {other} brings 3 more balloons. How many balloons in all?'},
 {id:'s4',op:'+',a:5,b:5,e:'⭐',t:'5 stars glow on the left. 5 stars glow on the right. How many stars altogether?'},
 {id:'s5',op:'+',a:6,b:2,e:'🍪',t:'There are 6 cookies on a plate. Dad puts 2 more cookies on it. How many cookies now?'},
 {id:'s6',op:'+',a:4,b:4,e:'🌸',t:'4 flowers grow by the door. 4 more flowers grow by the gate. How many flowers in all?'},
 {id:'s7',op:'-',a:5,b:2,e:'🐸',t:'5 frogs sit on a log. 2 frogs jump into the water. How many frogs are left?'},
 {id:'s8',op:'-',a:6,b:1,e:'🍓',t:'{name} has 6 berries. {name} eats 1 berry. How many berries are left?'},
 {id:'s9',op:'-',a:8,b:3,e:'🐟',t:'8 little fish swim together. 3 fish swim behind a rock. How many fish can you still see?'},
 {id:'s10',op:'-',a:10,b:4,e:'🎈',t:'There are 10 balloons at the party. 4 balloons float away. How many balloons stay?'},
 {id:'s11',op:'-',a:7,b:4,e:'🐞',t:'7 ladybugs rest on a leaf. 4 ladybugs fly up to the sky. How many ladybugs are left?'},
 {id:'s12',op:'-',a:9,b:5,e:'🍇',t:'{name} picks 9 grapes. {name} shares 5 grapes with {other}. How many grapes does {name} have left?'}
];
const MATH_LV_INFO={
 1:{t:'Level 1: Add to 5',goal:5,max:5,d:'Add small numbers up to 5 with picture hints.'},
 2:{t:'Level 2: Add to 10',goal:6,max:10,d:'Build up to 10, including Make-10 friends!'},
 3:{t:'Level 3: Subtract within 5',goal:5,max:5,d:'Take away softly from 1 to 5.'},
 4:{t:'Level 4: Subtract within 10',goal:6,max:10,d:'Take away from numbers up to 10 using ten-frames.'},
 5:{t:'Level 5: Stories & Number Bonds',goal:6,max:10,d:'Fun picture stories and missing-part number bonds (within 10).'}
};
