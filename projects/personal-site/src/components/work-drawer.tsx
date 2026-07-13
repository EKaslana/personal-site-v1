"use client";

import Image from "next/image";
import { useEffect } from "react";

import type { WorkItem } from "@/types/site";

interface WorkDrawerProps {
  work: WorkItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export function WorkDrawer({ work, isOpen, onClose }: WorkDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <div
      className={`fixed inset-0 z-30 transition-all duration-500 ${
        isOpen ? "pointer-events-auto bg-[rgba(24,37,46,0.26)]" : "pointer-events-none bg-transparent"
      }`}
      aria-hidden={!isOpen}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute inset-0"
        tabIndex={isOpen ? 0 : -1}
        aria-label="关闭作品详情"
      />

      <aside
        className={`ink-scrollbar absolute top-0 right-0 flex h-full w-[34rem] flex-col overflow-y-auto border-l border-[rgba(255,255,255,0.34)] bg-[linear-gradient(180deg,rgba(248,246,240,0.98),rgba(237,240,236,0.98))] shadow-[0_30px_120px_rgba(20,31,41,0.24)] transition-transform duration-700 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="absolute inset-y-0 left-0 w-8 bg-[linear-gradient(90deg,rgba(180,154,99,0.18),transparent)]" />
        <div className="relative border-b border-[color:var(--line)] px-10 py-8">
          <div className="absolute top-0 left-10 right-10 h-px bg-[linear-gradient(90deg,transparent,rgba(180,154,99,0.56),transparent)]" />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs tracking-[0.36em] text-[color:var(--ink-700)] uppercase">
                Work Scroll
              </p>
              <h3 className="mt-3 font-heading text-[2rem] text-[color:var(--ink-900)]">
                {work?.title ?? "作品详情"}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[color:var(--line)] bg-white/60 px-4 py-2 text-sm text-[color:var(--ink-900)] hover:border-[color:var(--gold-soft)]"
            >
              收起
            </button>
          </div>
        </div>

        {work ? (
          <div className="space-y-8 px-10 py-10">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-[color:var(--line)] bg-white/50 shadow-[0_24px_80px_rgba(33,50,64,0.12)]">
              <Image src={work.cover} alt={work.title} fill sizes="544px" className="object-cover" />
            </div>

            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs tracking-[0.34em] text-[color:var(--gold)] uppercase">
                  {work.year}
                </span>
                <div className="h-px w-20 bg-[linear-gradient(90deg,transparent,rgba(180,154,99,0.72))]" />
              </div>
              <p className="text-[1.02rem] leading-8 text-[color:var(--ink-800)]/84">
                {work.summary}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              {work.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[color:var(--line)] bg-white/60 px-4 py-2 text-sm text-[color:var(--ink-800)]"
                >
                  {tag}
                </span>
              ))}
            </div>

            <a
              href={work.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex rounded-full border border-[color:var(--gold-soft)] bg-[color:var(--ink-900)] px-7 py-4 text-sm tracking-[0.24em] text-white uppercase hover:-translate-y-0.5 hover:bg-[color:var(--ink-800)]"
            >
              跳转到作品页面
            </a>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
