"use client";

import { useId, type ReactNode } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card } from "@/components/ui/card";
import type { ComparePoint } from "@/tax/compare-tax";
import { countries, countrySchema } from "@/tax/engine/schemas";
import type { Country } from "@/tax/engine/types";
import { conversionSource, incomeHistory, incomeSource, localPerDollar } from "@/tax/data/world-bank";

const names: Record<Country, string> = { india: "India", usa: "USA", uk: "UK" };
const dollars = (value: number) => "$" + value.toLocaleString("en-US");
const shortDollars = (value: number) => (value ? "$" + value / 1000 + "k" : "$0");
const percent = (value: number) => value + "%";

/** The salary in local money that buys the same as this many US dollars. */
function localSalary(country: Country, x: number) {
  const { currency, locale } = countries[country];
  return new Intl.NumberFormat(locale, { style: "currency", currency, notation: "compact", maximumSignificantDigits: 3 }).format(x * localPerDollar[country]);
}

type LineCardProps = {
  title: string;
  summary: string;
  data: ComparePoint[];
  xLabel: string;
  xTicks: number[];
  yTicks: number[];
  formatX: (value: number) => string;
  formatXTick: (value: number) => string;
  formatY: (value: number) => string;
  formatYTick: (value: number) => string;
  detail?: (country: Country, x: number) => string;
  tableRows: ComparePoint[];
  children: ReactNode;
};

function LineCard({ title, summary, data, xLabel, xTicks, yTicks, formatX, formatXTick, formatY, formatYTick, detail, tableRows, children }: LineCardProps) {
  const id = useId();
  const shown = countrySchema.options.filter((country) => data.some((point) => point[country] !== undefined));
  const tick = { fill: "var(--text-muted)", fontSize: 12 };
  return (
    <Card className="flex min-w-0 flex-col p-5 sm:p-6">
      <figure aria-labelledby={id} className="flex flex-1 flex-col">
        <h3 id={id} className="text-lg font-semibold">{title}</h3>
        <p className="mt-1 text-sm text-text-secondary">{summary}</p>
        <div className="mt-5 h-72 sm:h-80">
          <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 520, height: 288 }}>
            <LineChart data={data} margin={{ top: 8, right: 44, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--border-subtle)" />
              <XAxis dataKey="x" type="number" domain={["dataMin", "dataMax"]} ticks={xTicks} tickFormatter={formatXTick} tick={tick} tickLine={false} axisLine={{ stroke: "var(--field-border)" }} tickMargin={8} />
              <YAxis domain={[0, yTicks[yTicks.length - 1]]} ticks={yTicks} tickFormatter={formatYTick} tick={tick} tickLine={false} axisLine={false} width={44} />
              <Tooltip
                cursor={{ stroke: "var(--field-border)" }}
                content={({ active, payload }) => {
                  const point: ComparePoint | undefined = active ? payload?.[0]?.payload : undefined;
                  if (!point) return null;
                  return (
                    <div className="rounded-xl border border-border-subtle bg-elevated px-4 py-3 text-sm shadow-xl">
                      <p className="font-semibold">{formatX(point.x)}</p>
                      <ul className="mt-2 space-y-1.5">
                        {shown.map((country) => (
                          <li key={country} className="flex items-center gap-2">
                            <span aria-hidden="true" className="h-0.5 w-4 rounded-full" style={{ background: `var(--chart-${country})` }} />
                            <span className="text-text-secondary">{names[country]}{detail && " " + detail(country, point.x)}</span>
                            <span className="ml-auto pl-4 font-semibold tabular-nums">{formatY(point[country] ?? 0)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                }}
              />
              {shown.map((country) => (
                <Line
                  key={country}
                  dataKey={country}
                  name={names[country]}
                  type="linear"
                  stroke={`var(--chart-${country})`}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  dot={false}
                  activeDot={{ r: 5, stroke: "var(--elevated)", strokeWidth: 2 }}
                  label={({ x, y, index }) => index === data.length - 1
                    ? <text key={country} x={Number(x) + 8} y={Number(y)} dominantBaseline="central" fill="var(--text-primary)" fontSize={13} fontWeight={600}>{names[country]}</text>
                    : <g key={country + index} />}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-1 text-center text-xs text-text-muted">{xLabel}</p>
        <figcaption className="mt-4 text-sm text-text-secondary">{children}</figcaption>
      </figure>
      <details className="mt-3 text-sm">
        <summary className="inline-flex min-h-11 items-center font-medium text-secondary underline underline-offset-4">Show the figures as a table</summary>
        <div className="max-h-80 overflow-auto" tabIndex={0} role="region" aria-label={title + ", figures"}>
          <table className="w-full text-right tabular-nums">
            <thead className="text-text-secondary">
              <tr><th scope="col" className="py-2 text-left font-medium">{xLabel}</th>{shown.map((country) => <th key={country} scope="col" className="py-2 pl-3 font-medium">{names[country]}</th>)}</tr>
            </thead>
            <tbody>
              {tableRows.map((point) => (
                <tr key={point.x} className="border-t border-border-subtle">
                  <th scope="row" className="py-2 text-left font-medium">{formatX(point.x)}</th>
                  {shown.map((country) => <td key={country} className="py-2 pl-3">{formatY(point[country] ?? 0)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </Card>
  );
}

function SourceLink({ source }: { source: { name: string; url: string } }) {
  return <a href={source.url} target="_blank" rel="noreferrer" className="text-secondary underline underline-offset-4">{source.name}</a>;
}

export function IncomeChart() {
  return (
    <LineCard
      title="Income per person, 2010 to 2025"
      summary="In US dollars, adjusted for what money buys in each country."
      data={incomeHistory}
      xLabel="Year"
      xTicks={[2010, 2013, 2016, 2019, 2022, 2025]}
      yTicks={[0, 25000, 50000, 75000, 100000]}
      formatX={String}
      formatXTick={String}
      formatY={dollars}
      formatYTick={shortDollars}
      tableRows={incomeHistory}
    >
      National income divided by population, so it is an average and not a typical salary. Not adjusted for inflation. Source: <SourceLink source={incomeSource} />, read 31 December 2026.
    </LineCard>
  );
}

export function TaxShareChart({ data, basis }: { data: ComparePoint[]; basis: string }) {
  return (
    <LineCard
      title="Share of a salary that goes to tax"
      summary="Income tax and employee contributions, at salaries that buy the same amount."
      data={data}
      xLabel="Salary in US dollars of equal buying power"
      xTicks={[10000, 50000, 100000, 150000, 200000]}
      yTicks={[0, 10, 20, 30, 40]}
      formatX={dollars}
      formatXTick={shortDollars}
      formatY={(value) => value.toFixed(1) + "%"}
      formatYTick={percent}
      detail={(country, x) => country === "usa" ? "" : "(" + localSalary(country, x) + ")"}
      tableRows={data.filter((point) => point.x % 20000 === 0)}
    >
      Estimates from this calculator: {basis}. US state and city taxes and Indian provident fund are left out. Salaries are matched with <SourceLink source={conversionSource} />.
    </LineCard>
  );
}
