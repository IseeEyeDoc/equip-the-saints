#!/usr/bin/env python3
"""Build Newness of Life into ../newness-of-life/ (index.html, sw.js, manifest, icons).

Usage:  python3 -I build_app.py BSB_USFM_DIR OUT_DIR
Every quoted phrase, highlight and "read it again" phrase is checked against the BSB; the build stops on any mismatch.
"""
import sys, os, re, json, glob, importlib.util, shutil
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import bsb, course, refpages
bsb.D = sys.argv[1]
OUT = sys.argv[2]

def clean(s):
    s = re.sub(r'“\s+', '“', s); s = re.sub(r'\s+”', '”', s); s = re.sub(r'\s*—\s*', '—', s)
    return s
def V(spec):
    out = []
    for part in spec.split(','):
        b, c, a = part.strip().split(':'); a = a.split('-')
        got = bsb.get(b, int(c), int(a[0]), int(a[-1]))
        assert got, ('NO TEXT', part)
        out += [[int(c), n, clean(t)] for n, t in got]
    return out
def joined(rows): return ' '.join(x[2] for x in rows)

# ---------- sessions ----------
built = {n for st in course.STAGES for n, _ in st['sessions']}
sessions = {}
for f in sorted(glob.glob(os.path.join(HERE, 'sessions', 's*.py'))):
    spec = importlib.util.spec_from_file_location('s', f); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    num = m.META['num']; assert num in built, ('NOT IN COURSE', num)
    data = {k: V(v) for k, v in m.PASSAGES.items()}
    for k, (key, start) in getattr(m, 'PARTIAL', {}).items():
        full = joined(data[key]); data[k] = [[0, 0, full[full.index(start):]]]
    screens = json.loads(json.dumps(m.SCREENS))
    for s in screens:
        if s['t'] == 'memory': s['text'] = data[s.pop('textkey')][0][2]
        for c in s.get('cards', []):
            assert c[1] in data, (num, c)
            for p in c[2] if len(c) > 2 else []: assert p in joined(data[c[1]]), (num, 'CARD HIGHLIGHT', p)
        for p in s.get('ph', []): assert p in joined(data[s['key']]), (num, 'MISSING HIGHLIGHT', s['key'], p)
        if s['t'] == 'q':
            for p in s['again'][2]: assert p in joined(data[s['again'][1]]), (num, 'MISSING', p)
        texts = [s.get(k, '') for k in ('html', 'after', 'ans', 'ok', 'lead', 'intro', 'ask')] + ([it[1] for it in s['items']] if s['t'] == 'deeper' else [])
        for tok in re.findall(r'\[\[([^\]]+)\]\]', ' '.join(t for t in texts if isinstance(t, str))):
            assert tok in m.META['refs'] or tok in refpages.REFS, (num, 'UNKNOWN REF', tok)
    for r, k in m.META['refs'].items(): assert k in data, (num, r, k)
    meta = {'scene': m.META['scene'], 'refs': m.META['refs'], 'ctx': m.META.get('ctx', {})}
    sessions[num] = {'bsb': data, 'meta': meta, 'screens': screens}
    print('session', num, len(screens), 'screens')

# ---------- app-wide passages ----------
gb, grefs = {}, {}
for label, spec in refpages.REFS.items():
    key = 'g%d' % len(gb); gb[key] = V(spec); grefs[label] = key
for label, phrase in refpages.QUOTES:
    assert phrase.lower() in joined(gb[grefs[label]]).lower(), ('QUOTE NOT IN BSB', label, phrase)
for p in refpages.PAGES:
    for tok in re.findall(r'\[\[([^\]]+)\]\]', p.get('html', '')): assert tok in grefs, ('UNKNOWN REF', p['id'], tok)
for e in refpages.PROMISE:
    for row in e.get('people', []) + e.get('dwell', []) + [e.get('join'), e.get('ahead')]:
        if row: assert row[1] in grefs, ('UNKNOWN REF', row)
    if e.get('eref'): assert e['eref'] in grefs

SCENES = [["Creation","Genesis 1–2","God makes everything, and it is good."],["The Fall","Genesis 3","Sin enters the world, and God promises the woman’s seed who will crush the serpent."],["The Flood","Genesis 6–9","God judges evil and saves Noah’s family."],["Abraham","Genesis 12; 15","God promises Abraham, then Isaac and Jacob: through their offspring all nations will be blessed."],["The Exodus","Exodus 1–15","God frees His people by the blood of the Passover lamb."],["The Law","Exodus 19–40","God gives His covenant, the tabernacle, and the priests."],["The Land","Joshua; Judges","Israel enters the land God promised, and keeps turning away."],["The Kings","1 Samuel – 2 Kings","God promises David an heir on his throne forever; the temple; a kingdom divided."],["Exile","2 Kings 17; 25","God’s people are carried away, and the temple is destroyed."],["Return","Ezra – Malachi","A remnant rebuilds and waits for the promised seed."],["Jesus","Matthew – John","When the time had fully come, God sent His Son: the promise kept."],["The church","Acts – Revelation","The good news goes to all nations, and in Christ you are heirs of the promise."],["Ahead","John 14:1–3","Jesus will come back and welcome His people into His presence."]]

DATA = {'version': course.VERSION, 'review': course.REVIEW_DEFAULT,
        'stages': [{'n': s['n'], 'name': s['name'], 'blurb': s['blurb'], 'sessions': [list(x) for x in s['sessions']]} for s in course.STAGES],
        'sessions': sessions, 'g': {'bsb': gb, 'refs': grefs}, 'pages': refpages.PAGES, 'promise': refpages.PROMISE,
        'scenes': SCENES, 'gold': [2,3,4,5,6,8,9,10,11,12,13]}

art = open(os.path.join(HERE, 'art.txt'), encoding='utf-8').read().strip()
js = open(os.path.join(HERE, 'app.js'), encoding='utf-8').read()
js = js.replace('__DATA__', json.dumps(DATA, ensure_ascii=False, separators=(',', ':'))).replace('__ART__', art)
shell = open(os.path.join(HERE, 'shell.html'), encoding='utf-8').read()
html = shell.replace('/*__APP__*/', js).replace('__VERSION__', course.VERSION)
os.makedirs(OUT, exist_ok=True)
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(html)
sw = open(os.path.join(HERE, 'sw.js'), encoding='utf-8').read().replace('__VERSION__', course.VERSION)
open(os.path.join(OUT, 'sw.js'), 'w', encoding='utf-8').write(sw)
shutil.copy(os.path.join(HERE, 'manifest.webmanifest'), OUT)
for f in glob.glob(os.path.join(HERE, 'icons', '*.png')): shutil.copy(f, OUT)
print('built', OUT, 'index.html', len(html), 'bytes;', len(sessions), 'sessions')
