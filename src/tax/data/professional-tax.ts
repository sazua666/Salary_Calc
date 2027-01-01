import type { StateTax } from "@/tax/engine/types";

/** Each pair is a slab: pay up to and including this amount, and the tax for the year. The last figure is the tax above them all. */
const slabs = (pairs: [number, number][], above: number): StateTax["slabs"] =>
  [...pairs.map(([upTo, tax]) => ({ upTo, tax })), { upTo: null, tax: above }];
const row = (state: string, basis: StateTax["basis"], pairs: [number, number][], above: number, sourceUrl?: string): StateTax =>
  ({ state, basis, slabs: slabs(pairs, above), ...(sourceUrl ? { sourceUrl } : {}) });

// No state publishes a page saying it has no professional tax. These rest on several payroll guides that agree, checked 2027-01-02.
const noTax = [
  "Andaman and Nicobar Islands", "Arunachal Pradesh", "Chandigarh", "Delhi", "Goa", "Haryana", "Himachal Pradesh",
  "Jammu and Kashmir", "Ladakh", "Rajasthan", "Uttar Pradesh", "Uttarakhand",
].map((state) => row(state, "year", [], 0));

// Yearly amounts, checked 2027-01-02 against the linked documents. Where a rate changed during the year, the newest applies to all 12 months.
// Left out until an official schedule is found: Chhattisgarh, Dadra and Nagar Haveli and Daman and Diu, Lakshadweep, Manipur,
// Meghalaya, Mizoram, Nagaland, Sikkim and Tripura.
const bothYears = [
  ...noTax,
  row("Andhra Pradesh", "month", [[15000, 0], [20000, 1800]], 2400, "https://www.indiacode.nic.in/handle/123456789/16343"),
  // Gazette No. 139 of 2 April 2025. The link is a copy, as the gazette site has no direct address.
  row("Assam", "month", [[15000, 0], [24999.99, 2160]], 2496,
    "https://www.sgcms.com/regulatory-updates/wp-content/uploads/2025/05/Notification-for-modification-of-rate-of-Professional-Tax-in-Assam.pdf"),
  // S.O. 28 of 2 February 2016, published without HTTPS: http://www.biharcommercialtax.gov.in:7778/bweb/download/schedule/PT_Schedule.pdf
  row("Bihar", "year", [[300000, 0], [500000, 1000], [1000000, 2000]], 2500),
  row("Gujarat", "month", [[12000, 0]], 2400, "https://commercialtax.gujarat.gov.in/vatwebsite/download/schedule/Rate_of_Profession_Tax.pdf"),
  row("Jharkhand", "year", [[300000, 0], [500000, 1200], [800000, 1800], [1000000, 2100]], 2500,
    "https://ctax.jharkhand.gov.in/web/10231/professional-tax-acts"),
  // Act 14 of 2023 set the 25,000 limit. The linked Act 33 of 2025 brought the year to 2,500.
  row("Karnataka", "month", [[24999.99, 0]], 2500, "https://erajyapatra.karnataka.gov.in/WriteReadData/2025/8459.pdf"),
  row("Kerala", "halfYear", [[11999.99, 0], [17999.99, 640], [29999.99, 900], [44999.99, 1200], [99999.99, 1500], [124999.99, 2000]], 2500,
    "https://go.lsgkerala.gov.in/files/go20240627_37169.pdf"),
  row("Madhya Pradesh", "year", [[225000, 0], [300000, 1500], [400000, 2000]], 2500,
    "https://mptax.mp.gov.in/mpvatweb/download/act/pdf/PT-Amendment-Act-2018.pdf"),
  {
    ...row("Maharashtra", "month", [[7500, 0], [10000, 2100]], 2500,
      "https://www.mahagst.gov.in/public/uploads/mvatservices/1761635767Rate%20Schedules%20under%20the%20Professions%20Tax%20Act,%201975%201.pdf"),
    womenSlabs: slabs([[25000, 0]], 2500),
  },
  // The highest rates the law allows. Each municipality sets its own within them.
  row("Puducherry", "halfYear", [[99999.99, 0], [200000, 500], [300000, 1000], [400000, 1500], [500000, 2000]], 2500,
    "https://www.pdymun.in/images/tax/28-PART-II%20No%2028%20dated%2017-5-2017.pdf"),
  // Due only when taxable income passes the tax-free limit by at least the tax itself.
  row("Punjab", "taxable", [[2399.99, 0]], 2400, "https://prsindia.org/files/bills_acts/acts_states/punjab/2018/2018PB11.pdf"),
  // Council resolution 574 of 30 December 2024, pages 128 and 129. Other local bodies set their own rates.
  row("Tamil Nadu (Chennai)", "halfYear", [[21000, 0], [30000, 360], [45000, 850], [60000, 1860], [75000, 2050]], 2500,
    "https://chennaicorporation.gov.in/council/resolution/Council%20Resolution%2030.12.2024.pdf"),
  row("Telangana", "month", [[15000, 0], [20000, 1800]], 2400, "https://www.tgct.gov.in/tgportal/AllActs/APPT/APPTSchedule.aspx"),
];

const inOrder = (rows: StateTax[]) => rows.sort((a, b) => a.state < b.state ? -1 : 1);
export const professionalTax: Record<"2025-26" | "2026-27", StateTax[]> = {
  "2025-26": inOrder([
    ...bothYears,
    row("Odisha", "year", [[159999.99, 0], [300000, 1500]], 2500, "https://odishatax.gov.in/professional_tax.php"),
    row("West Bengal", "month", [[10000, 0], [15000, 1320], [25000, 1560], [40000, 1800]], 2400,
      "https://comtax.wb.gov.in/Ptax-Schedule-New_(w.e.f._1-4-2014).pdf"),
  ]),
  "2026-27": inOrder([
    ...bothYears,
    // Repealed from 1 April 2026.
    row("Odisha", "year", [], 0, "https://finance.odisha.gov.in/sites/default/files/2026-11/PT%20Repeal%20Act%202026.pdf"),
    // The linked draft, 1407-F.T., carries the rates in force from 1 October 2026 under notice 1607-F.T.
    row("West Bengal", "month", [[20000, 0], [30000, 1200], [50000, 1680], [100000, 2040]], 2496,
      "https://comtax.wb.gov.in/pdf/SAR-470_Finance%20Dept%28Rev%29_1407-FT.pdf"),
  ]),
};
