# The same signs without anything inside them, so that they can be filled with a colour under their outline.
import sys
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.basePen import BasePen
source, signs, out = sys.argv[1:4]
f = TTFont(source)
class Poly(BasePen):
    def __init__(s, g): super().__init__(g); s.p = []
    def _moveTo(s, a): s.p.append(a)
    def _lineTo(s, a): s.p.append(a)
    def _curveToOne(s, a, b, c): s.p += [a, b, c]
def inside(pt, poly):
    x, y = pt; r = False
    for (x1, y1), (x2, y2) in zip(poly, poly[1:] + poly[:1]):
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: r = not r
    return r
gs = f.getGlyphSet(); cmap = f.getBestCmap(); new = {}
for c in map(ord, signs):
    n = cmap[c]; rec = DecomposingRecordingPen(gs); gs[n].draw(rec)
    parts = [[]]
    for op in rec.value:
        parts[-1].append(op)
        if op[0] in ("closePath", "endPath"): parts.append([])
    parts = [p for p in parts if p]; polys = []
    for p in parts:
        pen = Poly(gs)
        for o, a in p: getattr(pen, o)(*a)
        polys.append(pen.p)
    pen = TTGlyphPen(None); kept = 0
    for i, p in enumerate(parts):
        if not any(j != i and sum(inside(q, polys[j]) for q in polys[i]) > .9 * len(polys[i]) for j in range(len(parts))):
            kept += 1
            for o, a in p: getattr(pen, o)(*a)
    new[n] = pen.glyph(); print(chr(c), len(parts), kept)
for n, g in new.items(): f["glyf"][n] = g
o = subset.Options(); o.layout_features = []; o.hinting = False; o.drop_tables += ["GSUB", "GPOS"]
s = subset.Subsetter(o); s.populate(unicodes=set(map(ord, signs))); s.subset(f)
f.flavor = "woff2"; f.save(out)
