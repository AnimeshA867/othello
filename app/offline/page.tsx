"use client";

import Link from "next/link";
import { WifiOff, RefreshCw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function OfflinePage() {
  return (
    <main className="min-h-[100dvh] bg-[#302e2b] flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-lg border border-white/10 bg-[#262421] p-8 text-center">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-[#3c3a37] text-[#e0dfdd]">
          <WifiOff className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">
          You&apos;re Offline
        </h1>
        <p className="text-sm text-[#b3b1ad] leading-relaxed mb-6">
          Overturn couldn&apos;t reach the server right now. Check your
          connection and try again.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            type="button"
            onClick={() => window.location.reload()}
            className="flex-1 min-h-[44px] bg-[#81b64c] hover:bg-[#95c660] text-white font-semibold"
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
