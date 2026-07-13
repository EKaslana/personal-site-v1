"use client";

import { type CSSProperties, useMemo, useState } from "react";

import type { AboutCardItem } from "@/types/site";

function AboutGlowCard({ card, index }: { card: AboutCardItem; index: number }) {
  const [glowPoint, setGlowPoint] = useState({ x: 50, y: 50 });

  const style = useMemo(
    () =>
      ({
        "--glow-x": `${glowPoint.x}%`,
        "--glow-y": `${glowPoint.y}%`,
      }) as CSSProperties,
    [glowPoint],
  );

  return (
    <article
      className={`group paper-panel relative min-h-[22rem] overflow-hidden rounded-[1.2rem] p-7 sm:p-9 ${
        index === 0
          ? "lg:col-span-5"
          : index === 1
            ? "lg:col-span-4 lg:translate-y-12"
            : "lg:col-span-3 lg:translate-y-24"
      }`}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        setGlowPoint({ x, y });
      }}
      style={style}
    >
      <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at var(--glow-x) var(--glow-y), rgba(180,154,99,0.24), transparent 28%), radial-gradient(circle at var(--glow-x) var(--glow-y), rgba(66,96,117,0.18), transparent 52%)",
          }}
        />
      </div>
      <div className="absolute inset-0 rounded-[1.2rem] border border-white/30" />
      <div className="relative flex h-full flex-col justify-between gap-6">
        <div className="flex items-center gap-4">
          <span className="h-10 w-10 rounded-full border border-[var(--gold-soft)] bg-white/60 shadow-[0_10px_30px_rgba(180,154,99,0.14)]" />
          <span className="text-xs tracking-[0.36em] text-[color:var(--ink-700)] uppercase">
            {card.accent}
          </span>
        </div>
        <div className="space-y-4">
          <h3 className="font-heading text-[1.7rem] text-[color:var(--ink-900)]">
            {card.title}
          </h3>
          <p className="max-w-[22rem] text-[0.98rem] leading-8 text-[color:var(--ink-800)]/82">
            {card.description}
          </p>
        </div>
        <div className="mist-divider" />
      </div>
    </article>
  );
}

export function AboutCardGrid({ cards }: { cards: AboutCardItem[] }) {
  return (
    <div className="grid gap-5 pb-0 lg:grid-cols-12 lg:gap-6 lg:pb-24">
      {cards.map((card, index) => (
        <AboutGlowCard key={card.title} card={card} index={index} />
      ))}
    </div>
  );
}
