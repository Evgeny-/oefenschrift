# Moves the exercise pictures off the old palette (cream ground, pale yellow, mustard) towards
# the site's white, cool greys and orange, without redrawing them (4 December 2026). Works in
# OKLCH with soft masks: cream and off-white grounds become near-neutral and a touch lighter;
# pale yellow surfaces lose most of their colour; mustard turns a muted amber-orange. Pictures
# whose exercise, alt text or brief names a yellow thing (yellow, mustard, blond, cheese,
# bananas, orange...) get the yellow rules at 35%, so "de gele jas" stays yellow. Skin, wood,
# cardboard and greens fall outside the masks. Run it once on the originals, then refresh
# file_sha256 in content/image-manifest.json (media-check compares it).
#
#   uv venv /tmp/recolour && uv pip install -p /tmp/recolour/bin/python pillow numpy
#   /tmp/recolour/bin/python -I docs/logos/recolour-pictures.py <originals dir> assets/images
import json, os, re, sys
import numpy as np
from PIL import Image

M1 = np.array([[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]])
M2 = np.array([[0.2104542553, 0.7936177850, -0.0040720468], [1.9779984951, -2.4285922050, 0.4505937099], [0.0259040371, 0.7827717662, -0.8086757660]])


def to_lch(rgb):
    lin = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
    lab = np.cbrt(lin @ M1.T) @ M2.T
    L, a, b = lab[..., 0], lab[..., 1], lab[..., 2]
    return L, np.hypot(a, b), np.degrees(np.arctan2(b, a)) % 360


def from_lch(L, C, h):
    lab = np.stack([L, C * np.cos(np.radians(h)), C * np.sin(np.radians(h))], -1)
    lin = np.clip(((lab @ np.linalg.inv(M2).T) ** 3) @ np.linalg.inv(M1).T, 0, 1)
    return np.where(lin <= 0.0031308, lin * 12.92, 1.055 * lin ** (1 / 2.4) - 0.055)


def ss(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def recolour(rgb, strength=1.0, target=56):
    L, C, h = to_lch(rgb)
    yellow = ss(72, 80, h) * (1 - ss(97, 104, h))
    wm = yellow * ss(0.10, 0.13, C) * strength  # mustard, saturated yellow
    wp = ss(72, 80, h) * (1 - ss(100, 108, h)) * ss(0.035, 0.05, C) * (1 - ss(0.12, 0.15, C)) * ss(0.80, 0.87, L) * strength  # pale yellow
    wc = ss(55, 70, h) * (1 - ss(110, 125, h)) * (1 - ss(0.03, 0.055, C)) * ss(0.78, 0.88, L)  # cream ground
    h2 = h + wm * (target - h)
    L2 = L - wm * 0.02 * ss(0.7, 0.85, L) + wc * 0.25 * (1 - L) + wp * 0.2 * (1 - L)
    C2 = C * (1 - 0.28 * wm) * (1 - 0.65 * wp) * (1 - 0.8 * wc)
    return from_lch(L2, C2, h2)


WORDS = re.compile(r"\b(yellow\w*|mustard|gold\w*|blond\w*|banana\w*|lemon\w*|cheese|geel|gele|goud\w*|banaan|bananen|citroen\w*|kaas|oranje|orange\w*|sunflower\w*|zonnebloem\w*)\b", re.I)


def named_yellow():
    texts = {}
    for item in json.load(open('content/catalogue.json')):
        s = json.dumps(item, ensure_ascii=False)
        for f in set(re.findall(r"images/([0-9a-f]{16})\.webp", s)):
            texts.setdefault(f, []).append(s)
    for m in json.load(open('content/image-manifest.json')):
        texts.setdefault(m['file'].split('/')[-1][:-5], []).append(m.get('alt', '') + ' ' + m.get('brief', ''))
    return {f for f, ts in texts.items() if any(WORDS.search(t) for t in ts)}


if __name__ == '__main__':
    src, dst = sys.argv[1:3]
    soft = named_yellow()
    for n in sorted(os.listdir(src)):
        if not n.endswith('.webp'):
            continue
        a = np.asarray(Image.open(os.path.join(src, n)).convert('RGB'), dtype=np.float64) / 255
        out = recolour(a, 0.35 if n[:-5] in soft else 1.0)
        Image.fromarray((out * 255 + 0.5).astype('uint8')).save(os.path.join(dst, n), 'WEBP', quality=86, method=6)
