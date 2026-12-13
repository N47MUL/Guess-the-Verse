# Turning on optional login (Supabase) – step by step

Guests can always play without logging in. This guide switches on the **optional** account: a player picks any name and any password (no length or character rules), and their performance, streak, XP, coins, Learn and Memorisation progress follow them to any device. You, the owner, see every player's data in the Supabase dashboard.

Until you finish step 4 the site behaves exactly as before and no login button is shown.

## 1. Create a free Supabase project
1. Go to <https://supabase.com>, sign up (free) and click **New project**.
2. Pick any name (e.g. `guess-the-verse`), set a **database password** (keep it private, the website never uses it) and choose the region nearest your players.
3. Wait about a minute until the project is ready.

## 2. Run the SQL
1. In the left menu open **SQL Editor** → **New query**.
2. Open [`supabase/setup.sql`](../supabase/setup.sql) from this repo, copy **everything**, paste it into the editor and press **Run**. You should see "Success. No rows returned".
   (Running it again later is safe.)

What it creates: a `players` table (name, bcrypt password hash, summary columns and the full progress), a `player_sessions` table, and five functions (`gtv_signup`, `gtv_login`, `gtv_load`, `gtv_save`, `gtv_logout`). Row Level Security is on with no policies, so the public key cannot read or change any table directly. Only those five functions are reachable, and they check the password / login token first.

## 3. Copy the URL and the public key
1. **Project Settings** (gear icon) → **API** (or **API Keys**).
2. Copy the **Project URL**, e.g. `https://abcdxyzcompany.supabase.co`.
3. Copy the **anon public** key (newer projects call it the **publishable** key, `sb_publishable_…`).

> Use only the anon/publishable key. **Never** paste the `service_role` / `secret` key anywhere in this repo: it bypasses all security.

## 4. Put them in `js/config.js`
```js
window.GTV_CONFIG = {
  SUPABASE_URL: 'https://abcdxyzcompany.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOi... (or sb_publishable_...)',
};
```
Commit and push (GitHub Pages redeploys in a minute). The anon/publishable key is meant to be public; the SQL above is what keeps the data safe.

## 5. See all players' data (owner)
**Table Editor → `players`**. One row per player:

| column | meaning |
| --- | --- |
| `name` | the name they chose |
| `level`, `xp`, `coins` | progress |
| `day_streak`, `best_streak` | Daily Challenge streak now / best |
| `answered`, `accuracy` | questions answered, % correct |
| `learned`, `memorised` | Learn Mode verses known / Memorisation verses in boxes 3+ |
| `data` | full progress as JSON (achievements, mistakes, shop, spaced-repetition boxes, per-Surah stats) |
| `last_login`, `updated_at`, `created_at` | activity |
| `pass_hash` | bcrypt hash. Nobody, including you, can read the password back |

You can sort/filter in the Table Editor, or use **SQL Editor**, e.g. `select name, level, xp, day_streak from players order by xp desc;`. To delete a player, delete their row (their login sessions go with it). To reset a forgotten password, set a new hash: `update players set pass_hash = crypt(encode(digest('NEWPASSWORD','sha256'),'hex'), gen_salt('bf',10)) where name_key = 'their name in lower case';`

## How progress merges
* **First login** (guest progress meets the account): counters are added up (XP, coins, answers…), achievements, learned verses and mistakes are combined, the better Memorisation box and the longer best streak win.
* **Later syncs** (same history on both sides): each value keeps the larger one, so nothing is double counted. Spending coins on one device can be undone by another device that still has the old balance; this is the trade-off of merging without a server-side ledger.
* Changes upload ~2.5 s after you play, when the tab is hidden, and when you press **Sync now**. Logging out clears this device (the data stays in the account).
* The profile photo stays on the device only.

## Good to know
* Passwords are hashed with bcrypt (after SHA-256, so length is unlimited) inside the database. They travel over HTTPS to Supabase.
* There is no email, so **no password reset** for players (you can reset one by SQL as above).
* There is no rate limit on login attempts and short or empty passwords are allowed, as requested. If abuse appears later, add a limit in the SQL functions or Supabase's network restrictions.
* The free plan pauses a project after a week of no activity; open the dashboard and click **Restore** if that happens.
