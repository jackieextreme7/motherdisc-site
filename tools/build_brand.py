"""Generates the MOTHERDISC logo set as real vector outlines (no live fonts).
Output: brand/svg/*.svg. Then `node tools/render_brand.mjs` makes PNGs.
Fonts (SIL OFL): Archivo Black, IBM Plex Mono."""
import os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "brand", "svg")
os.makedirs(OUT, exist_ok=True)

CARBON, IVORY, COBALT, SILVER, COBALT_LT = "#191B24", "#E7E6DE", "#354CB0", "#B9BFC8", "#7F93EE"

def font(name): return TTFont(os.path.join(HERE, "fonts", name))
BLACK, MONO = font("ArchivoBlack.woff"), font("PlexMono400.woff")

def text_path(f, text, size, tracking=0.0):
    """Returns (svg path d, width) for text laid out from x=0 on baseline y=0, y down."""
    upm = f["head"].unitsPerEm
    s = size / upm
    gs, cmap, hmtx = f.getGlyphSet(), f.getBestCmap(), f["hmtx"]
    pen = SVGPathPen(gs)
    x = 0.0
    for i, ch in enumerate(text):
        g = cmap[ord(ch)]
        tp = TransformPen(pen, (s, 0, 0, -s, x, 0))
        gs[g].draw(tp)
        x += hmtx[g][0] * s + (tracking if i < len(text) - 1 else 0)
    return pen.getCommands(), x

def natural_width(f, text, size):
    return text_path(f, text, size)[1]

WORD_SIZE = 100
word_d, WORD_W = text_path(BLACK, "MOTHERDISC", WORD_SIZE, tracking=-1.5)
# INTERACTIVE spans exactly the wordmark's width.
SUB_SIZE = 25
n = len("INTERACTIVE")
nat = natural_width(MONO, "INTERACTIVE", SUB_SIZE)
sub_track = (WORD_W - nat) / (n - 1)
sub_d, SUB_W = text_path(MONO, "INTERACTIVE", SUB_SIZE, tracking=sub_track)
CAP = BLACK["OS/2"].sCapHeight * WORD_SIZE / BLACK["head"].unitsPerEm      # cap height of wordmark
SUB_CAP = MONO["OS/2"].sCapHeight * SUB_SIZE / MONO["head"].unitsPerEm

def symbol(cx, cy, r, disc, ring, hole, uid):
    """The disc-and-orbit symbol. `disc` fills the disc, `ring` the orbit,
    `hole` is the hub hole (None = transparent cut-out)."""
    k = r / 100.0
    rx, ry, rot, sw = 142 * k, 40 * k, -24, 11 * k
    gap = 9 * k
    rid = f"m{uid}"
    # front arc = lower half of the orbit ellipse, back arc = upper half
    back = f'<path d="M {-rx:.2f} 0 A {rx:.2f} {ry:.2f} 0 0 1 {rx:.2f} 0" fill="none" stroke="{ring}" stroke-width="{sw:.2f}" stroke-linecap="butt"/>'
    front = f'<path d="M {-rx:.2f} 0 A {rx:.2f} {ry:.2f} 0 0 0 {rx:.2f} 0" fill="none" stroke="{ring}" stroke-width="{sw:.2f}" stroke-linecap="butt"/>'
    halo = f'<path d="M {-rx:.2f} 0 A {rx:.2f} {ry:.2f} 0 0 0 {rx:.2f} 0" fill="none" stroke="#000" stroke-width="{sw + 2 * gap:.2f}" stroke-linecap="butt"/>'
    # the orbit tilts; masks work in the same rotated space as the arcs
    hub_r, hub_in = 24 * k, 9.5 * k
    # engraved data tracks: broken rings cut out of the disc, like the sheen on optical media
    def groove(gr, a0, a1):
        import math
        x0, y0 = gr * k * math.cos(math.radians(a0)), gr * k * math.sin(math.radians(a0))
        x1, y1 = gr * k * math.cos(math.radians(a1)), gr * k * math.sin(math.radians(a1))
        large = 1 if (a1 - a0) % 360 > 180 else 0
        return f'<path d="M {x0:.2f} {y0:.2f} A {gr*k:.2f} {gr*k:.2f} 0 {large} 1 {x1:.2f} {y1:.2f}" fill="none" stroke="#000" stroke-width="{3.2*k:.2f}" stroke-linecap="round"/>'
    grooves = groove(45, 100, 330) + groove(62, 150, 400) + groove(79, 210, 330) + groove(79, 20, 60)
    return f'''<g transform="translate({cx:.2f} {cy:.2f})">
  <mask id="{rid}b" maskUnits="userSpaceOnUse" x="{-r*3:.1f}" y="{-r*3:.1f}" width="{r*6:.1f}" height="{r*6:.1f}">
    <rect x="{-r*3:.1f}" y="{-r*3:.1f}" width="{r*6:.1f}" height="{r*6:.1f}" fill="#fff"/><circle r="{r:.2f}" fill="#000"/>
  </mask>
  <g mask="url(#{rid}b)"><g transform="rotate({rot})">{back}</g></g>
  <mask id="{rid}" maskUnits="userSpaceOnUse" x="{-r*2:.1f}" y="{-r*2:.1f}" width="{r*4:.1f}" height="{r*4:.1f}">
    <rect x="{-r*2:.1f}" y="{-r*2:.1f}" width="{r*4:.1f}" height="{r*4:.1f}" fill="#fff"/>
    <g transform="rotate({rot})">{halo}</g>
    <circle r="{hub_r:.2f}" fill="#000"/>
    {grooves}
  </mask>
  <g mask="url(#{rid})">
    <circle r="{r:.2f}" fill="{disc}"/>
  </g>
  <circle r="{hub_in:.2f}" fill="{disc}"/>
  <g transform="rotate({rot})">{front}</g>
</g>'''

def svg(w, h, body, title, bg=None):
    rect = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ""
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}" width="{w:.0f}" height="{h:.0f}" role="img" aria-label="{title}"><title>{title}</title>{rect}{body}</svg>\n'

SLANT = -12  # the wordmark is set in a forward-leaning italic (skewed outlines)
def word(x, y, fill):  # baseline at y
    return f'<path transform="translate({x:.2f} {y:.2f}) skewX({SLANT})" d="{word_d}" fill="{fill}"/>'
def sub(x, y, fill):
    return f'<path transform="translate({x:.2f} {y:.2f}) skewX({SLANT})" d="{sub_d}" fill="{fill}"/>'

PAD = 40
R = 100
VARIANTS = {   # name: (disc, ring, ink, subink, bg or None)
    "color":      (CARBON, COBALT, CARBON, COBALT, None),
    "color-dark": (IVORY, COBALT_LT, IVORY, COBALT_LT, None),
    "black":      (CARBON, CARBON, CARBON, CARBON, None),
    "white":      (IVORY, IVORY, IVORY, IVORY, None),
}
SYMBOL_BOUND = 142 * 1.05   # the orbit is wider than the disc

def build():
    out = {}
    for name, (disc, ring, ink, subink, bg) in VARIANTS.items():
        # 1. symbol alone
        s = SYMBOL_BOUND + PAD
        out[f"motherdisc-symbol-{name}"] = svg(2 * s, 2 * s, symbol(s, s, R, disc, ring, None, name + "a"), "MOTHERDISC symbol", bg)
        # 2. wordmark alone
        h = CAP + 2 * PAD
        out[f"motherdisc-wordmark-{name}"] = svg(WORD_W + 2 * PAD, h, word(PAD, PAD + CAP, ink), "MOTHERDISC", bg)
        # 3. secondary wordmark: MOTHERDISC / INTERACTIVE
        gap = 30
        h = CAP + gap + SUB_CAP + 2 * PAD
        body = word(PAD, PAD + CAP, ink) + sub(PAD, PAD + CAP + gap + SUB_CAP, subink)
        out[f"motherdisc-interactive-{name}"] = svg(WORD_W + 2 * PAD, h, body, "MOTHERDISC Interactive", bg)
        # 4. stacked primary lockup: symbol over wordmark over INTERACTIVE
        sym_h = 2 * SYMBOL_BOUND * 0.62
        W = WORD_W + 2 * PAD
        body = symbol(W / 2, PAD + SYMBOL_BOUND * 0.62, R, disc, ring, None, name + "b")
        y = PAD + sym_h + 55 + CAP
        body += word(PAD, y, ink) + sub(PAD, y + 30 + SUB_CAP, subink)
        out[f"motherdisc-lockup-{name}"] = svg(W, y + 30 + SUB_CAP + PAD, body, "MOTHERDISC Interactive", bg)
        # 5. horizontal lockup: symbol left, words right
        sh = 2 * R + 20
        sx = PAD + SYMBOL_BOUND
        body = symbol(sx, PAD + SYMBOL_BOUND * 0.55 + 10, R * 0.75, disc, ring, None, name + "c")
        wx = PAD + 2 * SYMBOL_BOUND + 40
        base = PAD + SYMBOL_BOUND * 0.55 + 10 + CAP / 2 - 12
        body += word(wx, base, ink) + sub(wx, base + 30 + SUB_CAP, subink)
        out[f"motherdisc-horizontal-{name}"] = svg(wx + WORD_W + PAD, base + 30 + SUB_CAP + PAD + 50, body, "MOTHERDISC Interactive", bg)
    # "on-brand" panels used for social/banners are built in render_brand.mjs
    return out

if __name__ == "__main__":
    for k, v in build().items():
        with open(os.path.join(OUT, k + ".svg"), "w", encoding="utf8") as f:
            f.write(v)
        print(k)


# ---------- banners, favicon, attribution graphics ----------
TAG_D, TAG_W = text_path(MONO, "Something wonderful is loading.", 40, tracking=1)
TAG_CAP = MONO["OS/2"].sCapHeight * 40 / MONO["head"].unitsPerEm

def scale_text(d, x, y, k, fill):
    return f'<path transform="translate({x:.2f} {y:.2f}) scale({k})" d="{d}" fill="{fill}"/>'

def build_extra():
    out = {}
    # favicon: symbol only, tight crop, ring in cobalt-lt for dark tabs and light tabs alike
    out["favicon"] = svg(320, 320, symbol(160, 160, 100, IVORY, COBALT_LT, None, "fav"), "MOTHERDISC", CARBON)
    # Open Graph / link preview 1200x630
    k = 1.0
    body = f'<g opacity="1">{symbol(1045, 315, 150, IVORY, COBALT_LT, None, "og")}</g>'
    body += word(70, 300, IVORY).replace("<path ", f'<path ').replace(f'translate(70 300)', f'translate(70 330) scale({k})')
    body += sub(70, 345, COBALT_LT).replace('translate(70 345)', f'translate(70 390) scale({k})')
    body += scale_text(TAG_D, 72, 450, 0.7, SILVER)
    out["social-og-1200x630"] = svg(1200, 630, body, "MOTHERDISC Interactive. Something wonderful is loading.", CARBON)
    # community banner 1500x500 (Roblox group / socials header)
    body = symbol(1270, 250, 150, IVORY, COBALT_LT, None, "cb")
    body += word(90, 255, IVORY).replace('translate(90.00 255.00)', 'translate(90 255) scale(1.12)')
    body += sub(90, 310, COBALT_LT).replace('translate(90.00 310.00)', 'translate(90 310) scale(1.12)')
    body += scale_text(TAG_D, 92, 395, .66, SILVER)
    out["social-banner-1500x500"] = svg(1500, 500, body, "MOTHERDISC Interactive", CARBON)
    # square avatar 1000x1000
    out["social-avatar-1000"] = svg(1000, 1000, symbol(500, 500, 270, IVORY, COBALT_LT, None, "av"), "MOTHERDISC", CARBON)
    # attribution: "MOTHERDISC INTERACTIVE" credit strip for menus, credits, loading screens
    for name, (disc, ring, ink, subink, bg) in {"light": (CARBON, COBALT, CARBON, COBALT, None), "dark": (IVORY, COBALT_LT, IVORY, COBALT_LT, None)}.items():
        pr_d, pr_w = text_path(MONO, "A GAME BY", 34, tracking=9)
        k = 0.78
        body = scale_text(pr_d, PAD, PAD + 26, 1, subink)
        body += symbol(PAD + SYMBOL_BOUND * .42, PAD + 26 + 30 + SYMBOL_BOUND * .42, R * .42, disc, ring, None, "at" + name)
        wx = PAD + SYMBOL_BOUND * .84 + 26
        base = PAD + 26 + 30 + SYMBOL_BOUND * .42 + CAP * k / 2
        body += word(wx, base, ink).replace(f'translate({wx:.2f} {base:.2f})', f'translate({wx:.2f} {base:.2f}) scale({k})')
        out[f"attribution-a-game-by-{name}"] = svg(wx + WORD_W * k + PAD, base + PAD + 20, body, "A game by MOTHERDISC Interactive")
    return out

if __name__ == "__main__":
    for k, v in build_extra().items():
        with open(os.path.join(OUT, k + ".svg"), "w", encoding="utf8") as f:
            f.write(v)
        print(k)
