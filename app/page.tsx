import { HomePicker } from "@/components/HomePicker";
import { Shell } from "@/components/Shell";
import { TAGLINE } from "@/lib/site";

export default function Home() {
  return (
    <Shell>
      <main className="main">
        <div className="home">
          <div>
            <h1 className="display">{TAGLINE}</h1>
            <p className="lede">Pick the meaning of each word, or say you don&apos;t know it. You get one number, a likely range and your level. No sign-up.</p>
          </div>
          <HomePicker />
        </div>
      </main>
    </Shell>
  );
}
