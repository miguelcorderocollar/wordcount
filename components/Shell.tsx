import Link from "next/link";
import type { ReactNode } from "react";
import { InstallButton } from "./Pwa";

/** Header and footer for every page except the test and practice. */
export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="page">
      <header className="bar">
        <Link className="wordmark" href="/" aria-label="Wordcount home">
          <picture>
            <source srcSet="/wordmark-on-dark.svg" media="(prefers-color-scheme: dark)" />
            {/* A small static SVG: nothing for next/image to optimise. */}
            <img src="/wordmark.svg" alt="Wordcount" height={26} width={118} />
          </picture>
        </Link>
        <nav aria-label="Main">
          <Link href="/practice">Practice</Link>
          <Link href="/how-it-works">How it works</Link>
        </nav>
      </header>
      {children}
      <footer className="foot">
        <span>Your answers stay in your browser.</span>
        <Link href="/how-it-works">Method and sources</Link>
        <InstallButton />
      </footer>
    </div>
  );
}
