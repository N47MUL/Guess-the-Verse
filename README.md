# Guess the Verse – Quran quiz

An interactive Quran quiz in plain HTML, CSS and JavaScript (no build step, no dependencies).

**Modes:** Guess the Surah (general quiz) · Match Mode (4 rounds, rising difficulty, points multipliers, 50:50) · Jackpot (2 or 3 minute timed run) · Surah Practice (any of the 114 Surahs, Easy/Medium/Hard: meanings, verse numbers, complete the verse, next verse, missing word).

## Deploy on GitHub Pages
1. Create a new repository on GitHub and upload **the contents of this folder** (so `index.html` is at the repo root).
2. Repo **Settings → Pages → Build and deployment → Source: Deploy from a branch**, pick `main` and `/ (root)`, Save.
3. After a minute the site is live at `https://<your-username>.github.io/<repo-name>/`.

You can also just double-click `index.html` to play locally (verse text works offline).

## Content & sources
- Arabic (Uthmani) and Bangla (Muhiuddin Khan) text are bundled in `data/` (6,236 verses, 114 Surahs, verified by `tools/build_data.py`). Source: [quran-json](https://github.com/risan/quran-json) (CC BY-SA 4.0; Arabic from The Noble Qur'an Encyclopedia, Bangla from Tanzil.net). A few verses in the source had corrupted Bangla conjuncts; they are repaired in `tools/build_data.py` (list of fixed verses is in that file) – worth a quick proofread.
- Audio is streamed from [EveryAyah.com](https://everyayah.com) (Shuraim, Sudais, Yasser ad-Dosari, Alafasy, Husary) and needs internet. Reciter folders are in `js/audio.js`.
- Fonts bundled: Amiri Quran, Noto Sans Bengali, Cinzel (SIL OFL).
- Illustrations: 41 original SVG scenes (`js/art.js`), chosen only when the verse itself mentions the subject (`js/themes.js`), otherwise an Islamic pattern. No depiction of Allah or prophets. See `tools/art-gallery.html`.

## Quiz accuracy notes
"Which Surah?" questions only use verses whose exact text appears in one Surah, so answers are never ambiguous. Long verses get bonus reading time.
