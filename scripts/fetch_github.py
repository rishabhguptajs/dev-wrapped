#!/usr/bin/env python3
"""Mirror commit history (no file contents) of every GitHub repo you can see that was pushed this year,
into private/gh. Resumable. A repo that fails is listed, never counted as zero. Needs the gh CLI."""
import concurrent.futures as F, shutil, sys
from common import *
cfg = config(); dst = f'{WS}/private/gh'; os.makedirs(dst, exist_ok=True)
for _ in range(4):
    r = subprocess.run(['gh', 'api', '--paginate', 'user/repos?per_page=100&affiliation=owner,collaborator,organization_member', '--jq', f'.[]|select(.pushed_at!=null and .pushed_at>="{cfg["year"] - 1}-12-31")|.full_name'], capture_output=True, text=True)
    if r.returncode == 0: break
else: sys.exit('could not list repos: ' + r.stderr[:200])


def one(n):
    d = os.path.join(dst, n.replace('/', '__') + '.git'); err = ''
    for _ in range(3):
        if os.path.isdir(d) and not os.path.exists(d + '/ok'): shutil.rmtree(d)  # a half-finished clone of ours
        c = ['git', '-C', d, 'fetch', '-q', '--prune', 'origin', '+refs/heads/*:refs/heads/*'] if os.path.isdir(d) else ['gh', 'repo', 'clone', n, d, '--', '--bare', '--filter=blob:none', '-q']
        try:
            p = subprocess.run(c, capture_output=True, text=True, timeout=150)
            if p.returncode == 0: open(d + '/ok', 'w').close(); return n, ''
            err = p.stderr.strip()[-120:]
        except subprocess.TimeoutExpired: err = 'timeout'
    return n, err


with F.ThreadPoolExecutor(6) as ex: res = list(ex.map(one, r.stdout.split()))
bad = [x for x in res if x[1]]; print(len(res) - len(bad), 'ok,', len(bad), 'failed'); [print(' ', *b) for b in bad]; sys.exit(bool(bad))
