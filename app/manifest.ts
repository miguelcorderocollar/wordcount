import type { MetadataRoute } from "next";
import { SITE_NAME, TAGLINE } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: SITE_NAME,
    short_name: SITE_NAME,
    description: TAGLINE,
    start_url: "/",
    lang: "en",
    categories: ["education"],
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/icon-maskable.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Practice", url: "/practice" },
      { name: "Quick test", url: "/test/quick" },
    ],
    screenshots: [
      { src: "/screenshots/home.png", sizes: "780x1688", type: "image/png", form_factor: "narrow", label: "Pick a test" },
      { src: "/screenshots/question.png", sizes: "780x1688", type: "image/png", form_factor: "narrow", label: "Pick the meaning of a word" },
      { src: "/screenshots/result.png", sizes: "780x1688", type: "image/png", form_factor: "narrow", label: "Your number of words" },
      { src: "/screenshots/wide.png", sizes: "1280x800", type: "image/png", form_factor: "wide", label: "Pick a test" },
    ],
  };
}
