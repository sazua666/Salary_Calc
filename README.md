# SalaryCalc

SalaryCalc helps people understand how much of a salary may reach their bank account after income tax and payroll deductions. It provides an itemized estimate for India, the United States, and the United Kingdom using tax rules organized by country and tax year.

Salary offers can be difficult to compare when tax brackets, allowances, and contributions differ between countries. SalaryCalc brings these inputs together so users can adjust a salary, see an immediate estimate, and save scenarios for later comparison.

https://salary-calc-k2d0.onrender.com/salary-calculator

## Features

- Estimate annual and monthly take-home pay using country-specific tax rules.
- Choose an Indian tax regime, US filing status, or UK tax region.
- Include bonuses, other payroll deductions, and optional Indian provident fund contributions.
- Remove employer PF, gratuity, and other non-cash parts from an Indian CTC.
- Apply the 80C deduction and HRA exemption in India's old tax regime.
- Open a calculator page for one country, with its rules, example salaries and common questions.
- Share a result as a link. The amounts sit after the `#`, which browsers never send to a server.
- See where your pay goes as a bar and an itemized breakdown, with the tax bands you reach and the source of the rules used.
- Create an account to save calculations with notes, filter history, compare estimates, and delete entries.
- Choose a username, reset a password by email, download all account data, or delete the account.
- Send a message to the site owner from the Contact page.
- Manage versioned tax configurations through the admin API.

The seeded data covers India and the UK for 2025–26 and 2026–27, and the US for 2025 to 2027. The calculator opens on the newest tax year already in effect. Results are estimates for planning and education. Actual payroll may differ because personal circumstances and some deductions are outside the current model.

## Screenshots

### Calculator

![SalaryCalc calculator for India, with the take-home result and a bar of where the pay goes](docs/images/calculator.png)

### Calculation history

![Calculation history with example estimates for the UK, US, and India](docs/images/history.png)

The history screenshot uses a sample account and example salary amounts.

## How it works

1. Select a country, tax year, and tax profile, then enter your salary.
2. The browser applies the selected rules and updates the take-home estimate as you edit.
3. Sign in to save a calculation. The server validates the inputs and calculates the result again using the selected rule version.
4. Open your history to review, filter, compare, or delete saved estimates.

```mermaid
flowchart LR
    A[Choose country and tax year] --> B[Enter salary and deductions]
    B --> C[See an instant take-home estimate]
    C --> D{Signed in and saving?}
    D -- Yes --> E[Server validates and recalculates]
    E --> F[(Save result and rule version)]
    F --> G[View history or compare]
    D -- No --> H[Continue exploring estimates]
```

## Application architecture

```mermaid
flowchart TB
    User[User in browser] --> UI[Next.js and React interface]
    UI --> Engine[Shared TypeScript tax engine]
    UI --> Server[Next.js server actions and API routes]
    Server --> Auth[Supabase Auth accounts and sessions]
    Server --> Engine
    Server --> Prisma[Prisma]
    Prisma --> DB[(PostgreSQL)]
    DB --> Rules[Versioned tax rules and brackets]
    DB --> History[Users and saved calculations]
```

The app uses **Next.js App Router**, **React**, **TypeScript**, **Tailwind CSS**, **Prisma**, **PostgreSQL**, **Supabase Auth**, and **Zod**. Tax configurations are versioned so a saved estimate retains the rule version and result used when it was created.

## Project structure

| Folder | What it holds |
|---|---|
| <code>src/app</code> | Pages, API routes and server actions |
| <code>src/components</code> | Interface parts, grouped by feature |
| <code>src/tax/engine</code> | The salary calculation and its input rules |
| <code>src/tax/data</code> | Tax figures for each year, with their official sources |
| <code>src/lib/server</code> | Database, accounts, rate limits and other server-only code |
| <code>prisma</code> | Database schema, migrations and first-time data |
| <code>scripts</code> | Commands for publishing tax rules and setting admin access |

## Run locally

### Prerequisites

- Git
- Node.js 24 and npm
- PostgreSQL with permission to create a database and run migrations, or Docker Desktop

### 1. Clone and install

```bash
git clone https://github.com/sazua666/Salary_Calc.git
cd Salary_Calc
npm ci
```

### 2. Create a PostgreSQL database

Create an empty database named <code>salarycalc</code> on a local PostgreSQL server. For example, in pgAdmin, connect to your server, right-click **Databases**, choose **Create → Database**, enter <code>salarycalc</code>, and save.

Alternatively, if Docker Desktop is installed and running, create a local PostgreSQL container:

```bash
docker run --name salarycalc-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=salarycalc -p 127.0.0.1:5432:5432 -v salarycalc-postgres:/var/lib/postgresql/data -d postgres:17
```

The Docker example uses <code>postgres</code> as the local database username and password. If port 5432 is already in use, choose another host port and use it in <code>DATABASE_URL</code>.

### 3. Configure environment variables

Copy <code>.env.example</code> to <code>.env</code> in the project root.

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

On macOS or Linux:

```bash
cp .env.example .env
```

Generate a random authentication secret:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

Open <code>.env</code> and set the following values:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/salarycalc"
AUTH_SECRET="paste-the-generated-secret-here"
SUPABASE_URL="https://YOUR_PROJECT.supabase.co"
SUPABASE_PUBLISHABLE_KEY="sb_publishable_..."
SUPABASE_SECRET_KEY="sb_secret_..."
BREVO_API_KEY="xkeysib-..."
CONTACT_EMAIL="you@example.com"
```

Use your PostgreSQL username, password, port, and database name in <code>DATABASE_URL</code>. If you used the Docker command above, replace <code>YOUR_PASSWORD</code> with <code>postgres</code>. Percent-encode special characters in the username or password when needed. Keep <code>.env</code> private.

The address in <code>src/lib/site.ts</code> is used for canonical links, the sitemap and social previews. Change it if you host the app somewhere else.

Accounts use [Supabase Auth](https://supabase.com/docs/guides/auth). The calculator works without the three Supabase values, but signing in does not. In the Supabase dashboard:

1. Under **Authentication → URL Configuration**, set the Site URL to the address of the app.
2. Under **Authentication → Sign In / Providers → Email**, keep **Confirm email** on and set the minimum password length to 8.
3. Under **Authentication → Emails → Templates**, point the links at the app. The page they open asks for a click, so mail scanners cannot use up a link.

| Template | Link address |
|---|---|
| Confirm signup | <code>{{ .SiteURL }}/auth/confirm?type=email&token_hash={{ .TokenHash }}</code> |
| Reset password | <code>{{ .SiteURL }}/auth/confirm?type=recovery&token_hash={{ .TokenHash }}</code> |

Turn off link tracking at your email provider, because it rewrites these links.

The Contact page sends its messages through [Brevo](https://www.brevo.com). <code>BREVO_API_KEY</code> is an API key, not the SMTP key. <code>CONTACT_EMAIL</code> receives the messages and must be a verified sender in Brevo. Without these two values the page still opens, but sending shows an error.

### 4. Create tables and add tax rules

Run these commands from the project directory:

```bash
npm run db:generate
npm run db:deploy
npm run db:seed
```

The migration creates the database tables. The seed loads the initial country and tax-year rules and can be run again without overwriting existing versions.

To replace the rules for a year that already exists, edit <code>src/tax/data/tax-rules.ts</code> and publish a new version. Saved calculations keep the version they used.

```bash
npm run db:publish -- india 2026-27        # shows what would change
npm run db:publish -- india 2026-27 --yes  # publishes it
```

Deploy the code before you publish a rule that uses a new setting, because older code rejects settings it does not know. A running app shows a published rule within five minutes.

### 5. Start the application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Try the calculator, then create an account and save an estimate to test the history. Press **Ctrl+C** in the terminal to stop the app.

If you use the Docker database, start it with <code>docker start salarycalc-postgres</code> before running the app again. Your data remains in the Docker volume.
