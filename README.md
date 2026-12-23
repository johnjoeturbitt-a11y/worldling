# Worldling

A peaceful planet-building game for the browser. You grow a glowing ember into a living world in seven stages, by flinging rocks, comets and moons through simulated gravity.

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
| Hearths | Light seven villages |

After the ending there are ten wonders to find and three more suns to build under.

## Change it

Edit the files in `src/`, then run `./build.sh` to rebuild `index.html`. Don't edit `index.html` directly, because the next build replaces it.

| File | What is in it |
| --- | --- |
| `head.html` | Page, styles and on-screen text |
| `10-math.js` | Vectors, rotations and noise |
| `20-surface.js` | Terrain grid and sea level |
| `30-gl.js` | Graphics helpers and 3D shapes |
| `40-shaders.js` | How everything looks |
| `50-world.js` | Suns, climate, gravity, impacts and volcanoes |
| `60-living.js` | Trees, villages, birds and whales |
| `70-render.js` | Camera and drawing |
| `80-sound.js` | Music and sound effects |
| `90-game.js` | Stages, touch controls, menus and saving |

The app icon is in `icons/` (`icon.svg` is the original drawing), and `manifest.webmanifest` tells phones how to install the game.

Saves live in the browser's local storage, on the device you play on.
