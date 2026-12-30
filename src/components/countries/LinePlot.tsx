"use client";

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ComparePoint } from "@/tax/compare-tax";
import type { Country } from "@/tax/engine/types";

export type LinePlotProps = {
  data: ComparePoint[];
  lines: { country: Country; name: string }[];
  xTicks: number[];
  yTicks: number[];
  formatX: (value: number) => string;
  formatXTick: (value: number) => string;
  formatY: (value: number) => string;
  formatYTick: (value: number) => string;
  detail?: (country: Country, x: number) => string;
};

export function LinePlot({ data, lines, xTicks, yTicks, formatX, formatXTick, formatY, formatYTick, detail }: LinePlotProps) {
  const tick = { fill: "var(--text-muted)", fontSize: 12 };
  return (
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
                  {lines.map(({ country, name }) => (
                    <li key={country} className="flex items-center gap-2">
                      <span aria-hidden="true" className="h-0.5 w-4 rounded-full" style={{ background: `var(--chart-${country})` }} />
                      <span className="text-text-secondary">{name}{detail && " " + detail(country, point.x)}</span>
                      <span className="ml-auto pl-4 font-semibold tabular-nums">{formatY(point[country] ?? 0)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          }}
        />
        {lines.map(({ country, name }) => (
          <Line
            key={country}
            dataKey={country}
            name={name}
            type="linear"
            stroke={`var(--chart-${country})`}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            dot={false}
            activeDot={{ r: 5, stroke: "var(--elevated)", strokeWidth: 2 }}
            label={({ x, y, index }) => index === data.length - 1
              ? <text key={country} x={Number(x) + 8} y={Number(y)} dominantBaseline="central" fill="var(--text-primary)" fontSize={13} fontWeight={600}>{name}</text>
              : <g key={country + index} />}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
