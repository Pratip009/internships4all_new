"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="mx-auto flex min-h-[60vh] max-w-xl flex-col justify-center px-6">
      <h1 className="text-[30px] leading-[1.12] font-extrabold tracking-[-0.02em]">This page couldn't load</h1>
      <p className="mt-2 text-ink-muted">A server error stopped the page from loading. Try again; if it keeps happening, the reference below helps support find it.</p>
      {error.digest && <p className="mt-3 text-sm text-ink-muted">Reference: {error.digest}</p>}
      <div className="mt-6">
        <Button onClick={reset}>Try again</Button>
      </div>
    </main>
  );
}
