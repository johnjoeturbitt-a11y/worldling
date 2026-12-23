#!/bin/sh
# Joins the files in src/ into index.html, which is the whole game in one page.
cd "$(dirname "$0")/src" || exit 1
cat head.html 10-math.js 20-surface.js 30-gl.js 40-shaders.js 50-world.js 60-living.js 70-render.js 80-sound.js 90-game.js > ../index.html
