export function loginDestination(value: unknown) {
  if (value === "/" || value === "/salary-calculator") return value;
  return "/dashboard";
}
