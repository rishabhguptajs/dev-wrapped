---
name: dev-wrapped
description: Makes a Spotify Wrapped style story page from a developer's own git history - 12 animated cut-paper slides in one offline HTML file, plus PNGs and a share card. Use when someone asks for their "dev wrapped", "year in commits", "git wrapped", "2026 wrapped", or wants to refresh one they already have.
---

# dev-wrapped

Reads git logs on the laptop and GitHub, works out the year, and fills 12 cut-paper slides. Every number comes from `stats.json`. The scripts are read-only on every repo.

Needs `python3` (3.9+), `git`, `node` 22+, Chrome or Chromium, and `gh` (logged in) if GitHub should count.

## Two folders
- **Skill dir:** this folder. Never put anything personal in it.
- **Workspace:** a folder per person and year, like `~/wrapped-2026`. Run every script from inside it. It holds `config.json`, `stats.json`, `wrapped.html`, `export/` and `private/`. `private/` has emails and repo history: never share or commit it.

## 1. Ask first, in one go
- Which folders hold their code, and which of those are work or client work?
- Should GitHub repos count too? Recommend yes: laptop-only counts come out far too low.
- Is anything secret: a company they don't talk about, a client, an unreleased project?

## 2. Set up
```
mkdir -p ~/wrapped-2026 && cd ~/wrapped-2026
python3 <skill dir>/scripts/init.py --name Ada --year 2026 --roots dev,work --work-roots work
```
Show them the identities it used and the possible extra ones. Add an extra one to `private/identities.json` only if they say it is theirs.

## 3. Get the numbers
```
python3 <skill dir>/scripts/fetch_github.py
python3 <skill dir>/scripts/build_stats.py
```
- If `fetch_github.py` lists a failed repo, run it again. Don't build on a partial count.
- Go through the GitHub repos it found. Put work and client ones in `config.json` under `github.work` (or `github.day_job` for the employer) as `owner__repo` prefixes. Put other people's repos under `github.other`. Those are matched before anything is stored.
- The total is lower than the GitHub profile, which also counts merges, PRs and new repos. Tell them before they ask.

## 4. Approve what is public
Every project starts with `hide: true`. A hidden one still counts, without a name. Show a table of all of them with a suggestion for each, and unhide only what they approve. Then set for each visible project:

| Key | Meaning |
|---|---|
| `name` | what the slide says |
| `theme` | 3 to 5 groups across all projects, like "Web apps" or "Games" |
| `shipped` | only if a stranger can use it now: `live`, `package`, `download` or `source`. Open the link to check |

Not shipped and quiet for `quiet_days` means graveyard. Ask before burying something they may still be working on. A hidden project can still be marked `shipped`.

GitHub-only repos use the key `github/owner__repo`.

## 5. Write the story
Read `stats.json`, then fill `config.json`:
- `messages`: up to 5 real commit messages from visible projects, the funny or desperate ones. Show them before using them.
- `comeback`: the project they kept returning to (see `came_back`). Left empty, it picks one.
- `copy`: any text on the slides. Keys and defaults are in `scripts/build.py`. **Never type a number.** Use placeholders like `{commits}`, `{gap}`, `{night}`, `{theme:Games:Oct}`, `{lang:Python}`, `{word:bro}`, so a later run stays right.
- `copy.personality`: one or two short words, like a tarot card. The drawing is a comet with an eye, so pick something that flies or glows, or redraw that slide in `assets/app.js`. `copy.not` (3 pairs) and `copy.traits` (4 pairs) build up to it. Each line needs a number behind it.
- `copy.last_words`: a dead project's last commit message, if it is funny.
- `captions`: optional list of `{title, image, x, linkedin}`, same placeholders, written how they write.

Roast them a little. Claude chat counts only cover transcripts still on disk, so keep the dates on that slide. The busiest day shows no date on purpose: a work day full of side project commits can get someone in trouble.

## 6. Build and check
```
sh <skill dir>/scripts/update.sh            # everything, or:
sh <skill dir>/scripts/update.sh --no-github
```
It rebuilds, tests taps, swipes, keys and reduced motion, checks text stays on the slide, rechecks each number, looks for hidden names, then exports 12 PNGs (1080x1920) and `summary-square.png` (1080x1080). Fix anything marked FAIL or NOT IN stats.json.

Then look at every slide yourself: `node <skill dir>/scripts/check.mjs sheet <folder>` saves phone and desktop views. Open `wrapped.html` for them.

## 7. Publishing
Only when they ask. Set `url` in `config.json` to the final address for link previews, rebuild, then upload `wrapped.html` and copy `export/summary-square.png` to `<url>-card.png`. Never upload the workspace.

On 31 December, rerun `update.sh` and publish again.

## Changing the look
All drawing is in `assets/app.js`: one function per slide, on a 1080x1920 stage. `paper()` cuts a shape, `big()` cuts letters and puts eyes in the holes, `eye()` adds an eye, `TR` holds the transitions. The pig on the comeback slide suits a money app; swap it if theirs is something else. Fonts are open licence (SIL OFL), see `assets/fonts`.
