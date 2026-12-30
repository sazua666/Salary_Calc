"use client";

import "./globals.css";
import { buttonClass } from "@/components/ui/button";

// Shown only when the root layout itself fails, so it cannot rely on the layout, theme or navigation.
export default function GlobalError() {
  return (
    <html lang="en" className="dark">
      <body className="flex min-h-screen items-center justify-center p-6 font-[system-ui] antialiased">
        <title>Something went wrong | SalaryCalc</title>
        <main className="glass-card max-w-md p-8 text-center">
          <h1 className="text-2xl font-bold">SalaryCalc didn’t load</h1>
          <p className="mt-3 text-text-secondary">Reload the page in a moment. Anything you saved to your history is not affected.</p>
          {/* A full page load, because the app that handles links has failed. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className={buttonClass("default", "mt-6")}>Go to the home page</a>
        </main>
      </body>
    </html>
  );
}
