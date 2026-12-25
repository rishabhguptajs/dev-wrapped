#!/usr/bin/env python3
"""stats.json + config.json -> wrapped.html (one offline file) and captions.md.
Only the fields listed here ever reach the page. Text can use {placeholders}; numbers are never typed by hand."""
import base64
from common import *
cfg = config(); s = json.load(open(f'{WS}/stats.json')); year = cfg['year']; day = D.date.fromisoformat; HT = 'Private, unnamed'
f = lambda d: day(d).strftime('%-d %b'); F = lambda d: day(d).strftime('%-d %B'); num = lambda v: int(v) if v == int(v) else v
h12 = lambda h: f"{(h % 24) % 12 or 12} {'AM' if h % 24 < 12 else 'PM'}"
P = s['projects']; vis = [p for p in P if not p['hide']]; q = s['project_summary']; T = s['totals']; hr = [s['hours'][str(i)] for i in range(24)]; own = {int(k): v for k, v in s['hours_personal'].items()}
win = lambda a: sum(hr[(a + i) % 24] for i in range(4)); g0 = min(range(12, 21), key=win)  # quietest four hours after midday
months = []
for m in s['monthly']:
    o = m['obsession'] if m['obsession'] and (m['obsession']['commits'] >= 5 or not m['work']) else None
    tie = [p['name'] for p in vis if o and p['name'] != o['name'] and p['commits'] == o['commits'] and p['first'][:7] == p['last'][:7] == m['month']]
    months.append(dict(m=day(m['month'] + '-01').strftime('%b'), name=o and o['name'], also=tie[0] if tie else None, n=o['commits'] if o else m['work'], themes=m['themes'], personal=m['personal']))
cb = next((p for p in P if cfg.get('comeback') and p['name'] == cfg['comeback']), None) or max(vis or P, key=lambda p: (p['came_back'], p['active_days'], p['commits']))
if cb['hide']: raise SystemExit('Approve at least one project (hide: false) before building; the comeback slide needs a name.')
graves = [p for p in P if p['status'] == 'graveyard']; named = [p for p in graves if not p['hide']]; shown = sorted(sorted(named, key=lambda p: -p['commits'])[:10], key=lambda p: p['first']); secret_graves = len(graves) - len(named); old = len(graves) - q['started_graveyard']
ships = [p['name'] for p in vis if p['status'] == 'shipped' and p['started_this_year']]; hidden_ships = sum(p['hide'] and p['status'] == 'shipped' and p['started_this_year'] for p in P)
c = s['claude']; themes = {k: v for k, v in s['themes_year'].items() if k != HT}; top = max(themes, key=themes.get) if themes else HT; lt = s['latest_night']['time']; lh, lm = lt.split(':')
if c and any(c['words'].values()):
    words = c['words']; word = cfg.get('mouth_word') or max(words, key=words.get); rest = [f'{n} “{w}”' for w, n in words.items() if w != word and n]
    mouth = dict(word=word, n=words[word]); label = 'To Claude, {claude_from} to {claude_to} only'; mline = (('Also ' + ', '.join(rest[:3]) + '. ') if rest else '') + "Older chats are gone, so this isn't the full year."
else: mouth = dict(word='fix', n=s['messages']['says_fix']); label = 'In my own commit messages'; mline = 'That is how many of them mention a fix.'
nt = s['habits']['work_night_pct']; pl = lambda n, w: f'{n} {w}' if n != 1 else f'one {w}'
V = dict(name=cfg['name'], year=year, last_year=year - 1, to=f(s['meta']['to_date']), days=T['active_days'], elapsed=s['meta']['days_elapsed'], commits=T['commits'], mine=T['personal'], work=T['work_and_freelance'],
    streak=s['streak']['days'], streak_from=F(s['streak']['start']), streak_to=F(s['streak']['end']), busiest=s['busiest_day']['commits'], started=q['started'], shipped=q['started_shipped'], dead=q['started_graveyard'], alive=q['started_alive'], buried=len(graves), q4=q['started_q4'], median=num(q['median_active_days']), one_day=q['one_day_projects'],
    gap=win(g0), gap_from=h12(g0), gap_to=h12(g0 + 4), after=win(g0 + 4), after_to=h12(g0 + 8), night=s['habits']['personal_night_pct'], worknight=nt, morning=sum(own[i] for i in range(5, 11)), latest=f"{int(lh) % 12 or 12}:{lm} {'AM' if int(lh) < 12 else 'PM'}",
    cb_name=cb['name'], cb_commits=cb['commits'], cb_span=cb['span_days'], cb_back=cb['came_back'], top_theme=top, top_theme_n=s['themes_year'].get(top, 0), word=mouth['word'], word_n=mouth['n'], claude_from=f(c['covers_from']) if c else '', claude_to=f(c['covers_to']) if c else '', top_langs=', '.join(f'{k} {v}' for k, v in list(s['languages']['year'].items())[:3]))
V['from'] = f(s['meta']['from_date'])
copy = dict(cover_title="{name}'s year in commits", cover_line='{from} to {to}. No glue, some regret.', commits_title='commits, one paper scrap each', commits_line='I showed up on {days} days out of {elapsed}.',
    streak_title='days straight without missing one', streak_line='{streak_from} to {streak_to}, my longest streak.', busiest_note='Busiest day: ' + pl(V['busiest'], 'commit' + 's' * (V['busiest'] != 1)) + '.',
    months_title='Every month, a new obsession', months_note='Black strips are months when it was pretty much all work.' if any(not m['name'] and m['n'] for m in months) else 'The top project of each month, by commits.',
    interests_title='Where the year went', interests_line='{top_theme}: {top_theme_n} commits, more than anything else.', languages_line='Commits by language: {top_langs}.',
    planes_title='ideas thrown into the air', planes_line='{shipped} shipped. {dead} nosedived.' + (' {alive} still in the air.' if q['started_alive'] else '') + (' {q4} of the {started} were thrown after September.' if q['started_q4'] else ''),
    ships_line=(', '.join(ships[:18]) + (f' and {len(ships) - 18} more' if len(ships) > 18 else '') + ((' and ' if ships else '') + pl(hidden_ships, 'private project' + 's' * (hidden_ships > 1)) if hidden_ships else '')) or 'Nothing yet.',
    graves_title='projects we lost in {year}', graves_line='I started {started} and shipped {shipped}. The other {dead} are here' + (f', plus {"one" if old == 1 else old} left over from {year - 1}' if old else '') + '.' + (f' {secret_graves} of the graves are unmarked, those were private.' if secret_graves else ''), last_words='',
    comeback_title='The one I kept coming back to', comeback_line='{cb_commits} commits over {cb_span} days.' + (' I left it {cb_back} times and came back {cb_back} times.' if cb['came_back'] > 1 else ' I left it once and came back.' if cb['came_back'] else ''), comeback_foot='',
    talk_title='How I talk to computers', talk_git='To git, for the permanent record', mouth_label=label, mouth_line=mline,
    vanish_title='Most days I vanish from {gap_from} to {gap_to}', vanish_line='{gap} commits in those four hours, all year. Then {after} in the next four.', vanish_sign='where was I?', night_line='{night}% of my own commits land between 10 PM and 5 AM.' + (" At my day job it's {worknight}%." if nt is not None else ''), latest_line='Latest commit: {latest}.',
    personality_label='Developer personality', personality='', summary_title='That was my year. How was yours?', summary_name="{name}'s {year}", summary_line='Latest commit {latest}. {night}% of my own code after 10 PM.' + (' Said “{word}” to Claude {word_n} times since {claude_from}.' if c else ''), summary_foot='{from} to {to}. Merges and duplicates not counted.')
if q['started_alive']: copy['graves_line'] = copy['graves_line'].replace('The other {dead} are', 'The {dead} that died ' + ('is' if V['dead'] == 1 else 'are'))
if not graves: copy['graves_line'] = 'I started {started} and shipped {shipped}. Nothing died. Suspicious.'
copy['not'] = [['Not a marathon runner.', 'The median project got {median} days of commits.'], ['Not lazy either.', '{started} projects started, {shipped} shipped.'], ['Not a morning person.', '{morning} of my own {mine} commits came between 5 and 11 AM.']]
copy['traits'] = [['Starts', '{started} projects this year'], ['Ships', '{shipped} of them'], ['At night', '{night}% of my own commits after 10 PM'], ['Returns', 'to {cb_name}, ' + {0: 'eventually', 1: 'once so far'}.get(cb['came_back'], '{cb_back} times so far')]]
bad = set(cfg.get('copy', {})) - set(copy); copy.update(cfg.get('copy', {}))


def fill(x, where):
    if isinstance(x, list): return [fill(y, where) for y in x]

    def one(m):
        k = m[1]
        if k.startswith('theme:'):  # {theme:AI tools} or {theme:AI tools:Oct}
            _, t, *mm = k.split(':'); return str(next((z['themes'].get(t, 0) for z in months if z['m'] == mm[0]), 0) if mm else s['themes_year'].get(t, 0))
        if k.startswith('word:') and c: return str(c['words'][k[5:]])
        if k.startswith('lang:'): return str(s['languages']['year'].get(k[5:], 0))
        if k not in V: raise SystemExit(f'Unknown placeholder {{{k}}} in {where}. Known: {", ".join(sorted(V))}')
        return str(V[k])
    return re.sub(r'\{([^{}]+)\}', one, x)


if bad: raise SystemExit(f'Unknown copy keys in config.json: {sorted(bad)}')
if not copy['personality']: print('!! copy.personality is empty. Pick one the numbers support, then rebuild.'); copy['personality'] = 'Nameless'
raw = copy; copy = {k: fill(v, k) for k, v in copy.items()}
msgs = cfg['messages'][:5] or s['messages']['shortest'][:3]
if not cfg['messages']: print('!! No messages picked. Using the three shortest; check them before sharing.')
page = dict(year=str(year), commits=V['commits'], mine=V['mine'], work=V['work'], streak=dict(n=V['streak']), months=months, themes=s['themes_year'], hidden_theme=HT, started=V['started'], shipped=V['shipped'], dead=V['dead'], alive=V['alive'], buried=V['buried'],
    graves=[dict(name=p['name'], dates=f(p['first']) if p['first'] == p['last'] else f"{f(p['first'])} – {f(p['last'])}") for p in shown], comeback=dict(name=cb['name'], back=cb['came_back']), msgs=msgs, mouth=mouth, hours=hr, gap_start=g0, gap_from=V['gap_from'], gap_to=V['gap_to'], copy=copy)
b = lambda p: base64.b64encode(open(f'{SKILL}/assets/fonts/{p}.woff2', 'rb').read()).decode()
fonts = ''.join(f"@font-face{{font-family:{n};font-weight:{w};src:url(data:font/woff2;base64,{b(p)}) format('woff2')}}\n" for n, w, p in [('Caslon', 400, 'caslon'), ('Cabin', 500, 'cabin-500'), ('Cabin', 700, 'cabin-700')])
esc = lambda t: t.replace('&', '&amp;').replace('<', '&lt;').replace('"', '&quot;'); title = esc(fill("{name}'s {year}, in paper", 'title')); desc = 'A year of git commits, cut out of paper.'; url = cfg.get('url', '').rstrip('/')
meta = f'<meta name="description" content="{desc}">' + (f'\n<link rel="canonical" href="{esc(url)}">\n<meta property="og:type" content="website"><meta property="og:url" content="{esc(url)}"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:image" content="{esc(url)}-card.png"><meta name="twitter:card" content="summary_large_image">' if url else '')
A = f'{SKILL}/assets/'; js = lambda o: json.dumps(o, ensure_ascii=False).replace('</', '<\\/')
sub = dict(__FONTS__=fonts, __DATA__=js(page), __GLYPHS__=open(A + 'glyphs.json').read(), __APP__=open(A + 'app.js').read(), __TITLE__=title, __META__=meta)
o = re.sub('__(FONTS|DATA|GLYPHS|APP|TITLE|META)__', lambda m: sub[m[0]], open(A + 'index.html').read())
open(f'{WS}/wrapped.html', 'w').write(o); json.dump(dict(raw=raw, names=[p['name'] for p in shown] + ships + [cb['name']], msgs=msgs, personality=copy['personality']), open(f'{WS}/private/copy.json', 'w'), ensure_ascii=False, indent=1)
if cfg.get('captions'):
    open(f'{WS}/captions.md', 'w').write(f"numbers as of {V['to']}, refilled every time build.py runs\n" + ''.join(f"\n## {i}. {x['title']} (image: export/{x['image']})\n" + ''.join(f'\n### {k}\n{fill(x[k], "captions")}\n' for k in ('x', 'linkedin') if k in x) for i, x in enumerate(cfg['captions'], 1)))
print('wrapped.html', len(o) // 1024, 'KB')
