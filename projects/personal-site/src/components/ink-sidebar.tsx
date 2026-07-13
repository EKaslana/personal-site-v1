"use client";

import type { SectionId, SectionItem } from "@/types/site";

interface InkSidebarProps {
  activeSection: SectionId;
  items: SectionItem[];
  onSelect: (id: SectionId) => void;
}

export function InkSidebar({ activeSection, items, onSelect }: InkSidebarProps) {
  return (
    <aside className="fixed top-10 bottom-10 left-10 z-30 w-[15rem] rounded-[2rem] px-4 py-6">
      <div className="paper-panel relative flex h-full flex-col overflow-hidden rounded-[2rem] px-6 py-8">
        <div className="absolute inset-y-10 left-9 w-px bg-[linear-gradient(180deg,rgba(67,96,116,0),rgba(67,96,116,0.28),rgba(180,154,99,0.42),rgba(67,96,116,0))]" />
        <div className="space-y-2">
          <p className="text-xs tracking-[0.42em] text-[color:var(--ink-700)] uppercase">
            Ink Index
          </p>
          <h2 className="font-heading text-[2rem] text-[color:var(--ink-900)]">
            目录题签
          </h2>
        </div>

        <nav className="mt-12 flex flex-1 flex-col justify-center gap-5">
          {items.map((item) => {
            const active = item.id === activeSection;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
                className={`group relative grid grid-cols-[2.5rem_1fr] items-center gap-4 rounded-[1.4rem] px-2 py-3 text-left ${
                  active ? "bg-white/44" : "hover:bg-white/28"
                }`}
              >
                <div className="relative flex items-center justify-center">
                  <span
                    className={`absolute h-2.5 w-2.5 rounded-full transition-all duration-300 ${
                      active
                        ? "bg-[color:var(--gold)] shadow-[0_0_0_6px_rgba(180,154,99,0.14)]"
                        : "bg-[color:var(--ink-500)]/70 group-hover:bg-[color:var(--gold)]/76"
                    }`}
                  />
                  <span
                    className={`absolute h-10 w-10 rounded-full bg-[radial-gradient(circle,rgba(67,96,116,0.18),transparent_64%)] opacity-0 transition-opacity duration-300 ${
                      active ? "opacity-100" : "group-hover:opacity-100"
                    }`}
                  />
                </div>

                <div className="relative border-b border-[color:var(--line)] pb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[0.72rem] tracking-[0.26em] text-[color:var(--ink-700)] uppercase">
                      {item.index}
                    </span>
                    <span
                      className={`h-px w-8 bg-[linear-gradient(90deg,transparent,rgba(180,154,99,0.72))] transition-all duration-300 ${
                        active ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                      }`}
                    />
                  </div>
                  <p className="mt-2 font-heading text-[1.3rem] text-[color:var(--ink-900)]">
                    {item.label}
                  </p>
                  <p className="mt-1 text-xs tracking-[0.26em] text-[color:var(--ink-700)] uppercase">
                    {item.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </nav>

        <div className="pt-6 text-xs leading-7 text-[color:var(--ink-700)]/78">
          水墨风侧栏保留目录定位能力，但整体语气更像卷轴边栏，而不是产品后台导航。
        </div>
      </div>
    </aside>
  );
}
