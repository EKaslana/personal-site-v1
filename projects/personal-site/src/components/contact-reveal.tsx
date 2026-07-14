"use client";

import { useEffect, useRef, useState } from "react";

import { wechatHandle } from "@/lib/site-data";

export function ContactReveal() {
  const [hovered, setHovered] = useState(false);
  const [bursting, setBursting] = useState(false);
  const [copied, setCopied] = useState(false);
  const burstTimeoutRef = useRef<number | null>(null);
  const copiedTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (burstTimeoutRef.current) {
        window.clearTimeout(burstTimeoutRef.current);
      }
      if (copiedTimeoutRef.current) {
        window.clearTimeout(copiedTimeoutRef.current);
      }
    };
  }, []);

  const revealed = hovered || bursting;

  const copyHandle = async () => {
    try {
      await navigator.clipboard.writeText(wechatHandle);
      setCopied(true);
      if (copiedTimeoutRef.current) {
        window.clearTimeout(copiedTimeoutRef.current);
      }
      copiedTimeoutRef.current = window.setTimeout(() => {
        setCopied(false);
        copiedTimeoutRef.current = null;
      }, 1600);
    } catch {
      setCopied(false);
    }
  };

  const triggerBurst = () => {
    setBursting(true);
    if (burstTimeoutRef.current) {
      window.clearTimeout(burstTimeoutRef.current);
    }
    burstTimeoutRef.current = window.setTimeout(() => {
      setBursting(false);
      burstTimeoutRef.current = null;
    }, 920);
  };

  const handleCloudClick = () => {
    triggerBurst();
    void copyHandle();
  };

  return (
    <div className="flex min-h-[19rem] flex-col justify-between gap-10">
      <div>
        <p className="text-[0.65rem] tracking-[0.36em] text-[color:var(--gold-deep)] uppercase">WeChat Handle</p>
        <div className="mt-7 flex flex-col gap-5 sm:flex-row sm:items-center">
          <span className="font-heading text-[clamp(2rem,4vw,3.8rem)] text-[color:var(--ink-950)]">微信号</span>
          <button
            type="button"
            aria-label={revealed ? `点击复制微信号 ${wechatHandle}` : "显示并复制微信号"}
            aria-expanded={revealed}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onFocus={() => setHovered(true)}
            onBlur={() => setHovered(false)}
            onClick={handleCloudClick}
            className={`wechat-cloud group relative flex min-h-[8.8rem] min-w-0 flex-1 items-center justify-center overflow-visible px-5 py-4 sm:px-7 ${revealed ? "is-revealed" : ""} ${bursting ? "is-bursting" : ""}`}
          >
            <span aria-hidden="true" className="wechat-cloud__mist wechat-cloud__mist--back" />
            <span aria-hidden="true" className="wechat-cloud__body" />
            <span aria-hidden="true" className="wechat-cloud__core" />
            <span aria-hidden="true" className="wechat-cloud__mist wechat-cloud__mist--front" />
            <span className="wechat-cloud__text font-heading text-[clamp(1.35rem,3vw,2.25rem)] tracking-[0.16em] text-[rgba(246,245,240,0.96)]">
              {wechatHandle}
            </span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-[color:var(--line)] pt-5">
        <span aria-live="polite" className="text-xs leading-6 text-[color:var(--ink-700)]/78">
          {copied ? "已复制到剪贴板。" : "将鼠标放在墨云上，点击可让墨云扩散开，并且复制微信号。"}
        </span>
      </div>
    </div>
  );
}
