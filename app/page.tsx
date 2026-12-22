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
            <p className="lede">A few minutes, one number and your level. No sign-up.</p>
          </div>
          <HomePicker />
        </div>
      </main>
    </Shell>
  );
}
