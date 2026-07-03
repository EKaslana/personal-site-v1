export function MetricCard({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  note: string;
}) {
  return (
    <article className="rounded-[26px] border border-[rgba(54,45,31,0.09)] bg-white/88 p-5 shadow-[0_16px_40px_rgba(77,58,25,0.06)]">
      <p className="text-sm font-medium text-[var(--ink-soft)]">{label}</p>
      <p className="mt-4 text-4xl font-semibold tracking-[-0.06em] text-[var(--ink-strong)]">
        {value}
      </p>
      <p className="mt-3 text-sm leading-6 text-[var(--ink-soft)]">{note}</p>
    </article>
  );
}
