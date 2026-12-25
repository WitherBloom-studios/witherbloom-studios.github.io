# HUMANARIUM

You are an alien. You have a pet human. You know nothing about humans.

It starts in an empty cardboard box. Watch what it does, work out what it needs, find something around your house to give it, and slowly build it a proper home.

![Humanarium](cover.jpg)

**Play:** open `index.html` in any modern browser, on a phone or a computer. Nothing to install.

## How to play

- **Watch** your human when it does something. Watching earns zibs and fills in your Field Guide.
- When it acts strange, collect clues, then **Give** it what you think it wants.
- **Tap** your human to pet it. **Press and hold** to pick up humans or furniture.
- **Tap** an empty bowl or cup to refill it.
- **Sell** things: hold an object, drag it out onto the table in front, and a neighbor buys it.
- After the fourth room you can adopt a **friend** for your human.
- Once you have two pets they each get **missions**, and they start plotting **breakouts**. Catch them, tap **Fix** on the damage, and buy security in Habitat.
- Add rooms one at a time, then move up: Cardboard Box, Wooden Pen, Little House, Humanarium.

- Finish all nine rooms and the alien moves them to **the Wall**: forty empty rooms behind glass to unlock, look into, pull out onto the table, furnish, paint and rearrange.
- Fourteen humans to pick from. On the Wall, up to three can live in each room, each with their own missions.
- Every human has a habit only they do, a favorite thing, outfit, color and foods. Try dishes and clothes and watch their faces.
- Neighbors bring their own humans over to play, there is a daily Pet Human Show with ribbons, and winter brings a tree, presents and snow.
- Teach ten tricks with well-timed treats, and take them on leash walks through the kitchen, garden, couch and attic to find 24 treasures.
- They make friends and rivals, keep secret diaries about you, and there is a camera with a scrapbook. A third human can join after room six and a fourth after room eight.

Computer keys: `W` or `Space` watch, `G` give, `B` guide, `S` shop, `H` habitat. Drag to look around, scroll to zoom.

The game saves by itself in your browser.

## Files

- `js/data.js`: every need, clue, item, room, price and habit. The easiest place to add your own.
- `js/models.js`: item models. `js/human.js`: humans and their animations.
- `js/world.js`: the alien, the room and the habitats. `js/wall.js`: the Wall. `js/life.js`: habits, tastes, the menu and the wardrobe. `js/fun.js`: winter, visitors and the show. `js/vet.js`: the vet. `js/out.js`: tricks and walks. `js/beds.js`: beds for two. `js/bonds.js`: family, friendships and diaries. `js/photo.js`: the camera. `js/game.js`: the game itself.

A Witherbloom Studios game. Concept inspired by the "pet human" animations of @papermoonclips. All characters, art, sound and writing here are original. 3D drawing uses [three.js](https://threejs.org) (MIT license, see `js/three-LICENSE.txt`).

## Newest additions

- Turn furniture: tap or move an item, then press **Turn** (or **R** on a keyboard, or tap a second finger while holding it).
- When something new arrives, every human comes to look and reacts in its own way.
- Pet shop: twelve tiny animals, bought for a specific human. Each human loves, likes and dislikes different ones.
- Items can sit flush against every wall.
- Visitors stand beside you, click their own rooms onto yours, and every other visit bring an amusement park with working rides.
- The alien watches everyone and has 18 idle habits.
- Scenes between two humans are acted out together, and messages only appear while they are happening.
- Every human plots escapes: alone, together, with a distraction, or with a decoy present.
- The need bars show the family average and name whoever needs something most.
- Rooms on the Wall can be labeled (bedroom, kitchen, restroom and more) and limited to certain humans: two to a bedroom, up to fourteen elsewhere.
- Humans travel between rooms through the tube. A room only ever holds the humans who are really in it.
- Fixed the flicker around the bottom edge of a room when it is pulled out onto the table.
- Controller support: left stick moves the alien's hand, A presses and holds, plus shortcuts and a bigger layout on TVs. The list of buttons is in the menu.
- Any human's "watch with" mission now counts with any other human, and pair scenes happen much more often while a mission needs one.
- Settings page: separate music and sound volume, bigger text, picture quality for slower phones.
- Three saved games, each with a backup file that can be moved to another device.
- A short opening where the crate arrives, then one gentle hint at a time.
- Music for each moment: day, summer, rain, winter, night, escapes, visitors, the amusement park, walks, shows, the Wall and the opening. Tunes fade into each other.
- All fourteen humans have their own voice, plus laughs, yawns, snores and humming.
- Weather and four seasons outside the window, 23 human reactions to find, and a button to look outside. The season can also be chosen in Settings.
- Smoother changes of scene, and a celebration for new rooms, new humans and friendships.
- Days out for the whole family: a beach, a picnic and a night at a campsite, each with three things to do and a group photo for the scrapbook.
- Four room themes for the Wall (space, jungle, candy, haunted) with 20 new things. A finished set wakes the room up.
- A trophy shelf on the table with 28 trophies. Old saves get credit for what they already did.
- An ending when all 40 rooms are open, with credits. The game carries on afterwards.

### A tidier screen
- **The shop has a shopkeeper.** Auntie Plum has something to say about whatever you look at. Tabs for Needs, Fun, Decor, Beds, Pets, Themes and your box, and one thing on sale each day.
- **One small strip** on the main screen. Six little circles show the needs, with a face on whoever needs it most. Hold one for details, or tap the arrow to open everything.
- **The Habitat menu is pictures now**, and the guide is a real notebook: tabs, pages you flip, and a drawing for every habit you have seen.
- **Menus go dark at night.** Settings can keep them always dark or always light.

### The cloud jar
- Before the Wall, the alien keeps a **jar of clouds**. It carries the jar to the table, twists off the lid, and the clouds climb out and hang high above the habitat: snow, a small sun, leaves or petals.
- Each kind gets a short scene the first time (tap or press to skip). Later the alien does it in the background. **Habitat > Cloud jar** opens it whenever you like, or puts the clouds away.
- Once everyone lives in the Wall there is no indoor weather, only the weather outside the window.

### Through their eyes
- **A new mode in the pause menu**, open once day 3 is finished. Leaving it brings you back to the same moment in your game. The alien puts on the Tri-Scope and looks out through a human's own eyes. You cannot steer. You only see what they see.
- **Any of the fourteen humans.** Each has four secrets to spot: a drawing hung where the alien cannot see it, a hidden snack, a whispered plan and what it really thinks of you.
- **Eight things the alien does** that look very different from down there. Some only happen at night.
- When a ring appears, tap it (or press `Space`) to note what you saw. `N` skips to night or morning, `Esc` leaves.
- **Comfort** has three settings for how much the view moves. Steady is the default.
- Everything spotted goes in the Field Guide, under Eyes. The mode runs on a copy of the home, so nothing else in the save changes.
- Files: `js/peek.js`, `js/peekdata.js` (all the words and drawings) and `peek.css`.

### The title screen
- A lit-up glass home at night with the alien peering in. Your own humans are inside if you have a save.
- The name is built from big 3D letters, and the "I" is a living human. Tap a letter and it plays a note. Tap a human and it reacts.
- The season outside the window is the real one. Files: `js/title.js`.
