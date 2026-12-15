"""Prepare the bot's transparent card layers and runtime index from the archive."""
import hashlib
import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]


def read(name):
    return json.loads((ROOT / name).read_text(encoding='utf-8'))


def write(name, data):
    (ROOT / name).write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def frame(source, target, crop):
    # Coordinates refer to the opaque bounds scaled to a 198 x 198 contact sheet cell.
    # Center the face slightly right of the logo and leave room for the info panel.
    im = Image.open(ROOT / source).convert('RGBA')
    im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 24 else 0).getbbox())
    scale = max(im.size) / 198
    x, y, width = crop
    left, top = round((x - width * .55) * scale), round((y - width * .32) * scale)
    w = round(width * scale)
    im = im.crop((left, top, left + w, top + round(w * 11 / 9)))
    im.thumbnail((1080, 1320), Image.Resampling.LANCZOS)
    im.save(ROOT / target, compress_level=7)


def main():
    db = read('gfl.json')
    directory = read('directory.json')
    tiers = read('tiers.json')
    crops = read('card-crops.json')
    source = {c['slug']: c for c in db['characters']}
    listed = {c['id']: c for c in source.values() if c['roster_listed']}
    assert len(listed) == len(directory) == len(crops) == 63
    assert sorted(str(i) for tier in tiers.values() for i in tier) == sorted(d['id'] for d in directory)
    assets = [db['site']['logo']]
    roster = []
    (ROOT / 'cards').mkdir(exist_ok=True)
    for row in sorted(directory, key=lambda d: d['id']):
        item = listed[row['role']]
        assert (item['name'], item['class']) == (row['name'], row['group'])
        slug = item['slug']
        # The unlisted Charolic profile's nameplate reads KROLIK. Its inferred
        # portrait duplicates Asteria, so take only the missing illustration.
        art = source['charolic'] if slug == 'krolik' else item
        target = f"cards/{row['id']}.png"
        frame(art['images']['illustration'], target, crops[slug])
        assets.extend([target, item['images']['portrait']])
        stars = next(int(s) for s, ids in tiers.items() if int(row['id']) in ids)
        roster.append({**row, 'stars': stars, 'portrait': item['images']['portrait']})
    files = {}
    for filename in sorted(assets):
        data = (ROOT / filename).read_bytes()
        assert 0 < len(data) <= 4 * 1024 * 1024
        files[filename] = {'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()}
    assert len(set(f['sha256'] for f in files.values())) == 127
    write('dolls.json', roster)
    write('manifest.json', {'files': files})


if __name__ == '__main__':
    main()
