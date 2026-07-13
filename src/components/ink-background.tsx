"use client";

import { LiquidEther } from "@/components/liquid-ether";

export function InkBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 opacity-70 mix-blend-multiply">
        <LiquidEther
          mouseForce={7}
          cursorSize={80}
          isViscous
          viscous={20}
          colors={["#000000", "#000000", "#66967d"]}
          autoDemo={false}
          autoSpeed={0.5}
          autoIntensity={1.7}
          isBounce={false}
          resolution={0.75}
        />
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.58),transparent_35%),linear-gradient(180deg,rgba(237,240,237,0.12),rgba(237,240,237,0.42))]" />
    </div>
  );
}
