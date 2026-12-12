"""Rebuild static destination links and gallery cards after editing locations.json.
Run python3 tools/build_atlas.py. GitHub Pages serves the resulting HTML directly.
"""
from html import escape
import json
from math import cos, log, radians, sin, tan
from os.path import relpath
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def project(lon, lat):
    """Lambert conformal conic, matching the projection recorded in eurasia.svg."""
    n = log(cos(radians(30)) / cos(radians(60))) / log(tan(radians(75)) / tan(radians(60)))
    radius = 515 * cos(radians(30)) / n * (tan(radians(60)) / tan(radians(45 + lat/2))) ** n
    angle = n * radians(lon - 61)
    return 600 + radius * sin(angle), -137 + radius * cos(angle)


def marker(place):
    x, y = project(place['longitude'], place['latitude'])
    dx, dy, align = place['label']
    compact = ' '.join(map(str, place['compactLabel']))
    name, french, href = map(escape, (place['name'], place['fr'], place['page']))
    kind = escape(place['kind'])
    return f'''      <a class="destination" data-kind="{kind}" href="{href}" data-point="{x:.3f} {y:.3f}" data-label="{dx} {dy} {align}" data-compact="{compact}" transform="translate({x:.3f} {y:.3f})">
        <path class="leader" d="M0 0 L{dx} {dy}"/>
        <circle class="point-hit" r="6"/><circle class="ink-dot" r="3.3"/>
        <rect class="label-hit" rx="3" width="0" height="0"/>
        <text class="place-name" x="{dx}" y="{dy}" text-anchor="{align}" data-fr="{french}">{name}</text>
      </a>'''


def gallery_card(place, moment):
    folder = Path(place['page']).parent
    url = escape(relpath(moment['page'], folder))
    cover = escape(relpath(moment['cover'], folder))
    number = escape(moment['number'])
    identifier = f"{Path(place['page']).stem}-{number}-title"
    location = f'''<span data-fr="{escape(moment['locationFr'])}">{escape(moment['location'])}</span>'''
    metadata = location
    if not place.get('galleryLocationOnly'):
        metadata = f'<span>Moment {number}</span><span>{location}</span>'
        if 'readingMinutes' in moment:
            minutes = int(moment['readingMinutes'])
            metadata += f'<span data-fr="{minutes} min de lecture">{minutes} min read</span>'
    return f'''    <article class="essay-card">
      <a class="card-link" href="{url}" aria-labelledby="{identifier}">
        <div class="card-plate"><img class="card-cover" src="{cover}" alt=""></div>
        <div class="card-copy">
          <p class="metadata">{metadata}</p>
          <h2 id="{identifier}" lang="en">{escape(moment['title'])}</h2>
          <span class="read-link"><span data-fr="Lire le Moment">Read Moment</span> <span aria-hidden="true">↗</span></span>
        </div>
      </a>
    </article>'''


def replace_contents(path, start, end, rows):
    original = path.read_text(encoding='utf-8')
    prefix, contents = original.split(start + '\n')
    _, suffix = contents.rsplit(end, 1)
    result = prefix + start + '\n' + ''.join(line + '\n' for line in rows) + end + suffix
    if result != original:
        path.write_text(result, encoding='utf-8')


def main():
    places = json.loads((ROOT / 'assets/atlas/locations.json').read_text(encoding='utf-8'))
    replace_contents(ROOT / 'atlas.html', '      <!-- Destinations -->', '      <!-- End destinations -->',
                     (marker(place) for place in places))
    for place in places:
        replace_contents(ROOT / place['page'], '  <div class="gallery-grid" role="region" aria-label="Moments">',
                         '  </div>\n</main>', (gallery_card(place, m) for m in place['moments']))


if __name__ == '__main__':
    main()
