import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

const pages = ["/", "/salary-calculator", "/countries", "/tax-information", "/how-it-works", "/privacy", "/terms"];

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((path) => ({ url: site.url + path }));
}
