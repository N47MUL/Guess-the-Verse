# Guess the Verse – Quran quiz

An interactive Quran quiz in plain HTML, CSS and JavaScript (no build step, no dependencies).

**Modes:** Guess the Surah (general quiz) · **Choose the Next Verse** (four real verses, each with its own recitation) · Match Mode (4 rounds, rising difficulty, points multipliers, 50:50) · Jackpot (2 or 3 minute timed run) · Surah Practice (any of the 114 Surahs, Easy/Medium/Hard: meanings, verse numbers, complete the verse, next verse, missing word). · **Quran Stories** (whose story is this, which Surah tells it, what a Surah teaches; content in `js/stories.js`, easy to extend).

**Languages:** the whole interface and the verse meanings can be switched between Bangla and English with the toggle in the header (remembered across visits). Light green theme, animated feedback (timers, streak banners, confetti) and an About page with the feature list and developer info.

## Deploy on GitHub Pages
1. Create a new repository on GitHub and upload **the contents of this folder** (so `index.html` is at the repo root).
2. Repo **Settings → Pages → Build and deployment → Source: Deploy from a branch**, pick `main` and `/ (root)`, Save.
3. After a minute the site is live at `https://<your-username>.github.io/<repo-name>/`.

You can also just double-click `index.html` to play locally (verse text works offline).

## Optional login (Supabase)
Players can log in with just a name and password (no rules) to keep progress, streak, XP, coins and Learn/Memorisation progress on any device; guests can still play without logging in. It is off until you add your Supabase URL and anon key in `js/config.js`. Follow **[docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md)**; the database SQL is in `supabase/setup.sql`. Only the public anon key goes in the repo, never the service_role key.

## Content & sources
- Arabic (Uthmani), Bangla (Muhiuddin Khan) and English text are bundled in `data/` (6,236 verses, 114 Surahs, verified by `tools/build_data.py` and `tools/build_english.py`). Source: [quran-json](https://github.com/risan/quran-json) (CC BY-SA 4.0; Arabic and English from The Noble Qur'an Encyclopedia, Bangla from Tanzil.net). A few verses in the source had corrupted Bangla conjuncts; they are repaired in `tools/build_data.py` – worth a quick proofread.
- Audio is streamed from [EveryAyah.com](https://everyayah.com) (Shuraim, Sudais, Yasser ad-Dosari, Alafasy, Husary) and needs internet. Reciter folders are in `js/audio.js`.
- Fonts bundled (SIL OFL, work offline): Amiri Quran and Scheherazade New (Arabic), Hind Siliguri and Baloo Da 2 (Bangla), Nunito (Latin).
- The per-verse illustrations were removed in favour of animations.

## Stage 3: learning and fun
Learn Mode (flashcards by Surah, progress saved on the device) · Juz Mode (Juz 1-30) · Memorisation Test (tap-to-fill word chips, spaced repetition: 1, 3, 7, 14, 30 days) · Duel Mode (two players, one device) · Kids Mode (Surahs 100-114, no timer, stars). Juz boundaries come from Al-Quran Cloud (`data/juz.js`, rebuilt with `tools/build_juz.py`). Run `node tools/validate_stage3.js [quran-uthmani.json]` to check the Juz table for all 6,236 verses and every generated question.

## Stage 2 quiz types
Order the Verses · Verse Number · Makki or Madani · Surah Facts · Fill the Word (audio) · Listen & Guess. Run `node tools/validate_stage2.js` to check every generator against the bundled Quran text (verse counts, uniqueness of ordered verses, Juz anchors, answers).
Makki/Madani uses the classification in `data/surahs.js` (Tanzil metadata via quran-json) and skips Surahs scholars disagree on. Juz uses the standard 30-part start points.

## Quiz accuracy notes
"Which Surah?" questions only use verses whose exact text appears in one Surah, so answers are never ambiguous. "Choose the next verse" only uses question verses whose exact text occurs once in the whole Quran, and every option is a real verse with different text from the answer. Long verses get bonus reading time.
