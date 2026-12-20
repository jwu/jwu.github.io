# /// script
# requires-python = ">=3.10"
# dependencies = ["pillow==13.0.0", "fonttools[woff]==4.69.1", "pyyaml==6.0.5"]
# ///
"""Generate the site's social previews with uv run --script _scripts/share-cards.py."""

import hashlib
import re
from functools import cache
from io import BytesIO
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import urlopen

import yaml
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/share'
SITE = yaml.safe_load((ROOT / '_config.yml').read_text('utf-8'))
BLUE = '#245bff'
INK = '#151d36'
NOTO = 'https://fonts.gstatic.com/s/notosanssc/v41/k3kCo84MPvpLmixcA63oeAL7Iqp5IZJF9bmaGzjCnYw.ttf'
DIGEST = '0066a522a1ac007c1d72bc4fccb114f80ff7294641c78cead9715bd14d43b9ea'


def load_fonts():
    # Cache the pinned Noto Sans SC Bold outside the site after the first run.
    path = Path.home() / '.cache/jwu.github.io' / f'{DIGEST}.ttf'
    if not path.exists() or hashlib.sha256(path.read_bytes()).hexdigest() != DIGEST:
        with urlopen(NOTO, timeout=60) as response:
            data = response.read()
        if hashlib.sha256(data).hexdigest() != DIGEST:
            raise ValueError('Unexpected Noto Sans SC download')
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
    dm = TTFont(ROOT / 'public/fonts/dm-sans-latin-wght-normal.woff2')
    dm.flavor = None
    buffer = BytesIO()
    dm.save(buffer)
    return buffer.getvalue(), path


DM, CJK = load_fonts()


@cache
def font(size, latin):
    if not latin:
        return ImageFont.truetype(CJK, size)
    face = ImageFont.truetype(BytesIO(DM), size)
    face.set_variation_by_axes([720])
    return face


def line(text, size, draw=None, x=0, y=0, color=INK):
    start = x
    for run in re.findall(r'[\x20-\x7e]+|[^\x20-\x7e]+', text):
        face = font(size, run.isascii())
        if draw:
            draw.text((x, y), run, color, font=face, anchor='ls')
        x += face.getlength(run)
    return x - start


def wrap(title):
    # Keep Latin words intact and prefer a break at a Chinese comma.
    tokens = re.findall(r'(?:多 Agent|[a-zA-Z0-9.,+_-]+|\S)[，。？！：」]* *', title)
    for max_rows, largest, smallest in [(1, 88, 76), (2, 86, 58), (3, 72, 32)]:
        for size in range(largest, smallest - 1, -2):
            rows = []
            rest = tokens[:]
            while rest and len(rows) < max_rows:
                end = 1
                while end < len(rest) and line(''.join(rest[:end+1]).rstrip(), size) <= 715:
                    end += 1
                if end < len(rest):
                    end = next((i for i in range(end, 0, -1) if rest[i-1].endswith('，')), end)
                rows.append(''.join(rest[:end]).rstrip())
                rest = rest[end:]
            if not rest and all(line(row, size) <= 715 for row in rows):
                return rows, size
    raise ValueError(f'Title too long for card: {title}')


def globe(size):
    # Match the header's 40-unit SVG, including its 34-degree rotation.
    mask = Image.new('L', (size * 4,) * 2)
    draw = ImageDraw.Draw(mask)
    scale = size / 10
    for radius in (18, 13.5, 8.5, 3):
        draw.ellipse(tuple(round(v * scale) for v in (19.15-radius, 1.15, 20.85+radius, 38.85)),
                     outline=255, width=round(1.7 * scale))
    return mask.rotate(-34, Image.Resampling.BICUBIC).resize((size, size), Image.Resampling.LANCZOS)


def background():
    image = Image.new('RGB', (1200, 630))
    draw = ImageDraw.Draw(image)
    for x in range(1200):
        t = (x / 1199) ** 2
        draw.line((x, 0, x, 630), (249-round(26*t), 251-round(17*t), 255))
    for x in range(786, 1200, 24):
        for y in range(3, 630, 24):
            draw.ellipse((x-1, y-1, x+1, y+1), fill='#c6d8fa')
    for r in (206, 250, 294):
        draw.circle((990, 315), r, outline='#c6d8fa')
    for x, y, r in [(840, 115, 7), (1090, 539, 5), (1188, 186, 4)]:
        draw.circle((x, y), r, fill=BLUE)
    image.paste(BLUE, (815, 140, 1165, 490), globe(350))
    return image


def save(base, name, title, date=None, lang=None):
    image = base.copy()
    draw = ImageDraw.Draw(image)
    if date:
        image.paste(BLUE, (72, 63, 120, 111), globe(48))
        line('Johnny Wu' if lang == 'en' else SITE['title'], 31, draw, 132, 99)
    rows, size = wrap(title)
    y = 315 + size * .36 - (len(rows)-1) * size * .64
    for row in rows:
        line(row, size, draw, 72, round(y))
        y += size * 1.28
    domain = urlsplit(SITE['url']).netloc
    width = line(domain, 30, draw, 74, 553, BLUE)
    if date:
        x = round(width) + 103
        draw.circle((x, 543), 3, fill='#8392ae')
        line(str(date), 26, draw, x+27, 553, '#52617b')
    path = OUT / f'{name}.png'
    image.quantize(256, dither=Image.Dither.NONE).save(path, optimize=True)
    print(path.relative_to(ROOT), ' / '.join(rows))


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    base = background()
    save(base, 'default', SITE['title'])
    for folder in ('wiki', 'setup', 'en'):
        for path in sorted((ROOT / folder).glob('*')):
            if path.suffix not in ('.md', '.html', '.markdown'):
                continue
            parts = re.split(r'^---[ \t]*$', path.read_text('utf-8'), maxsplit=2, flags=re.M)
            if len(parts) != 3 or parts[0]:
                continue
            meta = yaml.safe_load(parts[1]) or {}
            if meta.get('blog') is True:
                save(base, f'{folder}-{path.stem}', meta['title'], meta['date'], meta.get('lang'))


if __name__ == '__main__':
    main()
