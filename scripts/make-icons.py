"""Everything's icon: an E in Schibsted Grotesk 800 with a coral dot at its foot.

Julian's pick (12 December): logo 1, "E." in font C, black on white. The dot is the brand's coral,
the same as the dot after "Everything" on the first screen. Drawn from the real font's outline, so
every file below comes from that one drawing.

An iPhone lets people show every icon as Default, Dark, Clear (light or dark) or Tinted (light or
dark). Julian, 13 December: the icon looked weird with a tint or in dark mode. So:

- The iPhone app gets an Icon Composer file (ios/App/App/AppIcon.icon): the E and the dot as their
  own layers over a background, with a dark version (white E on Apple's dark background) and a mono
  version (white E and dot) that iOS uses for Clear and Tinted. iOS 26 and later draw it in Liquid
  Glass; Xcode makes flat pictures from it for older iPhones. No asset-catalog icon: Apple says an
  Icon Composer file replaces it.
- The web link gets one picture for all of them, because a web app cannot give iOS more than one.
  iOS keeps the mark's colours and swaps the background in dark mode, and reads brightness for
  Clear and Tinted, so a black E on white turns black on black. A light E on a dark tile survives
  every mode: public/icon-180.png (Home Screen), icon-192.png and icon-512.png (the manifest).

    python3 scripts/make-icons.py

Also writes public/icon.svg (the browser tab's icon, with a dark version for dark tabs).
Needs: pip install fonttools brotli, and Playwright's Chromium.
"""
import io, json, pathlib, asyncio
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.recordingPen import RecordingPen
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
FONT = ROOT / ".canvas/fonts/schibsted-800.woff2"
if not FONT.exists():  # the same file the app serves
    FONT = ROOT / "public/fonts/schibsted-800.woff2"

S = 1024            # drawing size (Icon Composer's canvas is 1024 points too)
CAP = 0.44          # the E's height, as a share of the icon (as on the design canvas)
INK, DOT, PAPER = "#000000", "#FF5A3C", "#FFFFFF"
INK_D, DOT_D, PAPER_D = "#FFFFFF", "#FF6A4D", "#000000"

font = TTFont(str(FONT))
gs = font.getGlyphSet()
name = font.getBestCmap()[ord("E")]
rec = RecordingPen(); gs[name].draw(rec)
pts = [p for op, args in rec.value for p in args]
xs = sorted({round(x) for x, _ in pts}); ys = [y for _, y in pts]
x0, x1, y0, y1 = min(x for x, _ in pts), max(x for x, _ in pts), min(ys), max(ys)
stem = xs[1] - xs[0]                       # the E's upright: second-left edge minus left edge
k = CAP * S / (y1 - y0)                    # font units to icon units
d = stem * 1.18 * k                        # dot as on the canvas: a little wider than the stem
gap = stem * 0.42 * k
w = (x1 - x0) * k + gap + d                # the mark's ink width
h = (y1 - y0) * k
left, top = (S - w) / 2, (S - h) / 2       # centred by its ink
pen = SVGPathPen(gs)
# flip the font's y-up outline into the icon, its left edge at `left`, its cap line at `top`
gs[name].draw(TransformPen(pen, (k, 0, 0, -k, left - x0 * k, top + y1 * k)))
path = pen.getCommands()
cx, cy, r = left + (x1 - x0) * k + gap + d / 2, top + h - d / 2, d / 2

def svg(paper, ink, dot, rounded=False, dark=False):
    rx = f' rx="{S * 0.2237:.0f}"' if rounded else ''
    style = ''
    if dark:
        style = (f'<style>.p{{fill:{paper}}}.e{{fill:{ink}}}.d{{fill:{dot}}}'
                 f'@media (prefers-color-scheme:dark){{.p{{fill:{PAPER_D}}}.e{{fill:{INK_D}}}.d{{fill:{DOT_D}}}}}</style>')
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {S} {S}">{style}'
                f'<rect class="p" width="{S}" height="{S}"{rx}/><path class="e" d="{path}"/>'
                f'<circle class="d" cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}"/></svg>\n')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {S} {S}">'
            f'<rect width="{S}" height="{S}" fill="{paper}"{rx}/><path d="{path}" fill="{ink}"/>'
            f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="{dot}"/></svg>\n')

def colour(hex_):
    """'#FF5A3C' as Icon Composer writes colours: extended-srgb:1.00000,0.35294,0.23529,1.00000"""
    c = [int(hex_[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return "extended-srgb:" + ",".join(f"{v:.5f}" for v in c + [1])

def fills(base, dark):
    """A layer's colour: base for Default, dark for Dark, white for the mono mode (Clear and Tinted).
    In mono, iOS reads brightness: white is the part drawn strongest, so the whole mark is white."""
    return [{"value": {"solid": colour(base)}},
            {"appearance": "dark", "value": {"solid": colour(dark)}},
            {"appearance": "tinted", "value": {"solid": "extended-gray:1.00000,1.00000"}}]

def write_icon_composer():
    """ios/App/App/AppIcon.icon: the same package Icon Composer saves (icon.json plus Assets/).
    Layers are listed top first. Each asset fills the 1024-point canvas, so nothing needs moving."""
    out = ROOT / "ios/App/App/AppIcon.icon"
    (out / "Assets").mkdir(parents=True, exist_ok=True)
    frame = f'xmlns="http://www.w3.org/2000/svg" width="{S}" height="{S}" viewBox="0 0 {S} {S}"'
    (out / "Assets/E.svg").write_text(f'<svg {frame}><path d="{path}" fill="{INK}"/></svg>\n')
    (out / "Assets/Dot.svg").write_text(
        f'<svg {frame}><circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="{DOT}"/></svg>\n')
    doc = {
        # white behind the mark; in Dark, the system's own dark background, as Apple's apps have
        "fill-specializations": [{"value": {"solid": colour(PAPER)}},
                                 {"appearance": "dark", "value": "system-dark"}],
        "groups": [{
            "layers": [
                {"name": "Dot", "image-name": "Dot.svg", "glass": True, "fill-specializations": fills(DOT, DOT_D)},
                {"name": "E", "image-name": "E.svg", "glass": True, "fill-specializations": fills(INK, INK_D)},
            ],
            "shadow": {"kind": "neutral", "opacity": 0.5},
            # no see-through glass: a black E would turn grey on white
            "translucency": {"enabled": False, "value": 0.5},
        }],
        "supported-platforms": {"squares": "shared"},
    }
    (out / "icon.json").write_text(json.dumps(doc, indent=2, sort_keys=True, separators=(",", " : ")) + "\n")

async def render(markup, size):
    from playwright.async_api import async_playwright
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        pg = await b.new_page(viewport={"width": size, "height": size})
        await pg.set_content(f'<html><body style="margin:0">{markup.replace("<svg ", f"<svg width={size} height={size} ", 1)}</body></html>')
        png = await pg.screenshot(clip={"x": 0, "y": 0, "width": size, "height": size})
        await b.close()
    return Image.open(io.BytesIO(png)).convert("RGB")   # no transparency: iOS fills it with black

async def main():
    (ROOT / "public/icon.svg").write_text(svg(PAPER, INK, DOT, rounded=True, dark=True))
    tile = await render(svg(PAPER_D, INK_D, DOT_D), S)          # the web link's one picture
    for n in (512, 192, 180):
        tile.resize((n, n), Image.LANCZOS).save(ROOT / f"public/icon-{n}.png")
    write_icon_composer()
    canvas = ROOT / ".canvas/icons"
    if canvas.exists():                                         # flat pictures for the design canvas
        (await render(svg(PAPER, INK, DOT), S)).save(canvas / "everything-light-1024.png")
        tile.save(canvas / "everything-dark-1024.png")
    print(f"E {x1 - x0:.0f}x{y1 - y0:.0f} units, stem {stem}, mark {w:.0f}x{h:.0f} of {S}")

asyncio.run(main())
