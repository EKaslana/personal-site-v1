"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, History, Layers3, Sparkles, Wand2 } from "lucide-react";
import InputPanel from "./components/InputPanel";
import FlowPanel from "./components/FlowPanel";
import ResultPanel from "./components/ResultPanel";
import HistoryPanel from "./components/HistoryPanel";
import { exampleInput, productContext } from "./data/examples";
import { generateResult } from "./services/ai";
import { addHistory, deleteHistory, loadHistory, saveHistory } from "./services/storage";
import { DemoInput, DemoResult, DemoStatus, HistoryRecord } from "./types";

const emptyInput: DemoInput = {
  idea: "",
  audience: "",
  constraints: "",
  boundaryOptionId: "",
  customBoundary: ""
};

export default function DemoBuilderApp() {
  const [input, setInput] = useState<DemoInput>(emptyInput);
  const [result, setResult] = useState<DemoResult | null>(null);
  const [editableText, setEditableText] = useState("");
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [status, setStatus] = useState<DemoStatus>("idle");
  const [message, setMessage] = useState("等待输入");

  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  const handleGenerate = async () => {
    if (!input.idea.trim()) {
      setStatus("error");
      setMessage("请先填写核心想法。");
      return;
    }

    setStatus("processing");
    setMessage("正在生成 mock 结果...");

    try {
      const generated = await generateResult(input, productContext);
      const record: HistoryRecord = {
        id: crypto.randomUUID(),
        input,
        result: generated,
        createdAt: new Date().toISOString()
      };

      setResult(generated);
      setEditableText(generated.editableText);
      setHistory(addHistory(record));
      setStatus("generated");
      setMessage("结果已生成并保存到本地历史。");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "生成失败，请重试。");
    }
  };

  const handleReset = () => {
    setInput(emptyInput);
    setResult(null);
    setEditableText("");
    setStatus("idle");
    setMessage("已重置。");
  };

  const handleLoadHistory = (record: HistoryRecord) => {
    setInput(record.input);
    setResult(record.result);
    setEditableText(record.result.editableText);
    setStatus("generated");
    setMessage("已载入历史记录。");
  };

  const handleDeleteHistory = (id: string) => {
    const nextHistory = deleteHistory(id);
    setHistory(nextHistory);
    setMessage("历史记录已删除。");
  };

  const handleEditableTextChange = (value: string) => {
    setEditableText(value);
    if (result) {
      const nextResult = { ...result, editableText: value };
      setResult(nextResult);
      const nextHistory = history.map((record, index) => (index === 0 ? { ...record, result: nextResult } : record));
      setHistory(nextHistory);
      saveHistory(nextHistory);
    }
  };

  return (
    <main className="demo-builder-page relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.12),transparent_24%),radial-gradient(circle_at_82%_16%,rgba(251,191,36,0.14),transparent_24%)]" />
      <div className="relative mx-auto max-w-7xl">
        <header className="mb-8 rounded-[34px] border border-white/12 bg-[linear-gradient(135deg,rgba(8,15,32,0.96),rgba(15,23,42,0.9))] px-6 py-7 text-white shadow-[0_30px_90px_rgba(8,15,32,0.22)] backdrop-blur-xl sm:px-8 sm:py-8">
          <div className="flex flex-col gap-8 xl:flex-row xl:items-end xl:justify-between">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/6 px-4 py-2 text-sm text-white/72">
                <Sparkles className="h-4 w-4 text-sky-200" />
                Demo Builder
              </div>
              <h1 className="mt-5 text-4xl font-semibold tracking-[-0.04em] text-white sm:text-5xl">
                {productContext.productName}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-8 text-white/68">{productContext.goal}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <div className="rounded-full border border-white/10 bg-white/6 px-4 py-2 text-sm text-white/70">
                  mock AI + 可编辑结果
                </div>
                <div className="rounded-full border border-white/10 bg-white/6 px-4 py-2 text-sm text-white/70">
                  历史记录可回放
                </div>
                <Link
                  className="inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-sky-300/10 px-4 py-2 text-sm font-medium text-sky-100 transition hover:bg-sky-300/16 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-200"
                  href="/workspace"
                >
                  继续进入完整工作台
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 xl:min-w-[420px]">
              <div className="rounded-[24px] border border-white/10 bg-white/6 p-4">
                <div className="flex items-center gap-2 text-sm text-white/58">
                  <Wand2 className="h-4 w-4" />
                  输出状态
                </div>
                <strong className="mt-3 block text-xl font-semibold text-white">{message}</strong>
              </div>
              <div className="rounded-[24px] border border-white/10 bg-white/6 p-4">
                <div className="flex items-center gap-2 text-sm text-white/58">
                  <Layers3 className="h-4 w-4" />
                  核心流程
                </div>
                <strong className="mt-3 block text-xl font-semibold text-white">{productContext.userFlow.length} steps</strong>
              </div>
              <div className="rounded-[24px] border border-white/10 bg-white/6 p-4">
                <div className="flex items-center gap-2 text-sm text-white/58">
                  <History className="h-4 w-4" />
                  历史条目
                </div>
                <strong className="mt-3 block text-xl font-semibold text-white">{history.length}</strong>
              </div>
            </div>
          </div>
        </header>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,0.88fr)_minmax(380px,1.04fr)_minmax(280px,0.72fr)]">
          <div className="grid gap-5">
            <InputPanel
              input={input}
              status={status}
              onChange={setInput}
              onGenerate={handleGenerate}
              onUseExample={() => setInput(exampleInput)}
              onReset={handleReset}
            />
            <FlowPanel context={productContext} />
          </div>

          <ResultPanel result={result} editableText={editableText} onEditableTextChange={handleEditableTextChange} />

          <HistoryPanel records={history} onLoad={handleLoadHistory} onDelete={handleDeleteHistory} />
        </div>

        <div className="mt-6 rounded-[26px] border border-slate-200 bg-white px-5 py-4 text-sm leading-7 text-slate-600 shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
          当前版本默认使用 mock AI 输出，适合录屏展示、作品集陈列和早期范围验证。后续可把这层结果页与完整 PRD 工作台串联起来。
        </div>
      </div>
    </main>
  );
}
