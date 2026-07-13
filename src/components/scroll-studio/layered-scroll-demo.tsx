"use client";

import type { CSSProperties } from "react";

interface LayeredScrollDemoProps {
  progress: number;
  cover: string;
  title: string;
}

export function LayeredScrollDemo({ progress, cover, title }: LayeredScrollDemoProps) {
  const safeProgress = Math.min(1, Math.max(0, progress));
  const reveal = Math.min(1, Math.max(0, (safeProgress - 0.38) / 0.5));
  const style = {
    "--scroll-progress": safeProgress,
    "--content-reveal": reveal,
  } as CSSProperties;

  return (
    <div
      className="relative h-[22rem] overflow-hidden border-y border-[color:var(--line-strong)] bg-[rgba(223,228,225,0.48)] sm:h-[27rem]"
      style={style}
      role="img"
      aria-label={`CSS 分层画卷演示：${title}，展开 ${Math.round(safeProgress * 100)}%`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(255,255,255,0.9),rgba(225,230,226,0.36)_48%,rgba(43,62,74,0.12))]" />
      <div className="absolute inset-x-8 top-1/2 h-[72%] -translate-y-1/2 sm:inset-x-12">
        <div className="absolute top-1/2 right-5 left-5 h-[72%] -translate-y-1/2 drop-shadow-[0_24px_28px_rgba(24,39,49,0.2)]">
          <div
            className="absolute inset-y-0 left-0 overflow-hidden border-y border-[rgba(121,98,55,0.3)] bg-[#e9e2d2] transition-[width] duration-100"
            style={{ width: `${Math.max(0.018, safeProgress) * 100}%` }}
          >
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(84,63,34,0.18),transparent_7%,transparent_91%,rgba(84,63,34,0.2)),repeating-linear-gradient(0deg,rgba(84,63,34,0.025)_0_1px,transparent_1px_4px)]" />
            <div
              className="absolute inset-3 bg-cover bg-center mix-blend-multiply transition-all duration-300 sm:inset-5"
              style={{ backgroundImage: `url(${cover})`, opacity: 0.24 + reveal * 0.7 }}
            />
            <div
              className="absolute inset-0 flex items-end bg-[linear-gradient(180deg,transparent_48%,rgba(235,226,207,0.88))] p-5 transition-all duration-300 sm:p-8"
              style={{ opacity: reveal, transform: `translateY(${(1 - reveal) * 12}px)` }}
            >
              <div>
                <p className="text-[0.58rem] tracking-[0.3em] text-[#796847] uppercase">Layered scroll / 2026</p>
                <p className="mt-2 font-heading text-xl text-[color:var(--ink-950)] sm:text-3xl">{title}</p>
              </div>
            </div>
          </div>

          <div
            className="absolute inset-y-0 w-8 -translate-x-1/2 transition-[left] duration-100 sm:w-10"
            style={{ left: `${safeProgress * 100}%` }}
            aria-hidden="true"
          >
            <div className="absolute inset-x-2 -top-7 h-9 rounded-t-full bg-[linear-gradient(90deg,#5e4c31,#b69a65_48%,#59472e)] shadow-md" />
            <div className="absolute inset-x-2 -bottom-7 h-9 rounded-b-full bg-[linear-gradient(90deg,#5e4c31,#b69a65_48%,#59472e)] shadow-md" />
            <div className="absolute inset-y-0 inset-x-1 rounded-sm bg-[linear-gradient(90deg,#4c3b27,#ab8c58_38%,#d3bc86_55%,#58442c)] shadow-[0_8px_18px_rgba(34,26,17,0.3)]" />
          </div>
        </div>

        <div className="absolute inset-y-0 left-0 w-9 sm:w-11" aria-hidden="true">
          <div className="absolute inset-x-2 -top-1 h-9 rounded-t-full bg-[linear-gradient(90deg,#5e4c31,#c0a56d_48%,#59472e)] shadow-md" />
          <div className="absolute inset-x-2 -bottom-1 h-9 rounded-b-full bg-[linear-gradient(90deg,#5e4c31,#c0a56d_48%,#59472e)] shadow-md" />
          <div className="absolute inset-y-7 inset-x-1 rounded-sm bg-[linear-gradient(90deg,#4c3b27,#ad905d_42%,#dac58d_55%,#58442c)] shadow-[0_8px_18px_rgba(34,26,17,0.3)]" />
        </div>
      </div>

      <p className="absolute right-5 bottom-4 text-[0.58rem] tracking-[0.28em] text-[color:var(--ink-700)] uppercase">
        DOM / CSS mask
      </p>
    </div>
  );
}
