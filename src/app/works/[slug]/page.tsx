import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { InkBackground } from "@/components/ink-background";
import { ReturnHomeButton } from "@/components/return-home-button";
import { getWorkDetailBySlug, workDetails } from "@/lib/site-data";

interface WorkDetailPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return workDetails.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: WorkDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const work = getWorkDetailBySlug(slug);

  if (!work) {
    notFound();
  }

  return {
    title: `${work.title} | 许怡然`,
    description: work.positioning,
  };
}

function DetailSection({
  index,
  title,
  children,
}: {
  index: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-8 border-t border-[color:var(--line)] py-10 sm:gap-10 sm:py-12 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16">
      <div>
        <p className="text-[0.68rem] tracking-[0.34em] text-[color:var(--ink-500)] uppercase">
          Index {index}
        </p>
        <h2 className="mt-3 font-heading text-3xl text-[color:var(--ink-900)]">{title}</h2>
      </div>
      <div>{children}</div>
    </section>
  );
}

export default async function WorkDetailPage({ params }: WorkDetailPageProps) {
  const { slug } = await params;
  const work = getWorkDetailBySlug(slug);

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
          <ReturnHomeButton
            className="group inline-flex min-h-11 items-center gap-3 text-sm tracking-[0.16em] text-[color:var(--ink-700)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--gold)] sm:tracking-[0.24em]"
          >
            <span
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[color:var(--line)] bg-white/30 transition-transform group-hover:-translate-x-1"
              aria-hidden="true"
            >
              ←
            </span>
            返回主页
          </ReturnHomeButton>
          <p className="hidden text-[0.68rem] tracking-[0.4em] text-[color:var(--ink-500)] uppercase sm:block">
            Work / {work.year}
          </p>
        </nav>

        <header className="grid gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(19rem,0.4fr)] lg:gap-20 lg:py-24">
          <div className="opacity-0 motion-safe:[animation:fade-rise_900ms_ease_forwards] motion-reduce:opacity-100">
            <p className="mb-5 flex items-center gap-4 text-xs tracking-[0.38em] text-[color:var(--gold)] uppercase">
              <span className="h-px w-12 bg-[color:var(--gold-soft)]" aria-hidden="true" />
              Selected Work
            </p>
            <h1 className="font-heading max-w-[11ch] text-[clamp(3rem,8vw,7.2rem)] leading-[1.04] font-medium tracking-[-0.045em] text-[color:var(--ink-900)]">
              {work.title}
            </h1>
          </div>

          <div className="flex flex-col gap-6 border-t border-[color:var(--line)] pt-6 opacity-0 motion-safe:[animation:fade-rise_900ms_ease_forwards] motion-safe:[animation-delay:180ms] motion-reduce:opacity-100 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
            <div className="flex items-end gap-4">
              <span className="font-heading text-5xl text-[color:var(--gold)]/80" aria-hidden="true">
                {work.year}
              </span>
              <span className="pb-1 text-[0.72rem] tracking-[0.32em] text-[color:var(--ink-500)] uppercase">
                Work Year
              </span>
            </div>

            <dl className="grid gap-5 border-y border-[color:var(--line)] py-6">
              <div>
                <dt className="text-[0.68rem] tracking-[0.32em] text-[color:var(--ink-500)] uppercase">
                  时间
                </dt>
                <dd className="mt-2 text-base leading-8 text-[color:var(--ink-800)]">{work.period}</dd>
              </div>
              <div>
                <dt className="text-[0.68rem] tracking-[0.32em] text-[color:var(--ink-500)] uppercase">
                  角色
                </dt>
                <dd className="mt-2 text-base leading-8 text-[color:var(--ink-800)]">{work.role}</dd>
              </div>
              <div>
                <dt className="text-[0.68rem] tracking-[0.32em] text-[color:var(--ink-500)] uppercase">
                  定位
                </dt>
                <dd className="mt-2 text-[1rem] leading-8 text-[color:var(--ink-800)]/86">
                  {work.positioning}
                </dd>
              </div>
            </dl>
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
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(237,240,237,0.06),transparent_54%,rgba(29,45,57,0.18))]"
              aria-hidden="true"
            />
          </div>
          <figcaption className="flex items-center justify-between gap-4 border-b border-[color:var(--line)] py-4 text-[0.68rem] tracking-[0.32em] text-[color:var(--ink-500)] uppercase">
            <span>Project View</span>
            <span>{work.period}</span>
          </figcaption>
        </figure>

        <div className="py-12 sm:py-16 lg:py-20">
          <DetailSection index="01" title="项目简介">
            <p className="max-w-[54rem] font-heading text-[1rem] leading-8 text-[color:var(--ink-800)]/86">
              {work.overview}
            </p>
          </DetailSection>

          <DetailSection index="02" title="关键亮点">
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {work.highlights.map((item, index) => (
                <li
                  key={item}
                  className="min-h-32 border border-[color:var(--line)] bg-white/28 p-5 shadow-[0_16px_40px_rgba(29,45,57,0.05)] backdrop-blur-[2px]"
                >
                  <span className="text-[0.68rem] tracking-[0.3em] text-[color:var(--gold)] uppercase">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <p className="mt-4 text-lg leading-8 text-[color:var(--ink-900)]">{item}</p>
                </li>
              ))}
            </ul>
          </DetailSection>

          <DetailSection index="03" title="技术 / 工具">
            <ul className="flex flex-wrap gap-3" aria-label="项目技术与工具">
              {work.tooling.map((item) => (
                <li
                  key={item}
                  className="border border-[color:var(--gold-soft)] bg-white/34 px-4 py-3 text-sm tracking-[0.08em] text-[color:var(--ink-800)] shadow-[0_10px_24px_rgba(29,45,57,0.04)]"
                >
                  {item}
                </li>
              ))}
            </ul>
          </DetailSection>

          <DetailSection index="04" title="结果与交付">
            <ul className="grid gap-4">
              {work.deliverables.map((item) => (
                <li
                  key={item}
                  className="flex gap-4 border-b border-[color:var(--line)] pb-4 text-[1rem] leading-8 text-[color:var(--ink-800)]/86 last:border-b-0 last:pb-0"
                >
                  <span className="pt-1 text-[color:var(--gold)]" aria-hidden="true">
                    ●
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </DetailSection>

          {work.links.length > 0 ? (
            <DetailSection index="05" title="相关链接">
              <div className="flex flex-wrap gap-4">
                {work.links.map((link) => (
                  <a
                    key={`${link.label}-${link.href}`}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex min-h-14 items-center justify-between gap-8 border border-[color:var(--gold-soft)] bg-[color:var(--ink-900)] px-6 py-4 text-sm tracking-[0.18em] text-white shadow-[0_20px_45px_rgba(29,45,57,0.14)] hover:-translate-y-0.5 hover:bg-[color:var(--ink-800)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--gold)] sm:px-8 sm:tracking-[0.24em]"
                  >
                    {link.label}
                    <span
                      className="text-lg transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                      aria-hidden="true"
                    >
                      ↗
                    </span>
                  </a>
                ))}
              </div>
            </DetailSection>
          ) : null}
        </div>

        <footer className="flex items-center justify-between border-t border-[color:var(--line)] py-7 text-xs tracking-[0.26em] text-[color:var(--ink-500)] uppercase">
          <span>Xu Yiran</span>
          <ReturnHomeButton
            className="text-[color:var(--ink-700)] hover:text-[color:var(--gold)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--gold)]"
          >
            Back Home
          </ReturnHomeButton>
        </footer>
      </article>
    </main>
  );
}
