PORT ?= 8000

.PHONY: setup dev check secrets

setup:
	@scripts/install-gitleaks.sh
	@git config core.hooksPath .githooks
	@echo "Ready: commits are now checked for secrets"

dev:
	@echo "Site running at http://localhost:$(PORT) (Ctrl+C to stop)"
	@python3 -m http.server $(PORT) --bind 127.0.0.1

check:
	@python3 scripts/check.py

secrets:
	@scripts/install-gitleaks.sh
	@.tools/gitleaks git --redact --no-banner
