import Link from "next/link";
import { Shell } from "./Shell";

/** A short full-page message with one way forward. */
export function Message({ title, text, action = "Take the test" }: { title: string; text: string; action?: string }) {
  return (
    <Shell>
      <main className="main">
        <div className="message">
          <h1 className="display">{title}</h1>
          <p>{text}</p>
          <Link className="btn" href="/">{action}</Link>
        </div>
      </main>
    </Shell>
  );
}
