import type { Metadata } from "next";
import { Practice } from "@/components/Practice";

export const metadata: Metadata = { title: "Practice", description: "Endless English vocabulary questions at your level. Words you miss come back." };

export default function PracticePage() {
  return <Practice />;
}
