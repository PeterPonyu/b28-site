# Cross-cohort calibration of proteomic tumour classifiers

A classifier predicts from the proteome whether a tissue sample is tumour or normal. The study leaves out one of six cohorts at a time and evaluates the calibration of the predicted probabilities in that cohort.

Page of the study: https://peterponyu.github.io/b28-site/. Archive: https://doi.org/10.5281/zenodo.23101188 (CC BY 4.0).

## Files

The page is plain HTML, CSS and JavaScript in `docs/`. There is nothing to build.

- `index.html`, `style.css`: the page
- `chart.js`: the illustration: six simulated cohorts and a reliability diagram computed from a formula
- `theme.js`: light and dark
- `fonts/`: small subsets of open fonts, licence in `fonts/OFL.txt`
- `results/`, `methods/`, `evidence/`, `claims/`: old addresses that lead to a section of the page
- `404.html`, `icon.svg`, `og.png` (preview picture)

## Look, check, publish

```bash
node pages-gateway-tests/serve.mjs   # http://127.0.0.1:4173/b28-site/
node scripts/check.mjs               # files, links and numbers
cd pages-gateway-tests && npm ci && npx playwright install chromium && npm test
```

A push to `main` runs the check and publishes `docs/`. `scripts/site.mjs` lists the links and numbers that the page may contain; a new one has to be added there.

The address of the site is written in the heads of the pages, in `docs/404.html` (`<base>`) and in `scripts/site.mjs`.
