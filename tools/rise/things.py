#!/usr/bin/env python3
"""The objects behind the phone on the first screen: Microsoft's Fluent Emoji in 3D (MIT), from the npm package @lobehub/fluent-emoji-3d 1.1.0, each with a
soft shadow under it drawn into the picture, so that the phone's chip moves one flat thing.   python3 tools/rise/things.py FOLDER_OF_THE_PACKAGE"""
import os, sys
from PIL import Image, ImageFilter
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
THINGS = {'basket': '1f9fa', 'tomato': '1f345', 'avocado': '1f951', 'luggage': '1f9f3', 'plane': '2708-fe0f', 'camera': '1f4f7', 'yarn': '1f9f6', 'thread': '1f9f5', 'broom': '1f9f9', 'teddy': '1f9f8',
          'calendar': '1f4c5', 'clock': '23f0', 'pencil': '270f-fe0f', 'graduation': '1f393', 'books': '1f4da', 'coin': '1fa99', 'sunglasses': '1f576-fe0f', 'palm': '1f334', 'book': '1f4d6', 'glasses': '1f453', 'cup': '2615', 'star': '2b50'}
for k, u in THINGS.items():
    im = Image.open(os.path.join(sys.argv[1], 'assets', u + '.webp')).convert('RGBA')
    out = Image.new('RGBA', (300, 300))
    sh = Image.new('RGBA', (300, 300))
    sh.paste((30, 24, 16, 70), (22, 36), im.getchannel('A').point(lambda v: v * 70 // 255))
    out.alpha_composite(sh.filter(ImageFilter.GaussianBlur(9)))
    out.alpha_composite(im, (22, 16))
    out.save(os.path.join(ROOT, 'public', 'rise', f't-{k}.webp'), quality=84, method=6)
