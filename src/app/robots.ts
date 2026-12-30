import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // Private pages are not listed here: search engines must open them to see that they ask not to be indexed.
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: site.url + "/sitemap.xml" };
}
