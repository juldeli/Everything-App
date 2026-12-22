"""What our server would say, made up on this machine: foods, an estimate, a recipe, and photos of four awkward kinds
(bright, dark, busy, tall) drawn here, so nothing is fetched from anywhere."""
import base64, io, random
from PIL import Image, ImageDraw, ImageFilter

_made = {}


def photo(kind):
    if kind in _made: return _made[kind]
    r = random.Random(kind)
    w, h = {'tall': (380, 570), 'wide': (640, 300)}.get(kind, (500, 375))
    base = {'bright': (243, 238, 228), 'dark': (38, 27, 22), 'busy': (150, 110, 70), 'tall': (206, 196, 182), 'wide': (120, 140, 96)}[kind]
    im = Image.new('RGB', (w, h), base)
    d = ImageDraw.Draw(im)
    cx, cy, rr = w / 2, h * .54, min(w, h) * .42
    plate = {'bright': (255, 255, 253), 'dark': (70, 58, 52), 'busy': (232, 226, 214), 'tall': (250, 248, 242), 'wide': (240, 236, 226)}[kind]
    d.ellipse((cx - rr, cy - rr, cx + rr, cy + rr), fill=plate)
    for _ in range(260 if kind == 'busy' else 130):
        a, q = r.uniform(0, 6.283), r.uniform(0, rr * .72)
        import math
        x, y, s = cx + math.cos(a) * q, cy + math.sin(a) * q, r.uniform(8, 34)
        c = r.choice([(196, 72, 38), (222, 150, 52), (94, 128, 48), (236, 206, 140), (140, 60, 30), (72, 96, 40)])
        if kind == 'bright': c = tuple(min(255, v + 60) for v in c)
        if kind == 'dark': c = tuple(int(v * .7) for v in c)
        d.ellipse((x - s, y - s * .8, x + s, y + s * .8), fill=c)
    im = im.filter(ImageFilter.GaussianBlur(2.2))
    b = io.BytesIO(); im.save(b, 'JPEG', quality=80)
    _made[kind] = 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
    return _made[kind]


FOODS = [('Porridge Oats', 'Quaker', 374, 11, 60, 8, 40, '40 g'), ('Oat So Simple Golden Syrup Instant Porridge Sachets', 'Quaker', 370, 8.5, 68, 6.6, 36, '1 sachet'), ('Organic Jumbo Porridge Oats with Added Bran and Seeds', 'Flahavan\'s Irish Organic Company', 377, 12, 57, 9.1, None, ''),
         ('Porridge', '', 71, 2.5, 12, 1.5, 250, '1 bowl'), ('Porridge Pot, Blueberry', 'Moma', 381, 11, 63, 8.4, 65, '1 pot'), ('Gluten Free Porridge Oats', 'Tesco', 372, 11, 60, 8, 40, '')]


def net(b):
    kind, src, q = b.get('kind'), b.get('src'), b.get('q') if isinstance(b.get('q'), dict) else b
    if kind == 'web' and src == 'image':
        words = str(b.get('q') if isinstance(b.get('q'), str) else (b.get('q') or b).get('q', ''))
        k = ['busy', 'bright', 'dark', 'tall', 'wide'][sum(map(ord, words)) % 5]
        return {'ok': True, 'data': {'found': True, 'title': words, 'image': photo(k), 'w': 500, 'h': 375, 'credit': 'A. Cook, CC BY-SA 4.0, Wikimedia Commons', 'page': '', 'source': 'Wikimedia Commons'}}
    if kind == 'web' and src == 'food':
        words = str((b.get('q') or b).get('q', '') if isinstance(b.get('q'), dict) else b.get('q', ''))
        hit = [] if 'xyzzy' in words else FOODS
        return {'ok': True, 'data': {'items': [{'name': n, 'brand': br, 'code': '', 'per100': {'kcal': k, 'protein': p, 'carbs': c, 'fat': f, 'sugar': 1, 'fibre': 1, 'salt': 0}, 'serving': {'grams': g, 'label': l} if g else None, 'pack': ''} for n, br, k, p, c, f, g, l in hit], 'source': 'Open Food Facts'}}
    if kind == 'web': return {'ok': True, 'data': {'found': False}}
    if kind == 'food':
        it = [{'name': 'Eggs, fried', 'grams': 110, 'kcal': 216, 'protein': 15, 'carbs': 1, 'fat': 17}, {'name': 'Wholemeal toast with butter', 'grams': 90, 'kcal': 262, 'protein': 8, 'carbs': 33, 'fat': 11}, {'name': 'Flat white, whole milk', 'grams': 220, 'kcal': 110, 'protein': 6, 'carbs': 9, 'fat': 6}]
        return {'ok': True, 'data': {'items': it, 'total': {'kcal': 588, 'protein': 29, 'carbs': 43, 'fat': 34}, 'sure': 'medium', 'barcode': '', 'note': 'Butter was counted at one teaspoon a slice.'}}
    if kind == 'ai':
        return {'ok': True, 'data': {'title': 'Creamy garlic mushroom pasta', 'serves': 2, 'minutes': 20, 'ingredients': ['200 g tagliatelle', '250 g chestnut mushrooms', '2 garlic cloves', '150 ml double cream', '30 g parmesan', '1 tbsp olive oil'], 'steps': ['Boil the pasta in salted water.', 'Fry the mushrooms in the oil until golden, then add the garlic for a minute.', 'Stir in the cream and parmesan, then the drained pasta.'], 'kcal': 620}}
    return None
