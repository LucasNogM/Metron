/* Number formatting per language. One formatter per language and option set. */
const cache = new Map();

export function formatNumber(value, lang, options = {}) {
  const finalOptions = { maximumFractionDigits: 2, ...options };
  const key = `${lang}|${JSON.stringify(finalOptions)}`;
  let formatter = cache.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(lang, finalOptions);
    cache.set(key, formatter);
  }
  return formatter.format(value);
}

export function formatMoney(value, lang) {
  return formatNumber(value, lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
