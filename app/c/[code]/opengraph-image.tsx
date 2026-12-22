import { cardSize, shareCard } from "@/lib/card";
import { readResult } from "@/lib/result";

export const alt = "A Wordcount challenge: take the same vocabulary test as your friend";
export const size = cardSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ code: string }> }) {
  const r = readResult((await params).code);
  return shareCard(r ? { corner: "Same words. Your turn.", score: { before: "Can you beat", size: r.size } } : { corner: "Vocabulary test" });
}
