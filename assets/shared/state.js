/* Keeps the values of a calculator in the address bar and in the browser.
   A link with the values gives the same results to another person, and the
   browser remembers the last numbers of each calculator. */

const PREFIX = "metron.values.";

const controls = (form) => [...form.querySelectorAll("[data-key], [data-select]")];
const keyOf = (node) => node.dataset.key || node.dataset.select;
const slugOf = (form) => form.dataset.calc || "calc";
// The month and day menus are built by the page, so they go last.
const isDynamic = (node) => node.dataset.options !== undefined;

function parameters() {
  return new URLSearchParams(location.search);
}

function addressOf(path, search, hash) {
  return `${path}${search ? `?${search}` : ""}${hash}`;
}

/* The values of the address, or null when the address has none of this page. */
function valuesInAddress(form) {
  const params = parameters();
  const values = {};
  let found = 0;
  for (const node of controls(form)) {
    const key = keyOf(node);
    if (!params.has(key)) continue;
    values[key] = params.get(key);
    found += 1;
  }
  return found > 0 ? values : null;
}

function valuesInBrowser(form) {
  try {
    const raw = localStorage.getItem(PREFIX + slugOf(form));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/* Writes the values into the form. A value the page does not offer (a month of
   another calendar, for example) is skipped. */
export function applyValues(form, values) {
  if (!values) return;

  const all = controls(form);
  const selects = all.filter((node) => node.tagName === "SELECT");
  const inputs = all.filter((node) => node.tagName !== "SELECT");

  const set = (node) => {
    const key = keyOf(node);
    if (!(key in values)) return false;
    const value = String(values[key]);
    if (node.tagName === "SELECT" && ![...node.options].some((option) => option.value === value)) {
      return false;
    }
    node.value = value;
    return true;
  };

  // A plain choice first: the calendar of the input, the rate period.
  for (const node of selects.filter((node) => !isDynamic(node))) set(node);

  // Then the numbers. The year comes before the month, because the year changes
  // the list of months.
  for (const node of inputs) {
    if (set(node)) node.dispatchEvent(new Event("input", { bubbles: true }));
  }

  // The menus that the page built come last, and send change so the page
  // rebuilds the list of days.
  for (const node of selects.filter(isDynamic)) {
    if (set(node)) node.dispatchEvent(new Event("change", { bubbles: true }));
  }
}

export function restore(form) {
  applyValues(form, valuesInAddress(form) || valuesInBrowser(form));
}

/* Saves the values in the browser and writes them in the address, without
   adding a step to the history of the tab. */
export function remember(form) {
  const values = {};
  for (const node of controls(form)) {
    const key = keyOf(node);
    if (node.value !== "") values[key] = node.value;
  }

  try {
    localStorage.setItem(PREFIX + slugOf(form), JSON.stringify(values));
  } catch {
    /* Storage can be blocked. The address still carries the values. */
  }

  const params = parameters();
  for (const node of controls(form)) {
    const key = keyOf(node);
    if (key in values) params.set(key, values[key]);
    else params.delete(key);
  }
  history.replaceState(null, "", addressOf(location.pathname, params.toString(), location.hash));
}

export function forget(form) {
  try {
    localStorage.removeItem(PREFIX + slugOf(form));
  } catch {
    /* Nothing to remove. */
  }

  const params = parameters();
  for (const node of controls(form)) params.delete(keyOf(node));
  history.replaceState(null, "", addressOf(location.pathname, params.toString(), location.hash));
}
