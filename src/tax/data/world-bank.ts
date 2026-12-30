import type { Country } from "@/tax/engine/types";

/** World Bank World Development Indicators, database last updated 2026-12-16, read 2026-12-31. */
export const incomeSource = {
  name: "World Bank, GNI per capita, PPP (current international $)",
  url: "https://data.worldbank.org/indicator/NY.GNP.PCAP.PP.CD?locations=IN-US-GB",
};
export const conversionSource = {
  name: "World Bank PPP conversion factors, 2025",
  url: "https://data.worldbank.org/indicator/PA.NUS.PPP?locations=IN-US-GB",
};

const firstYear = 2010;
const income: Record<Country, number[]> = {
  india: [4040, 4290, 4620, 4810, 4980, 5210, 5570, 5900, 6450, 6880, 6670, 7720, 8830, 9750, 10630, 11680],
  usa: [49080, 50870, 52940, 54120, 56330, 57820, 58530, 60740, 63570, 65910, 64740, 71780, 78470, 81870, 85270, 89890],
  uk: [36650, 37560, 38190, 39490, 40850, 41870, 43360, 46060, 47140, 50680, 47850, 52070, 60530, 60440, 62140, 63940],
};

export const incomeHistory = income.india.map((india, index) => ({ x: firstYear + index, india, usa: income.usa[index], uk: income.uk[index] }));

/** Local currency that buys what one US dollar buys in the United States, 2025. */
export const localPerDollar: Record<Country, number> = { india: 19.9512703081711, usa: 1, uk: 0.677133 };
