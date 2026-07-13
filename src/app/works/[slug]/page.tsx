import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { InkBackground } from "@/components/ink-background";
import { works } from "@/lib/site-data";

interface WorkDetailPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return works.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: WorkDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const work = works.find((item) => item.slug === slug);

  if (!work) {
    notFound();
  }

  return {
    title: `${work.title} | 许怡然`,
    description: work.summary,
  };
}

export default async function WorkDetailPage({ params }: WorkDetailPageProps) {
  const { slug } = await params;
  const work = works.find((item) => item.slug === slug);

  if (!work) {
    notFound();
  }

  return (
    <main className="relative min-h-screen overflow-hidden text-[color:var(--ink-900)]">
      <InkBackground />

      <div
        className="pointer-events-none absolute top-0 right-[8%] z-[1] h-72 w-px bg-[linear-gradient(180deg,rgba(180,154,99,0.52),transparent)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-28 -left-28 z-[1] h-96 w-96 rounded-full border border-[color:var(--ink-300)] opacity-40"
        aria-hidden="true"
      />

      <article className="relative z-10 mx-auto max-w-[1500px] px-5 py-6 sm:px-8 sm:py-8 lg:px-12 lg:py-10">
        <nav
          aria-label="作品详情导航"
          className="flex items-center justify-between border-b border-[color:var(--line)] pb-5 sm:pb-6"
        >
          <Link
            href="/#works"
            className="group inline-flex min-h-11 items-center gap-3 text-sm tracking-[0.16em] text-[color:var(--ink-700)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--gold)] sm:tracking-[0.24em]"
          >
            <span
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[color:var(--line)] bg-white/30 transition-transform group-hover:-translate-x-1"
              aria-hidden="true"
            >
              ←
            </span>
            返回作品集
          </Link>
          <p className="hidden text-[0.68rem] tracking-[0.4em] text-[color:var(--ink-500)] uppercase sm:block">
            Work / {work.year}
          </p>
        </nav>

        <header className="grid gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(17rem,0.38fr)] lg:gap-20 lg:py-24">
          <div className="opacity-0 motion-safe:[animation:fade-rise_900ms_ease_forwards] motion-reduce:opacity-100">
            <p className="mb-5 flex items-center gap-4 text-xs tracking-[0.38em] text-[color:var(--gold)] uppercase">
              <span className="h-px w-12 bg-[color:var(--gold-soft)]" aria-hidden="true" />
              Selected Work
            </p>
            <h1 className="font-heading max-w-[12ch] text-[clamp(3rem,8vw,7.5rem)] leading-[1.04] font-medium tracking-[-0.045em] text-[color:var(--ink-900)]">
              {work.title}
            </h1>
          </div>

          <div className="flex flex-col justify-end border-t border-[color:var(--line)] pt-6 opacity-0 motion-safe:[animation:fade-rise_900ms_ease_forwards] motion-safe:[animation-delay:180ms] motion-reduce:opacity-100 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
            <span className="font-heading text-5xl text-[color:var(--gold)]/80" aria-hidden="true">
              {work.year}
            </span>
            <p className="mt-6 text-[1.02rem] leading-8 text-[color:var(--ink-800)]/82 sm:text-lg sm:leading-9">
              {work.summary}
            </p>
          </div>
        </header>

        <figure className="opacity-0 motion-safe:[animation:fade-rise_1s_ease_forwards] motion-safe:[animation-delay:300ms] motion-reduce:opacity-100">
          <div className="relative aspect-[16/8.2] min-h-[18rem] overflow-hidden border-y border-[color:var(--line)] bg-[color:var(--paper)] sm:min-h-[26rem]">
            <Image
              src={work.cover}
              alt={`${work.title}作品封面`}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 1400px"
              className="object-cover"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(237,240,237,0.04),transparent_58%,rgba(29,45,57,0.16))]"
              aria-hidden="true"
            />
          </div>
          <figcaption className="flex items-center justify-between gap-4 border-b border-[color:var(--line)] py-4 text-[0.68rem] tracking-[0.32em] text-[color:var(--ink-500)] uppercase">
            <span>Project View</span>
            <span>{work.year}</span>
          </figcaption>
        </figure>

        <section
          aria-labelledby="work-overview"
          className="grid gap-12 py-14 sm:py-20 lg:grid-cols-[0.38fr_minmax(0,1fr)] lg:gap-20 lg:py-28"
        >
          <div>
            <p className="text-xs tracking-[0.38em] text-[color:var(--ink-500)] uppercase">Index 01</p>
            <h2 id="work-overview" className="mt-3 font-heading text-3xl text-[color:var(--ink-900)]">
              作品概览
            </h2>
          </div>

          <div className="border-t border-[color:var(--line)]">
            <p className="max-w-[46rem] py-8 font-heading text-[clamp(1.45rem,3vw,2.5rem)] leading-[1.75] text-[color:var(--ink-800)]">
              {work.summary}
            </p>

            <div className="flex flex-col gap-8 border-y border-[color:var(--line)] py-8 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[0.68rem] tracking-[0.34em] text-[color:var(--ink-500)] uppercase">
                  Fields
                </p>
                <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-3" aria-label="作品标签">
                  {work.tags.map((tag, index) => (
                    <li key={tag} className="flex items-center gap-2 text-sm text-[color:var(--ink-800)]">
                      <span className="font-heading text-[color:var(--gold)]" aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href={work.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`在新窗口打开${work.title}项目`}
                className="group inline-flex min-h-14 shrink-0 items-center justify-between gap-8 border border-[color:var(--gold-soft)] bg-[color:var(--ink-900)] px-6 py-4 text-sm tracking-[0.18em] text-white shadow-[0_20px_45px_rgba(29,45,57,0.14)] hover:-translate-y-0.5 hover:bg-[color:var(--ink-800)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--gold)] sm:px-8 sm:tracking-[0.24em]"
              >
                查看完整项目
                <span className="text-lg transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden="true">
                  ↗
                </span>
              </a>
            </div>
          </div>
        </section>

        <footer className="flex items-center justify-between border-t border-[color:var(--line)] py-7 text-xs tracking-[0.26em] text-[color:var(--ink-500)] uppercase">
          <span>Xu Yiran</span>
          <Link
            href="/#works"
            className="text-[color:var(--ink-700)] hover:text-[color:var(--gold)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--gold)]"
          >
            Back to Works
          </Link>
        </footer>
      </article>
    </main>
  );
}
