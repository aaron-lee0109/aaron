# aaronlee.ai

Plain HTML, hosted on GitHub Pages. There is no build step: whatever is on `main` is the live site.

## Work on it

```sh
make setup   # once: block commits that contain secrets
make dev     # serve at http://localhost:8000
make check   # check the HTML, as GitHub does on every pull request
```

`make dev` and `make check` use the Python that comes with Apple's command line tools.

## Make a change

1. `git switch main && git pull`
2. `git switch -c feature/short-name`
3. Edit, look at it on localhost, run `make check`, commit.
4. `git push -u origin HEAD`, then open the pull request link it prints.
5. Review your own changes, wait for **check** to pass, and merge.

`CNAME` connects the site to aaronlee.ai. Don't delete it.
