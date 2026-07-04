import { ProductContext } from "../types";

interface FlowPanelProps {
  context: ProductContext;
}

export default function FlowPanel({ context }: FlowPanelProps) {
  return (
    <section className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_24px_70px_rgba(15,23,42,0.08)]">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Workflow</p>
          <h2 className="mt-2 text-xl font-semibold text-slate-950">这版 Demo 会把体验讲成一条连续路径</h2>
        </div>
        <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-500">
          {context.userFlow.length} steps
        </span>
      </div>
      <ol className="mt-6 grid gap-3">
        {context.userFlow.map((step, index) => (
          <li
            key={step + index}
            className="grid grid-cols-[44px_minmax(0,1fr)] gap-3 rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4"
          >
            <strong className="grid h-11 w-11 place-items-center rounded-2xl bg-slate-950 text-sm font-semibold text-white">
              {String(index + 1).padStart(2, "0")}
            </strong>
            <span className="self-center text-sm leading-6 text-slate-700">{step}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
