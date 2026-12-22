import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { fmt } from "./present";

/** The 1200x630 share card, from docs/design/og/og-card.html. */
export const cardSize = { width: 1200, height: 630 };

const file = (...p: string[]) => readFile(join(process.cwd(), ...p));
const assets = Promise.all([
  file("assets/fonts/Wordcount-Display-ExtraBold.ttf"),
  file("assets/fonts/Wordcount-Text-Medium.ttf"),
  file("assets/fonts/Wordcount-Text-Bold.ttf"),
  file("public/wordmark.svg"),
]);

/** Digit widths of the display font, so the marker fits the number. */
const ADV: Record<string, number> = { 0: 424, 1: 244, 2: 415, 3: 400, 4: 446, 5: 422, 6: 443, 7: 360, 8: 427, 9: 434, ",": 146 };

type Card = { corner: string; score?: { before: string; size: number; level?: string } };

export async function shareCard({ corner, score }: Card) {
  const [display, medium, bold, wordmark] = await assets;
  const text = score ? fmt(score.size) : "";
  const width = [...text].reduce((w, c) => w + ADV[c] * 0.34 - 3.4, 0) + 28;
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", padding: "56px 64px", background: "#ffffff", color: "#1c1c1f", fontFamily: "WC Text", fontWeight: 500 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not a browser */}
          <img src={`data:image/svg+xml;base64,${wordmark.toString("base64")}`} width={245} height={54} alt="" />
          <div style={{ display: "flex", fontSize: 34, color: "#5d5d66" }}>{corner}</div>
        </div>
        {score ? (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 40, color: "#5d5d66" }}>{score.before}</div>
            <div style={{ display: "flex", position: "relative", height: 290 }}>
              <div style={{ display: "flex", position: "absolute", left: -14, top: 118, width, height: 150, background: "#ffe14d", borderRadius: "10px 34px 14px 40px", transform: "rotate(-1deg) skewX(-8deg)" }} />
              <div style={{ display: "flex", position: "relative", fontFamily: "WC Display", fontWeight: 400, fontSize: 340, lineHeight: "280px", letterSpacing: -3.4, marginLeft: -14 }}>{text}</div>
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", fontFamily: "WC Display", fontWeight: 400, fontSize: 130, lineHeight: 1, letterSpacing: -1.5, width: 1000 }}>How many English words do you know?</div>
        )}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", fontSize: score ? 52 : 34, fontWeight: 700, letterSpacing: score ? -1 : 0 }}>{score ? "English words" : "A free test in 3 minutes. No sign-up."}</div>
          {score?.level ? <div style={{ display: "flex", fontSize: 34, fontWeight: 700, border: "4px solid #1c1c1f", borderRadius: 40, padding: "10px 28px" }}>{score.level}</div> : null}
        </div>
      </div>
    ),
    {
      ...cardSize,
      fonts: [
        { name: "WC Display", data: display, weight: 400, style: "normal" },
        { name: "WC Text", data: medium, weight: 500, style: "normal" },
        { name: "WC Text", data: bold, weight: 700, style: "normal" },
      ],
    },
  );
}
