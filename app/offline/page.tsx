import type { Metadata } from "next";
import { Offline } from "@/components/Offline";

export const metadata: Metadata = { title: "Offline", robots: { index: false } };

/** What the service worker shows for a page it doesn't have. The address stays the one people asked for. */
export default function OfflinePage() {
  return <Offline />;
}
