/** The plain number inside typed or pasted text, as the form stores it: "₹24,00,000" becomes "2400000". */
export function cleanAmount(text: string) {
  const [whole, ...decimals] = text.replace(/[^\d.]/g, "").split(".");
  const units = whole.replace(/^0+(?=\d)/, "").slice(0, 15);
  return decimals.length ? (units || "0") + "." + decimals.join("").slice(0, 2) : units;
}

/** The stored number with the separators of its country. A half-typed "12." keeps its point. */
export function groupAmount(amount: string, locale: string) {
  if (!amount) return "";
  const [whole, decimals] = amount.split(".");
  return Number(whole).toLocaleString(locale) + (decimals === undefined ? "" : "." + decimals);
}

/** Where the cursor belongs after regrouping: behind as many digits as it was before. */
export function cursorAfter(text: string, digits: number) {
  let index = 0;
  for (; digits > 0 && index < text.length; index++) if (/[\d.]/.test(text[index])) digits--;
  return index;
}
