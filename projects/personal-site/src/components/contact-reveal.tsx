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
    <div className="flex min-h-[19rem] flex-col justify-between gap-10">
      <div>
        <p className="text-[0.65rem] tracking-[0.36em] text-[color:var(--gold-deep)] uppercase">WeChat Handle</p>
        <div className="mt-7 flex flex-col gap-5 sm:flex-row sm:items-center">
          <span className="font-heading text-[clamp(2rem,4vw,3.8rem)] text-[color:var(--ink-950)]">微信号</span>
          <button
            type="button"
            aria-label={revealed ? `微信号 ${wechatHandle}` : "显示微信号"}
            aria-expanded={revealed}
            onMouseEnter={() => setRevealed(true)}
            onMouseLeave={() => setRevealed(false)}
            onFocus={() => setRevealed(true)}
            onBlur={() => setRevealed(false)}
            onClick={() => setRevealed(true)}
            className={`ink-blot group relative min-h-28 min-w-0 flex-1 overflow-visible px-8 ${revealed ? "is-revealed" : ""}`}
          >
            <span aria-hidden="true" className="ink-blot__body" />
            <span aria-hidden="true" className="ink-blot__wash ink-blot__wash--one" />
            <span aria-hidden="true" className="ink-blot__wash ink-blot__wash--two" />
            <span className="ink-blot__text font-heading text-[clamp(1.35rem,3vw,2.25rem)] tracking-[0.12em] text-[color:var(--ink-950)]">
              {wechatHandle}
            </span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-[color:var(--line)] pt-5">
        <button
          type="button"
          onClick={copyHandle}
          className="border-b border-[color:var(--ink-800)] pb-1 text-xs tracking-[0.24em] text-[color:var(--ink-900)] uppercase hover:border-[color:var(--gold)] hover:text-[color:var(--gold-deep)]"
        >
          复制微信号
        </button>
        <span aria-live="polite" className="text-xs leading-6 text-[color:var(--ink-700)]/78">
          {copied ? "已复制到剪贴板。" : "将鼠标放在墨渍上，或用键盘聚焦。"}
        </span>
      </div>
    </div>
  );
}
