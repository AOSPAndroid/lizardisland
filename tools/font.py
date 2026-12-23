"""Build the web font from js/font.js: python tools/font.py  ->  js/fontdata.js"""
import base64, io, json, os, re
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(ROOT, 'js/font.js'), encoding='utf-8').read()
G = json.loads(re.search(r'RH\.GLYPHS = (\{.*?\n\});', src, re.S).group(1))
U = 100
def rect(pen, x0, y0, x1, y1):
    pen.moveTo((x0, y0)); pen.lineTo((x0, y1)); pen.lineTo((x1, y1)); pen.lineTo((x1, y0)); pen.closePath()
def glyph(rows):
    pen = TTGlyphPen(None); h = len(rows); w = len(rows[0])
    on = lambda r, c: 0 <= r < h and 0 <= c < w and rows[r][c] == '1'
    for r in range(h):                       # rows and columns both, so no seams show between pixels
        c = 0
        while c < w:
            if on(r, c):
                e = c
                while on(r, e): e += 1
                rect(pen, c * U, (6 - r) * U, e * U, (7 - r) * U); c = e
            else: c += 1
    for c in range(w):
        r = 0
        while r < h:
            if on(r, c):
                e = r
                while on(e, c): e += 1
                if e - r > 1: rect(pen, c * U, (7 - e) * U, (c + 1) * U, (7 - r) * U)
                r = e
            else: r += 1
    return pen.glyph(), (w + 1) * U
names, cmap, glyphs, adv = ['.notdef', 'space'], {32: 'space', 160: 'space'}, {}, {}
glyphs['.notdef'], adv['.notdef'] = glyph(['11111', '10001', '10001', '10001', '10001', '10001', '11111'])
glyphs['space'], adv['space'] = TTGlyphPen(None).glyph(), 300
for ch, s in G.items():
    n = 'u%04X' % ord(ch); names.append(n); cmap[ord(ch)] = n; glyphs[n], adv[n] = glyph(s.split('/'))
fb = FontBuilder(1000, isTTF=True)
fb.setupGlyphOrder(names); fb.setupCharacterMap(cmap); fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics({n: (adv[n], 0) for n in names})
fb.setupHorizontalHeader(ascent=800, descent=-200)
fb.setupNameTable({'familyName': 'Burrow', 'styleName': 'Regular'})
fb.setupOS2(sTypoAscender=800, sTypoDescender=-200, usWinAscent=800, usWinDescent=200, sxHeight=500, sCapHeight=700); fb.setupPost()
buf = io.BytesIO(); fb.font.flavor = 'woff'; fb.save(buf)
b = base64.b64encode(buf.getvalue()).decode()
open(os.path.join(ROOT, 'js/fontdata.js'), 'w', encoding='utf-8', newline='\n').write(
    "// Built by tools/font.py from js/font.js.\ndocument.head.appendChild(Object.assign(document.createElement('style'),{textContent:\"@font-face{font-family:Burrow;src:url(data:font/woff;base64," + b + ") format('woff')}\"}));\n")
print(len(names), 'glyphs', len(b), 'bytes')
