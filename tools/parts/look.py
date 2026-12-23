# What every picture on a choice shares (23 December 2026): one size, one shadow, one place on its tile. Both sets go
# through finish(), so a photograph of a part and a drawn object can stand beside each other on one screen.
#
# A picture is 118 x 83 points at 3x with nothing behind it, so it sits in any tile from 118 x 83 to 181 x 83 with
# "contain", on whatever ground the tile has (its tint, or the pale fill of a picked one).
#
# The shadow is not in the picture: in there it cost 2.5 KB a picture, or showed as rings. The tile draws it, the same for
# all: PIC_SHADOW in src/lib/choice-pics.ts. shadowed() is that shadow for our sheets.
import io
import subprocess

from PIL import Image, ImageFilter

W, H, S = 118, 83, 3  # the smallest tile, in points, and how sharp


def shadowed(im: Image.Image, dy: float = 2, blur: float = 3, strength: float = 0.2, k: int = S) -> Image.Image:
    """The same soft shadow under everything: the light is above, a little in front."""
    a = im.getchannel('A')
    sh = Image.new('L', im.size, 0)
    sh.paste(a, (0, round(dy * k)))
    sh = sh.filter(ImageFilter.GaussianBlur(blur * k)).point(lambda v: int(v * strength))
    under = Image.new('RGBA', im.size, (18, 20, 38, 0))
    under.putalpha(sh)
    return Image.alpha_composite(under, im)


def place(im: Image.Image, box=(96, 64), at=(0.5, 0.5), grow: bool = True) -> Image.Image:
    """Cut the empty edge off, make it as big as fits the box (points) and stand it on the canvas."""
    im = im.convert('RGBA')
    bb = im.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox()
    if not bb:
        raise ValueError('an empty picture')
    im = im.crop(bb)
    k = min(box[0] * S / im.width, box[1] * S / im.height)
    if not grow:
        k = min(k, 1)
    im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    can = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0))
    can.alpha_composite(im, (round((W * S - im.width) * at[0]), round((H * S - im.height) * at[1])))
    return can


def save(im: Image.Image, path: str, q: int = 78, aq: int = 80) -> int:
    # Where nothing shows, one plain colour: the rest is bytes.
    px = Image.new('RGBA', im.size, (0, 0, 0, 0))
    px.paste(im, (0, 0), im.getchannel('A').point(lambda v: 255 if v else 0))
    b = io.BytesIO()
    px.save(b, 'WEBP', quality=q, alpha_quality=aq, method=6, exact=False)
    with open(path, 'wb') as f:
        f.write(b.getvalue())
    return len(b.getvalue())


def svg(text: str, w: int, h: int, scale: int = 6) -> Image.Image:
    """An SVG to pixels, with no browser."""
    out = subprocess.run(['rsvg-convert', '-w', str(w * scale), '-h', str(h * scale), '-f', 'png'], input=text.encode(), stdout=subprocess.PIPE, check=True).stdout
    return Image.open(io.BytesIO(out)).convert('RGBA')
