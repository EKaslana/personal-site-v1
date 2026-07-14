"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";

import type { AboutCardItem } from "@/types/site";

const FRAME_VARIANTS = [
  {
    shell: "lg:-translate-y-3",
    frame: "-rotate-[7deg] scale-[1.04]",
  },
  {
    shell: "lg:translate-y-10",
    frame: "rotate-[5deg] scale-[1.02]",
  },
  {
    shell: "md:col-span-2 lg:col-span-1 lg:translate-y-[4.5rem]",
    frame: "-rotate-[4deg] scale-[1.05]",
  },
] as const;

function getFrameVariant(index: number) {
  return FRAME_VARIANTS[index % FRAME_VARIANTS.length];
}

function InkFrameCard({ card, index }: { card: AboutCardItem; index: number }) {
  const variant = getFrameVariant(index);
  const [glowPoint, setGlowPoint] = useState({ x: 50, y: 18, active: 0 });

  const style = useMemo(
    () =>
      ({
        "--glow-x": `${glowPoint.x}%`,
        "--glow-y": `${glowPoint.y}%`,
        "--glow-active": glowPoint.active,
      }) as CSSProperties,
    [glowPoint],
  );

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    setGlowPoint({ x, y, active: 1 });
  };

  return (
    <article
      className={`ink-frame-card group relative mx-auto min-h-[26rem] w-full max-w-[29rem] ${variant.shell}`}
      style={style}
      onPointerEnter={() => setGlowPoint((current) => ({ ...current, active: 1 }))}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setGlowPoint((current) => ({ ...current, active: 0 }))}
    >
      <div className="ink-frame-card__wash" aria-hidden="true" />
      <div className={`ink-frame-card__glow ${variant.frame}`} aria-hidden="true">
        <Image
          src="/site-assets/about-ink-frame-soft.png"
          alt=""
          fill
          sizes="(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 33vw"
          className="object-contain"
        />
      </div>
      <div className={`ink-frame-card__frame ${variant.frame}`} aria-hidden="true">
        <Image
          src="/site-assets/about-ink-frame-soft.png"
          alt=""
          fill
          sizes="(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 33vw"
          className="object-contain"
        />
      </div>

      <div className="ink-frame-card__content">
        <div className="ink-frame-card__text max-w-[13.8rem] space-y-3 text-left sm:max-w-[14.6rem]">
          <p className="ink-frame-card__accent">{card.accent}</p>
          <div className="h-px w-[3.8rem] bg-[linear-gradient(90deg,rgba(180,154,99,0.44),rgba(180,154,99,0.08))]" />
          <h3 className="text-balance font-heading text-[1.28rem] leading-[1.5] text-[color:var(--ink-950)] sm:text-[1.48rem]">
            {card.title}
          </h3>
          <p className="max-w-[13rem] text-[0.88rem] leading-7 text-[color:var(--ink-800)]/78 sm:max-w-[13.8rem]">
            {card.description}
          </p>
        </div>
      </div>
    </article>
  );
}

export function AboutCardGrid({ cards }: { cards: AboutCardItem[] }) {
  return (
    <div className="grid gap-6 pb-0 md:grid-cols-2 lg:grid-cols-3 lg:gap-7 lg:pb-24">
      {cards.map((card, index) => (
        <InkFrameCard key={card.title} card={card} index={index} />
      ))}
    </div>
  );
}
