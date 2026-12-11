"use client";

import Link from "next/link";
import { WifiOff, RefreshCw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function OfflinePage() {
  return (
    <main className="min-h-[100dvh] bg-obsidian-mesh flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-2xl border border-white/10 bg-card/85 backdrop-blur-md p-8 text-center shadow-2xl">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400/15 border border-amber-400/30 text-amber-300">
          <WifiOff className="h-7 w-7" />
        </div>
        <h1 className="font-display text-2xl font-bold text-foreground mb-2">
          You&apos;re Offline
        </h1>
        <p className="text-sm text-muted-foreground leading-relaxed mb-6">
          Overturn couldn&apos;t reach the server right now. Check your
          connection and try again to jump back into the match.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            type="button"
            onClick={() => window.location.reload()}
            className="flex-1 min-h-[44px] bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Retry
          </Button>
          <Button
            asChild
            variant="outline"
            className="flex-1 min-h-[44px] border-white/15 bg-white/[0.03] hover:bg-white/10"
          >
            <Link href="/">
              <Home className="mr-2 h-4 w-4" />
              Home
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
