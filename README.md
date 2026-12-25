# dev-wrapped

Spotify Wrapped for your git commits. 12 animated slides, all cut out of paper, in one HTML file that works offline.

![summary card](docs/summary.png)

Example: https://rishabhguptajs.vercel.app/wrapped

## Install

```
git clone https://github.com/rishabhguptajs/dev-wrapped ~/.claude/skills/dev-wrapped
```

Then ask for "my dev wrapped". [SKILL.md](SKILL.md) has the full steps if you want to run the scripts by hand.

## What it does

- reads your commits from the laptop and GitHub, without merges, duplicates or lockfiles
- finds your streak, monthly obsessions, dead projects, the hours you vanish, and the project you keep going back to
- hides every project name until you approve it, and only ever shows work as one total
- rechecks every number on the slides, then exports the images

Needs python 3.9+, git, node 22+, Chrome and the gh CLI. Tested on macOS only.

Fonts: Bowlby One, Libre Caslon Display and Cabin, all SIL Open Font License.
