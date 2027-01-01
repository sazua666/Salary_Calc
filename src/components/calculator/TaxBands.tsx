import { cn } from "@/lib/utils";
import type { TaxBracket } from "@/tax/engine/types";

/** The bands as a table. Each bar is the share of the visitor's taxable income that falls in that band.
 *  Small phones leave out From, which repeats the To of the row above. */
export function TaxBands({ bands, taxableIncome, money, percent }: {
  bands: TaxBracket[]; taxableIncome: number; money: (amount: number) => string; percent: (rate: number) => string;
}) {
  const topRate = Math.max(...bands.map((band) => band.rate));
  return (
    <table className="mb-6 w-full text-right text-sm">
      <thead className="text-text-secondary">
        <tr>
          {["From", "To", "Rate"].map((name) => <th key={name} scope="col" className="w-px pb-2 pr-3 font-medium first:max-[24rem]:hidden sm:pr-8">{name}</th>)}
          <th scope="col" className="pb-2 font-medium">Your income in this band</th>
        </tr>
      </thead>
      <tbody>
        {bands.map(({ min, max, rate }) => {
          const amount = Math.max(0, Math.min(taxableIncome, max ?? taxableIncome) - min);
          const isTop = amount > 0 && taxableIncome <= (max ?? Infinity);
          return (
            <tr key={min} className={cn("border-t border-border-subtle", !amount && "text-text-muted")}>
              <td className="whitespace-nowrap py-2.5 pr-3 max-[24rem]:hidden sm:pr-8">{money(min)}</td>
              <td className="whitespace-nowrap py-2.5 pr-3 sm:pr-8">{max === null ? "No limit" : money(max)}</td>
              <td className={cn("py-2.5 pr-3 sm:pr-8", isTop && "font-semibold")}>{percent(rate)}</td>
              <td className="py-2.5">
                <span className="flex flex-col items-end gap-1.5 sm:flex-row sm:items-center sm:gap-4">
                  <span aria-hidden="true" className="order-last h-2.5 w-full bg-elevated sm:order-none sm:flex-1">
                    <span className="block h-full transition-[width] duration-200" style={{
                      width: (taxableIncome ? (amount / taxableIncome) * 100 : 0) + "%",
                      // Untaxed income is ink. Taxed income is red, deeper as the rate rises.
                      backgroundColor: rate ? `color-mix(in srgb, var(--pay-tax) ${45 + (rate / topRate) * 55}%, var(--panel))` : "var(--primary)",
                    }} />
                  </span>
                  <span className={cn("sm:w-28", isTop && "font-semibold")}>{money(amount)}{isTop && <span className="sr-only">, your highest band</span>}</span>
                </span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
