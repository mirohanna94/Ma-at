# Signs of the palace

The names of the rooms of the palace are carved in hieroglyphs and in English (`sign` in `src/text/palace.js`, drawn by
`src/art/room-signs.js`). The lines come from `src/page/fonts/hieroglyphs.woff2`, and the paint inside them from
`hieroglyphs-solid.woff2`, which has the same signs without the lines inside. After choosing a new sign, make that font again with all of the signs:

```
pip install fonttools brotli
python solid.py NotoSansEgyptianHieroglyphs_400Regular.ttf "<all the signs>" ../../src/page/fonts/hieroglyphs-solid.woff2
```

The font is Noto Sans Egyptian Hieroglyphs (`@expo-google-fonts/noto-sans-egyptian-hieroglyphs` on npm), under the licence in
`tools/scroll/hieroglyphs-font-license.txt`. The new signs must be in both fonts.
