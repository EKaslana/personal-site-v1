"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { InkBackground } from "@/components/ink-background";
import { ReferenceScrollDemo } from "@/components/scroll-studio/reference-scroll-demo";
import { ScrollComparison } from "@/components/scroll-studio/scroll-comparison";
import { WebglScrollDemo } from "@/components/scroll-studio/webgl-scroll-demo";
import type { WorkItem } from "@/types/site";

export function ScrollStudio({ work }: { work: WorkItem }) {
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const progressRef = useRef(0);

  const updateProgress = (next: number) => {
    progressRef.current = next;
    setProgress(next);
  };

  useEffect(() => {
    if (!playing) return;

    const duration = 2600;
    const startProgress = progressRef.current;
    const startedAt = performance.now() - startProgress * duration;
    let frame = 0;

    const animate = (time: number) => {
      const next = Math.min(1, (time - startedAt) / duration);
      progressRef.current = next;
      setProgress(next);
      if (next >= 1) {
        setPlaying(false);
        return;
      }
      frame = window.requestAnimationFrame(animate);
    };

    frame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frame);
  }, [playing]);

  const reset = () => {
    setPlaying(false);
    updateProgress(0);
  };

  const togglePlayback = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      updateProgress(1);
      return;
    }
    if (progressRef.current >= 0.995) updateProgress(0);
    setPlaying(true);
  };

  return (
    <main className="relative min-h-screen overflow-x-hidden text-[color:var(--ink-900)]">
      <InkBackground />
      <div className="relative z-10 mx-auto max-w-[1600px] px-5 py-6 sm:px-9 lg:px-14 lg:py-10">
        <header className="border-b border-[color:var(--line-strong)] pb-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link href="/#works" className="border-b border-transparent pb-1 text-xs tracking-[0.24em] text-[color:var(--ink-700)] uppercase hover:border-[color:var(--gold)]">
              ← 返回作品集
            </Link>
            <p className="text-[0.62rem] tracking-[0.36em] text-[color:var(--gold-deep)] uppercase">Studio / Scroll comparison</p>
          </div>
          <div className="mt-14 grid gap-8 lg:grid-cols-[1fr_0.45fr] lg:items-end">
            <div>
              <p className="text-xs tracking-[0.36em] text-[color:var(--gold-deep)] uppercase">Design experiment 01</p>
              <h1 className="mt-5 font-heading text-[clamp(3.2rem,7vw,7.4rem)] leading-[0.98] tracking-[-0.045em] text-[color:var(--ink-950)]">
                画卷展开<br /><span className="text-[color:var(--ink-600)]">方案对比工作台</span>
              </h1>
            </div>
            <p className="border-l border-[color:var(--line-strong)] pl-6 text-sm leading-8 text-[color:var(--ink-700)]">
              左侧先对参考图做主体抠出，再用代码复现竖向展开；右侧保留当前可开发实现。拖动一次，就能同时看见“参考主体”与“当前原型”之间的差距。
            </p>
          </div>
        </header>

        <section className="sticky top-0 z-30 -mx-5 border-b border-[color:var(--line-strong)] bg-[rgba(236,239,235,0.9)] px-5 py-5 backdrop-blur-xl sm:-mx-9 sm:px-9 lg:-mx-14 lg:px-14" aria-label="画卷控制器">
          <div className="mx-auto flex max-w-[1490px] flex-col gap-4 md:flex-row md:items-center">
            <div className="flex items-center justify-between gap-5 md:w-52 md:justify-start">
              <span className="font-heading text-3xl text-[color:var(--ink-950)]">{Math.round(progress * 100)}%</span>
              <span className="text-[0.6rem] tracking-[0.24em] text-[color:var(--ink-600)] uppercase">Unfold progress</span>
            </div>
            <input
              aria-label="画卷展开进度"
              type="range"
              min="0"
              max="100"
              value={Math.round(progress * 100)}
              onChange={(event) => {
                setPlaying(false);
                updateProgress(Number(event.target.value) / 100);
              }}
              className="h-1 flex-1 accent-[color:var(--gold-deep)]"
            />
            <div className="flex gap-3">
              <button type="button" onClick={togglePlayback} className="min-w-24 border border-[color:var(--ink-800)] bg-[color:var(--ink-900)] px-5 py-3 text-xs tracking-[0.2em] text-white uppercase hover:bg-[color:var(--ink-700)]">
                {playing ? "暂停" : "播放"}
              </button>
              <button type="button" onClick={reset} className="border-b border-[color:var(--ink-700)] px-4 py-3 text-xs tracking-[0.2em] text-[color:var(--ink-800)] uppercase hover:border-[color:var(--gold)]">
                重置
              </button>
            </div>
          </div>
        </section>

        <section className="py-12 lg:py-16" aria-labelledby="demo-title">
          <div className="mb-9 grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <p className="text-[0.62rem] tracking-[0.36em] text-[color:var(--gold-deep)] uppercase">Extracted reference / Current prototype</p>
              <h2 id="demo-title" className="mt-3 font-heading text-4xl text-[color:var(--ink-950)] sm:text-5xl">一侧看参考，一侧看实现</h2>
            </div>
            <p className="max-w-lg text-sm leading-7 text-[color:var(--ink-700)]">建议重点看主体比例、上下轴头、纸面留白，以及展开过程中哪些动态特征应该从参考侧迁移过来。</p>
          </div>

          <div className="grid gap-8 xl:grid-cols-2">
            <DemoShell index="A" title="抠图后参考卷轴" meta="Extracted subject · 竖向比例、轴头与展开">
              <ReferenceScrollDemo progress={progress} title={work.title} summary={work.summary} />
            </DemoShell>
            <DemoShell index="B" title="当前实现方案" meta="OGL / WebGL · 横向卷曲、透视与动态表现">
              <WebglScrollDemo progress={progress} cover={work.cover} title={work.title} />
            </DemoShell>
          </div>
        </section>

        <ScrollComparison />
      </div>
    </main>
  );
}

function DemoShell({ index, title, meta, children }: { index: string; title: string; meta: string; children: React.ReactNode }) {
  return (
    <article className="border-t border-[color:var(--line-strong)] pt-5">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div className="flex items-baseline gap-4"><span className="font-heading text-3xl text-[color:var(--gold-deep)]">{index}</span><h3 className="font-heading text-2xl text-[color:var(--ink-950)]">{title}</h3></div>
        <p className="hidden text-right text-[0.6rem] tracking-[0.18em] text-[color:var(--ink-600)] uppercase sm:block">{meta}</p>
      </div>
      {children}
    </article>
  );
}
