# Metron

**[https://lucasnogm.github.io/Metron/](https://lucasnogm.github.io/Metron/)**

## What this is

Metron is a set of free online calculators for everyday questions: how much a monthly saving grows, how many days are between two dates, how a price converts between units, how much income tax comes out of a payslip, and similar.

The rules of the site:

- **One question per page.** Each calculator does one thing and shows the result in one screen.
- **No account, no ads, no tracking.** Nothing asks for an email, and no script reads what you type.
- **Three languages.** English, Portuguese and Spanish. The visitor picks one, and the choice stays for the next visit.
- **Works without a server.** The whole site is static HTML, CSS and JavaScript.

Calculators are grouped in categories, such as Finance, Calendar, Geography, Units of measure, Math, Labor and Utilities. The home page lists the categories and the calculators inside each one.

The project is open source. Improvements, fixes and new calculators are welcome.

## Languages

The text of the site lives in one file per language, in `assets/i18n/`. The pages are built in English, and the language buttons in the header swap the text in place, without a new page and without a reload.

The choice is kept in the browser (`metron.lang`). A first-time visitor gets the language of the browser when it is one of the three, and English otherwise.

Consequence to keep in mind: search engines see the English text, so the site is found in English. That is a known trade-off of this layout, accepted to keep one page per calculator.

## URLs

```
/                                     home
/calculators/finance/compound-interest.html    one calculator
```

The first part after `calculators/` is the category, the last is the calculator. Slugs and category names are in English, lowercase and hyphenated. Because the category is part of the address, renaming a category later breaks old links.

A link can carry the values of the fields, so it opens with the same results:

```
/calculators/finance/compound-interest.html?principal=1000&interestRate=10&ratePeriod=year
```

The page writes the values into the address when the visitor changes one, without reloading. The address comes first on load, so a shared link wins over what the browser kept. The browser also keeps the last values of each calculator, under `metron.values.<slug>`. The Reset button clears both.

## Structure

```
index.html                        home
calculators/
  finance/compound-interest.html  one file per calculator, one folder per category
assets/
  theme.css                       colors and measurements, all in :root
  styles.css                      layout and components, reads the variables
  calculators.json                catalog: categories, slugs, icons, form fields, outputs
  i18n/{en,pt,es}.json            all text of the site
  icons/                          one SVG per calculator, plus logo and favicon
  calc/                           one module per calculator: the math and its results
  shared/                         language switch, number formatting, form validation,
                                  values in the address, search, copy button
scripts/
  build.mjs                       generates index.html and the calculator pages
  serve.mjs                       local preview server
  test.mjs                        checks of the shared numbers and the calendars
```

No color is written in a page. The pages read `theme.css`, and every color, radius and width comes from a variable there.

## Adding a calculator

1. Add an entry to `assets/calculators.json`: slug, category, icon, form fields (with `required` and `default`), and the outputs to show.
   - A field can carry a `select` block with its own `key`, a `default` and its `options`. The page then shows a small selector next to the input, for units such as "per year" or "per month".
   - A field with `"type": "select"` is a choice only, with no number: the discount type, the loan system. It needs no unit.
   - `step` is how much the two arrows next to the field add or remove on a click. A field with `"step": 100` moves by 100.
   - A field with `"unit": "none"` shows no unit, for numbers whose unit comes from a selector.
   - An output is `{ "key": "...", "unit": "currency" }` or `{ "key": "...", "unit": "percent" }`. Money shows the symbol before the number, percent after it.
   - Add `"emphasis": true` to the one output that answers the question of the page. It goes first and takes the full width. Without it, the first output is the main one.
   - A calculator that only applies to one country carries `"country": "br"`. The page then shows a small round flag in the corner of the card and next to the title.
2. Add the text to the three files in `assets/i18n/`: title, description, summary, field labels, units, selector labels (`selects`), output labels, short hints for each field and output, the `formula` (its `lines` and the meaning of each `terms`), the notes, and the example as a list of steps. The build stops and lists any missing key.
3. Add the icon to `assets/icons/`, named after the slug.
4. Add `assets/calc/{slug}.js` with a `compute` function that takes numbers and returns numbers, then call `startCalculator(form, compute, digits)`. The shared module writes the results and repeats them when the language changes.
5. Run `node scripts/build.mjs`.

If a translation or a field label is missing, the build stops and prints the list of what is missing. It does not write a half-empty page.

## Build and preview

```bash
node scripts/build.mjs
node scripts/serve.mjs
```

Open `http://127.0.0.1:8000/`. Bun works too: `bun scripts/build.mjs` and `bun scripts/serve.mjs`.

A double click on `index.html` does not work, because the pages use ES modules and the browser blocks them on `file://`. Use the server above.

## Tests

```bash
bun scripts/test.mjs
```

The build checks the text of the site and the shape of the catalog. The test checks the numbers: the INSS and income tax tables, the IOF and income tax of a fixed income investment, some unit factors, and the six calendars. It is small on purpose, so it runs in a moment. It is not part of the build.

## Yearly tax tables

Some calculators carry the year of the table they use, and the page shows it under the notes: `"tablesYear": 2026` in `assets/calculators.json`. When the tables change, edit `assets/shared/brazil-payroll.js`, update `tablesYear` in the three payslip calculators, and add the new numbers to `scripts/test.mjs`.

What to review every January:

- `assets/shared/brazil-payroll.js`: the INSS brackets and ceiling, the monthly income tax table, the simplified discount, and the cut of Lei 15.270/2025.
- `assets/shared/brazil-tax.js`: the IOF table and the income tax of a fixed income investment. These change by law, not every year, but a change is worth a look.
- The notes in `assets/i18n/{en,pt,es}.json` that quote those numbers, and the example of each payslip calculator.

## Deploy

GitHub Pages serves the `main` branch from the repository root. Push, and the site updates in about a minute.

If Pages is not set up yet: repository Settings → Pages → Source `Deploy from a branch` → Branch `main`, folder `/ (root)`.

## License

Icons, styles and code are original to this project. No third-party icon set is used.
