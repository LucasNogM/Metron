# Metron

**[https://lucasnogm.github.io/Metron/](https://lucasnogm.github.io/Metron/)**

Free online calculators for money, dates, units of measure and everyday math. No sign-up, no ads, no tracking.

The site is static HTML. Every page is generated from a catalog, so a calculator is described once and published in English, Portuguese and Spanish.

## Languages

English is the default. Every page exists at the same path in each language:

```
/en/finance/compound-interest.html
/pt/finance/compound-interest.html
/es/finance/compound-interest.html
```

Group keys and calculator slugs stay in English in all languages, so a link is always `/{lang}/{group}/{slug}.html`.

The published site lives in `site/`, which is the folder the Pages workflow uploads. The repository root keeps only the source: the catalog, the text files, the styles, the icons and the build script. Adding a language means adding one folder inside `site/` after a build, not a new folder next to the source.

## Structure

```
assets/                source, copied into docs/ on each build
  theme.css            color tokens and measurements (:root only)
  styles.css           layout and components, reads the tokens
  calculators.json     catalog: groups, slugs, icons, form fields, outputs
  i18n/{en,pt,es}.json interface text, group names, calculator text
  icons/               one SVG per calculator, plus logo and favicon
  calc/                one module per calculator (math and rendering)
  shared/              number formatting and form validation
scripts/build.mjs      generates site/ from the catalog
scripts/serve.mjs      local preview server
site/                  published site, generated. Do not edit by hand.
  index.html           redirect to the visitor's language
  assets/              copy of assets/
  en/ pt/ es/          home page and calculator pages
.github/workflows/pages.yml   uploads site/ to GitHub Pages
```

## Build

```bash
node scripts/build.mjs
```

The script reads the catalog and the three JSON text files, clears `site/`, copies `assets/` into it and writes the home page and the calculator pages. It stops with a list of problems if a translation or a field label is missing.

## Local preview

The pages use ES modules, so they need a server, not a double click:

```bash
node scripts/serve.mjs
```

Then open `http://127.0.0.1:8000/`. Bun works too: `bun scripts/serve.mjs`.

## Adding a calculator

1. Add the entry to `assets/calculators.json`: slug, group, icon, fields and outputs.
2. Add the text to the three files in `assets/i18n/`.
3. Add the icon to `assets/icons/`.
4. Add the math to `assets/calc/{slug}.js` with the `compute` function and a render call.
5. Run `node scripts/build.mjs` and commit `site/` too.

## Deploy

A push to `main` runs `.github/workflows/pages.yml`, which uploads the `site/` folder to GitHub Pages.

If Pages is not set up yet: repository Settings → Pages → Source: `GitHub Actions`.
