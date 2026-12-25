#!/usr/bin/env python3
"""config.json + git logs -> stats.json.  Usage: build_stats.py [--until YYYY-MM-DD]
Offline and read-only. Work repos are reduced to combined totals before anything is stored:
no names, no messages, no paths. Hidden projects are stored as "a private project"."""
import argparse, collections as C, glob, statistics as S
from common import *
CFG = config(); YEAR = CFG['year']; TZ = ZoneInfo(CFG['timezone']); ROOTS = CFG['roots']; WORK = CFG['work_roots']
ap = argparse.ArgumentParser(); ap.add_argument('--until'); A = ap.parse_args()
now = D.datetime.now(TZ); start = D.datetime(YEAR, 1, 1, tzinfo=TZ)
end = min(now, D.datetime(YEAR + 1, 1, 1, tzinfo=TZ), D.datetime.fromisoformat(A.until).replace(tzinfo=TZ) + D.timedelta(days=1) if A.until else now)
today = (end - D.timedelta(seconds=1)).date()
MINE = {e.lower() for e in json.load(open(f'{WS}/private/identities.json'))['authors']}
PROJ = CFG['projects']; QUIET = CFG['quiet_days']; CLS = CFG['github']; GH = f'{WS}/private/gh'; JOB = CFG.get('day_job_roots', WORK)
cls = lambda rel, k: rel.startswith('github/') and rel[7:].startswith(tuple(CLS[k]))
SKIP_DIR = {'node_modules', 'vendor', 'third_party', 'dist', 'build', 'out', '.next', '.venv', 'venv', '__pycache__', 'Pods', 'target', 'coverage', '.netlify', '.vercel', 'generated', '__generated__', '.yarn'}
SKIP_FILE = re.compile(r'(^|/)(package-lock\.json|yarn\.lock|pnpm-lock\.yaml|deno\.lock|uv\.lock|poetry\.lock|Cargo\.lock|Gemfile\.lock|composer\.lock|go\.sum|bun\.lockb?|Package\.resolved|next-env\.d\.ts)$|\.min\.(js|css)$|\.map$|\.generated\.|_pb2\.py$|\.snap$|\.tsbuildinfo$', re.I)
LANG = {'.ts': 'TypeScript', '.tsx': 'TypeScript', '.mts': 'TypeScript', '.js': 'JavaScript', '.jsx': 'JavaScript', '.mjs': 'JavaScript', '.cjs': 'JavaScript', '.py': 'Python', '.swift': 'Swift', '.css': 'CSS', '.scss': 'CSS', '.html': 'HTML', '.sql': 'SQL', '.sh': 'Shell', '.metal': 'Metal', '.go': 'Go', '.rs': 'Rust', '.java': 'Java', '.md': 'Markdown', '.mdx': 'Markdown'}


def newpath(p):
    p = re.sub(r'\{[^{}]*? => ([^{}]*?)\}', r'\1', p); return p.split(' => ')[-1].replace('//', '/')


def skipped(p): return any(x in SKIP_DIR for x in p.split('/')[:-1]) or bool(SKIP_FILE.search(p))


commits = []; shas = set(); keys = set(); dropped = C.Counter(); scanned = 0; first_ever = {}
mirrors = sorted(glob.glob(GH + '/*.git'))
for r in sorted(set(repos(ROOTS))) + mirrors:  # laptop first, so GitHub only adds what is missing
    bare = r in mirrors; rel = 'github/' + os.path.basename(r)[:-4] if bare else os.path.relpath(r, H); work = under(rel, WORK) or cls(rel, 'work') or cls(rel, 'day_job'); job = under(rel, JOB) or cls(rel, 'day_job'); scanned += 1
    raw = git(r, 'log', '--exclude=refs/stash', '--exclude=refs/original/*', '--all', '--no-merges', *(['--no-renames', '--name-only'] if bare else ['-M', '--numstat']),  # mirrors hold no file contents
              '--format=%x1e%H%x1f%ae%x1f%at%x1f%s%x1f%b%x1f')
    for c in reversed(raw.split('\x1e')[1:]):  # oldest first, so same-second commits keep their order
        sha, ae, at, subj, body, nums = c.split('\x1f', 5)
        if ae.lower() not in MINE: continue
        t = D.datetime.fromtimestamp(int(at), TZ)
        first_ever[rel] = min(first_ever.get(rel, t), t)
        if not (start <= t < end): continue
        if sha in shas or (at, subj) in keys: dropped['duplicate_or_rewritten'] += 1; continue
        shas.add(sha); keys.add((at, subj))
        files = []; skipf = 0
        for l in nums.strip().split('\n'):
            q = ['0', '0', l] if bare and l else l.split('\t')
            if len(q) != 3: continue
            p = newpath(q[2])
            if skipped(p): skipf += 1; continue
            files.append((p, int(q[0]) if q[0] != '-' else 0, int(q[1]) if q[1] != '-' else 0))
        if skipf and not files: dropped['only_lock_or_generated'] += 1; continue
        commits.append(dict(t=t, rel=rel, work=work, job=job, bare=bare, s=subj, files=files, ai='claude' in body.lower() and 'co-authored-by' in body.lower()))
commits.sort(key=lambda c: c['t'])
if all(c['work'] for c in commits): raise SystemExit('No personal commits found this year. Check private/identities.json, roots and work_roots.')
P = [c for c in commits if not c['work']]; W = [c for c in commits if c['work']]
unknown = sorted({c['rel'] for c in P} - set(PROJ))
if unknown: print('Unnamed on the page (hidden for now; add to config.json to name them):', unknown)
HID = 'a private project'
name = lambda c: HID if PROJ.get(c['rel'], {'hide': 1}).get('hide') else PROJ[c['rel']]['name']
HTHEME = 'Private, unnamed'
theme = lambda c: HTHEME if name(c) == HID else PROJ[c['rel']].get('theme', 'Other')
day = lambda c: c['t'].date(); fmt = lambda d: d.isoformat(); hm = lambda t: t.strftime('%H:%M')


def streak(cs):
    ds = sorted({day(c) for c in cs}); best = (0, None, None); s = prev = None
    for d in ds:
        if not (prev and (d - prev).days == 1): s = d
        prev = d; n = (d - s).days + 1
        if n > best[0]: best = (n, s, d)
    return dict(days=best[0], start=fmt(best[1]), end=fmt(best[2]))


def gap(cs):
    ds = sorted({day(c) for c in cs}); b = max((((y - x).days - 1, x, y) for x, y in zip(ds, ds[1:])), default=(0, ds[0], ds[0]))
    return dict(days=b[0], after=fmt(b[1]), until=fmt(b[2]))


def busiest(cs):
    d, n = C.Counter(day(c) for c in cs).most_common(1)[0]; x = [c for c in cs if day(c) == d]
    return dict(date=fmt(d), weekday=d.strftime('%A'), commits=n, personal=sum(not c['work'] for c in x), work=sum(c['work'] for c in x), projects=sorted({name(c) for c in x if not c['work']}), first=hm(x[0]['t']), last=hm(x[-1]['t']))


def latest(cs):
    c = max(cs, key=lambda c: ((c['t'].hour - 5) % 24, c['t'].minute))  # a day runs 5 AM to 5 AM
    return dict(time=hm(c['t']), date=fmt(day(c)), project='(work)' if c['work'] else name(c), message=None if c['work'] else c['s'])


months = [f'{YEAR}-{m:02d}' for m in range(1, today.month + 1)]; mo = lambda c: c['t'].strftime('%Y-%m')
projects = []
for rel in sorted({c['rel'] for c in P if not cls(c['rel'], 'other')}):
    cs = [c for c in P if c['rel'] == rel]; cfg = PROJ.get(rel, {}); hid = rel not in PROJ or bool(cfg.get('hide')); a, b = cs[0]['t'].date(), cs[-1]['t'].date(); q = (today - b).days
    ds = sorted({day(c) for c in cs}); ship = cfg.get('shipped')
    projects.append(dict(name=HID if hid else cfg['name'], what=None if hid else cfg.get('what'), theme=None if hid else cfg.get('theme', 'Other'), commits=len(cs), active_days=len(ds), first=fmt(a), last=fmt(b),
        span_days=(b - a).days + 1, quiet_days=q, came_back=sum((y - x).days >= 7 for x, y in zip(ds, ds[1:])), started_this_year=first_ever[rel].year == YEAR,
        status='shipped' if ship else ('graveyard' if q >= QUIET else 'alive'), shipped_as=ship, last_words=None if hid else cs[-1]['s'], hide=hid))
projects.sort(key=lambda p: (p['first'], p['name']))
st = [p for p in projects if p['started_this_year']]
monthly = []
for m in months:
    pc = C.Counter(c['rel'] for c in P if mo(c) == m); w = sum(mo(c) == m for c in W); top = pc.most_common(1)
    monthly.append(dict(month=m, total=sum(pc.values()) + w, personal=sum(pc.values()), work=w, projects_touched=len(pc), obsession=dict(name=HID if top[0][0] not in PROJ or PROJ[top[0][0]].get('hide') else PROJ[top[0][0]]['name'], commits=top[0][1]) if top else None, themes=dict(C.Counter(theme(c) for c in P if mo(c) == m))))


def langs(cs):
    n = C.Counter()
    for c in cs:
        for l in {LANG.get(os.path.splitext(p)[1].lower()) for p, _, _ in c['files']} - {None, 'Markdown'}: n[l] += 1
    return dict(n.most_common())


conv = lambda cs: round(100 * sum(bool(re.match(r'(feat|fix|chore|docs|refactor|style|test|perf|ci|build)(\(.+?\))?!?:', c['s'])) for c in cs) / len(cs)) if cs else None
low = [c['s'].lower() for c in P]; rep = C.Counter(c['s'] for c in P)
hours = C.Counter(c['t'].hour for c in commits); wd = C.Counter(c['t'].strftime('%A') for c in commits)
days = {day(c) for c in commits}; pdays = {day(c) for c in P}; wdays = {day(c) for c in W}; ndays = (today - start.date()).days + 1
burst = lambda cs: len(cs) and round(100 * sum((y['t'] - x['t']).total_seconds() < 60 and x['rel'] == y['rel'] for x, y in zip(cs, cs[1:])) / len(cs))
night = lambda cs: len(cs) and round(100 * sum(c['t'].hour < 5 or c['t'].hour >= 22 for c in cs) / len(cs))
weekend = lambda cs: len(cs) and round(100 * sum(c['t'].weekday() > 4 for c in cs) / len(cs))
# Claude transcripts: counts only; no text and no folder names are kept
WORDS = CFG.get('claude_words') or dict(bro=r'\bbro+\b', ffs=r'\bffs\b|for fucks? sake', wtf=r'\bwtf\b', please=r'\b(please|pls|plz)\b', thanks=r'\b(thanks|thank you|thx|ty)\b')
seen = set(); cc = C.Counter(); cdays = set(); sess = set(); words = []; ch = C.Counter(); times = []
for f in glob.glob(f'{H}/.claude/projects/**/*.jsonl', recursive=True):
    if 'subagents' in f: continue
    for l in open(f, errors='ignore'):
        if '"user"' not in l: continue
        try: d = json.loads(l)
        except ValueError: continue
        if d.get('type') != 'user' or d.get('isSidechain') or d.get('isMeta') or d.get('uuid') in seen: continue
        m = (d.get('message') or {}).get('content')
        if isinstance(m, list):
            if any(isinstance(x, dict) and x.get('type') == 'tool_result' for x in m): continue
            m = '\n'.join(x.get('text', '') for x in m if isinstance(x, dict))
        if not isinstance(m, str): continue
        t = D.datetime.fromisoformat(d['timestamp'].replace('Z', '+00:00')).astimezone(TZ)
        if not (start <= t < end): continue
        seen.add(d.get('uuid'))
        if m.startswith('[Request interrupted'): cc['interruptions'] += 1; continue
        if (d.get('origin') or {}).get('kind') != 'human' and d.get('promptSource') != 'typed': continue
        x = m.lower().strip()
        if not x or x.startswith('<'): continue
        n = len(x.split()); cc['prompts'] += 1; cdays.add(t.date()); sess.add(d.get('sessionId')); ch[t.hour] += 1; times.append(t); words.append(n)
        if n <= 200:  # longer ones are mostly pastes, not the person talking
            for k, rx in WORDS.items(): cc['w:' + k] += len(re.findall(rx, x))
        cc['just_update'] += bool(re.fullmatch(r'updates?\s*\?*', x))
        cc['just_continue'] += bool(re.fullmatch(r'(continue|go on|carry on|keep going)( ts| pls| please)?[.!]*', x))
        cc['five_words_or_less'] += n <= 5
stat = lambda s: sum(p['status'] == s for p in st)
out = dict(
    meta=dict(generated=now.isoformat(timespec='minutes'), from_date=fmt(start.date()), to_date=fmt(today), days_elapsed=ndays, timezone=CFG['timezone'], repos_scanned=scanned, repos_with_my_commits=len({c['rel'] for c in commits}), identities_used=len(MINE), dropped=dict(dropped),
              scope='Repos on this laptop plus GitHub repos pushed this year. Merges and duplicate commits are skipped, so this is lower than the GitHub profile count.'),
    totals=dict(commits=len(commits), personal=len(P), work_and_freelance=len(W), active_days=len(days), active_pct=round(100 * len(days) / ndays), from_laptop=sum(not c['bare'] for c in commits), added_from_github=sum(c['bare'] for c in commits), personal_ai_coauthored_trailers=sum(c['ai'] for c in P)),
    streak=streak(commits), streak_personal=streak(P), longest_gap=gap(commits), longest_gap_personal=gap(P),
    busiest_day=busiest(commits), busiest_day_personal=busiest(P), latest_night=latest(commits), latest_night_personal=latest(P),
    hours={h: hours[h] for h in range(24)}, hours_personal={h: sum(c['t'].hour == h for c in P) for h in range(24)}, weekdays=dict(wd.most_common()),
    calendar={fmt(d): n for d, n in sorted(C.Counter(day(c) for c in commits).items())}, monthly=monthly, projects=projects,
    project_summary=dict(touched=len(projects), started=len(st), started_shipped=stat('shipped'), started_alive=stat('alive'), started_graveyard=stat('graveyard'), graveyard_total=sum(p['status'] == 'graveyard' for p in projects),
        median_span_days=S.median([p['span_days'] for p in st] or [0]), median_active_days=S.median([p['active_days'] for p in st] or [0]), one_day_projects=sum(p['active_days'] == 1 for p in st), started_since_july=sum(p['first'] >= f'{YEAR}-07-01' for p in st), started_q4=sum(p['first'] >= f'{YEAR}-10-01' for p in st)),
    came_back=[{k: p[k] for k in ('name', 'came_back', 'active_days', 'span_days', 'commits')} for p in sorted(projects, key=lambda p: (-p['came_back'], -p['active_days']))[:5]],
    languages=dict(unit='commits touching the language, own projects only', year=langs(P), by_month={m: langs([c for c in P if mo(c) == m]) for m in months}),
    themes_year=dict(C.Counter(theme(c) for c in P).most_common()),
    messages=dict(conventional_pct_by_month={m: conv([c for c in P if mo(c) == m]) for m in months}, repeated=[x for x in C.Counter(c['s'] for c in P if name(c) != HID).most_common(8) if x[1] > 1], shortest=sorted((m for m in rep if m and not all(c['rel'] not in PROJ or PROJ[c['rel']].get('hide') for c in P if c['s'] == m)), key=len)[:12], says_fix=sum(bool(re.search(r'\bfix', m)) for m in low), partial_batches=sum('(partial)' in s for s in low), redesigns=sum('redesign' in s for s in low), renames=sum('rename' in s or 'rebrand' in s for s in low)),
    habits=dict(night_def='22:00-04:59', personal_night_pct=night(P), work_night_pct=night([c for c in W if c['job']]) if any(c['job'] for c in W) else None, personal_weekend_pct=weekend(P), work_weekend_pct=weekend(W), personal_within_60s_of_previous_pct=burst(P), work_days=len(wdays), personal_days=len(pdays), both_days=len(wdays & pdays),
        personal_weekday_10_to_18=sum(c['t'].weekday() < 5 and 10 <= c['t'].hour < 18 for c in P), commits_14_to_18=sum(14 <= c['t'].hour < 18 for c in commits), commits_18_to_22=sum(18 <= c['t'].hour < 22 for c in commits), commits_22_to_02=sum(c['t'].hour >= 22 or c['t'].hour < 2 for c in commits)),
    claude=dict(note='Only transcripts still on disk. NOT a full-year number.', covers_from=fmt(min(times).date()), covers_to=fmt(max(times).date()), active_days=len(cdays), sessions=len(sess), median_words=S.median(words), peak_hour=ch.most_common(1)[0][0],
        words={k: cc['w:' + k] for k in WORDS}, **{k: cc[k] for k in ('prompts', 'interruptions', 'just_update', 'just_continue', 'five_words_or_less')}) if times else None)
# names that must never reach the page; verify.py looks for them
secret = ({os.path.basename(c['rel']).split('__')[-1] for c in commits if c['work'] or name(c) == HID} | {v.get('name', '') for v in PROJ.values() if v.get('hide')}) - {''} - {v['name'] for v in PROJ.values() if not v.get('hide')}
json.dump(sorted(secret), open(f'{WS}/private/hidden_names.json', 'w'), indent=1)
json.dump(out, open(f'{WS}/stats.json', 'w'), indent=1, ensure_ascii=False)
print('stats.json written:', out['totals'])
