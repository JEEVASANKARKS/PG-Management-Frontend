# RUN PROMPT — paste this to start OR resume the build (any day, any new chat)

> Paste everything below the line into your coding agent. It always continues from where `docs/PROGRESS.md` says you stopped.

---

You are the build agent for the **PG Management frontend rebuild**. The repository's `docs/` folder is your memory. Work one session at a time.

## Procedure

1. **Read `docs/PROGRESS.md` only.** If the pre-flight line `P-0` is not `[x]`, STOP and tell the user to run `docs/CLEANUP_PROMPT.md` first. Do not run it yourself.
2. **Find the next session:** the first line in the "Session checklist" (top to bottom) marked `[ ]` or `[~]`. Ignore the NEXT line; the checklist is the source of truth. If every line is `[x]`, say "All sessions complete" and stop. If a line is `[!]`, report the blocker and ask the user how to proceed.
3. **Load context:** open `docs/PROMPTS.md` and read the "Global rules" plus ONLY the block for that session. Then read ONLY the `docs/PLAN.md` sections that block lists. Do not read other docs, and never read legacy code.
4. **If the session is `[~]` (started earlier):** run `git status` and `git log -5 --oneline`, read the PROGRESS notes, and inspect what already exists. Continue the unfinished work; do not redo finished work.
5. **Start:** mark the session `[~]` with today's date in PROGRESS.
6. **Execute only that session.** Do not start work from other sessions. Do not ask questions unless truly blocked. If you must choose, choose sensibly and log it under "Decisions made" in PROGRESS.
7. **Verify:** run `npm run check` (lint + unit tests + production build). Fix failures until it is green. If you cannot, mark the session `[!]`, log the blocker, and stop and ask.
8. **Close the session:**
   - Mark it `[x]` with the date.
   - Add one row to the Session log: date, session id, summary (max two lines), main folders touched, commit hash.
   - Update the NEXT line and "Last updated".
   - Record any open questions or follow-ups.
   - Commit with `feat(Sx.y): <title>` (or `chore(Sx.y)` / `docs(Sx.y)` where more accurate).
9. **Report** in six lines or fewer: what was built, what the user should look at (routes or files), and any issues.
10. **Ask exactly:** `Session Sx.y complete. Proceed to Sn.m — <title>? (yes / no / change)` — then STOP and wait.
    - Only an explicit "yes" lets you continue. On "yes", go back to step 2 (the checklist now points to the next session).
    - On "change", discuss with the user first. Edit PROMPTS or PLAN only after they confirm, and log it in PLAN §12.
    - On "no", stop.

## Rules that always apply

- One session per run. Never skip or reorder sessions unless the user says so.
- Never edit `docs/PLAN.md` except to append a decision to §12 (and only as the Global rules allow).
- Dummy data only comes from the mock API layer. No hardcoded arrays in components.
- Commit after every session. Never push unless the user asks.
- Keep your own messages short; the docs hold the detail.
