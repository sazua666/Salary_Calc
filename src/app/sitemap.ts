import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { countrySchema } from "@/tax/engine/schemas";

const pages = ["/", "/salary-calculator", ...countrySchema.options.map((country) => "/salary-calculator/" + country), "/countries", "/tax-information", "/how-it-works", "/contact", "/privacy", "/terms"];

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((path) => ({ url: site.url + path }));
}
