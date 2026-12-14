/* Reads and checks the fields of a generated form.
   The generator writes data attributes from assets/calculators.json.
   Messages come from the JSON block that each page carries. The block is
   replaced when the visitor changes the language, so it is read on each call. */
function messages() {
  const node = document.getElementById("messages");
  if (!node) return {};
  try {
    return JSON.parse(node.textContent);
  } catch {
    return {};
  }
}

function currentLang() {
  return document.documentElement.lang || "en";
}

function fill(template, values) {
  return Object.entries(values).reduce(
    (text, [key, value]) => text.replaceAll(`{${key}}`, String(value)),
    template
  );
}

function parseNumber(raw) {
  // Accept "1234.56", "1,234.56" and "1.234,56".
  const cleaned = raw.replace(/\s/g, "");
  const hasComma = cleaned.includes(",");
  const hasDot = cleaned.includes(".");

  if (hasComma && hasDot) {
    const decimal = cleaned.lastIndexOf(",") > cleaned.lastIndexOf(".") ? "," : ".";
    const thousands = decimal === "," ? "." : ",";
    return Number(cleaned.replaceAll(thousands, "").replace(decimal, "."));
  }

  const separator = hasComma ? "," : hasDot ? "." : null;
  if (!separator) return Number(cleaned);

  // Zero before a single separator is a decimal mark: 0.033 and 0,033 both mean 0.033.
  if (/^0[.,]\d+$/.test(cleaned)) return Number(cleaned.replace(",", "."));

  // A single separator with groups of three digits is a thousands mark: 1.000 or 1,000.
  const grouped = new RegExp(`^\\d{1,3}(${separator}\\d{3})+$`);
  if (grouped.test(cleaned)) return Number(cleaned.replaceAll(separator, ""));

  return Number(cleaned.replaceAll(separator, "."));
}

export function readFields(form) {
  const texts = messages();
  const values = {};
  let firstInvalid = null;

  for (const input of form.querySelectorAll("[data-key]")) {
    const key = input.dataset.key;
    const required = input.dataset.required === "true";
    const raw = input.value.trim();
    const field = input.closest(".field");
    const error = form.querySelector(`[data-error-for="${key}"]`);
    const min = input.dataset.min === "" ? null : Number(input.dataset.min);
    const max = input.dataset.max === "" ? null : Number(input.dataset.max);

    const fail = (message) => {
      if (error) {
        error.textContent = message;
        error.hidden = false;
      }
      field?.setAttribute("data-invalid", "true");
      if (!firstInvalid) firstInvalid = input;
    };

    field?.removeAttribute("data-invalid");
    if (error) {
      error.hidden = true;
      error.textContent = "";
    }

    if (raw === "") {
      values[key] = null;
      if (required) fail(texts.errorRequired || "Required.");
      continue;
    }

    // A date keeps its own text: YYYY-MM-DD. It is not a number.
    if (input.dataset.type === "date") {
      values[key] = raw;
      continue;
    }

    // A text field keeps its characters too: the letters of a hexadecimal
    // number are not a decimal number. The module reads them.
    if (input.dataset.type === "text") {
      values[key] = raw;
      continue;
    }

    const number = parseNumber(raw);
    if (!Number.isFinite(number)) {
      values[key] = null;
      fail(texts.errorNumber || "Enter a number.");
      continue;
    }
    if (min !== null && number < min) {
      values[key] = null;
      fail(fill(texts.errorMin || "Minimum {min}.", { min: formatBound(min) }));
      continue;
    }
    if (max !== null && number > max) {
      values[key] = null;
      fail(fill(texts.errorMax || "Maximum {max}.", { max: formatBound(max) }));
      continue;
    }

    values[key] = number;
  }

  return { values, ok: firstInvalid === null, firstInvalid };
}

function formatBound(value) {
  return new Intl.NumberFormat(currentLang(), { maximumFractionDigits: 6 }).format(value);
}

function boundOf(input, name) {
  const raw = input.dataset[name];
  if (raw === undefined || raw === "") return null;
  return Number(raw);
}

export function bindForm(form, onValues) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const result = readFields(form);
    if (!result.ok) {
      result.firstInvalid?.focus();
      return;
    }
    onValues(result.values);
  });

  // The arrows next to a field change its number by the step of the field.
  form.addEventListener("click", (event) => {
    const button = event.target.closest?.("[data-dir]");
    if (!button) return;
    const input = button.closest(".input-row")?.querySelector("[data-key]");
    if (!input) return;

    const step = Number(button.dataset.step) || 1;
    const sign = button.dataset.dir === "down" ? -1 : 1;
    const current = parseNumber(input.value.trim() || "0");
    let next = (Number.isFinite(current) ? current : 0) + sign * step;

    const min = boundOf(input, "min");
    const max = boundOf(input, "max");
    if (min !== null && next < min) next = min;
    if (max !== null && next > max) next = max;

    // Drop the float noise that 0.5 steps can add: 10.300000000000001 becomes 10.3.
    input.value = String(Math.round(next * 1e6) / 1e6);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });

  form.addEventListener("input", () => {
    const result = readFields(form);
    if (result.ok) onValues(result.values);
  });

  form.addEventListener("reset", () => {
    // Let the browser clear the inputs before reading them again.
    setTimeout(() => {
      const result = readFields(form);
      if (result.ok) onValues(result.values);
    }, 0);
  });
}
