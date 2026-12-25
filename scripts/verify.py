#!/usr/bin/env python3
"""Recheck every number on the slides against stats.json, worked out separately from build.py,
and look for hidden names, emails and paths in the finished page. Run after `check.mjs test`."""
import statistics as S
from common import *
s = json.load(open(f'{WS}/stats.json')); said = json.load(open(f'{WS}/private/said.json')); K = json.load(open(f'{WS}/private/copy.json')); day = D.date.fromisoformat
P = s['projects']; new = [p for p in P if p['started_this_year']]; c = s['claude']; cal = s['calendar']; Y = int(s['meta']['from_date'][:4]); hp = {int(k): v for k, v in s['hours_personal'].items()}; hh = {int(k): v for k, v in s['hours'].items()}
ds = sorted(map(day, cal)); run = best = 1; end = ds[0]
for a, b in zip(ds, ds[1:]):
    run = run + 1 if (b - a).days == 1 else 1
    if run > best: best, end = run, b
own = sum(hp.values()); tot = sum(cal.values()); to = day(s['meta']['to_date']); st = lambda k, L=new: sum(p['status'] == k for p in L); dead = [p for p in P if p['status'] == 'graveyard']; hid = sum(p['hide'] for p in dead)
dd = lambda p: {day(p[k]).day for k in ('first', 'last')}; g = min(range(12, 21), key=lambda a: sum(hh[(a + i) % 24] for i in range(4))); w = lambda a: sum(hh[(a + i) % 24] for i in range(4)); clock = {(x % 12) or 12 for x in (g, g + 4, g + 8)}
night = round(100 * sum(hp[i] for i in (22, 23, 0, 1, 2, 3, 4)) / own); latest = s['latest_night']['time']; lat = {int(latest[:2]) % 12 or 12, int(latest[3:])}
cw = (set(c['words'].values()) | {day(c[k]).day for k in ('covers_from', 'covers_to')}) if c else set(); fix = {s['messages']['says_fix']}
base = {Y, Y - 1, 1, to.day, tot, own, tot - own, len(cal), (to - day(f'{Y}-01-01')).days + 1, best, end.day, D.date.fromordinal(end.toordinal() - best + 1).day, max(cal.values()), len(new), st('shipped'), st('graveyard'), st('alive'), sum(p['first'] >= f'{Y}-10-01' for p in new), len(dead), sum(p['active_days'] == 1 for p in new)}
med = S.median([p['active_days'] for p in new] or [0]); habit = {night, s['habits']['work_night_pct'], sum(hp[i] for i in range(5, 11)), w(g), w(g + 4), 10, 5, 11} | clock | lat
cbs = [p for p in P if p['name'] == K['names'][-1]]; back = {x for p in cbs for x in (p['commits'], (day(p['last']) - day(p['first'])).days + 1, p['came_back'])}
themes = {sum(m['themes'].get(t, 0) for m in s['monthly']) for t in s['themes_year']} | {m['themes'].get(t, 0) for m in s['monthly'] for t in s['themes_year']} | set(s['languages']['year'].values())
E = [base, base, base, {x for m in s['monthly'] for x in (m['work'], (m['obsession'] or {}).get('commits', 0))}, base | themes, base | {sum(p['hide'] and p['status'] == 'shipped' for p in new)}, base | {hid, len(dead) - st('graveyard')} | set().union(*map(dd, dead), set()), back | base, cw | fix, habit | {9, 1, 4}, base | habit | back | themes, base | habit | cw]
frac = lambda t: {round(float(x)) if '.' not in x else float(x) for x in re.findall(r'\d+(?:\.\d+)?', t)}
text = json.dumps([K['names'], K['msgs']], ensure_ascii=False); bad = 0
for i, (t, e) in enumerate(zip(said, E), 1):
    line = ' | '.join(map(str, t))
    for n in sorted(set(K['names'] + K['msgs']), key=len, reverse=True): line = line.replace(n, ' ')  # names may contain digits
    nums = {float(x) for x in frac(line)}; miss = nums - {float(x) for x in e if x is not None} - {float(med)}; bad += len(miss); print(f'slide {i:2}: {len(nums):2} numbers', 'ok' if not miss else f'NOT IN stats.json: {sorted(miss)}')
typed = sorted({n for v in config().get('copy', {}).values() for n in re.findall(r'(?<![\w{:])\d+', re.sub(r'\{[^{}]*\}', '', json.dumps(v)))})
if typed: print('check by hand, numbers typed into config copy:', typed)
h = re.sub(r'base64,[^)]*', '', open(f'{WS}/wrapped.html').read()); cap = open(f'{WS}/captions.md').read() if os.path.exists(f'{WS}/captions.md') else ''; pub = (h[h.index('const D='):h.index(',GL=')] + cap).lower()
for n in sorted(set(K['names'] + K['msgs'] + [g['name'] for g in P if not g['hide']]), key=len, reverse=True): pub = pub.replace(n.lower(), ' ')  # already approved
leak = [x for x in json.load(open(f'{WS}/private/identities.json'))['authors'] + [H, 'file://'] if x.lower() in (h + cap).lower()]
names = [n for n in json.load(open(f'{WS}/private/hidden_names.json')) if len(n) > 2 and re.search(r'(?<![\w-])' + re.escape(n.lower()) + r'(?![\w-])', pub)]
print('emails or paths on the page:', leak or 'none'); print('hidden or work names on the page:', names or 'none', '(common words can match by accident; look at each)' if names else '')
raise SystemExit(bool(bad or leak or names))
