"use client";

import { useState } from "react";
import { challengeText, shareText } from "@/lib/present";

type Kind = "result" | "challenge" | "link";

/** Share buttons for your own result. Uses the system share sheet where there is one, else copies the link. */
export function ShareActions({ code, size, origin }: { code: string; size: number; origin: string }) {
  const [copied, setCopied] = useState<Kind | null>(null);
  const [failed, setFailed] = useState(false);
  const base = () => (typeof window === "undefined" ? origin : window.location.origin);
  const url = (kind: Kind) => `${base()}/${kind === "challenge" ? "c" : "r"}/${code}`;

  const copy = async (kind: Kind) => {
    try {
      await navigator.clipboard.writeText(kind === "link" ? url(kind) : `${kind === "challenge" ? challengeText(size) : shareText(size)} ${url(kind)}`);
      setCopied(kind);
      window.setTimeout(() => setCopied(null), 2000);
    } catch {
      setFailed(true);
    }
  };
  const share = async (kind: Kind) => {
    if (!navigator.share) return copy(kind);
    try {
      await navigator.share({ text: kind === "challenge" ? challengeText(size) : shareText(size), url: url(kind) });
    } catch (e) {
      if ((e as Error).name !== "AbortError") await copy(kind);
    }
  };
  const intent = (site: "x" | "whatsapp" | "linkedin") => {
    const text = encodeURIComponent(shareText(size));
    const link = encodeURIComponent(url("result"));
    window.open(
      { x: `https://x.com/intent/post?text=${text}&url=${link}`, whatsapp: `https://wa.me/?text=${text}%20${link}`, linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${link}` }[site],
      "_blank",
      "noopener,noreferrer",
    );
  };

  return (
    <div className="actions">
      <button type="button" className="btn btn--block" onClick={() => share("result")}>{copied === "result" ? "Link copied" : "Share my result"}</button>
      <button type="button" className="btn btn--block btn--ghost" onClick={() => share("challenge")}>{copied === "challenge" ? "Link copied" : "Challenge a friend"}</button>
      <div className="share-links">
        <button type="button" className="btn btn--quiet" onClick={() => copy("link")}>{copied === "link" ? "Copied" : "Copy link"}</button>
        <button type="button" className="btn btn--quiet" onClick={() => intent("x")}>X</button>
        <button type="button" className="btn btn--quiet" onClick={() => intent("whatsapp")}>WhatsApp</button>
        <button type="button" className="btn btn--quiet" onClick={() => intent("linkedin")}>LinkedIn</button>
      </div>
      <p className="sr-only" role="status">{copied ? "Link copied" : ""}</p>
      {failed && <p className="fine">Your browser blocked copying. Copy the address of this page instead: it is your result.</p>}
    </div>
  );
}
