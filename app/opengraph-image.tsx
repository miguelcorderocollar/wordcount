import { cardSize, shareCard } from "@/lib/card";

export const alt = "Wordcount: how many English words do you know?";
export const size = cardSize;
export const contentType = "image/png";

export default function Image() {
  return shareCard({ corner: "Vocabulary test" });
}
