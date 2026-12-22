import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TestRunner } from "@/components/TestRunner";
import { modeBySlug, MODES } from "@/lib/plan";

export const dynamicParams = false;
export const generateStaticParams = () => MODES.map((m) => ({ mode: m.slug }));

export async function generateMetadata({ params }: PageProps<"/test/[mode]">): Promise<Metadata> {
  const mode = modeBySlug((await params).mode);
  return { title: `${mode?.name} test`, robots: { index: false } };
}

export default async function TestPage({ params }: PageProps<"/test/[mode]">) {
  const mode = modeBySlug((await params).mode);
  if (!mode) notFound();
  return <TestRunner mode={mode.slug} />;
}
