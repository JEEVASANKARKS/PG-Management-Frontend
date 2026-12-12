# CLEANUP PROMPT — run once, before anything else

> Paste everything below the line into your coding agent. This is the only prompt that deletes files.
> Before running it, YOU (the human) must have:
> 1. Pushed the old code to its own branch on the remote (for example `legacy/v1`).
> 2. Created and checked out a new branch from it (for example `rebuild/v2`).
> 3. Copied these five files into `docs/` on the new branch: `CLEANUP_PROMPT.md`, `PLAN.md`, `PROMPTS.md`, `PROGRESS.md`, `RUN_PROMPT.md`. Optionally put the old blueprint at `docs/legacy/` for human reference only.

---

You are preparing a git repository for a full rebuild of a frontend app. Your only job is to clear the working tree of the old code on the CURRENT branch, safely. Do not read, summarise or reuse any legacy code. Do not start the rebuild.

## Safety gates — stop and report if any gate fails

1. Run `git rev-parse --show-toplevel` and `cd` there. All later commands run from the repo root.
2. Run `git rev-parse --abbrev-ref HEAD`. If the branch is `main`, `master`, `develop`, `release*`, or starts with `legacy`, STOP. Tell the user to switch to the new rebuild branch.
3. Confirm `docs/PLAN.md`, `docs/PROMPTS.md`, `docs/PROGRESS.md`, `docs/RUN_PROMPT.md`, `docs/CLEANUP_PROMPT.md` all exist. If not, STOP.
4. Run `git status --porcelain`. Changes are allowed only inside `docs/`. If anything outside `docs/` is modified or untracked-but-needed, STOP and ask the user to commit or stash.
5. Ask the user: "What is the name of the branch that preserves the old code?" Then verify:
   - the branch exists (`git branch -a`);
   - it exists on a remote (`git branch -r --list '*<name>'`). If it is not on a remote, WARN and ask the user to push it first, then STOP.
   - `git merge-base --is-ancestor <legacy-branch> HEAD` succeeds (the rebuild branch was created from it). If not, warn and ask whether to continue.
6. Show the user the list of top-level entries that will be deleted: `ls -A`, excluding `.git` and `docs`. Ask them to reply exactly `DELETE` to continue. They may also name extra paths to keep. Do nothing until they reply.

## Action (only after the user replies `DELETE`)

- Delete every top-level entry in the repo root EXCEPT `.git/`, `docs/`, and any extra paths the user named. This includes ignored and untracked leftovers such as `node_modules`, `dist`, `.angular`, lockfiles, config files, `.vscode`, `.github`, `README.md`, `src`, `public`.
  - macOS/Linux: `find . -mindepth 1 -maxdepth 1 ! -name .git ! -name docs -exec rm -rf {} +` (add `! -name <path>` for each extra keep).
  - Windows: use the equivalent PowerShell command. Detect the OS first.
- Verify: `ls -A` shows only `.git`, `docs` (and the user's extras).
- Update `docs/PROGRESS.md`: tick the pre-flight line `P-0` as `[x]`, add today's date and the legacy branch name in the Branch field.
- Commit: `git add -A && git commit -m "chore: clear legacy code for v2 rebuild"`.

## Hard rules

- Never force-push. Never push at all unless the user asks.
- Never delete or modify any other branch, tag or remote.
- Never run destructive commands outside the repo root.
- Never open or summarise legacy code.

## Finish

Report in three lines: what was removed, the commit hash, and the legacy branch name that preserves the old code. Then say: "Cleanup done. To start the rebuild, paste `docs/RUN_PROMPT.md`." Stop.
