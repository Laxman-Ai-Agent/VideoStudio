---
name: auto-commit-push
description: After every change (and after a failed push) commit and git push to origin automatically, no asking; fix pull/rebase/retry myself
metadata:
  type: feedback
---
User (2026-12-11): whenever changes are made, commit and push automatically without asking. If a push fails, handle it myself: pull --rebase, resolve conflicts, retry until it succeeds. Zero errors, zero delays.

**Why:** user does not want to repeat this or approve each commit/push.
**How to apply:** after each finished change: git add (never secrets: access_token, hf_token are gitignored), commit, `git push origin main`; on reject `git pull --rebase` then push again; report only if truly unresolvable. Before each commit also refresh the in-repo memory snapshot so it never goes stale:
`cp "C:/Users/dprwe/.claude/projects/E--My-AI-Studio-VideoStudio/memory/"*.md docs/memory/`
then `git add docs/memory` with the rest. Related: [[work-without-asking]].
