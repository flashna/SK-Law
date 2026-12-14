# SK-Law

## Localized homepages

Edit the Georgian source at `geo/index.html` and the translations at
`geo/assets/js/translations.js`, then run `node scripts/build-localized-pages.cjs`.
The script updates the Georgian homepage at `/`, English at `/eng/`, Russian at
`/rus/`, and the Georgian preview at `/geo/`. Keep the copy markers in the
Georgian source so the build can apply the translated text. Deploy from the
repository root so the three language URLs, shared assets, form handler,
`robots.txt` and `sitemap.xml` are served together.
