.PHONY: install dev build test coverage lint typecheck ci preview clean

install:
	npm install

dev:
	npm run dev

lint:
	npx oxlint src

typecheck:
	npx tsc -b

ci: lint typecheck test build

build:
	npm run build

test:
	npm run test

coverage:
	npm run test:coverage

preview:
	npm run preview

clean:
	rm -rf dist node_modules coverage
