"""Shared by the scripts. Everything personal lives in the workspace (the folder you run from), never here."""
import datetime as D, json, os, re, subprocess
from zoneinfo import ZoneInfo
H = os.path.expanduser('~'); WS = os.getcwd(); SKILL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PRUNE = ('node_modules', '.git', '.venv', 'venv', 'Library')


def config():
    p = f'{WS}/config.json'
    if not os.path.exists(p): raise SystemExit('No config.json here. cd into the workspace, or run init.py first.')
    return json.load(open(p))


def git(r, *a):
    return subprocess.run(['git', '-C', r, *a], capture_output=True, text=True, errors='replace', env={**os.environ, 'GIT_OPTIONAL_LOCKS': '0', 'GIT_NO_LAZY_FETCH': '1'}).stdout


def repos(roots):
    for root in roots:
        for d, sub, files in os.walk(os.path.join(H, root)):
            if '.git' in sub or '.git' in files: yield d
            sub[:] = [s for s in sub if s not in PRUNE]


def under(rel, roots): return any(rel == r or rel.startswith(r.rstrip('/') + '/') for r in roots)
