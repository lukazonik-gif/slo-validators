# NAPREDEK – slo-validators

## 2026-12-05
- Narejeno: npm paket (davčna, ID za DDV, EMŠO + parseEmso, matična, SI IBAN + formatIban), TS tipi, testi, README.
- Preverjeno: `node --test` 6/6, navzkrižni test 16.500 naključnih številk proti python-stdnum (0 razlik), `npm pack --dry-run` (5 datotek), primeri iz README vrnejo navedene rezultate. Ime `slo-validators` je bilo na npm 2026-12-05 prosto.
- Odprto: `.github/workflows/test.yml` dodaj ročno (vsebina spodaj).
- Naslednji korak: objava na GitHub (javno), nato `npm login` + `npm publish` (tvoj račun).

```yaml
name: test
on: [push, pull_request]
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node: [18, 20, 22]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node }}
      - run: npm test
```
