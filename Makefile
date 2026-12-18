.PHONY: build test demo grafico serve assets check clean
build:
	./bin/ara1853 --version
test:
	node --test tests/*.test.ts
demo:
	./bin/ara1853 demo
grafico:
	./bin/ara1853 grafico > assets/grafico.svg
serve:
	./bin/ara1853 serve
assets:
	python3 tools/make_assets.py
check: test
	./bin/ara1853 grafico > /tmp/ara1853-grafico-check.svg
	diff assets/grafico.svg /tmp/ara1853-grafico-check.svg
	./bin/ara1853 demo > /dev/null
	./bin/ara1853 plan exemplo/route.json > /dev/null
clean:
	rm -rf node_modules dist __pycache__ tools/__pycache__
