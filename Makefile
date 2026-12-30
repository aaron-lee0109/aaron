PORT ?= 8000

.PHONY: dev check

dev: ## Serve the site at http://localhost:8000
	@echo "Site running at http://localhost:$(PORT) (Ctrl+C to stop)"
	@python3 -m http.server $(PORT) --bind 127.0.0.1

check: ## Run the same check GitHub runs on every pull request
	@python3 scripts/check.py
