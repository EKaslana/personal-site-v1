import clsx from "clsx";

type Tone = "neutral" | "emerald" | "amber" | "rose" | "teal";

const toneClasses: Record<Tone, string> = {
  neutral: "bg-[rgba(68,64,57,0.08)] text-[var(--ink-strong)]",
  emerald: "bg-[rgba(34,197,94,0.12)] text-[rgb(22,101,52)]",
  amber: "bg-[rgba(245,158,11,0.14)] text-[rgb(146,64,14)]",
  rose: "bg-[rgba(244,63,94,0.12)] text-[rgb(159,18,57)]",
  teal: "bg-[rgba(20,184,166,0.12)] text-[rgb(17,94,89)]",
};

export function StatusBadge({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: Tone;
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold tracking-[0.04em]",
        toneClasses[tone],
      )}
    >
      {label}
    </span>
  );
}
