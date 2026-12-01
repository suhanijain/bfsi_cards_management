# CardQuant — Credit Card Lifecycle & Risk Modeling Makefile
PYTHON ?= python3
PIP ?= pip
MODULE ?= underwriting_woe_logreg

.PHONY: help setup install run run-module list test lint format check clean

help:
	@echo "CardQuant Makefile Targets:"
	@echo "  make setup                        Create .venv and install dependencies"
	@echo "  make install                      Install pinned requirements.txt packages"
	@echo "  make run                          Execute main.py configurable underwriting"
	@echo "  make run-module MODULE=<id>       Execute src/<id>.py via main.py"
	@echo "  make list                         List all 13 registered CardQuant modules"
	@echo "  make test                         Run PyTest assertions across main.py & src/"
	@echo "  make lint                         Run PyLint quality & naming checks"
	@echo "  make format                       Verify Black (<= 88 char) formatting"
	@echo "  make check                        Run lint, format, and test suite"
	@echo "  make clean                        Remove Python caches and local MLflow runs"

setup:
	$(PYTHON) -m venv .venv
	.venv/bin/$(PIP) install --upgrade pip setuptools wheel
	.venv/bin/$(PIP) install --prefer-binary -r requirements.txt

install:
	$(PIP) install --upgrade pip wheel
	$(PIP) install --prefer-binary -r requirements.txt

run:
	$(PYTHON) main.py

run-module:
	$(PYTHON) main.py --module $(MODULE)

list:
	$(PYTHON) main.py --list

test:
	$(PYTHON) -m pytest main.py src/ -v

lint:
	$(PYTHON) -m pylint main.py src/

format:
	$(PYTHON) -m black --check main.py src/

check: lint format test

clean:
	rm -rf __pycache__ src/__pycache__ .pytest_cache mlruns
	find . -type f -name "*.pyc" -delete
