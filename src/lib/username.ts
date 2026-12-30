export const usernamePattern = "[A-Za-z0-9_]{3,30}";
export const usernameHint = "Use 3 to 30 letters, numbers or underscores.";

/** The stored form of a username, or null when it breaks the rules. Capitals are ignored, so "Ravi" and "ravi" are one name. */
export function cleanUsername(value: unknown) {
  const name = typeof value === "string" ? value.trim() : "";
  return new RegExp("^" + usernamePattern + "$").test(name) ? name.toLowerCase() : null;
}
