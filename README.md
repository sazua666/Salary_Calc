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


Open [http://localhost:3000](http://localhost:3000). Try the calculator, then create an account and save an estimate to test the history. Press **Ctrl+C** in the terminal to stop the app.

If you use the Docker database, start it with <code>docker start salarycalc-postgres</code> before running the app again. Your data remains in the Docker volume.
