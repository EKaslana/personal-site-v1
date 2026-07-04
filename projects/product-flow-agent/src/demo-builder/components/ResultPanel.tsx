import { DemoResult } from "../types";

interface ResultPanelProps {
  result: DemoResult | null;
  editableText: string;
  onEditableTextChange: (value: string) => void;
}

export default function ResultPanel({ result, editableText, onEditableTextChange }: ResultPanelProps) {
  return (
    <section className="rounded-[32px] border border-white/12 bg-[linear-gradient(180deg,rgba(9,14,27,0.96),rgba(8,13,24,0.92))] p-5 text-white shadow-[0_28px_90px_rgba(8,15,32,0.28)]">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-white/38">Result Surface</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">实时输出与可编辑结果</h2>
        </div>
        <span className="rounded-full border border-white/10 bg-white/6 px-3 py-1.5 text-xs font-medium text-white/70">
          {result ? "可编辑" : "等待生成"}
        </span>
      </div>
      {result ? (
        <>
          <div className="mt-6 rounded-[26px] border border-white/10 bg-white/6 p-5">
            <h3 className="text-2xl font-semibold text-white">{result.title}</h3>
            <p className="mt-3 text-sm leading-7 text-white/72">{result.summary}</p>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div className="rounded-[26px] border border-white/10 bg-slate-950/55 p-5">
              <h4 className="text-sm uppercase tracking-[0.24em] text-white/42">功能</h4>
              <ul className="mt-4 grid gap-3">
                {result.features.map((item) => (
                  <li key={item} className="rounded-2xl border border-white/8 bg-white/6 px-4 py-3 text-sm leading-6 text-white/80">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-[26px] border border-white/10 bg-slate-950/55 p-5">
              <h4 className="text-sm uppercase tracking-[0.24em] text-white/42">风险</h4>
              <ul className="mt-4 grid gap-3">
                {result.risks.map((item) => (
                  <li key={item} className="rounded-2xl border border-amber-200/12 bg-amber-200/8 px-4 py-3 text-sm leading-6 text-amber-50/88">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-4 rounded-[26px] border border-white/10 bg-slate-950/55 p-5">
            <h4 className="text-sm uppercase tracking-[0.24em] text-white/42">下一步</h4>
            <ul className="mt-4 grid gap-3">
              {result.nextSteps.map((item) => (
                <li key={item} className="rounded-2xl border border-white/8 bg-white/6 px-4 py-3 text-sm leading-6 text-white/80">
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <label className="mt-4 block">
            <span className="mb-3 block text-sm text-white/58">可编辑结果</span>
            <textarea
              className="min-h-[280px] rounded-[24px] border border-white/10 bg-black/25 px-4 py-4 text-sm leading-7 text-white/84 outline-none transition focus:border-sky-300/45 focus:ring-2 focus:ring-sky-300/20"
              value={editableText}
              onChange={(event) => onEditableTextChange(event.target.value)}
              rows={12}
            />
          </label>
        </>
      ) : (
        <div className="mt-6 rounded-[26px] border border-dashed border-white/14 bg-white/4 px-5 py-10 text-center text-sm leading-7 text-white/58">
          输入一个真实场景后，这里会生成第一版 Demo 方案、风险提醒和可编辑文案。
        </div>
      )}
    </section>
  );
}
