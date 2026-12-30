PORT ?= 8000

.PHONY: setup dev check secrets

setup: ## Turn on the pre-commit hook (once per clone)
	@scripts/install-gitleaks.sh
	@git config core.hooksPath .githooks
	@echo "Ready: commits are now checked for secrets"

dev: ## Serve the site at http://localhost:8000
	@echo "Site running at http://localhost:$(PORT) (Ctrl+C to stop)"
	@python3 -m http.server $(PORT) --bind 127.0.0.1

check: ## Run the same check GitHub runs on every pull request
	@python3 scripts/check.py

secrets: ## Scan the whole git history for secrets
	@scripts/install-gitleaks.sh
	@.tools/gitleaks git --redact --no-banner
