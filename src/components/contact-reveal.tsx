"use client";

import { useState } from "react";

import { wechatHandle } from "@/lib/site-data";

export function ContactReveal() {
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyHandle = async () => {
    try {
      await navigator.clipboard.writeText(wechatHandle);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex min-h-[18rem] flex-col justify-between rounded-[2rem] border border-[color:var(--line)] bg-white/40 p-8">
      <div className="space-y-4">
        <p className="text-xs tracking-[0.36em] text-[color:var(--ink-700)] uppercase">
          WeChat Handle
        </p>
        <div className="flex items-center gap-6">
          <span className="font-heading text-[2.6rem] text-[color:var(--ink-900)]">微信号</span>
          <button
            type="button"
            onMouseEnter={() => setRevealed(true)}
            onFocus={() => setRevealed(true)}
            onClick={() => setRevealed((value) => !value)}
            className="relative flex h-20 min-w-[18rem] items-center justify-center overflow-hidden rounded-full border border-[color:var(--line)] bg-[linear-gradient(180deg,rgba(37,56,69,0.94),rgba(24,37,46,0.96))] px-8 text-left"
          >
            <span
              className={`absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,rgba(104,129,146,0.88),transparent_34%),radial-gradient(circle_at_60%_55%,rgba(64,85,99,0.96),transparent_42%),radial-gradient(circle_at_76%_42%,rgba(180,154,99,0.28),transparent_24%)] transition-all duration-700 ${
                revealed ? "scale-[1.5] opacity-0 blur-2xl" : "scale-100 opacity-100 blur-md"
              }`}
            />
            <span
              className={`relative font-heading text-[1.7rem] tracking-[0.14em] text-[color:var(--mist-strong)] transition-all duration-700 ${
                revealed ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
              }`}
            >
              {wechatHandle}
            </span>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={copyHandle}
          className="rounded-full border border-[color:var(--gold-soft)] bg-white/70 px-6 py-3 text-sm tracking-[0.22em] text-[color:var(--ink-900)] uppercase hover:border-[color:var(--gold)] hover:bg-white"
        >
          复制微信号
        </button>
        <span className="text-sm leading-7 text-[color:var(--ink-700)]/78">
          {copied
            ? "已复制到剪贴板。"
            : revealed
              ? "墨渍已散开，可以直接复制。"
              : "悬停或点击墨渍，可先显出微信号。"}
        </span>
      </div>
    </div>
  );
}
