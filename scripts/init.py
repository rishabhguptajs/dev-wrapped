#!/usr/bin/env python3
"""Draft a workspace. Read-only on every repo; writes config.json and private/identities.json here.
Usage: init.py --name Ada --year 2026 --roots dev,work --work-roots work [--timezone Asia/Kolkata]
Paths are relative to your home folder. Every project starts hidden, so nothing is public until you approve it."""
import argparse, collections as C
from common import *
ap = argparse.ArgumentParser(); ap.add_argument('--name', required=True); ap.add_argument('--year', type=int, required=True); ap.add_argument('--roots', required=True); ap.add_argument('--work-roots', default=''); ap.add_argument('--timezone')
A = ap.parse_args(); sp = lambda s: [x.strip().strip('/') for x in s.split(',') if x.strip()]
if os.path.exists(f'{WS}/config.json'): raise SystemExit('config.json already exists here; edit it instead.')
tz = A.timezone or os.path.realpath('/etc/localtime').split('zoneinfo/')[-1]; ZoneInfo(tz)
glob_ = lambda k: subprocess.run(['git', 'config', '--global', k], capture_output=True, text=True).stdout.strip().lower()
mine = {glob_('user.email')} - {''}; myname = glob_('user.name'); who = C.Counter(); proj = {}; work = sp(A.work_roots); start = D.datetime(A.year, 1, 1, tzinfo=ZoneInfo(tz)).timestamp()
found = sorted(set(repos(sp(A.roots))))
for r in found:
    e = git(r, 'config', '--local', 'user.email').strip().lower()
    if e: mine.add(e)
logs = {}
for r in found:
    logs[r] = [l.split('\x1f') for l in git(r, 'log', '--all', '--no-merges', '--format=%ae%x1f%an%x1f%at').splitlines()]
    for e, n, t in logs[r]:
        if int(t) >= start and e.lower() not in mine and ((myname and n.lower() == myname) or A.name.lower() in (n + e).lower()): who[f'{n} <{e.lower()}>'] += 1
for r in found:
    rel = os.path.relpath(r, H); n = sum(int(t) >= start and e.lower() in mine for e, _, t in logs[r])
    if n and not under(rel, work): proj[rel] = dict(name=os.path.basename(rel), theme='Web apps', hide=True, _commits=n)
os.makedirs(f'{WS}/private', exist_ok=True)
json.dump(dict(note='Local only. A commit is mine if its author is here.', authors=sorted(mine)), open(f'{WS}/private/identities.json', 'w'), indent=1)
json.dump(dict(name=A.name, year=A.year, timezone=tz, roots=sp(A.roots), work_roots=work, quiet_days=30, url='',
    github=dict(_note='Name prefixes like owner__repo. work and day_job are combined totals; other is not your project.', work=[], day_job=[], other=[]),
    projects=dict(sorted(proj.items(), key=lambda k: -k[1]['_commits'])), comeback='', messages=[], claude_words={}, copy={}, captions=[]), open(f'{WS}/config.json', 'w'), indent=1, ensure_ascii=False)
open(f'{WS}/.gitignore', 'w').write('private/\nconfig.json\nstats.json\n')
print(len(found), 'repos,', len(proj), 'personal projects with your commits. Identities used:', len(mine), '(private/identities.json)')
if who: print('Possible extra identities, ask before adding:'); [print(f'  {n:5} {w}') for w, n in who.most_common(12)]
