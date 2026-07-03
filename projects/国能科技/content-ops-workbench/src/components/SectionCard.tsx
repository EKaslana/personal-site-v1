import type { ReactNode } from "react";

export function SectionCard({
  title,
  kicker,
  description,
  children,
}: {
  title: string;
  kicker?: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[28px] border border-[rgba(54,45,31,0.09)] bg-white/90 p-5 shadow-[0_18px_48px_rgba(77,58,25,0.06)] lg:p-6">
      {(kicker || description) && (
        <div className="mb-5">
          {kicker ? (
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--ink-muted)]">
              {kicker}
            </p>
          ) : null}
          <h3 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-[var(--ink-strong)]">
            {title}
          </h3>
          {description ? (
            <p className="mt-2 max-w-3xl text-sm leading-7 text-[var(--ink-soft)]">
              {description}
            </p>
          ) : null}
        </div>
      )}
      {!kicker && !description ? (
        <h3 className="mb-5 text-2xl font-semibold tracking-[-0.04em] text-[var(--ink-strong)]">
          {title}
        </h3>
      ) : null}
      {children}
    </section>
  );
}
