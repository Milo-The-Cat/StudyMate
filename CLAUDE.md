# StudyMate: handoff notes for Claude

Read this first in a new session. It exists so the owner never has to re-explain the project.
This file is public (the repo is served by GitHub Pages), so never put passwords, service keys or personal data in it.

## Who and how to talk
- Owner: Azmain ("Made by Azmain (DC-27)"). He writes Banglish (Bangla in English letters).
- **Always reply in Bangla script (বাংলা অক্ষরে)**, short and simple. Explain things plainly, no jargon.
- **Before any change to how the app looks or is laid out, show a clickable sample first (an Artifact) and wait for his "koro".** Bug fixes and plain-text changes can be applied directly.
- After each change: commit, push to `main`, then report briefly in Bangla: what changed, what was tested, what was NOT tested.
- Be honest about limits: the sandbox cannot open the live site or his phone, so say when something is a guess.
- Never touch another app's database. He also has a separate "Syllabus Tracker" app; leave it alone unless he asks.

## What this is
HSC study-progress PWA, with a separate admin website. No build step: every page is one HTML file with plain JS and CSS.
- Live app: https://milo-the-cat.github.io/StudyMate/
- Control Panel (admin site, installable on a phone): https://milo-the-cat.github.io/StudyMate/control-panel.html
- Repo: Milo-The-Cat/studymate, branch `main` (GitHub Pages publishes it, usually in 1-2 minutes).
- Backend: Supabase project `oimeinixlxhcrsjhzhed` (Free plan). Use the Supabase MCP tools (`execute_sql`, `apply_migration`, ...).

## Files
| File | What it is |
|---|---|
| `index.html` | Main app (about 4,900 lines). State object `S`, saved in localStorage `studyTracker.v1` and synced to Supabase. Contains the syllabus (`BASE` array), Pomodoro and free timer, groups and chat, the update banner, the picture-banner popup, and a small built-in admin (Users, Inbox, Groups, Chats). |
| `control-panel.html` | Separate admin site. State `A`, pages in the `VIEWS` object, one delegated click handler on `data-act`. Pages: Overview, Users, Live activity, Inbox, Announcements, Banners, Usage, Groups & chats, Settings. Phone layout: bottom bar plus a More sheet. Desktop and tablet (over 900px): left sidebar and tables. |
| `sw.js` | Main app service worker (network-first). |
| `cp-sw.js` | Control Panel service worker. It only exists so browsers offer "Install app" and never answers or caches requests. |
| `manifest.webmanifest`, `control-panel.webmanifest` | App manifests. The Control Panel has its own blue icons (`admin-icon-*.png`), the main app has the gold ones (`icon-*.png`). |

## Rules that always apply
1. **Bump `<meta name="app-version" content="YYYY.MM.DD.N">` in the file you change on every release.** The in-app Update banner compares this value. Current: main app `2026.12.23.1`, Control Panel `2026.12.15.2`.
2. **The syllabus exists in two files** (`BASE`, `EN` and `toSubj` in `index.html` and again in `control-panel.html`). If a chapter or topic changes in one, change the other, or the per-subject percentages in the Control Panel will be wrong.
3. **Admin features go in the Control Panel only.** Decision made with Azmain: the two apps stay separate and the main app gets no new admin pages. The small admin inside the main app stays as a backup; he may ask to remove it later (keep a backup copy of the code before removing it).
4. Security is enforced in the database, not in the page code. Never rely on hiding a button.

## Database (Supabase)
Tables (public): admin_notes, admins, banner_views, banners, chat_mutes, contact_msgs, groups, members, messages, notice_reads, notices, profiles, push_config, push_subs, signup_config, stats, user_activity, user_devices, user_status, userdata. Storage bucket `banners` (public read, only admins write, 1.5 MB limit, jpeg/png/webp).

Functions (public): `is_admin`, `is_owner`, `is_owner_uid`, `is_member`, `is_muted`, `is_suspended`, `shares_group`, `my_role`, plus the `admin_*` family (users, activity, devices, notices, notice reads, banner stats, contact inbox, signup code, set status/name/note/password/admin, delete user/group, reset progress, add member, sign out user) and user-side ones (`touch_seen`, `touch_device`, `banner_seen`, `notice_mark`, `my_notice_acks`, `create_group`, `join_group`, `send_contact`, `check_signup_code`).

Roles:
- **Owner** (Azmain) can do everything, including adding and removing admins, deleting users, resetting passwords and progress, invite codes, adding accounts, deleting groups.
- **Admin** can view users and progress, rename, message, answer the inbox, send announcements and banners, mute, suspend, and manage group members.
- Nothing an admin does can change or remove an Owner (suspend, mute, sign out, rename, note, message, group changes, deletion). This is enforced inside the functions and row policies.
- Supabase client keys in the page code are the public publishable key. A service-role key must never be committed.

**Lesson learned:** when a row policy calls a helper function, `authenticated` needs EXECUTE permission on it. A missing grant on `is_owner_uid` once broke group leaving, chat and the Groups page. After any policy or function change, test as a normal user and as an admin (for example, run a `DO` block that sets `request.jwt.claims`, switches to role `authenticated`, performs the action, then raises an exception so everything rolls back).

## Features in place
Subject and chapter progress, streaks and heatmap, free timer and Pomodoro in one card, themes (styles 1-12, light and dark, Bangla and English), cloud sync, backup and restore, groups with chat, push, update banner (pull to refresh too), announcements that show "seen" and "Got it" per user (and sync "Got it" across devices), picture-banner popups (frequency: session, every open, daily, once), Usage view (device, theme, mode, language, install status, app version), Owner and Admin roles, separate installable Control Panel.

## How to test without a real phone
- Local server in the repo folder: `python3 -m http.server 8773`. Playwright with the pre-installed Chromium is the only browser available (no WebKit, so iPhone-specific bugs cannot be reproduced).
- The sandbox cannot reach supabase.co or the live site. Tests stub the Supabase library with `page.route('**/supabase.min.js', ...)` and fake RPC results. Use `service_workers='block'` when testing reloads.
- Check at desktop width (about 1100px) and phone width (390px): no JS errors, no horizontal scroll, every page renders, Owner and Admin both.
- Syntax check: extract the biggest `<script>` and run `node --check`.
- The earlier test scripts were not saved in the repo. Rebuild small ones as needed.

## Open items (nothing is half-done)
- Logo redesign: two rounds of samples shown, none chosen, nothing applied.
- "Strict focus" Pomodoro option (do not count time spent outside the app): idea only, he has not picked option A or B.
- A list of 12 feature ideas (exam-marks tracker, per-subject study time, mistake notebook, flashcards, weekly goals, streak freeze, group weekly rank, group challenges, delete-my-account, welcome screen, remaining Bangla translations): none chosen.
- Supabase "Prevent use of leaked passwords" is off. It is a dashboard setting Claude cannot change, and it is likely unavailable on the Free plan.
- Users need to tap the Update banner to get new versions of the main app.
- Control Panel white-screen report (15 Dec): cause never confirmed. It now shows an error and a reset button instead of a blank page, and loads its library from a second host if the first fails. If it happens again, ask for a screenshot of the message.
