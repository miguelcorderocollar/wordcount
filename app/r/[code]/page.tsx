import type { Metadata } from "next";
import { Message } from "@/components/Message";
import { ResultView } from "@/components/ResultView";
import { Shell } from "@/components/Shell";
import { fmt } from "@/lib/present";
import { readResult } from "@/lib/result";
import { siteOrigin, TAGLINE } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/r/[code]">): Promise<Metadata> {
  const { code } = await params;
  const r = readResult(code);
  if (!r) return { title: "Result not found", robots: { index: false } };
  const title = `${fmt(r.size)} English words`;
  return {
    title,
    description: TAGLINE,
    robots: { index: false },
    openGraph: { title: `I know about ${title}`, description: TAGLINE, url: `/r/${code}` },
    twitter: { card: "summary_large_image", title: `I know about ${title}`, description: TAGLINE },
  };
}

export default async function ResultPage({ params }: PageProps<"/r/[code]">) {
  const { code } = await params;
  const r = readResult(code);
  if (!r) return <Message title="This result link doesn't work" text="It may have been cut off when it was copied. You can take the test yourself." />;
  return (
    <Shell>
      <ResultView code={code} origin={siteOrigin()} answers={r.result.answers} estimate={r.estimate} />
    </Shell>
  );
}
