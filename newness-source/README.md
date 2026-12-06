# Newness of Life: source files

This folder holds the source for **Newness of Life** (Equipping the Saints, Volume 2). The finished app lives in `../newness-of-life/` and is what people open:
https://iseeeyedoc.github.io/equip-the-saints/newness-of-life/

## What's here

- `course.py`: the 7 stages and 70 session titles, the version number, and the review-copy setting.
- `sessions/`: one file per finished session (for example `s1_2.py` is session 1.2). Each one lists its passages, its screens and its references.
- `refpages.py`: the quick-reference pages and the "promise and God's dwelling" timeline.
- `app.js`, `shell.html`: the app itself (screens, home, stages, settings, timeline).
- `sw.js`, `manifest.webmanifest`, `icons/`: what makes it install on a phone and work offline.
- `build_app.py`: builds the app. `test_app.py`: clicks through it at phone and desktop sizes.

## How a build works

```
python3 -I build_app.py PATH_TO_BSB_USFM ../newness-of-life
```

The Berean Standard Bible text comes from the official BSB files (github.com/BSB-publishing/bsb2usfm). Every verse is pulled from them, and the build stops if any highlighted phrase, "read it again" phrase or quotation does not match the BSB word for word.
