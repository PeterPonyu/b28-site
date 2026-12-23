/** What this site may contain. Used by check.mjs before publishing and by the browser tests. */
export const base = '/b28-site/';
export const repository = 'https://github.com/PeterPonyu/b28-site';
export const archive = 'https://doi.org/10.5281/zenodo.23101188';

/** Every address outside this site that a page may link to. */
export const links = ['https://peterponyu.github.io/', repository, `${repository}/tree/site-2026-12`, archive];

/** Old addresses and the section that has taken their place. */
export const forwards = { 'results/': 'drawing', 'methods/': 'study', 'evidence/': 'calibrated', 'claims/': 'study' };

/** Every number in the text. The study is not published, so none of them is a result; a new one has to be added here on purpose. */
export const numbers = [
  '0', '1', '80', '100', // the example that explains calibration
  '2026.10.02', '2026', '4.0', // version and licence of the archive
];

/** Words that would announce a result or a submission. */
export const words = /unpublished results|未发表|\bSOTA\b|AUROC|under review|submitted to|manuscript under|cite this manuscript|biorxiv|bibtex/i;
