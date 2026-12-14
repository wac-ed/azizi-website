#!/usr/bin/env bash
# Copy source (Figma PNGs) to dist (WebP) rewriting image references
set -e
S=/home/claude/azizi; D=/home/claude/dist
for f in index.html ai.html project.html search.html; do sed 's/\.png"/.webp"/g' $S/$f > $D/$f; done
for f in styles.css ai.css project.css wishlist.css assistant.css search.css card.css; do sed 's/\.png)/.webp)/g' $S/$f > $D/$f; done
cp $S/popups.css $S/globe-seq.js $S/smooth.js $S/reveal.js $S/motion.js $S/motion.css $S/main.js $S/intro.js $S/scale.js $S/mnav.js $S/wishlist.js $S/assistant.js $D/
cp $S/assets/*.mp4 $D/assets/; mkdir -p $D/assets/globe; cp $S/assets/globe/*.webp $D/assets/globe/
cp $S/assets/icon-heart-*.svg $S/assets/sf-*.svg $S/assets/favicon* $S/assets/apple-touch-icon.png $S/assets/soc-*.svg $S/assets/contact-arrow.svg $S/assets/msf-*.svg $D/assets/
sed "s/\.png)/.webp)/g" $S/mobile.css > $D/mobile.css
for f in ai.js shared.js project.js search.js; do sed "s/\.png'/.webp'/g" $S/$f > $D/$f; done
grep -l "\.png" $D/*.html $D/*.css $D/*.js || echo "no png refs left"
