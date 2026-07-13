"use client";

import Image from "next/image";

interface InkHeroProps {
  onNavigate: (id: "about" | "works") => void;
}

export function InkHero({ onNavigate }: InkHeroProps) {
  return (
    <section
      id="home"
      data-section-id="home"
      className="relative min-h-screen overflow-hidden border-b border-[color:var(--line-strong)]"
    >
      <video
        className="absolute inset-0 h-full w-full object-cover object-center"
        src="/site-assets/hero-ink.mp4"
        autoPlay
        muted
        loop
        playsInline
        aria-label="水墨山水开场视频"
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(238,241,238,0.96)_0%,rgba(238,241,238,0.82)_42%,rgba(238,241,238,0.2)_78%,rgba(20,31,39,0.12)_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_12%,rgba(255,255,255,0.88),transparent_30%),linear-gradient(180deg,transparent_58%,rgba(20,32,41,0.34))]" />

      <div className="relative mx-auto flex min-h-screen max-w-[1380px] flex-col justify-between px-6 py-8 sm:px-10 lg:px-16 lg:py-12">
        <div className="flex items-center justify-between border-b border-[color:var(--line-strong)] pb-4 text-[0.68rem] tracking-[0.34em] text-[color:var(--ink-700)] uppercase">
          <span>Xu Yiran / Portfolio</span>
          <span className="hidden sm:inline">AI Product · Front-end · Creative Systems</span>
        </div>

        <div className="grid flex-1 items-center py-20 lg:grid-cols-[minmax(0,1.4fr)_minmax(14rem,0.6fr)] lg:gap-16">
          <div className="max-w-[54rem] opacity-0 [animation:fade-rise_1.1s_ease_forwards]">
            <p className="mb-7 flex items-center gap-4 text-xs tracking-[0.42em] text-[color:var(--gold-deep)] uppercase">
              <span className="h-px w-12 bg-[color:var(--gold)]" />
              序章 · Ink in motion
            </p>
            <h1 className="font-heading text-[clamp(3.5rem,8.2vw,8rem)] leading-[0.98] tracking-[-0.045em] text-[color:var(--ink-950)]">
              水墨铺陈其境，
              <br />
              <span className="ml-[0.5em] text-[color:var(--ink-700)]">作品自此展开。</span>
            </h1>
            <p className="mt-9 max-w-[38rem] border-l border-[color:var(--gold)] pl-6 text-[0.98rem] leading-8 text-[color:var(--ink-800)]/86 sm:text-[1.05rem]">
              我在 AI、产品与前端之间，把模糊需求收束为可以被看见、被使用、被继续推进的真实体验。
            </p>
            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-4">
              <button
                type="button"
                onClick={() => onNavigate("works")}
                className="group flex items-center gap-4 border-b border-[color:var(--ink-900)] pb-2 text-sm tracking-[0.24em] text-[color:var(--ink-950)] uppercase"
              >
                查看作品
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">↗</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate("about")}
                className="border-b border-transparent pb-2 text-sm tracking-[0.24em] text-[color:var(--ink-700)] uppercase hover:border-[color:var(--gold)]"
              >
                阅读题记
              </button>
            </div>
          </div>

          <aside className="mt-16 border-t border-[color:var(--line-strong)] pt-6 opacity-0 [animation:fade-rise_1.1s_ease_forwards] [animation-delay:300ms] lg:mt-44">
            <p className="text-[0.68rem] tracking-[0.34em] text-[color:var(--gold-deep)] uppercase">Current focus</p>
            <p className="mt-5 font-heading text-2xl leading-10 text-[color:var(--ink-900)]">
              Agent 工作流、复杂项目拆解，以及有气韵的数字体验。
            </p>
          </aside>
        </div>

        <div className="flex items-end justify-between border-t border-white/35 pt-5 text-white">
          <div className="flex items-center gap-4">
            <div className="relative h-12 w-12 overflow-hidden rounded-full border border-white/50">
              <Image src="/site-assets/profile-photo.jpeg" alt="许怡然头像" fill sizes="48px" className="object-cover" />
            </div>
            <div>
              <p className="font-heading text-lg">许怡然</p>
              <p className="text-[0.64rem] tracking-[0.28em] text-white/72 uppercase">Based in Hangzhou</p>
            </div>
          </div>
          <p className="hidden max-w-[20rem] text-right text-xs leading-6 text-white/72 md:block">
            向下滚动，让山水退为留白，内容沿一条长卷自然显现。
          </p>
        </div>
      </div>
    </section>
  );
}
