"use client";

import { useMemo, useSyncExternalStore } from "react";
import { decodeResult } from "@/lib/code";
import { Model } from "@/lib/model";
import { Message } from "./Message";
import { ResultView } from "./ResultView";
import { Shell } from "./Shell";

const never = () => () => {};

/** A result link holds the whole test, so it can be drawn without a connection. */
export function Offline() {
  const path = useSyncExternalStore(never, () => window.location.pathname, () => null);
  const code = path?.match(/^\/r\/([\w-]+)$/)?.[1];
  const result = useMemo(() => (code ? decodeResult(code) : null), [code]);
  const estimate = useMemo(() => result && new Model(result.answers).estimate(), [result]);
  if (path === null) return <Shell><main className="main" aria-busy="true" /></Shell>;
  if (code && result && estimate) {
    return (
      <Shell>
        <ResultView code={code} origin="" answers={result.answers} estimate={estimate} />
      </Shell>
    );
  }
  return <Message title="You're offline" text="This page needs a connection. The tests and practice still work." action="Go to the tests" />;
}
