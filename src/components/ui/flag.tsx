import type { Country } from "@/tax/engine/types";
import { cn } from "@/lib/utils";

// Drawn instead of emoji, because Windows shows flag emoji as plain letters.
const art: Record<Country, React.ReactNode> = {
  india: (
    <>
      <path fill="#FF9933" d="M0 0h30v20H0z" />
      <path fill="#fff" d="M0 6.67h30V20H0z" />
      <path fill="#138808" d="M0 13.33h30V20H0z" />
      <circle cx="15" cy="10" r="2.6" fill="none" stroke="#000080" strokeWidth=".7" />
      <path stroke="#000080" strokeWidth=".35" d="M15 7.4v5.2M12.4 10h5.2M13.16 8.16l3.68 3.68M16.84 8.16l-3.68 3.68" />
    </>
  ),
  usa: (
    <>
      <path fill="#fff" d="M0 0h30v20H0z" />
      <path stroke="#B22234" strokeWidth="1.54" d="M0 .77h30M0 3.85h30M0 6.92h30M0 10h30M0 13.08h30M0 16.15h30M0 19.23h30" />
      <path fill="#3C3B6E" d="M0 0h13v10.77H0z" />
      <path stroke="#fff" strokeWidth="1" strokeDasharray="1 1.9" d="M1.2 1.8h11M2.6 3.6h9M1.2 5.4h11M2.6 7.2h9M1.2 9h11" />
    </>
  ),
  uk: (
    <>
      <path fill="#012169" d="M0 0h30v20H0z" />
      <path stroke="#fff" strokeWidth="4" d="m0 0 30 20M30 0 0 20" />
      <path stroke="#C8102E" strokeWidth="1.6" d="m0 0 30 20M30 0 0 20" />
      <path stroke="#fff" strokeWidth="6.6" d="M15 0v20M0 10h30" />
      <path stroke="#C8102E" strokeWidth="4" d="M15 0v20M0 10h30" />
    </>
  ),
};

export function Flag({ country, className }: { country: Country; className?: string }) {
  return (
    <svg viewBox="0 0 30 20" aria-hidden="true" className={cn("h-4 w-6 shrink-0 rounded-[3px]", className)}>{art[country]}</svg>
  );
}
