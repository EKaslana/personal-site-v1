"use client";

import type { SectionId, SectionItem } from "@/types/site";

interface InkSidebarProps {
  activeSection: SectionId;
  items: SectionItem[];
  onSelect: (id: SectionId) => void;
}

export function InkSidebar({ activeSection, items, onSelect }: InkSidebarProps) {
  return (
    <aside className="fixed inset-x-0 top-0 z-40 border-b border-[color:var(--line-strong)] bg-[rgba(240,242,239,0.88)] px-5 py-3 backdrop-blur-xl lg:inset-y-0 lg:right-auto lg:w-[15rem] lg:border-r lg:border-b-0 lg:bg-[rgba(237,240,237,0.68)] lg:px-7 lg:py-10">
      <div className="flex items-center justify-between lg:h-full lg:flex-col lg:items-stretch">
        <div className="hidden lg:block">
          <p className="text-[0.62rem] tracking-[0.38em] text-[color:var(--gold-deep)] uppercase">Ink Index</p>
          <p className="mt-2 font-heading text-2xl text-[color:var(--ink-950)]">目录题签</p>
        </div>

        <nav aria-label="页面章节" className="relative grid w-full grid-cols-4 items-center gap-0 lg:flex lg:flex-1 lg:flex-col lg:items-stretch lg:justify-center lg:gap-7">
          <span aria-hidden="true" className="absolute top-1/2 right-2 left-2 h-px -translate-y-1/2 bg-[color:var(--line-strong)] lg:inset-y-6 lg:top-auto lg:right-auto lg:left-4 lg:h-auto lg:w-px lg:translate-y-0" />
          {items.map((item) => (
            <NavItem key={item.id} item={item} active={item.id === activeSection} onSelect={onSelect} />
          ))}
        </nav>

        <p className="hidden border-t border-[color:var(--line)] pt-5 text-[0.65rem] leading-6 tracking-[0.12em] text-[color:var(--ink-600)] uppercase lg:block">
          Scroll to unfold
          <br />
          the ink scroll
        </p>
      </div>
    </aside>
  );
}

function NavItem({
  item,
  active,
  onSelect,
}: {
  item: SectionItem;
  active: boolean;
  onSelect: (id: SectionId) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      aria-current={active ? "location" : undefined}
      className="group relative flex min-w-0 items-center justify-center gap-1 text-left lg:grid lg:grid-cols-[2rem_1fr] lg:justify-start lg:gap-3"
    >
      <span className="relative z-10 flex h-4 w-4 shrink-0 items-center justify-center lg:h-8 lg:w-8">
        <span
          className={`block rounded-full transition-all duration-500 ${
            active
              ? "h-2.5 w-2.5 bg-[color:var(--gold)] shadow-[0_0_0_6px_rgba(180,154,99,0.15)]"
              : "h-1.5 w-1.5 bg-[color:var(--ink-500)] group-hover:bg-[color:var(--gold)]"
          }`}
        />
      </span>
      <span className="flex min-w-0 items-baseline gap-1 lg:block">
        <span className={`text-[0.55rem] tracking-[0.08em] lg:text-[0.62rem] lg:tracking-[0.2em] ${active ? "text-[color:var(--gold-deep)]" : "text-[color:var(--ink-500)]"}`}>
          {item.index}
        </span>
        <span className={`whitespace-nowrap font-heading text-xs transition-colors lg:mt-1 lg:block lg:text-lg ${active ? "text-[color:var(--ink-950)]" : "text-[color:var(--ink-700)]"}`}>
          {item.label}
        </span>
        <span className="hidden text-[0.58rem] tracking-[0.24em] text-[color:var(--ink-500)] uppercase lg:mt-1 lg:block">
          {item.subtitle}
        </span>
      </span>
    </button>
  );
}
