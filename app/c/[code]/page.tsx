import type { Metadata } from "next";
import { Challenge } from "@/components/Challenge";
import { Message } from "@/components/Message";
import { fmt } from "@/lib/present";
import { readResult } from "@/lib/result";
import { TAGLINE } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/c/[code]">): Promise<Metadata> {
  const { code } = await params;
  const r = readResult(code);
  if (!r) return { title: "Challenge not found", robots: { index: false } };
  const title = `Can you beat ${fmt(r.size)} words?`;
  const description = "Take the same vocabulary test, with the same words.";
  return {
    title,
    description,
    robots: { index: false },
    openGraph: { title, description, url: `/c/${code}` },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ChallengePage({ params }: PageProps<"/c/[code]">) {
  const { code } = await params;
  const r = readResult(code);
  if (!r) return <Message title="This challenge link doesn't work" text={`It may have been cut off when it was copied. ${TAGLINE}`} />;
  return <Challenge code={code} mode={r.result.mode} size={r.size} words={r.result.answers.length} />;
}
