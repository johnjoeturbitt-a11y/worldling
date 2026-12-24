# Worldling

A god game for the browser. You grow a glowing ember into a living world by flinging rocks, comets and moons through simulated gravity. Then someone lights a fire on it, and you look after them, or you don't.

## Play

**[Play Worldling](https://johnjoeturbitt-a11y.github.io/worldling/)** in your phone or computer's browser.

You can also open `index.html` yourself. It is the whole game in one file, with no libraries to install. It needs WebGL2 (iOS 15 or later on an iPhone). The two typefaces come from Google Fonts, and the game falls back to system fonts when offline.

| Stage | What you do |
| --- | --- |
| Stone | Pull rocks back and fling them in to grow the ember |
| Sea | Fling comets until water covers half the world |
| Sky | Press and hold to raise volcanoes, which make the air |
| Warmth | Slide the world to a mild orbit |
| Moon | Fling a moon into orbit |
| Life | Tap land to scatter seeds |
| People | Someone lights the first fire, and asks what the world is called |

## Once there are people

- **Peoples** learn their way from the Stone Age to the Future Age. Each age waits on something the world can give them: hills to dig, metal from the sky, peace, forests, a cooler orbit.
- **Lean in** from orbit to street level in one zoom. Tap anyone to meet them. One family is followed from the first fire onward.
- **Bless** costs belief. A little comes by itself, and the rest you gather from the lights over towns that are doing well: rain, healing, ideas, shelter, signs, new peoples.
- **Wrath** is free, and remembered: lightning, storms, quakes, eruptions, waves, falling stars, plague. Survivors learn from it, and a people pushed too far will renounce you.
- **Crime** happens. Catch the thief, or line up three suspects and match the clue to somebody's trade. What they say proves nothing. Strike them down, turn them into a sheep, put them in the stocks, or forgive them. You can be wrong.
- **Catastrophes** warn you first. One tap shields the town, and another rebuilds it.
- **Neglect** wears towns out. They learn slowly, mend slowly, and are marked when they can't take much more. If the next call goes unanswered, the people leave for good. The last town in a world never empties, so a world can struggle but not end.
- **Pick people up** by pressing and holding, then put them down or throw them.
- **Prayers and questions** come to you as they live. Unanswered ones count too.
- **The ark** ends an age. Follow it, and the same people arrive on your next world.

There are twenty-five wonders to find, four suns, and five kinds of world to start from.

## Change it

Edit the files in `src/`, then run `./build.sh` to rebuild `index.html`. Don't edit `index.html` directly, because the next build replaces it.

| File | What is in it |
| --- | --- |
| `head.html` | Page, styles and on-screen text |
| `10-math.js` | Vectors, rotations and noise |
| `20-surface.js` | Terrain grid and sea level |
| `30-gl.js` | Graphics helpers and 3D shapes |
| `35-kit.js` | Buildings, people, animals and vehicles for each age |
| `38-near.js` | Shadows, haze and fine detail near the ground |
| `40-shaders.js` | How the planet looks from space |
| `45-close-shaders.js` | How everything looks from the ground |
| `46-grass.js` | Grass, flowers, pebbles and shadow drawing |
| `50-world.js` | Suns, climate, gravity, impacts and volcanoes |
| `60-living.js` | Trees, birds and whales |
| `62-peoples.js` | Peoples, towns, ages, feelings, war and trade |
| `64-powers.js` | Blessings, disasters and what they do |
| `65-physics.js` | What is solid, finding a way round it, falling and being thrown |
| `66-folk.js` | Individual people: jobs, thoughts, the family you follow |
| `67-crime.js` | Crimes, suspects and judgement |
| `68-story.js` | The storyteller: prayers, choices, events, the first fire and the ark |
| `69-joy.js` | Thank-you lights, parties, rebuilding and the warnings before a catastrophe |
| `70-render.js` | Camera and drawing |
| `72-close.js` | Leaning in: the ground camera and the towns |
| `80-sound.js` | Music and sound effects |
| `86-names.js` | What a world can't be called: slurs, sexual words and strong swearing, however they're disguised |
| `88-ui.js` | Cards, labels, news and the almanac |
| `90-game.js` | Stages, touch controls, menus and saving |

## How it should look

One storybook style everywhere, from space to a doorstep:

- Flat, bright colour in two or three tones, with a clean edge between them. No grain, grime or photographic texture.
- Detail is drawn in, not simulated: a few outlined stones, scalloped roof tiles, short curls on the sea.
- Shadows are soft and lean blue.
- People have big heads, dot eyes and round bodies, so a face reads from above.

Everything is built to one scale. A grown person is 1.7 m, a front door 2 m, a market stall 2.8 m, a car 1.5 m and a sheep 0.9 m. In `35-kit.js` a person is about .193 units tall and a door is .225.

The app icon is in `icons/` (`icon.svg` is the original drawing), and `manifest.webmanifest` tells phones how to install the game.

Saves live in the browser's local storage, on the device you play on.
