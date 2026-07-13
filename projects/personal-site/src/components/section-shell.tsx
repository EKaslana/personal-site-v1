import type { ReactNode } from "react";

interface SectionShellProps {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  children: ReactNode;
  actions?: ReactNode;
}

export function SectionShell({
  id,
  eyebrow,
  title,
  subtitle,
  children,
  actions,
}: SectionShellProps) {
  return (
    <section
      id={id}
      data-section-id={id}
      className="relative overflow-hidden rounded-[2.8rem] px-8 py-8"
    >
      <div className="pointer-events-none absolute inset-0 rounded-[2.8rem] border border-white/30 bg-[linear-gradient(180deg,rgba(255,255,255,0.08),transparent)]" />
      <div className="relative flex items-end justify-between px-4 pb-6">
        <div className="space-y-3">
          <p className="text-xs tracking-[0.42em] text-[color:var(--ink-700)] uppercase">
            {eyebrow}
          </p>
          <h2 className="font-heading text-[3.2rem] text-[color:var(--ink-900)]">
            {title}
          </h2>
          <p className="max-w-[42rem] text-[1.02rem] leading-8 text-[color:var(--ink-800)]/78">
            {subtitle}
          </p>
        </div>
        {actions ? <div>{actions}</div> : null}
      </div>
      <div className="relative">{children}</div>
    </section>
  );
}
