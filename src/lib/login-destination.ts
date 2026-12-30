export function loginDestination(value: unknown) {
  if (value === "/" || value === "/salary-calculator" || value === "/account") return value;
  return "/dashboard";
}
