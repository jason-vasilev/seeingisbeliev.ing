---
name: code-standards
description: The change workflow and hard gates for this repo. Use before you write any code change (feature, fix, refactor, config or dependency change). Walks orient, baseline, smallest change, test, verify, self-review.
---

# Code standards

Follow these steps in order for every change. Do not skip the baseline or the self-review.

## The commands

| Purpose | Command |
| --- | --- |
| Lint | `npm run lint` (oxlint, warnings fail) |
| Types | `npm run check` (`astro check`) |
| Build | `npm run build` |
| Serve the build | `npm run preview` |
| Unit tests | `npm run test` (Vitest, `tests/unit/`) |
| Browser tests | `npm run test:e2e` (builds first, then Playwright and axe on every page) |
| Everything | `npm run verify`: lint, types, unit tests, browser tests, secret scan of `dist/` |

Read the `scripts` block in `package.json` first. If a command here is missing there, say so in your report. Do not invent a replacement.

## Steps

1. **Orient.** Read `README.md` and the file you will change. Read one more file of the same kind so that you match its style. Load the skill for the area: `astro-conventions` for code, `accessibility-wcag-aa` for markup, `web-performance` for assets.
2. **Baseline.** Run lint, check and build before you touch anything. If one fails, that failure is the first task. Report it. Do not build on a broken baseline.
3. **Plan, if the change has three steps or more.** Write down the files you will touch, the tests you will add and the risks. If the work goes wrong, stop and plan again.
4. **Make the smallest change that fixes the cause.** Change only the lines the task needs. Match the style around them by hand.
5. **Test.** New behaviour gets a test that fails without the change. A pure helper gets a Vitest unit test. A page-level change gets a Playwright check.
6. **Verify.** Run `npm run verify`. All of it must pass. Then look at the result in `npm run preview`, because the Content Security Policy and image processing only run in a build.
7. **Review your own diff.** Read `git diff` as if another person wrote it. Fix what you find before you report.
8. **Close.** Update `README.md` if a command, path or content field changed. State what you verified and what you did not.

## Hard gates

A change is not done until all of these are true:

- `npm run verify` passes. It is the one definition of done: lint with no warnings, 0 type errors, unit tests, a fresh build, browser tests, and no secret in `dist/`.
- You did not delete, skip or weaken a test to get there.
- The diff holds no reformatting of lines you did not need to change.
- The diff holds no secret, no `.env` file and no personal data.
- No dependency was added without a reason in the report.

## No mass reformat

The repo has an `.editorconfig` (2 spaces, LF, final newline) and no auto-formatter. Do not run one. A formatter buries the real change in noise and breaks `git blame`.

Good diff: three changed lines in one file, each one needed.

Bad diff: the same three lines, plus forty lines where only quotes or indentation moved.

## Stop and check before you

| About to | Do this first |
| --- | --- |
| Add a dependency | Ask if the platform or Astro already does it. Check its licence, its size and its install scripts. Choose the version by goal 5 in `CLAUDE.md`. Commit `package-lock.json`. |
| Change a content schema | Find every reader of the field. Update the example content file and `README.md`. |
| Change `astro.config.mjs` | Build and check `dist/`. Config changes do not show in `npm run dev` alone. |
| Add client JavaScript | Confirm that HTML and CSS cannot do it. Write the reason in a comment. |
| Touch `.github/workflows/` or `.githooks/` | Load the `security-static-site` skill. Keep actions pinned to a commit SHA and permissions minimal. |
| Change a shared component or `global.css` | Check every page type, in light and dark, at 320 px and at desktop width. |
| Write a comment | Explain why, not what. Delete the comment if the code already says it. |

## Git

- Commit only when your task tells you to.
- The pre-commit hook runs gitleaks. Never pass `--no-verify`. If the hook stops a commit, remove the secret; a false alarm goes in `.gitleaks.toml` with a reason.
- One purpose per commit. Write the subject in the imperative and say what changed and why:

```text
Add reading time to post header

Posts had no length signal. Computes minutes from word count
in src/lib/reading-time.ts and shows it next to the date.
```

## No-progress guard

If the same failure survives two fix attempts, stop. Write down what you tried, what you saw and what you think the cause is, then report it. Do not try a third variation of the same idea.

## What to report

- What changed, in one or two sentences.
- The commands you ran and their results.
- What you could not verify, and why.
- Anything you saw that is wrong but outside the task. Do not fix it without being asked.
