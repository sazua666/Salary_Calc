import type { Metadata } from "next";
import { Archivo, Hepta_Slab } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { site } from "@/lib/site";
import "./globals.css";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin", "latin-ext"] });
const heptaSlab = Hepta_Slab({ variable: "--font-hepta", subsets: ["latin", "latin-ext"] });

// "./" becomes the address of the page being shown. Titles and descriptions are copied into the social tags.
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "SalaryCalc: Take-Home Pay Calculator for India, US & UK", template: "%s | " + site.name },
  description: site.description,
  alternates: { canonical: "./" },
  openGraph: { type: "website", siteName: site.name, locale: "en_GB", url: "./" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={archivo.variable + " " + heptaSlab.variable} suppressHydrationWarning>
      <body className="antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
