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
      className="relative scroll-mt-20 border-b border-[color:var(--line)] py-24 lg:py-32"
    >
      <div className="relative mb-14 grid gap-7 lg:grid-cols-[9rem_minmax(0,1fr)_auto] lg:items-end">
        <p className="self-start text-xs tracking-[0.42em] text-[color:var(--gold-deep)] uppercase lg:pt-3">
          {eyebrow}
        </p>
        <div className="border-l border-[color:var(--line-strong)] pl-6 lg:pl-10">
          <div className="space-y-4">
            <h2 className="font-heading text-[clamp(2.8rem,5vw,5.4rem)] leading-none tracking-[-0.04em] text-[color:var(--ink-950)]">
              {title}
            </h2>
            <p className="max-w-[42rem] text-[1rem] leading-8 text-[color:var(--ink-800)]/78">
              {subtitle}
            </p>
          </div>
        </div>
        {actions ? <div>{actions}</div> : null}
      </div>
      <div className="relative">{children}</div>
    </section>
  );
}
