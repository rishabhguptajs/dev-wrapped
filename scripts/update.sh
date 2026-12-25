#!/bin/sh
# Run from the workspace: fresh stats, page, tests, number check, images. Pass --no-github to skip GitHub.
S="$(cd "$(dirname "$0")" && pwd)"; export PYTHONDONTWRITEBYTECODE=1
if [ "$1" != "--no-github" ]; then python3 "$S/fetch_github.py" || exit 1; fi
python3 "$S/build_stats.py" && python3 "$S/build.py" && node "$S/check.mjs" test && python3 "$S/verify.py" && node "$S/check.mjs" shots && echo "Done: wrapped.html, export/"
