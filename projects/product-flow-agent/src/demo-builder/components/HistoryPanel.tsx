import { HistoryRecord } from "../types";

interface HistoryPanelProps {
  records: HistoryRecord[];
  onLoad: (record: HistoryRecord) => void;
  onDelete: (id: string) => void;
}

export default function HistoryPanel({ records, onLoad, onDelete }: HistoryPanelProps) {
  return (
    <section className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_24px_70px_rgba(15,23,42,0.08)]">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-slate-400">History</p>
          <h2 className="mt-2 text-xl font-semibold text-slate-950">保存你每次收束出来的版本</h2>
        </div>
        <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-500">
          {records.length}
        </span>
      </div>

      <div className="mt-6 grid gap-3">
        {records.length === 0 ? (
          <div className="rounded-[22px] border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-sm leading-6 text-slate-500">
            暂无历史记录。生成一次结果后，这里会保留最近的方向与输出。
          </div>
        ) : null}
        {records.map((record) => (
          <article key={record.id} className="rounded-[22px] border border-slate-200 bg-slate-50 p-4">
            <strong className="block text-base text-slate-950">{record.result.title}</strong>
            <small className="mt-2 block text-xs uppercase tracking-[0.18em] text-slate-400">
              {new Date(record.createdAt).toLocaleString("zh-CN")}
            </small>
            <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">{record.result.summary}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                className="inline-flex items-center justify-center rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-200"
                type="button"
                onClick={() => onLoad(record)}
              >
                载入
              </button>
              <button
                className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-200"
                type="button"
                onClick={() => onDelete(record.id)}
              >
                删除
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
