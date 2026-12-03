# SalaryCalc

SalaryCalc estimates take-home pay in India, the United States, and the United Kingdom. Visitors can calculate instantly. Registered users can save estimates with notes, filter their history, compare two estimates side by side, and delete saved calculations.

## Run locally

Use Node.js 24, npm, and PostgreSQL. Create a UTF-8 database named **salarycalc** with a role that can run migrations. If you already have PostgreSQL, use its connection URL. To run a local instance with Docker:

```bash
docker run --name salarycalc-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=salarycalc -p 127.0.0.1:5432:5432 -v salarycalc-postgres:/var/lib/postgresql/data -d postgres:17
```

Copy **.env.example** to **.env** (PowerShell: **Copy-Item .env.example .env**). Set **DATABASE_URL**, keep **AUTH_URL** equal to the browser origin, and generate a secret for **AUTH_SECRET**:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
npm ci
npm run db:generate
npm run db:deploy
npm run db:seed
npm run dev
```

Open [localhost:3000](http://localhost:3000). Use the same host and port in your browser and **AUTH_URL**. Local and hosted environments use the same PostgreSQL schema and SQL migrations.

| Setting | Usage |
| --- | --- |
| **DATABASE_URL** | PostgreSQL connection string used by the app. The same URL also runs migrations by default. |
| **DIRECT_DATABASE_URL** | Optional direct PostgreSQL connection for Prisma CLI migrations when the runtime URL uses a transaction pooler. |
| **AUTH_SECRET** | Random secret used to encrypt Auth.js JWTs and hash rate-limit identifiers. Rotate it to invalidate existing sessions. |
| **AUTH_URL** | Canonical application origin, such as **http://localhost:3000** locally or the public HTTPS origin on Render. |
| **AUTH_TRUST_HOST** | Set to **true** behind a trusted host or proxy, as shown in the example. |
| **TRUSTED_IP_HEADER** | Optional. Accept only one IP from a header overwritten by your trusted reverse proxy. With no setting, anonymous routes share rate-limit buckets. |
| **PORT** | Port for the web server. Render sets this automatically. |

## Architecture

- **Next.js App Router** loads active tax rule versions on the server. Calculator components run the same pure TypeScript engine in the browser as each input changes. Anonymous estimates stay in the browser.
- **Auth.js** uses Credentials with an encrypted, HTTP-only JWT and an eight-hour session token lifetime. Passwords use salted scrypt. Registration never grants admin access. Protected operations look up the current account and role in PostgreSQL. OAuth is optional and can be added later.
- **Prisma** stores normalized income-tax brackets with a versioned configuration. Profile allowances and country-specific payroll parameters use validated JSON. A partial unique index permits one active configuration per country/year. Publishing replaces the active version in a transaction, and archiving preserves the old version.
- **History writes** take an input and rule version ID. The server validates the inputs, loads the exact displayed version and recomputes the result. A per-user request UUID makes retries idempotent. Each record keeps original inputs, an itemized result, provenance, a timestamp, and an optional note. Reads and deletes always scope the query to the authenticated owner.
- **Security and operations** include same-origin writes, PostgreSQL-backed request throttling, security headers, private response cache controls, and structured failure logs that omit request and salary data. **GET /api/health** checks database connectivity for monitoring. An anonymous Socket.IO visitor count is tracked in memory per web process.

The schema is in [prisma/schema.prisma](prisma/schema.prisma), the SQL migration is in [prisma/migrations](prisma/migrations), the rate data is in [prisma/tax-data.ts](prisma/tax-data.ts), and the shared engine is in [src/tax/engine](src/tax/engine). To modify the schema in a development database, run **npm run db:migrate -- --name describe_change** and commit the migration along with the schema.

## Tax coverage and sources

| Country | Seeded years | Estimate |
| --- | --- | --- |
| India | FY 2025–26, FY 2026–27 | Resident under 60. Old/New regimes, standard deductions, rebates, surcharge and marginal relief, cess, and optional standard-rate employer and employee PF. |
| United States | 2025, 2026 | Federal single, joint, separate and head-of-household profiles. Standard deduction, capped Social Security, Medicare and Additional Medicare tax. |
| United Kingdom | 2025–26, 2026–27 | England, Wales and Northern Ireland or Scotland. Income-tax bands, tapered Personal Allowance and annualised employee Class 1 National Insurance. |

- India sources cover the 2026–27 tax year and the separately numbered 2026–27 assessment year for FY 2025–26. [Income-tax Act as amended by Finance Act 2026](https://www.incometaxindia.gov.in/documents/d/guest/income_tax_act_2025_as_amended_by_fa_act_2026-pdf) · [India Finance Act 2026](https://www.incometaxindia.gov.in/documents/d/guest/finance-act-2026-pdf-1) · [FY 2025–26 salaries](https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1) · [EPFO contribution rules](https://www.epfindia.gov.in/site_docs/PDFs/PQ_PDFs/PQ_BudgetSession2015_LS_English.pdf).
- US sources cover both years’ income brackets and standard deductions, Social Security wage caps and Additional Medicare thresholds. [IRS 2026 brackets](https://www.irs.gov/irb/2025-45_IRB) · [IRS 2025 brackets](https://www.irs.gov/irb/2024-45_IRB) · [Standard deductions](https://www.irs.gov/newsroom/working-families-tax-cuts-individuals-and-workers) · [SSA contribution limits](https://www.ssa.gov/cola/factsheets/2026.html) · [Additional Medicare tax](https://www.irs.gov/taxtopics/tc560).
- UK sources cover the income-tax and employee National Insurance settings for both tax years. [HMRC income-tax bands and allowances](https://www.gov.uk/government/publications/rates-and-allowances-income-tax/income-tax-rates-and-allowances-current-and-past) · [HMRC National Insurance](https://www.gov.uk/government/publications/rates-and-allowances-national-insurance-contributions/rates-and-allowances-national-insurance-contributions).

These are annual salary estimates. In India, CTC subtracts the modeled employer PF share when PF-eligible wages are entered. Personal exemptions and other employer benefits are outside the estimate. The US model uses one earner’s wages and excludes state or local taxes, credits, and itemized deductions. UK National Insurance uses annual thresholds, so periodic payroll can differ. Pension salary sacrifice, student loans, and other payroll adjustments can change UK take-home pay. Other deductions entered in the calculator apply after tax.

## API and admin workflow

Register an account and promote it from an operator shell that has the production or development database configured. The same command with **USER** removes admin access on the account's next request.

```bash
npm run db:role -- you@example.com ADMIN
```

The public routes below need no account. Private routes use the signed-in Auth.js session cookie. Send mutations from the application origin and use **Content-Type: application/json** for JSON bodies.

| Method and path | Behavior |
| --- | --- |
| **GET /api/tax-rules** | List active country and year configurations. |
| **GET /api/tax-rules/{country}/{year}** | Read the active rule configuration and its source metadata. |
| **GET /api/calculations** | List the caller's history. Optional query filters are **country**, **taxYear**, **profile**, and **page**. |
| **POST /api/calculations** | Save a server-recomputed estimate. Supply **requestId** (UUID), **ruleId**, **input**, and optional **notes**. |
| **GET /api/calculations/{id}** | Read one estimate belonging to the caller. |
| **DELETE /api/calculations/{id}** | Delete one estimate belonging to the caller. |
| **GET /api/admin/tax-rules/{country}/{year}** | List all versions, including retired versions. |
| **POST /api/admin/tax-rules/{country}/{year}** | Publish rules for a new or archived country and year. |
| **PUT /api/admin/tax-rules/{country}/{year}** | Publish a replacement with **{ expectedVersion, rules }**. Stale edits return **409**. |
| **DELETE /api/admin/tax-rules/{country}/{year}?version=1** | Archive the current rule. Saved calculations still reference it. |

The publication payload uses **country**, **taxYear**, **sourceName**, **sourceUrl**, **effectiveFrom**, **lastReviewed**, **settings**, and **brackets**. Use [tax-data.ts](prisma/tax-data.ts) as a template or export an active configuration and omit the autogenerated **id**, **version**, **publishedAt**, and **retiredAt** fields. For every supported profile, income bands must be contiguous from zero and end in an open band with **max: null**. Rates are decimals such as **0.12** for 12%.

For a quick update from a browser session signed in as an admin, open the app and run this in its developer console after replacing the example metadata and reviewing the rule data. The example publishes a new version of the 2026 US rules.

```js
const path = "/api/tax-rules/usa/2026";
const current = await fetch(path).then((response) => {
  if (!response.ok) throw new Error("Could not load the current rules.");
  return response.json();
});
const { id, version, publishedAt, retiredAt, ...rules } = current;
rules.lastReviewed = "2026-12-03";
const response = await fetch("/api/admin/tax-rules/usa/2026", {
  method: "PUT",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ expectedVersion: version, rules }),
});
console.log(response.status, await response.json());
```

**npm run db:seed** adds only country/year pairs with no version history. It can be rerun safely after deployment and does not overwrite published or archived rules.

## Deploy on Render

1. Use a **Node Web Service** with Node 24 (set **NODE_VERSION=24.14.0** if you want the locally verified version). Provision Render PostgreSQL in the same region and set **DATABASE_URL** to its internal connection string. For Neon or Supabase, use the provider’s documented Node PostgreSQL URL and TLS parameters. Set **DIRECT_DATABASE_URL** when migrations must bypass a pooler.
2. Set **AUTH_SECRET**, **AUTH_URL** to your public HTTPS origin, and **AUTH_TRUST_HOST=true**.
3. Set the build command to **npm ci --include=dev && npm run build**. Set the start command to **npm start**. The app binds to **0.0.0.0** and Render’s **PORT**.
4. On a service with a pre-deploy command, use **npm run db:deploy && npm run db:seed**. On a service that lacks pre-deploy commands, apply migrations from an operator shell first, or use **npm run db:deploy && npm run db:seed && npm start** as the start command for a single instance. For multiple instances, run migrations once before rollout.
5. Set the health-check path to **/api/health**. Check login, calculation history and the published year after deployment.

[Render Next.js deployment](https://render.com/docs/deploy-nextjs-app) · [Render deploy commands](https://render.com/docs/deploys)

## Checks and possible extensions

Run **npm test**, **npm run lint**, **npm run typecheck**, and **npm run build**. The tax regression checks cover seed validation, regime and year selection, rebate relief, PF, capped Social Security, UK allowance taper, and invalid inputs.

Useful extensions for a project viva include email verification and password recovery, MFA for admins, tax publication audit records, CSV export, and broader country-specific payroll deductions.
