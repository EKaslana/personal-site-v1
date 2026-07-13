"use client";

import { LiquidEther } from "@/components/liquid-ether";
import { inkBackgroundLiquidSettings } from "@/lib/background-studio-config";

export function InkBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 bg-[url('/site-assets/ink-landscape.jpg')] bg-cover bg-center opacity-66" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(244,245,241,0.12),rgba(237,240,237,0.22))]" />
      <div className="absolute inset-0 opacity-34 mix-blend-multiply">
        <LiquidEther {...inkBackgroundLiquidSettings} />
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_52%_12%,rgba(255,255,255,0.24),transparent_30%)]" />
    </div>
  );
}
