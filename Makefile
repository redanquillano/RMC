# =============================================================================
# Makefile — rukomanagement (Next.js)
# =============================================================================

.DEFAULT_GOAL := help
NPM_DIR := .

.PHONY: help dev build lint test test-e2e

help: ## Show all commands
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) \
		| awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

dev: ## Start the Next.js dev server
	npm --prefix $(NPM_DIR) run dev

build: ## Build frontend for production
	npm --prefix $(NPM_DIR) run build

lint: ## Run ESLint
	npm --prefix $(NPM_DIR) run lint

test: ## Run Vitest
	npm --prefix $(NPM_DIR) run test --if-present

test-e2e: ## Run Playwright E2E tests
	npm --prefix $(NPM_DIR) run test:e2e --if-present
