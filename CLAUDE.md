# aaronlee.ai

Aaron's personal website. Plain HTML on GitHub Pages, no build step. `main` is the live site.

## Commands

- `make dev`: serve at http://localhost:8000
- `make check`: check the HTML
- `make secrets`: scan the whole git history for secrets
- `make setup`: turn on the pre-commit hook (once per clone)

## Conventions

When Aaron states a preference about code, design or workflow, add it to this file in the same pull request.

- No comments in code. Use clear names instead, and explain the why in the commit message.
- Pull request descriptions: a few short bullets on what changed, plus anything Aaron needs to know. No checklists and no "Generated with Claude Code" line.
- External links open in a new tab.

## Workflow

- Never commit or push to `main`. Work on a `feature/`, `fix/` or `chore/` branch, push it and open the pull request without asking.
- Stack pull requests that depend on each other with `gh stack`. Keep unrelated ones separate.
- Aaron reviews and merges. Don't merge unless Aaron asks for that specific pull request.
- Before pushing, run `make check` and look at the page at desktop and phone widths.
- Don't delete or edit `CNAME`. It connects the site to aaronlee.ai.

## Content and design

- Keep it minimal. Add only what was asked for.
- Never add projects, links, bio text or personal details that Aaron didn't provide. Ask instead.
- Design reference: leerob.com, for its short serif bio and one illustration. Take the feel, don't copy it.

## Secrets

- The repo and everything on the site are public, including old commits.
- Never put API keys, tokens or passwords in any file here. Browser code can't hide a key, so a feature that needs one needs a server: stop and raise it.
- Never skip the pre-commit hook with `--no-verify`, or silence a gitleaks finding without asking.
- If a secret is ever pushed, revoke it first. Deleting the commit is not enough.
