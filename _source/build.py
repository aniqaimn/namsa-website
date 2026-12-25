"""Rebuilds every page from _source/pages into the site folder.
Run:  python3 _source/build.py
Change the menu or footer once in layout.html and all pages follow."""
import re, os
here = os.path.dirname(os.path.abspath(__file__)); out = os.path.dirname(here)
read = lambda p: open(os.path.join(here, p), encoding='utf8').read()
layout, mark, wau = read('layout.html'), read('mark.txt'), read('wau.svg')

def hero(m):
    img, alt, pos = [x.strip() for x in m[1].split('|')]
    return f'<section class="phero"><div class="copy"><canvas class="waves" aria-hidden="true"></canvas>{m[2].strip()}</div><figure><img src="assets/{img}" alt="{alt}" style="object-position:{pos}" fetchpriority="high"></figure></section><div class="cloth-h band-cloth" aria-hidden="true"></div>'

def gallery(m):
    return '<div class="gallery">' + ''.join(f'<button><img src="assets/{a.strip()}.webp" alt="{b.strip()}" loading="lazy"></button>' for a, b in (l.split('|') for l in m[1].strip().split('\n'))) + '</div>'

EV = [('festivals', 'MSF and MFest', 'img/msf-group'), ('networking-dinner', 'Networking Dinner', 'img/dinner-panel'), ('pre-departure', 'Pre-Departure', 'img/predeparture'), ('summit', 'NAMSA Summit', 'img/summit')]
for f in sorted(os.listdir(os.path.join(here, 'pages'))):
    head, main = read('pages/' + f).split('\n---\n', 1)
    meta = dict(l.split(': ', 1) for l in head.split('\n'))
    main = re.sub(r'\{\{hero (.*?)\}\}(.*?)\{\{/hero\}\}', hero, main, flags=re.S)
    main = re.sub(r'\{\{gallery\}\}(.*?)\{\{/gallery\}\}', gallery, main, flags=re.S)
    more = '<section class="wrap"><div class="head"><h2>More flagship events</h2></div><div class="more">' + ''.join(f'<a href="{u}.html"><img src="assets/{i}.webp" alt="" loading="lazy"><span>{t}</span></a>' for u, t, i in EV if u + '.html' != f) + '</div></section>'
    main = main.replace('{{more}}', more).replace('{{wau}}', wau)
    page = layout.replace('{{main}}', main.strip()).replace('{{title}}', meta['title']).replace('{{desc}}', meta['desc']).replace('{{mark}}', mark)
    if f == 'index.html': page = page.replace('href="index.html#', 'href="#')
    page = re.sub(r'(<nav id="menu".*?</nav>)', lambda m: m[1].replace(f'href="{f}"', f'href="{f}" aria-current="page"'), page, flags=re.S)
    left = re.findall(r'\{\{.*?\}\}', page); assert not left, (f, left)
    open(os.path.join(out, f), 'w', encoding='utf8').write(page)
print('Built', len(os.listdir(os.path.join(here, 'pages'))), 'pages')
