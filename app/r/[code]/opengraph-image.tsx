import { cardSize, shareCard } from "@/lib/card";
import { readResult } from "@/lib/result";

export const alt = "A Wordcount result: how many English words someone knows";
export const size = cardSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ code: string }> }) {
  const r = readResult((await params).code);
  return shareCard(r ? { corner: "How many do you know?", score: { before: "I know about", size: r.size, level: `${r.level.level} ${r.level.name}` } } : { corner: "Vocabulary test" });
}
