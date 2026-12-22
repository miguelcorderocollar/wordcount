import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/practice", "/how-it-works"].map((path) => ({ url: siteOrigin() + path }));
}
