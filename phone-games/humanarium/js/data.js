/* HUMANARIUM: everything the game knows about humans */
'use strict';
const D = {};

D.humans = [
  { id:'juniper', name:'Juniper', trait:'Tinkerer', blurb:'Takes things apart. Bores easily.', decay:{fun:1.35},
    skin:0xf0b898, hair:0xc8643c, hairStyle:'puffs', top:0xf3e6c8, trim:0xdcc79c, over:0x5f8f6b, legs:0x5f8f6b, shoe:0x6b4a3a, freckles:true },
  { id:'otis', name:'Otis', trait:'Snacker', blurb:'Extremely food motivated.', decay:{food:1.35},
    skin:0x8a5a42, hair:0x2b2230, hairStyle:'top', top:0x9b8ac4, trim:0x7a69a6, legs:0x3a4668, shoe:0xf0e6d2, hoodie:true, gum:true },
  { id:'mabel', name:'Mabel', trait:'Grump', blurb:'Not impressed by you. Yet.', decay:{}, trust:.75,
    skin:0xe0a880, hair:0xd9d6d8, hairStyle:'bob', top:0x3f7f86, trim:0x2f626a, legs:0x7a5a6c, shoe:0x4a3440, glasses:true, cardi:true },
  { id:'kit', name:'Kit', trait:'Night owl', blurb:'Up late. Up to something.', decay:{sleep:1.3},
    skin:0xd9a27e, hair:0x2f3b5c, hairStyle:'mop', top:0xe59aa0, trim:0xf5e3d0, stripe:true, legs:0x56606e, shoe:0xc9573f },
  { id:'rosa', name:'Rosa', trait:'Gardener', blurb:'Talks to plants. They seem to listen.', decay:{water:1.25}, pitch:1.05,
    skin:0xc98a62, hair:0x3f2a26, hairStyle:'braids', top:0xe9b44c, trim:0xf6e7c4, over:0x4f7fa0, legs:0x4f7fa0, shoe:0x7a5238, hat:'straw' },
  { id:'bruno', name:'Bruno', trait:'Chef', blurb:'Says your snacks need salt.', decay:{food:1.2}, pitch:.7,
    skin:0xe3aa84, hair:0x4a3128, hairStyle:'bald', beard:1, top:0xc9573f, trim:0xa84431, legs:0x4b5162, shoe:0x2f3440, apron:0xf6efe0 },
  { id:'zuri', name:'Zuri', trait:'Dancer', blurb:'Cannot hear music and stay still.', decay:{fun:1.3}, pitch:1.15,
    skin:0x6f4531, hair:0x241a22, hairStyle:'afro', band:0xe9b44c, top:0x3f9e96, trim:0xe9b44c, stripe:true, legs:0x6a4c86, shoe:0xf0e6d2, hoops:1 },
  { id:'hank', name:'Hank', trait:'Napper', blurb:'Asleep before the crate was open.', decay:{sleep:1.4}, pitch:.65,
    skin:0xecb79c, hair:0xe4e1e0, hairStyle:'sides', tash:1, top:0xf1e6cf, trim:0xd9c79f, braces:0x9a4a3c, legs:0x7b6a55, shoe:0x5a4234, hat:'cap', hatC:0x6d8a6a },
  { id:'priya', name:'Priya', trait:'Stargazer', blurb:'Has already named your moon.', decay:{sleep:1.15}, pitch:1.1,
    skin:0xb87a52, hair:0x1f1a28, hairStyle:'plait', top:0x3d4a86, trim:0xe9b44c, star:1, legs:0x2f3654, shoe:0xe9b44c, glasses:true, frame:0xe9b44c },
  { id:'finn', name:'Finn', trait:'Prankster', blurb:'It was him. It is always him.', decay:{fun:1.35}, pitch:1.2,
    skin:0xf4c4a6, hair:0xe07a34, hairStyle:'spikes', top:0x6fae6c, trim:0xf5f0dc, stripe:true, legs:0x3f5f8a, shoe:0xc9573f, freckles:true },
  { id:'luna', name:'Luna', trait:'Painter', blurb:'You are her muse. Hold still.', decay:{clean:1.4}, pitch:1.1,
    skin:0xf2c9b0, hair:0xd987a8, hairStyle:'bun', hat:'beret', hatC:0x8a4a6a, top:0xf6f1e4, trim:0x8fa3d1, smock:1, legs:0x5a5f86, shoe:0x8a4a6a },
  { id:'dex', name:'Dex', trait:'Daredevil', blurb:'Do not leave him near anything tall.', decay:{fun:1.2,clean:1.15}, pitch:.95,
    skin:0xa9714c, hair:0x2e2320, hairStyle:'long', hat:'beanie', hatC:0xd9654a, top:0x55607a, trim:0xd9654a, legs:0xa89878, shoe:0xf0e6d2, plaster:1 },
  { id:'opal', name:'Opal', trait:'Royalty', blurb:'Claims to be a duchess. Unconfirmed.', decay:{clean:1.3}, trust:.85, pitch:1,
    skin:0xe8bfa2, hair:0xf3eee6, hairStyle:'updo', top:0x7d5a9c, trim:0xf3e3bd, legs:0x5f4478, shoe:0xe9b44c, pearls:1, hoops:1 },
  { id:'wes', name:'Wes', trait:'Superhero', blurb:'Flight not proven. He keeps testing.', decay:{food:1.2}, pitch:.85,
    skin:0x9a6444, hair:0x2a2024, hairStyle:'quiff', top:0x3f7fc0, trim:0xe9b44c, bolt:1, legs:0x33548a, shoe:0xc9473c, cape:0xc9473c, mask:0xc9473c }
];

/* Needs are discovered in this order. r = rooms you must own before it starts. */
D.needs = [
  { id:'food', r:1, meter:'Food', rate:100/250, word:'FOOD', pose:'belly', name:'Fuel',
    clues:['It rubs its middle and stares at my lunch.','A growl came out of it. Not from the mouth end.','It tried to bite the box.'],
    learned:'Humans run on small cubes. They must be refilled. Constantly.',
    wrong:[['battery','It hugged the battery. The growling continues.'],['button','It licked the button once. We made eye contact. Never again.'],['comb','It combed its hair. It looks lovely. It is still growling.']] },
  { id:'water', r:1, meter:'Water', rate:100/300, word:'WATER', pose:'pant', name:'Wet',
    clues:['Its tongue is out. Is the tongue meant to come out?','It keeps tipping an imaginary cup into its face.','It licked the wall where the damp patch is.'],
    learned:'Humans must have wet put inside them. NOT on them. That is separate.',
    wrong:[['sponge','It squeezed the sponge over its mouth. Dry. It sighed at me.'],['pepper','It sneezed eleven times and now the tongue is out further.'],['button','It wore the button as a hat. The tongue is still out.']] },
  { id:'warm', r:1, word:'WARM', pose:'shiver', name:'Heat',
    clues:['It is vibrating. I did not turn on a vibrate setting.','It is hugging itself. Is it proud?','Small clouds come out of its face.'],
    learned:'Humans leak heat and are too small to make more. Cover them.',
    wrong:[['icecube','It looked at the ice cube, then at me, for a very long time.'],['comb','It hid behind the comb. The comb has gaps.'],['magnet','Nothing. It is not magnetic. I checked twice.']] },
  { id:'sleep', r:2, meter:'Rest', rate:100/330, word:'SLEEP', pose:'yawn', name:'Switching off',
    clues:['It opened its mouth very wide and no sound came out.','It fell over slowly, on purpose, and stayed there.','Its eyes keep closing. I keep saying hello to open them.'],
    learned:'Every night humans switch off for hours and see things that are not there. They ENJOY this.',
    wrong:[['battery','I thought it needed charging. In a way I was right.'],['bell','I rang the bell to wake it up. This was the wrong direction.'],['pepper','Awake now. Furious.']] },
  { id:'fun', r:2, meter:'Fun', rate:100/230, word:'PLAY', pose:'pace', name:'Fun',
    clues:['It walks to the wall. It walks back. It walks to the wall.','It kicked a crumb and cheered.','It is throwing its own shoe and catching it.'],
    learned:'A human with nothing to do will invent something to do. You will not like it.',
    wrong:[['key','It tried the key on every wall. I took the key back.'],['sponge','It lay on the sponge, bored, but softer.'],['magnet','It stuck the magnet to nothing. Sad to watch.']] },
  { id:'sit', r:3, word:'CHAIR', pose:'squat', name:'Folding',
    clues:['It bent in the middle and hovered there, shaking.','It is leaning on the wall like the wall is a friend.','It sat on the floor and made an old noise.'],
    learned:'Humans fold in half to relax. They need a thing to fold onto.',
    wrong:[['cactus','It sat on the cactus. Briefly.'],['egg','It sat on the egg. Now it seems protective of the egg.'],['bell','It sat on the bell. It rang. We both jumped.']] },
  { id:'clean', r:3, tier:1, meter:'Clean', rate:100/380, word:'BATH', pose:'itch', name:'Rinsing',
    clues:['There are wavy lines coming off it.','It sniffed its own arm and looked betrayed.','It is scratching everywhere and avoiding my eyes.'],
    learned:'Wet goes ON them too. In a big cup. They sing while it happens.',
    wrong:[['pepper','I seasoned it. It did not want to be seasoned.'],['comb','Tidier. Still wavy lines.'],['flower','It smells like flower AND human now. Worse, somehow.']] },
  { id:'loo', r:4, meter:'Toilet', rate:100/270, word:'TOILET', pose:'hop', name:'The Private Matter',
    clues:['It is doing a dance with its knees together.','It asked me something urgently. I waved. It did not wave back.','It is looking at the plant pot in a way I do not trust.'],
    learned:'They need a special chair with a hole. You must NOT watch. I have been told.',
    wrong:[['bell','I thought it was dancing, so I gave it music. This made things worse.'],['spool','It sat on the wrong chair. I do not want to talk about it.'],['key','It crossed its legs harder.']] },
  { id:'cook', r:5, word:'TOAST', pose:'refuse', name:'Hot food',
    clues:['It pushed the cubes away and folded its arms.','It held a cube up to the sun and waited.','It drew a picture of bread. There were wavy lines above the bread.'],
    learned:'Humans prefer food they have burned themselves. The best burned food is called TOAST.',
    wrong:[['icecube','It put the cube on the cold cube. It shook its head at me.'],['pepper','Better, apparently. But it kept pointing at the bread drawing.'],['egg','It held the egg, looked for something, and gave the egg back.']] },
  { id:'books', r:5, word:'STORY', pose:'scribble', name:'Flat stories',
    clues:['It is drawing on my wall. Tiny lines, all in rows.','It read the label on the box. All of it. Twice.','It is telling the wall a long story with voices.'],
    learned:'They stare at marked paper and feel things. Free entertainment!',
    wrong:[['coin','It read the coin. That took four seconds.'],['comb','It ran a thumb along the comb and sighed.'],['dice','It read all six sides. It knows how the dice ends now.']] },
  { id:'nature', r:6, tier:2, word:'GARDEN', pose:'gaze', name:'Green things',
    clues:['It has been staring out of my window all morning.','It is petting the picture of a mountain.','It found one crumb of dirt and gave it a name.'],
    learned:'They miss dirt. They want to put seeds in it and worry about them.',
    wrong:[['cactus','They looked at each other for an hour. Good start. Not enough dirt.'],['magnet','It buried the magnet in nothing.'],['sponge','It watered the sponge. Nothing grew. It waited anyway.']] },
  { id:'build', r:7, word:'BUILD', pose:'measure', name:'Making',
    clues:['It is measuring the wall with its arms and nodding.','It stacked all its things into a tower and stood back, proud.','It took the chair apart and put it back together better.'],
    learned:'Given sticks, a human makes a thing. Then a better thing. I am a little bit afraid.',
    wrong:[['egg','It drew plans for the egg. The egg was not consulted.'],['flower','It took the flower apart and labeled the pieces.'],['coin','It used the coin as a very small table.']] },
  { id:'music', r:8, tier:3, word:'SONG', pose:'drum', name:'Organized noise',
    clues:['It is hitting its knees over and over. In a pattern.','It hums the same nine notes. Now I am humming them.','It tapped my finger. I tapped back. It tapped faster.'],
    learned:'They make noise in a special order until your chest feels strange. That is the point.',
    wrong:[['bell','ONE note. It played it for six hours.'],['spool','It drummed the spool until the spool gave up.'],['comb','It hummed through the comb! Close. So close.']] },
  { id:'stars', r:9, word:'HOME', pose:'stars', name:'Looking up',
    clues:['At night it stands very still with its head tipped back.','It is pointing at one star. The same one every night.','It waved at the sky. Nobody waved back.'],
    learned:'The small blue one. That is where it is from. I turned the lens so it could see.',
    wrong:[['coin','It thought the coin was the moon for a second. Then it was sadder.'],['flower','It put the flower on the sill, facing up.'],['key','I am not ready to talk about the key.']] },
  { id:'friend', r:4, optional:1, word:'FRIEND', pose:'lonely', name:'Another one',
    clues:['It drew a face on the ball. It is asking the ball about its day.','It set two places at dinner.','It saved half a cube. It keeps looking at the empty half of the room.'],
    learned:'I was never going to be enough. That is all right. Nobody is only enough for one person.',
    wrong:[['egg','It asked the egg about its day too. The egg is not a talker.'],['magnet','It pulled. Nothing pulled back.'],['bell','It rang the bell and looked at the door.']] }
];

/* Level 1 is junk from around your house. Level 2 is the proper thing. */
D.items = {
  food1:{need:'food',n:'Bottle Cap of Cubes',t:'Bits of my lunch, in a lid',f:[1.1,1.1],at:[0,-1.5,-1.4],use:{x:0,z:.95,yaw:Math.PI,pose:'eat',d:6},supply:3},
  food2:{need:'food',n:'Dinner Table',t:'Holds 8 meals',cost:80,f:[2,1.2],use:{x:0,z:1.0,yaw:Math.PI,pose:'eatTable',d:6},supply:8},
  water1:{need:'water',n:'Thimble of Wet',t:'I use it for sewing',f:[.7,.7],at:[0,.1,-1.6],use:{x:0,z:.75,yaw:Math.PI,pose:'drink',d:4},supply:3},
  water2:{need:'water',n:'Water Barrel',t:'Holds 8 drinks',cost:70,f:[1,1],use:{x:0,z:.9,yaw:Math.PI,pose:'drink',d:4},supply:8},
  warm1:{need:'warm',n:'One Sock',t:'I lost the other one',f:[1.3,1.6],at:[0,1.5,-1.2],use:{x:0,z:.5,yaw:0,pose:'sockSit',d:9,on:1,y:.12}},
  warm2:{need:'warm',n:'Tiny Fireplace',t:'Crackles. Do not lick',cost:120,f:[1.6,.8],use:{x:0,z:1.0,yaw:Math.PI,pose:'warmHands',d:8}},
  sleep1:{need:'sleep',n:'Kitchen Sponge',t:'Mostly clean',f:[1.5,2.1],at:[1,-1.2,-1.0],use:{x:0,z:.12,yaw:0,pose:'sleep',d:20,on:1,y:.4}},
  sleep2:{need:'sleep',n:'Real Bed',t:'With a pillow and everything',cost:110,f:[1.5,2.3],use:{x:0,z:.0,yaw:0,pose:'sleep',d:20,on:1,y:.68}},
  fun1:{need:'fun',n:'Marble',t:'It rolls. That is all it does',f:[.6,.6],at:[1,1.0,.9],use:{x:0,z:-.55,yaw:0,pose:'kick',d:7}},
  fun2:{need:'fun',n:'Slide',t:'Up, down, up, down',cost:140,f:[2.4,1.1],use:{x:0,z:.0,yaw:Math.PI/2,pose:'slide',d:9,on:1}},
  sit1:{need:'sit',n:'Thread Spool',t:'Ran out of thread',f:[.9,.9],at:[2,1.2,-1.1],use:{x:0,z:.08,yaw:0,pose:'sit',d:8,on:1,y:.55}},
  sit2:{need:'sit',n:'Armchair',t:'It has arms. Like you',cost:90,f:[1.4,1.2],use:{x:0,z:.18,yaw:0,pose:'sitArm',d:10,on:1,y:.5}},
  clean1:{need:'clean',n:'Teacup',t:'Big cup. Small human',f:[1.6,1.4],at:[3,-1.3,-1.2],use:{x:0,z:0,yaw:0,pose:'bathe',d:9,on:1,y:.18}},
  clean2:{need:'clean',n:'Bathtub with Feet',t:'Why does it have feet',cost:150,f:[1.3,2],use:{x:0,z:-.2,yaw:0,pose:'bathe',d:9,on:1,y:.22}},
  loo1:{need:'loo',n:'Egg Cup',t:'Do not tell the eggs',f:[.9,.9],at:[3,1.4,-1.5],use:{x:0,z:.05,yaw:0,pose:'loo',d:6,on:1,y:.62}},
  loo2:{need:'loo',n:'Porcelain Throne',t:'Comes with a privacy screen',cost:120,f:[1.4,1.3],use:{x:0,z:.12,yaw:0,pose:'loo',d:6,on:1,y:.52}},
  cook1:{need:'cook',n:'Candle Stove',t:'A pan on a candle',f:[1,1],at:[4,-1.5,-1.4],use:{x:0,z:.9,yaw:Math.PI,pose:'cook',d:8}},
  cook2:{need:'cook',n:'Toast Kitchen',t:'Toaster included. Stand back',cost:200,f:[2.2,.9],use:{x:0,z:.95,yaw:Math.PI,pose:'cook',d:8}},
  books1:{need:'books',n:'Postage Stamps',t:'Shortest books I own',f:[1,.7],at:[2,-1.4,-1.6],use:{x:0,z:.8,yaw:0,pose:'read',d:9}},
  books2:{need:'books',n:'Bookshelf',t:'Forty tiny stories',cost:130,f:[1.6,.7],use:{x:0,z:.9,yaw:0,pose:'read',d:9}},
  nature1:{need:'nature',n:'Lid of Moss',t:'I was going to throw it out',f:[1.4,1.4],at:[5,.8,-1.1],use:{x:0,z:1.0,yaw:Math.PI,pose:'garden',d:9}},
  nature2:{need:'nature',n:'Garden Bed',t:'Tomatoes! And worry',cost:180,f:[2.2,1.3],use:{x:0,z:1.05,yaw:Math.PI,pose:'garden',d:9}},
  build1:{need:'build',n:'Matchsticks and Glue',t:'What could go wrong',f:[1.4,1],at:[6,-1.0,-1.2],use:{x:0,z:.85,yaw:Math.PI,pose:'hammer',d:9}},
  build2:{need:'build',n:'Workbench',t:'It made its own plans',cost:220,f:[2,1],use:{x:0,z:.95,yaw:Math.PI,pose:'hammer',d:9}},
  music1:{need:'music',n:'Rubber Band Box',t:'Twang',f:[1.2,.9],at:[7,-1.0,-1.2],use:{x:0,z:.8,yaw:Math.PI,pose:'pluck',d:9}},
  music2:{need:'music',n:'Tiny Piano',t:'Eighty-eight organized noises',cost:260,f:[1.8,1],use:{x:0,z:.95,yaw:Math.PI,pose:'piano',d:10}},
  stars1:{need:'stars',n:'Spyglass Lens',t:'Pointed at the small blue one',f:[1,1],at:[8,1.0,-1.2],use:{x:.0,z:.8,yaw:Math.PI,pose:'scope',d:9}},
  stars2:{need:'stars',n:'Telescope',t:'You can almost see their house',cost:260,f:[1.2,1.2],use:{x:0,z:.85,yaw:Math.PI,pose:'scope',d:9}},
  friend1:{need:'friend',n:'Another Human',t:'The shelter has one more crate',f:[1,1]},
  /* cozy extras */
  rug:{decor:1,n:'Fringed Rug',t:'For the feet',cost:35,f:[2,1.4],flat:1},
  lamp:{decor:1,n:'Mushroom Lamp',t:'Glows at night',cost:45,f:[.7,.7]},
  fern:{decor:1,n:'Potted Fern',t:'It waves back',cost:40,f:[.8,.8]},
  easel:{decor:1,n:'Mountain Picture',t:'It likes to pet this',cost:50,f:[1.2,.6]},
  gnome:{decor:1,n:'Garden Gnome',t:'Another tiny man? No',cost:55,f:[.6,.6]},
  radio:{decor:1,n:'Earth Radio',t:'Causes dancing',cost:75,f:[.9,.6],use:{x:0,z:.95,yaw:0,pose:'dance',d:8}},
  snail:{decor:1,n:'Pet Snail',t:'A pet for your pet',cost:120,f:[.8,.8],use:{x:0,z:.8,yaw:Math.PI,pose:'petSnail',d:7}},
  matchbox:{decor:1,friend:1,n:'Matchbox Bed',t:'For the second human',cost:60,f:[1.4,2.1],use:{x:0,z:.12,yaw:0,pose:'sleep',d:20,on:1,y:.36}},
  tramp:{decor:1,n:'Jam Lid Trampoline',t:'Ceiling not included',cost:110,f:[1.5,1.5],use:{x:0,z:0,yaw:0,pose:'bounce',d:8,on:1,y:.35}},
  /* furniture for the Wall */
  sofa:{decor:1,wall:1,n:'Squashy Sofa',t:'Seats one human, sideways',cost:110,f:[2.3,1.1],use:{x:0,z:.16,yaw:0,pose:'sitArm',d:11,on:1,y:.46}},
  beanbag:{decor:1,wall:1,n:'Beanbag',t:'Eats humans slowly',cost:70,f:[1.2,1.2],use:{x:0,z:.1,yaw:0,pose:'sitArm',d:10,on:1,y:.3}},
  arcade:{decor:1,wall:1,fun:1,n:'Arcade Machine',t:'It shouts INSERT COIN at me',cost:190,f:[1,.9],use:{x:0,z:.85,yaw:Math.PI,pose:'piano',d:10}},
  tank:{decor:1,wall:1,n:'Fish Tank',t:'Pets in a tank. How strange',cost:150,f:[1.7,.8],use:{x:0,z:.85,yaw:Math.PI,pose:'gaze',d:9}},
  tent:{decor:1,wall:1,n:'Tiny Tent',t:'A house inside the house',cost:130,f:[1.8,1.6],use:{x:0,z:.35,yaw:0,pose:'sockSit',d:11,on:1,y:.03}},
  disco:{decor:1,wall:1,fun:1,n:'Dance Floor',t:'It lights up. So do they',cost:210,f:[2,2],use:{x:0,z:0,yaw:0,pose:'dance',d:11,on:1,y:.1}},
  tv:{decor:1,wall:1,fun:1,n:'Television',t:'A box of even smaller humans',cost:170,f:[1.6,.7],use:{x:0,z:1.1,yaw:Math.PI,pose:'conduct',d:9}},
  guitar:{decor:1,wall:1,fun:1,n:'Guitar on a Stand',t:'Six rubber bands, but posh',cost:120,f:[.8,.6],use:{x:0,z:.7,yaw:0,pose:'pluck',d:9}},
  mill:{decor:1,wall:1,n:'Running Belt',t:'It runs and stays here. Genius',cost:160,f:[1.1,1.9],use:{x:0,z:.1,yaw:Math.PI,pose:'jog',d:9,on:1,y:.2}},
  paint:{decor:1,wall:1,fun:1,n:'Paint Easel',t:'It only paints me',cost:95,f:[1.1,.7],use:{x:0,z:.85,yaw:Math.PI,pose:'scribble',d:10}},
  soda:{decor:1,wall:1,n:'Soda Machine',t:'Wet, but with bubbles',cost:180,f:[1.1,.8],use:{x:0,z:.8,yaw:Math.PI,pose:'drink',d:6}},
  palm:{decor:1,wall:1,n:'Potted Palm',t:'Pretends to be a holiday',cost:75,f:[1,1]},
  statue:{decor:1,wall:1,n:'Statue of Me',t:'They asked for it. I think',cost:140,f:[1,1]},
  lava:{decor:1,wall:1,n:'Blob Lamp',t:'Very slow weather',cost:85,f:[.6,.6]},
  shelfy:{decor:1,wall:1,n:'Trinket Shelf',t:'Holds small important things',cost:80,f:[1.5,.5]},
  /* things that are almost never the answer */
  battery:{decoy:1,n:'Battery',t:'Maybe it ran out?'}, button:{decoy:1,n:'Coat Button',t:'Round. Has holes'}, comb:{decoy:1,n:'Comb',t:'For its fluff'},
  pepper:{decoy:1,n:'Pepper Pot',t:'Adds zing'}, icecube:{decoy:1,n:'Ice Cube',t:'Refreshing'}, magnet:{decoy:1,n:'Magnet',t:'Science'},
  bell:{decoy:1,n:'Little Bell',t:'Ding'}, key:{decoy:1,n:'Old Key',t:'To what? Unknown'}, cactus:{decoy:1,n:'Cactus',t:'Green and quiet'},
  egg:{decoy:1,n:'Egg',t:'Handle with care'}, flower:{decoy:1,n:'Flower',t:'Smells nice'}, coin:{decoy:1,n:'Shiny Coin',t:'Worth one zib'},
  dice:{decoy:1,n:'Dice',t:'Luck cube'}, sponge:{alias:'sleep1'}, spool:{alias:'sit1'}
};

D.rooms = [
  {n:'The Box'},
  {n:'Second Box',t:'Taped on. Now there is somewhere to lie down.',cost:40},
  {n:'Shoebox',t:'Smells of shoe. Extra elbow room.',cost:70},
  {n:'Splash Room',t:'A floor that does not mind getting wet.',cost:110},
  {n:'Snack Kitchen',t:'So it can stop looking at MY lunch.',cost:150},
  {n:'Garden Room',t:'Real dirt. On purpose.',cost:200},
  {n:'Workshop',t:'It has been asking for "tools".',cost:240},
  {n:'Music Room',t:'Far away from my bedroom.',cost:300},
  {n:'Star Room',t:'The best view of the sky.',cost:350}
];
D.tiers = [
  {n:'The Cardboard Box',max:3},
  {n:'The Wooden Pen',max:5,cost:130,t:'Proper walls, proper floor, zero cardboard.'},
  {n:'The Little House',max:7,cost:260,t:'Wallpaper! Skirting boards! It has opinions about both.'},
  {n:'The Humanarium',max:9,cost:460,t:'The finest human habitat on this planet.'}
];

/* Things humans do for no reason. need/item = must own it. */
D.quirks = [
  {id:'wave',n:'Waving',p:'wave',note:'It waved at me. I waved. It waved again. How does this END?'},
  {id:'wallstare',n:'Staring at nothing',p:'gaze',note:'Looking at the wall. The wall has not done anything.'},
  {id:'pushup',n:'Pushing the floor',p:'pushup',note:'It is trying to push the planet down. The planet is winning.'},
  {id:'yoga',n:'Slow falling',p:'yoga',note:'It bent into a shape and breathed at me.'},
  {id:'dance',n:'Dancing',p:'dance',note:'It thinks I am not looking. I am ALWAYS looking.'},
  {id:'sneeze',n:'Exploding face',p:'sneeze',note:'A tiny explosion. It seemed pleased afterwards.'},
  {id:'handstand',n:'Upside down',p:'handstand',note:'It is the wrong way up. I turned my head to help.'},
  {id:'starfish',n:'Floor starfish',p:'starfish',note:'Lying on the floor right next to a perfectly good bed.',need:'sleep'},
  {id:'argue',n:'Arguing with nobody',p:'argue',note:'It is winning an argument with someone from years ago.'},
  {id:'sweep',n:'Sweeping',p:'sweep',note:'It cleaned, then looked at my desk, then at me.',need:'sit'},
  {id:'mirror',n:'Making faces',p:'faces',note:'Practicing its faces. It has more than four!',need:'clean'},
  {id:'toastdance',n:'The toast wait',p:'toast',note:'It stands over the heat and whispers "come on".',need:'cook'},
  {id:'conduct',n:'Waving at music',p:'conduct',note:'It controls the air. The air makes no sound.',need:'music'},
  {id:'flex',n:'Showing its arms',p:'flex',note:'It showed me its arms. I also have arms. We are friends now.'},
  {id:'tiptoe',n:'Sneaking',p:'sneak',note:'It is sneaking. In a see-through home. In front of me.',need:'fun'},
  {id:'plan',n:'Scheming',p:'scheme',note:'It rubbed its hands together and looked at the lid.',need:'books'},
  {id:'heart',n:'Hand shape',p:'heart',note:'It made a shape with both hands and pointed it at me. I will find out what it means.',trust:60}
];
/* Things two humans do together. gap = how far apart they stand. */
D.duos = [
  {id:'five',n:'Slapping hands',gap:.92,d:8,p:['five','five'],note:'They hit each other on purpose. Then they SMILED.'},
  {id:'hug',n:'Tangling',gap:.6,d:7,p:['hugDuo','hugDuo'],note:'They got stuck together for a while. I nearly pulled them apart. I am glad I did not.'},
  {id:'catch',n:'The ball argument',gap:2.3,d:12,p:['catch','catch'],note:'Neither of them wants the ball. They keep giving it back.'},
  {id:'duet',n:'Dancing at the same time',gap:1.25,d:11,p:['dance','dance'],note:'The same dance. At the same time. When did they practice?'},
  {id:'whisper',n:'Secrets',gap:.76,d:8,p:['whisperA','whisperB'],note:'One whispered. Both looked at me. Both laughed. I would like to know more.'},
  {id:'shake',n:'A very long handshake',gap:.86,d:9,p:['shake','shake'],note:'A handshake with eleven steps. I wrote them all down. I cannot do step four.'}
];
/* notes for first time it uses a thing by itself */
D.useNotes = {
  food:'It eats the orange cubes first. Always the orange ones.', water:'It said "ahhh" after drinking. To nobody.', warm:'Only the head sticks out. Excellent design.',
  sleep:'It makes a tiny engine noise when it is off.', fun:'Same game, forty times. It is delighted every time.', sit:'It said "oof" going down AND coming up.',
  clean:'It sings in there. The songs have only one word.', loo:'I looked away. I am a professional.', cook:'It set off a small alarm and called it "done".',
  books:'It laughed at the paper. The paper is flat.', nature:'It told a tomato it was doing a great job.', build:'It built a chair for me. It is the size of my fingernail. I love it.',
  sofa:'It lies on it sideways. There is a correct way and it refuses.', beanbag:'It has been swallowed. It seems happy.', arcade:'It shouted at the box. The box won.', tank:'It is telling the fish about me.', tent:'It went inside something that was already inside.', disco:'The floor told it to dance and it obeyed.', tv:'It cried at a dog. The dog was fine.', guitar:'Three notes. The same three notes. For an hour.', mill:'It ran a very long way to nowhere.', paint:'It painted my portrait. I have never looked better.', soda:'It drank the bubbles and then made a noise about it.',
  music:'My chest feels strange. Make it play the song again.', stars:'It found the small blue one and went very quiet.', radio:'The box made noise and its legs could not help it.',
  snail:'It named the snail after me.', tramp:'Up. Down. Up. Joy is very simple.'
};
D.words = {ME:0,YOU:2,WANT:1,THIS:3,GOOD:4,WHAT:5,BIG:6,HAND:7,NO:2,IS:8,MY:9,THE:6};
D.babble = ['blib','snorf','wubba','fleem','tok','grubble','nim','posh','quonk','dreeb','lum','zatch','merp','hoob','vint','skree'];

/* Missions. k: pet, watch, use (item), own (item), duo, trust. {n} is the pet's name. */
D.missions = {
  juniper:[{k:'pet',n:3,t:'Pet {n} so it settles in',z:30},{k:'use',id:'fun',n:2,t:'Let {n} test the toy',z:40},{k:'own',id:'lamp',n:1,t:'{n} wants a lamp to take apart',z:60},{k:'duo',n:3,t:'Watch {n} with any other human',z:60},{k:'use',id:'tramp',n:2,t:'{n} has ideas about a trampoline',z:80},{k:'trust',n:60,t:'Earn the trust of {n}',z:120}],
  otis:[{k:'pet',n:3,t:'Pet {n}. It may sniff you for snacks',z:30},{k:'use',id:'food',n:3,t:'Let {n} eat',z:40},{k:'own',id:'fern',n:1,t:'{n} wants a fern. Not as a salad, it says',z:60},{k:'duo',n:3,t:'Watch {n} with any other human',z:60},{k:'use',id:'cook',n:2,t:'Let {n} loose in the kitchen',z:80},{k:'trust',n:60,t:'Earn the trust of {n}',z:120}],
  mabel:[{k:'watch',n:3,t:'Watch {n}. It is watching you back',z:30},{k:'own',id:'rug',n:1,t:'{n} says the floor is cold. Get a rug',z:40},{k:'use',id:'sit',n:3,t:'Let {n} have a good sit',z:60},{k:'duo',n:3,t:'Watch {n} with any other human',z:60},{k:'use',id:'radio',n:2,t:'{n} would like some decent music',z:80},{k:'trust',n:60,t:'Earn the trust of {n}',z:120}],
  kit:[{k:'pet',n:3,t:'Pet {n}, slowly',z:30},{k:'watch',n:4,t:'Find out what {n} is up to',z:40},{k:'own',id:'easel',n:1,t:'{n} wants a picture to stare at',z:60},{k:'duo',n:3,t:'Watch {n} with any other human',z:60},{k:'use',id:'snail',n:2,t:'{n} would like a pet. For your pet',z:80},{k:'trust',n:60,t:'Earn the trust of {n}',z:120}],
  rosa:[{k:'own',id:'fern',n:1,t:'{n} wants a fern to talk to',z:40},{k:'pet',n:3,t:'Pet {n}. Mind the hat',z:40},{k:'use',id:'nature',n:3,t:'Let {n} do some gardening',z:60},{k:'duo',n:3,t:'Watch {n} with any other human',z:60},{k:'watch',n:4,t:'Watch {n} gossip with the plants',z:70},{k:'trust',n:60,t:'Earn the trust of {n}',z:120}],
  bruno:[{k:'use',id:'food',n:2,t:'Let {n} taste the food',z:30},{k:'pet',n:3,t:'Pet {n}. The beard is very soft',z:40},{k:'use',id:'cook',n:3,t:'Let {n} take over the kitchen',z:70},{k:'duo',n:3,t:'Watch {n} with any other human',z:60},{k:'own',id:'rug',n:1,t:'{n} wants a rug to drop flour on',z:60},{k:'trust',n:60,t:'Earn the trust of {n}',z:120}],
  zuri:[{k:'watch',n:3,t:'Watch {n} move',z:30},{k:'use',id:'radio',n:2,t:'Play the radio for {n}',z:50},{k:'use',id:'music',n:3,t:'{n} would like to play the music',z:60},{k:'duo',n:3,t:'Watch {n} with any other human',z:60},{k:'use',id:'tramp',n:2,t:'Let {n} dance in the air',z:80},{k:'trust',n:60,t:'Earn the trust of {n}',z:120}],
  hank:[{k:'pet',n:3,t:'Pet {n}. He may not notice',z:30},{k:'use',id:'sit',n:3,t:'Let {n} rest his feet',z:50},{k:'own',id:'rug',n:1,t:'{n} wants a rug for his nap',z:50},{k:'duo',n:3,t:'Watch {n} with any other human',z:60},{k:'use',id:'books',n:2,t:'Read time for {n}. He will fall asleep',z:70},{k:'trust',n:60,t:'Earn the trust of {n}',z:120}],
  priya:[{k:'watch',n:3,t:'Watch {n} count things',z:30},{k:'own',id:'lamp',n:1,t:'{n} needs a lamp for her notes',z:50},{k:'use',id:'books',n:2,t:'Let {n} read all of it',z:60},{k:'duo',n:3,t:'Watch {n} with any other human',z:60},{k:'use',id:'stars',n:3,t:'Show {n} the stars',z:80},{k:'trust',n:60,t:'Earn the trust of {n}',z:120}],
  finn:[{k:'watch',n:4,t:'Keep an eye on {n}',z:40},{k:'own',id:'gnome',n:1,t:'{n} wants a gnome. Do not ask why',z:50},{k:'use',id:'fun',n:3,t:'Tire {n} out with the toy',z:60},{k:'duo',n:3,t:'Watch {n} with any other human',z:60},{k:'use',id:'snail',n:2,t:'Let {n} hide behind the snail',z:70},{k:'trust',n:60,t:'Earn the trust of {n}',z:120}],
  luna:[{k:'own',id:'easel',n:1,t:'{n} needs an easel',z:50},{k:'pet',n:3,t:'Pet {n}. Expect paint',z:40},{k:'watch',n:4,t:'Pose while {n} looks at you',z:60},{k:'duo',n:3,t:'Watch {n} with any other human',z:60},{k:'use',id:'build',n:2,t:'Let {n} build something strange',z:70},{k:'trust',n:60,t:'Earn the trust of {n}',z:120}],
  dex:[{k:'use',id:'fun',n:3,t:'Let {n} at the toy, head first',z:40},{k:'use',id:'tramp',n:3,t:'Let {n} loose on the trampoline',z:70},{k:'watch',n:4,t:'Watch {n} do something unwise',z:60},{k:'duo',n:3,t:'Watch {n} with any other human',z:60},{k:'use',id:'sit',n:2,t:'Make {n} sit down for once',z:70},{k:'trust',n:60,t:'Earn the trust of {n}',z:120}],
  opal:[{k:'pet',n:3,t:'Pet {n}, but politely',z:40},{k:'use',id:'sit',n:3,t:'Offer {n} the good chair',z:50},{k:'own',id:'lamp',n:1,t:'{n} demands a lamp of quality',z:50},{k:'duo',n:3,t:'Watch {n} with any other human',z:60},{k:'use',id:'radio',n:2,t:'Music for the duchess',z:80},{k:'trust',n:60,t:'Earn the trust of {n}',z:120}],
  wes:[{k:'watch',n:3,t:'Watch {n} save the day',z:40},{k:'use',id:'food',n:2,t:'Hero lunch for {n}',z:40},{k:'use',id:'tramp',n:3,t:'Help {n} practice flying',z:80},{k:'duo',n:3,t:'Watch {n} with any other human',z:60},{k:'own',id:'gnome',n:1,t:'{n} wants a sidekick. A gnome will do',z:60},{k:'trust',n:60,t:'Earn the trust of {n}',z:120}]
};
D.favors = [{k:'pet',n:4,t:'{n} would like more petting',z:45},{k:'watch',n:5,t:'{n} has been practicing. Watch',z:55},{k:'duo',n:3,t:'Watch {n} with somebody. Anybody',z:60},{k:'use',id:'food',n:3,t:'Keep {n} fed',z:50}];

/* Ways out, what stops each one, and what it leaves broken */
D.breakouts = {
  climb:{sec:'wall',work:'scheme',d:4,fix:1,out:'{n} climbed right over the front wall.',foil:'{n} jumped for the top, missed, and pretended to be stretching.'},
  boost:{sec:'wall',work:'climb',d:5,pair:1,out:'They stood on each other. They made a TALLER human.',foil:'Two humans high is still not high enough.'},
  ladder:{sec:'rim',work:'hammer',d:7,fix:1,out:'{n} built a ladder. From MY matchsticks.',foil:'{n} reached the top, met the spinning rail, and arrived back at the bottom.'},
  dig:{sec:'floor',work:'garden',d:8,fix:1,out:'{n} dug a tunnel. With a spoon.',foil:'{n} dug down, hit metal, and looked at the spoon for a long time.'},
  saw:{sec:'patch',work:'sweep',d:7,fix:1,out:'{n} cut a tiny door in the wall. It is quite well made.',foil:'{n} sawed for ages. The steel did not notice.'},
  bounce:{sec:'net',work:'bounce',d:5,needs:'tramp',out:'{n} left by trampoline. With a napkin for a parachute.',foil:'{n} bounced up, rang every bell on the way, and came down embarrassed.'}
};
D.security = [
  {id:'wall',n:'Taller Walls',t:'Stops climbing and standing on each other',cost:[50,110,190]},
  {id:'floor',n:'Metal Floor Plates',t:'Stops tunnels',cost:[45,100,180]},
  {id:'patch',n:'Steel Braces',t:'Stops sawing through the wall',cost:[45,100,180]},
  {id:'rim',n:'Spinning Rail',t:'Stops ladders',cost:[45,100,180]},
  {id:'net',n:'Bell Strings',t:'Stops trampoline launches',cost:[40,90,160]}
];
