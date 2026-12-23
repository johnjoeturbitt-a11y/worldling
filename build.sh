#!/bin/sh
# Joins the files in src/ into index.html, which is the whole game in one page.
cd "$(dirname "$0")/src" || exit 1
cat head.html 10-math.js 20-surface.js 30-gl.js 35-kit.js 38-near.js 40-shaders.js 45-close-shaders.js 46-grass.js 50-world.js 60-living.js 62-peoples.js 64-powers.js 65-physics.js 66-folk.js 67-crime.js 68-story.js 69-joy.js 70-render.js 72-close.js 80-sound.js 86-names.js 88-ui.js 90-game.js > ../index.html
