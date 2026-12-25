/* HUMANARIUM: what they think, draw, hide and plan when they believe nobody can see. {big} is whatever that human calls the alien */
'use strict';
/* tr: what they really think of you. day, night: passing thoughts. dr: the secret drawing. sn: [dish, where it came from]. pl: the plan, whispered back and forth, them first */
D.peek = {
  juniper: {
    tr: 'I could take that lock apart in nine seconds. I keep not doing it. {big} looks so pleased when I am here.',
    day: ['Three eyes. So what is the middle one FOR?', 'This wall is glue and hope. I respect it.', 'If I had one more spring I could build anything.', 'It is taking notes on me. I am taking notes on it.', 'That finger has two joints. I have drawn a diagram.'],
    night: ['It never blinks all three at once. I have checked.', 'Something is ticking. It might be me.'],
    dr: 'The alien, drawn as a machine. There is a crank on the side marked HUGS.', sn: ['cookies', 'Two cookies, wrapped in a blueprint.'],
    pl: ['The hinge is loose. I loosened it.', 'So we leave tonight?', 'After breakfast. I am not a monster.']
  },
  otis: {
    tr: '{big} has never once forgotten breakfast. I would follow that hand into the sea.',
    day: ['Is that hand holding food? It is not. Why is it not.', 'I can smell a biscuit. North. Forty steps.', 'My hood is full. My heart is also full.', 'I waved. It gave me a cube. We understand each other.', 'The big mug smells of soup and secrets.'],
    night: ['I heard a wrapper. Nobody else heard it. I heard it.', 'If it eats me I hope I am delicious.'],
    dr: 'The alien with a plate for a face. Every eye is a fried egg.', sn: ['burger', 'Half a burger. He is saving it. He is failing.'],
    pl: ['The cookie plate is right there. RIGHT there.', 'And then we run?', 'And then we have a cookie. I stopped planning after that.']
  },
  mabel: {
    tr: 'I have complained about {big} every single day. If it stopped coming I would have nothing to do. And I would miss it. Do not write that down.',
    day: ['It is staring again. In my day we knocked.', 'That jumper is badly knitted. I could fix it.', 'Who dusts this place? Nobody. That is who.', 'Oh, it smiled. How very forward.', 'It means well. So does a flood.'],
    night: ['I am not scared. I am AWAKE. There is a difference.', 'Close the curtains, you great lump.'],
    dr: 'The alien in a cardigan that finally fits. Every button is done up.', sn: ['toast', 'One slice of toast in a handkerchief. For emergencies.'],
    pl: ['I have written to the manager.', 'We have a manager?', 'We will when they get my letter.']
  },
  kit: {
    tr: 'Everybody sleeps, and {big} stays up with me. It thinks I do not know. Two night owls, one of them the size of a house.',
    day: ['Too bright. Everything is too bright. Who invented noon.', 'I counted its spots. It has one more than yesterday.', 'I am not tired. I am loading.', 'The shadow under the lamp is a door. Probably.', 'Smile at it. It smiles back late. Always late.'],
    night: ['There it is. Same time every night.', 'If I do not move, does it think I am furniture?'],
    dr: 'Only the eyes, on a page colored completely black. There are more than three.', sn: ['popcorn', 'Midnight popcorn. Still slightly warm.'],
    pl: ['It dozes at the darkest bit. I timed it.', 'How long do we get?', 'Four minutes. Or it is pretending.']
  },
  rosa: {
    tr: 'My fern grows toward {big}, not toward the window. Ferns are never wrong about people.',
    day: ['Its ears turn toward the light. Like leaves.', 'The plants are gossiping about it again.', 'You could plant a whole meadow on that head.', 'It waters everything too much. It waters with love.', 'Somewhere under all that wool it is quite shy.'],
    night: ['The garden sleeps with one eye open. So does it.', 'Shh. The petals heard something.'],
    dr: 'The alien as a tree. Tiny humans are having a picnic in the branches.', sn: ['fruit', 'An apple under a leaf, with a thank-you note to the apple.'],
    pl: ['There is a garden out there. I can smell it.', 'We would never get back in.', 'I would leave a trail of seeds.']
  },
  bruno: {
    tr: '{big} ate the crust I threw away and it nearly cried. Nobody has ever loved my cooking like that.',
    day: ['Orange cubes. Again. Where is the SALT.', 'With hands like that you could knead for a city.', 'It hums while I cook. Off key. I allow it.', 'One day I will feed it soup. In a bathtub.', 'It sniffs everything. Good. A chef must sniff.'],
    night: ['Is it hungry? What does it eat? Why did I ask.', 'I left the stove on. No. That glow is not the stove.'],
    dr: 'A recipe card. One alien, whole, for cuddling. Do not cook.', sn: ['cheese', 'A very serious cheese, aging in secret.'],
    pl: ['First we take the big spoon.', 'To dig our way out?', 'To STIR. Then, yes, we dig.']
  },
  zuri: {
    tr: 'When I dance, {big} sways. It has no rhythm at all. It is my favorite audience in any galaxy.',
    day: ['Its heartbeat is a four-count. Slow. Good for a waltz.', 'Those ears have moves. The rest needs work.', 'Sit still? My feet voted no.', 'It clapped! Late, but it clapped.', 'This floor has terrible bounce. I forgive it.'],
    night: ['No music. Only breathing. Very BIG breathing.', 'Even the shadows are keeping time.'],
    dr: 'The alien on tiptoe, wearing a tutu the size of a tent.', sn: ['icecream', 'Ice cream. Mostly a puddle. Still hers.'],
    pl: ['On the chorus we jump the wall.', 'What if it sees us?', 'Then we bow. Always finish with a bow.']
  },
  hank: {
    tr: 'I have slept in many places. This is the first one where something kept watch. Thank you, {big}. Good night.',
    day: ['Is it bedtime? It is always nearly bedtime.', 'That hand looks soft. That hand looks like a mattress.', 'I blinked and it was Tuesday.', 'It whispers when I nap. It has the manners of a duvet.', 'Five more minutes. Of everything.'],
    night: ['Oh. You are still up. Fine. Your turn, then.', 'The big eyes are out. Must be late.'],
    dr: 'The alien, asleep, with a very small Hank asleep on its nose.', sn: ['pancakes', 'A pancake. Also being used as a pillow.'],
    pl: ['We go at dawn.', 'You have never seen dawn.', 'That is why it is a perfect plan.']
  },
  priya: {
    tr: 'I spent years looking up for somebody. Then {big} looked down. It worked, that is all. It just worked backwards.',
    day: ['Two moons and one alien. My notebook is nearly full.', 'It has freckles like a star map. I named the left one.', 'That small blue dot is home. I wave on Thursdays.', 'If I tilt my head, its lamp is a comet.', 'Hello up there. Yes, you. Hello.'],
    night: ['Three new stars, very low in the sky. Oh. Those are not stars.', 'Do not move. The big ones startle easily.'],
    dr: 'A star map. If you join the dots, it is the alien, waving.', sn: ['cake', 'Moon cake. She means it is cake shaped like a moon.'],
    pl: ['We build a ship out of the box.', 'To go home?', 'To visit. And then to come back for dinner.']
  },
  finn: {
    tr: 'I put a button in its slipper. {big} kept it. It is on a shelf. With a little LABEL. How am I supposed to prank that?',
    day: ['It has not found the thing in the mug yet. Excellent.', 'Act natural. No. More natural than that.', 'Three eyes and it still missed me doing that.', 'I blamed the snail. The snail took it well.', 'If I hide long enough it lifts the furniture. Best game ever.'],
    night: ['I was going to jump out and scare it. It got there first.', 'Is that a shadow or is that a FACE.'],
    dr: 'The alien with a curly mustache. A second drawing is titled "how to add one for real".', sn: ['pickle', 'One pickle. Lightly booby-trapped.'],
    pl: ['I swap the sugar for salt. Chaos. We walk out.', 'That is not an escape plan.', 'No, but you are smiling.']
  },
  luna: {
    tr: 'I have run out of purple four times. {big} keeps leaving more by the wall and pretending it does not know how it got there.',
    day: ['Lavender, with a bit of storm. That is its color.', 'Hold still. You moved. You breathed. Start again.', 'It tilts its head when it is confused. Lovely line.', 'The light on that ear! Nobody speak to me.', 'I paint it kinder than it looks. Then I look again. No, I do not.'],
    night: ['Black, black, black, and then three small wet lights.', 'I would paint this, if my hand would stop shaking.'],
    dr: 'A real portrait. It is very good. In the corner it says "my friend, too big for the page".', sn: ['cookies', 'A cookie with a bite out of it, signed and dated.'],
    pl: ['We paint a door on the wall.', 'A painted door does not open.', 'You have clearly never seen my work.']
  },
  dex: {
    tr: 'I jump off high things because {big} always catches me. Every time. I have never told it that is the whole trick.',
    day: ['Could I jump that? I could jump that.', 'Its shoulder. That is the summit. One day.', 'Nobody clapped. I am going again.', 'The lamp is a ramp if you believe in yourself.', 'My knee made a noise. Cool noise.'],
    night: ['I am brave. I am brave. What was that. I am brave.', 'It is leaning over. Long way up. Long way DOWN.'],
    dr: 'The alien with ski runs down both sides of its head, and a lift.', sn: ['taco', 'A taco strapped to a tiny parachute.'],
    pl: ['We go off the table on a napkin.', 'How far down is the floor?', 'Nobody has ever come back to say.']
  },
  opal: {
    tr: 'I tell everyone I am a duchess. {big} bowed to me once, very low, and it has never asked for proof.',
    day: ['One does not wave. One receives waving.', 'My footman is enormous today.', 'This throne room has a toilet in it. We cope.', 'It brought me a cube on one finger. Such service.', 'I shall give it a medal. Something large.'],
    night: ['A lady does not scream. A lady notes it in her diary.', 'Who goes there? Oh. The entire horizon.'],
    dr: 'A royal portrait of the alien wearing the crown. She has written "just this once".', sn: ['cake', 'A slice of cake under a doily, guarded by a spoon.'],
    pl: ['We shall require a carriage.', 'We have a shoe.', 'Then we shall require the shoe.']
  },
  wes: {
    tr: 'It lifts me up and I put my arms out. Everyone thinks I am pretending to fly. With {big}, I am flying.',
    day: ['City is quiet. Too quiet. There is no city.', 'Even a hero needs a very large sidekick.', 'Today I will lift that bed. Tomorrow. Tomorrow I will.', 'It looked at me. It KNOWS my secret identity.', 'Cape is itchy. Justice is itchy.'],
    night: ['Fear not, citizens. I am only under the blanket for tactics.', 'It is on our side. It is on our side. It is on our side.'],
    dr: 'The alien in a cape and a mask with three holes. Underneath: "MY PARTNER".', sn: ['eggs', 'A fried egg he calls "the power source".'],
    pl: ['I hold the wall up. You all run.', 'And who saves you?', 'I had honestly hoped you would ask that.']
  }
};
/* things the alien does that look very different from down there */
D.peekM = {
  eyes: ['Eyes over the wall', 'I was only checking that it was asleep. From in there it looks like THAT?', 1],
  gone: ['Gone, and then not gone', 'I bent down to find my slipper. It thought I had left. Then I came back up. Slowly. Oh dear.', 0],
  close: ['Too close', 'I leaned in to say good morning. My face is a wall. My face is weather.', 0],
  pat: ['The hand comes down', 'One gentle pat. The sky fell on it, gently.', 0],
  tap: ['Tap, tap, tap', 'I tap to say hello. The whole world shakes. Hello.', 0],
  drop: ['Dinner from the sky', 'I drop in a snack. It lands like a piano.', 0],
  wave: ['It waved at me', 'I wave with my whole arm. There is wind.', 0],
  hum: ['The lullaby', 'I hum so it will sleep. It lay there with its eyes wide open, listening.', 1]
};
/* who gets to be whispered to, when the chosen human lives alone */
D.peekPal = { juniper: 'otis', otis: 'rosa', mabel: 'hank', kit: 'juniper', rosa: 'luna', bruno: 'otis', zuri: 'dex', hank: 'mabel', priya: 'kit', finn: 'wes', luna: 'rosa', dex: 'finn', opal: 'mabel', wes: 'zuri' };

/* ---- crayon on the back of the wall ---- */
const Crayon = {
  c: {},
  get(id) { // one canvas each, drawn once
    if (this.c[id]) return this.c[id]; const c = document.createElement('canvas'); c.width = 256; c.height = 224; const x = c.getContext('2d'); let sd = id.length * 77 + id.charCodeAt(0) * 13; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, j = k => (R() - .5) * k;
    x.fillStyle = id === 'kit' ? '#26242f' : '#fbf5e2'; x.fillRect(0, 0, 256, 224); x.lineCap = x.lineJoin = 'round';
    const L = (p, k = '#3a3650', w = 4) => { x.strokeStyle = k; for (let n = 0; n < 2; n++) { x.lineWidth = w * (n ? .55 : 1); x.globalAlpha = n ? .5 : .9; x.beginPath(); p.forEach((q, i) => { const a = q[0] + j(2.4), b = q[1] + j(2.4); i ? x.lineTo(a, b) : x.moveTo(a, b); }); x.stroke(); } x.globalAlpha = 1; },
      O = (a, b, r, s = r, k, w) => L(Array.from({ length: 22 }, (_, i) => [a + Math.cos(i / 20 * 6.283) * r, b + Math.sin(i / 20 * 6.283) * s]), k, w),
      F = (a, b, r, s, k) => { x.save(); x.beginPath(); x.ellipse(a, b, r, s, 0, 0, 7); x.clip(); for (let i = -r - s; i < r + s; i += 5) L([[a + i - s, b + s], [a + i + s, b - s]], k, 4); x.restore(); },
      T1 = (t, a, b, s = 15, k = '#c9573f') => { x.fillStyle = k; x.font = `800 ${s}px ui-rounded, Nunito, system-ui, sans-serif`; x.textAlign = 'center'; x.save(); x.translate(a, b); x.rotate(j(.06)); x.fillText(t, 0, 0); x.restore(); },
      eye = (a, b, r = 7) => { x.fillStyle = '#28283c'; x.beginPath(); x.ellipse(a, b, r, r * 1.3, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(a - r * .3, b - r * .5, r * .3, 0, 7); x.fill(); },
      al = (a, b, k = 1, eyes = 1) => { F(a, b, 52 * k, 34 * k, '#a9b4e6'); O(a, b, 52 * k, 34 * k, '#6a76b8'); [-1, 1].forEach(s => { O(a + s * 66 * k, b + 2 * k, 17 * k, 9 * k, '#6a76b8'); }); L([[a, b - 34 * k], [a + 4 * k, b - 52 * k]], '#6a76b8'); F(a + 5 * k, b - 57 * k, 6 * k, 6 * k, '#f2c35a'); if (eyes) { eye(a - 22 * k, b - 2 * k, 6 * k); eye(a, b - 10 * k, 6 * k); eye(a + 22 * k, b - 2 * k, 6 * k); } L([[a - 12 * k, b + 14 * k], [a, b + 19 * k], [a + 12 * k, b + 14 * k]]); },
      man = (a, b, k = 1, c = '#c9573f') => { O(a, b, 7 * k, 7 * k, c, 3); L([[a, b + 7 * k], [a, b + 24 * k]], c, 3); L([[a - 10 * k, b + 11 * k], [a, b + 14 * k], [a + 10 * k, b + 10 * k]], c, 3); L([[a - 7 * k, b + 36 * k], [a, b + 24 * k], [a + 7 * k, b + 36 * k]], c, 3); };
    ({
      juniper() { al(118, 96); L([[70, 130], [70, 186], [166, 186], [166, 130]]); O(96, 160, 12); O(130, 162, 9); O(130, 162, 3); L([[166, 158], [200, 158], [200, 138]], '#c9573f', 6); F(200, 132, 7, 7, '#c9573f'); T1('HUGS', 212, 180, 18); },
      otis() { O(128, 104, 88, 72, '#7fb0b5'); O(128, 104, 66, 53, '#7fb0b5', 3); [[96, 100], [128, 80], [160, 100]].forEach(p => { O(p[0], p[1], 19, 15, '#b9b3a4', 3); F(p[0], p[1], 8, 7, '#f2a93a'); }); L([[104, 132], [128, 142], [152, 132]]); L([[18, 60], [18, 170]], '#8d99a0'); L([[238, 60], [238, 170]], '#8d99a0'); T1('yum', 128, 204, 22); },
      mabel() { al(128, 74); L([[76, 110], [54, 204], [202, 204], [180, 110]], '#86608a', 6); for (let i = 0; i < 9; i++) L([[78 - i * 2, 122 + i * 9], [178 + i * 2, 122 + i * 9]], '#b48fbd', 3); [130, 152, 174, 194].forEach(y => F(128, y, 5, 5, '#f2c35a')); },
      kit() { [[74, 90], [128, 70], [182, 90], [40, 160], [214, 158], [110, 168], [160, 190], [24, 60]].forEach((p, i) => { const r = i < 3 ? 17 : 6; x.fillStyle = '#f3e9b8'; x.beginPath(); x.ellipse(p[0], p[1], r * 1.2, r, 0, 0, 7); x.fill(); x.fillStyle = '#26242f'; x.beginPath(); x.ellipse(p[0], p[1], r * .4, r * .7, 0, 0, 7); x.fill(); }); man(128, 176, .6, '#8a86a8'); },
      rosa() { L([[112, 214], [116, 130]], '#8a5c3c', 9); L([[144, 214], [140, 130]], '#8a5c3c', 9); F(128, 84, 92, 52, '#8fbf7f'); O(128, 84, 92, 52, '#4f8a5a'); eye(100, 92); eye(128, 82); eye(156, 92); L([[116, 108], [128, 113], [140, 108]]); man(66, 40, .6); man(190, 40, .6, '#86608a'); for (let i = 0; i < 9; i++) F(20 + i * 27, 210 + j(8), 5, 5, i % 2 ? '#e9a6b8' : '#f2c35a'); },
      bruno() { L([[16, 40], [240, 40]], '#c9573f', 3); T1('RECIPE', 128, 30, 20); al(76, 104, .75); [64, 86, 108, 130].forEach((y, i) => L([[156, y], [156 + 74 - i * 9, y]], '#8a8494', 3)); O(76, 178, 42, 14, '#3a3650'); L([[118, 176], [150, 170]], '#3a3650', 7); L([[36, 166], [116, 190]], '#c9573f', 5); L([[116, 166], [36, 190]], '#c9573f', 5); T1('do NOT cook', 196, 192, 15); },
      zuri() { al(128, 62, .85); L([[128, 92], [128, 128]], '#6a76b8', 6); for (let i = 0; i < 15; i++) L([[128, 122], [28 + i * 14.3, 158 + (i % 2) * 9]], '#e9a6b8', 4); L([[114, 150], [122, 212]], '#6a76b8', 5); L([[142, 150], [186, 186]], '#6a76b8', 5); L([[128, 104], [70, 86], [52, 50]], '#6a76b8', 5); L([[128, 104], [186, 86], [204, 50]], '#6a76b8', 5); },
      hank() { al(128, 130, 1.25, 0); [[92, 124], [128, 112], [164, 124]].forEach(p => L([[p[0] - 10, p[1]], [p[0], p[1] + 5], [p[0] + 10, p[1]]])); L([[104, 88], [122, 82], [146, 84]], '#c9573f', 5); O(98, 86, 8, 8, '#c9573f', 3); T1('z', 182, 66, 22, '#5c6bb0'); T1('z', 202, 46, 30, '#5c6bb0'); T1('Z', 226, 26, 38, '#5c6bb0'); },
      priya() { x.fillStyle = '#2c3560'; x.fillRect(8, 8, 240, 208); const P = [[70, 110], [88, 78], [128, 62], [168, 78], [186, 110], [168, 140], [128, 152], [88, 140]]; L([...P, P[0]], '#8fa3d1', 2); L([[186, 110], [218, 70], [208, 40]], '#8fa3d1', 2); [...P, [104, 108], [128, 98], [152, 108], [218, 70], [208, 40], [30, 40], [44, 186], [226, 190], [30, 130]].forEach(p => F(p[0], p[1], 5, 5, '#f6e3a0')); },
      finn() { al(128, 96, 1.15); L([[128, 116], [108, 124], [84, 118], [74, 104], [82, 98]], '#3a2c28', 7); L([[128, 116], [148, 124], [172, 118], [182, 104], [174, 98]], '#3a2c28', 7); L([[60, 190], [196, 190]], '#8a8494', 3); T1('HOW TO', 128, 182, 18); T1('ha', 34, 40, 20, '#5b9c6e'); T1('ha', 220, 52, 26, '#5b9c6e'); },
      luna() { [['#c3a9dc', 0], ['#a9b4e6', 12], ['#8c98d4', 26]].forEach(q => F(128 + q[1] * .4, 100 + q[1] * .3, 84 - q[1], 56 - q[1] * .7, q[0])); [-1, 1].forEach(s => { F(128 + s * 98, 104, 24, 12, '#a9b4e6'); }); eye(96, 98, 10); eye(128, 84, 10); eye(160, 98, 10); L([[108, 126], [128, 134], [148, 126]], '#28283c', 4); F(82, 118, 9, 5, '#e9a6b8'); F(174, 118, 9, 5, '#e9a6b8'); T1('my friend', 196, 206, 14, '#6d6a73'); },
      dex() { al(128, 112, 1.3); [[-1, '#c9573f'], [1, '#2f7175']].forEach(([s, k]) => L([[128 + s * 8, 72], [128 + s * 30, 90], [128 + s * 26, 108], [128 + s * 58, 122], [128 + s * 54, 146]], k, 3)); L([[10, 200], [128, 40]], '#3a3650', 2); [[40, 166], [84, 108]].forEach(p => O(p[0], p[1], 6, 6, '#3a3650', 3)); man(196, 116, .55); T1('EASY', 40, 40, 14, '#5b9c6e'); T1('EXPERT', 212, 30, 14); },
      opal() { al(128, 126, 1.1); L([[92, 86], [84, 42], [108, 64], [128, 32], [148, 64], [172, 42], [164, 86], [92, 86]], '#d8a02e', 5); [[84, 40], [128, 30], [172, 40]].forEach(p => F(p[0], p[1], 5, 5, '#c9573f')); L([[12, 12], [244, 12], [244, 212], [12, 212], [12, 12]], '#d8a02e', 7); T1('just this once', 128, 200, 15, '#86608a'); },
      wes() { al(128, 78); L([[78, 74], [100, 60], [128, 54], [156, 60], [178, 74], [156, 86], [128, 80], [100, 86], [78, 74]], '#c9573f', 5); L([[92, 108], [48, 200], [128, 180], [208, 200], [164, 108]], '#c9573f', 6); T1('MY PARTNER', 128, 212, 17, '#2f7175'); man(226, 128, .8, '#2f7175'); }
    })[id](); return this.c[id] = c;
  },
  url: id => Crayon.get(id).toDataURL()
};
