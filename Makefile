# Common tasks, run from the repository root. `make help` lists them.

RSCRIPT ?= Rscript
NODE ?= node

.PHONY: help all data figures test lint check site site-test preview

help: ## List the available targets
	@grep -E '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | awk -F ':.*## ' '{printf "  make %-10s %s\n", $$1, $$2}'

all: check figures site ## Lint, test, and rebuild the figures and the demo page

data: ## Rebuild data/ from the original files in data-raw/
	$(RSCRIPT) data-raw/tidy_election_data.R
	$(RSCRIPT) data-raw/build_province_geometry.R

figures: ## Regenerate figures/ and results/key_statistics.csv
	$(RSCRIPT) scripts/make_figures.R

test: ## Run the R test suite
	$(RSCRIPT) tests/testthat.R

lint: ## Lint all R code with the settings in .lintr
	$(RSCRIPT) -e 'lints <- lintr::lint_dir(".")' -e 'print(lints)' -e 'quit(status = length(lints) > 0)'

check: lint test site-test ## Lint and run both test suites

site: ## Build the demo page into _site/ and redraw docs/pixel-map.svg
	$(NODE) site/build.mjs

site-test: ## Test the demo page's data and text against the R results
	$(NODE) --test site/test/*.test.mjs

preview: site ## Build the demo page and serve it on http://localhost:8000
	$(NODE) site/serve.mjs
