"""Everything's icon: a black E in Schibsted Grotesk 800 with a coral dot at its foot, on white.

Julian's pick (12 December): logo 1, "E." in font C. The dot is the brand's coral, the same as
the dot after "Everything" on the first screen. Drawn from the real font's outline, so the SVG
favicon is crisp, and every PNG is rendered from that one drawing.

    python3 scripts/make-icons.py

Writes public/icon.svg (with a dark version for dark browser tabs), public/icon-180.png,
icon-192.png, icon-512.png, and the iPhone app's 1024 icon (no transparency, as Apple requires).
Needs: pip install fonttools brotli, and Playwright's Chromium.
"""
import io, pathlib, asyncio
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.recordingPen import RecordingPen
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
FONT = ROOT / ".canvas/fonts/schibsted-800.woff2"
if not FONT.exists():  # the same file the app serves
    FONT = ROOT / "public/fonts/schibsted-800.woff2"

S = 1024            # drawing size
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

async def render(markup, size):
    from playwright.async_api import async_playwright
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        pg = await b.new_page(viewport={"width": size, "height": size})
        await pg.set_content(f'<html><body style="margin:0">{markup.replace("<svg ", f"<svg width={size} height={size} ", 1)}</body></html>')
        png = await pg.screenshot(clip={"x": 0, "y": 0, "width": size, "height": size})
        await b.close()
    return Image.open(io.BytesIO(png)).convert("RGB")   # no transparency: Apple refuses icons with it

async def main():
    (ROOT / "public/icon.svg").write_text(svg(PAPER, INK, DOT, rounded=True, dark=True))
    big = await render(svg(PAPER, INK, DOT), S)
    big.save(ROOT / "ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png")
    for n in (512, 192, 180):
        big.resize((n, n), Image.LANCZOS).save(ROOT / f"public/icon-{n}.png")
    dark = await render(svg(PAPER_D, INK_D, DOT_D), S)
    dark.resize((512, 512), Image.LANCZOS).save(ROOT / ".canvas/icons/everything-dark-512.png")
    print(f"E {x1 - x0:.0f}x{y1 - y0:.0f} units, stem {stem}, mark {w:.0f}x{h:.0f} of {S}")

asyncio.run(main())
