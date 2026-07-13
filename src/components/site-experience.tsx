"use client";

import Image from "next/image";
import { startTransition, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { AboutCardGrid } from "@/components/about-card-grid";
import { CircularGallery } from "@/components/circular-gallery";
import { ContactReveal } from "@/components/contact-reveal";
import { InkBackground } from "@/components/ink-background";
import { InkSidebar } from "@/components/ink-sidebar";
import { SectionShell } from "@/components/section-shell";
import { siteSections, aboutCards, works } from "@/lib/site-data";
import type { SectionId, WorkItem } from "@/types/site";
import { WorkDrawer } from "@/components/work-drawer";

export function SiteExperience() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [activeSection, setActiveSection] = useState<SectionId>("home");

  const selectedSlug = searchParams.get("work");

  const selectedWork = useMemo(
    () => works.find((item) => item.slug === selectedSlug) ?? null,
    [selectedSlug],
  );

  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>("[data-section-id]");

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visible?.target) {
          const id = visible.target.getAttribute("data-section-id") as SectionId | null;
          if (id) {
            setActiveSection(id);
          }
        }
      },
      {
        rootMargin: "-20% 0px -36% 0px",
        threshold: [0.25, 0.45, 0.7],
      },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id: SectionId) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const updateWorkQuery = (work: WorkItem | null) => {
    const params = new URLSearchParams(searchParams.toString());

    if (work) {
      params.set("work", work.slug);
    } else {
      params.delete("work");
    }

    const query = params.toString();
    startTransition(() => {
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    });
  };

  return (
    <main className="relative min-h-screen overflow-x-hidden text-[color:var(--ink-900)]">
      <InkBackground />

      <div className="relative z-10 mx-auto flex max-w-[1600px] gap-10 px-10 py-10 pl-[19rem]">
        <InkSidebar
          activeSection={activeSection}
          items={siteSections}
          onSelect={scrollToSection}
        />

        <div className="flex-1 pl-6">
          <section
            id="home"
            data-section-id="home"
            className="relative min-h-[94vh] overflow-hidden rounded-[2.8rem] border border-white/35 shadow-[0_30px_100px_rgba(29,45,57,0.16)]"
          >
            <video
              className="absolute inset-0 h-full w-full object-cover"
              src="/site-assets/hero-ink.mp4"
              autoPlay
              muted
              loop
              playsInline
            />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(237,240,237,0.88)_0%,rgba(237,240,237,0.6)_38%,rgba(237,240,237,0.14)_72%,rgba(237,240,237,0.08)_100%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.7),transparent_36%),linear-gradient(180deg,rgba(20,30,38,0.05),rgba(20,30,38,0.2))]" />

            <div className="relative grid min-h-[94vh] grid-cols-[1.2fr_0.8fr] gap-10 px-16 py-16">
              <div className="flex flex-col justify-between">
                <div
                  className="max-w-[44rem] space-y-7 opacity-0 [animation:fade-rise_1.1s_ease_forwards]"
                  style={{ animationDelay: "180ms" }}
                >
                  <p className="text-xs tracking-[0.42em] text-[color:var(--ink-700)] uppercase">
                    Ink Portfolio / Xu Yiran
                  </p>
                  <h1 className="font-heading text-[5.8rem] leading-[1.04] text-[color:var(--ink-900)]">
                    水墨铺陈其境，
                    <br />
                    作品与方法
                    <span className="text-[color:var(--gold)]"> 自此展开。</span>
                  </h1>
                  <p className="max-w-[35rem] text-[1.06rem] leading-9 text-[color:var(--ink-800)]/82">
                    这里是一座以流体、留白与卷轴叙事搭建的个人网站。它不只陈列作品，也记录我如何在
                    AI、产品与前端之间把模糊需求收束为可落地的体验。
                  </p>
                  <div className="flex gap-4">
                    <button
                      type="button"
                      onClick={() => scrollToSection("works")}
                      className="rounded-full border border-[color:var(--gold-soft)] bg-[color:var(--ink-900)] px-8 py-4 text-sm tracking-[0.28em] text-white uppercase shadow-[0_20px_45px_rgba(29,45,57,0.16)] hover:-translate-y-0.5 hover:bg-[color:var(--ink-800)]"
                    >
                      查看作品
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToSection("about")}
                      className="rounded-full border border-[color:var(--line)] bg-white/50 px-8 py-4 text-sm tracking-[0.28em] text-[color:var(--ink-900)] uppercase hover:border-[color:var(--gold-soft)] hover:bg-white/70"
                    >
                      了解我
                    </button>
                  </div>
                </div>

                <div
                  className="flex items-end gap-6 opacity-0 [animation:fade-rise_1.1s_ease_forwards]"
                  style={{ animationDelay: "420ms" }}
                >
                  <div className="paper-panel flex items-center gap-5 rounded-[2rem] px-5 py-4">
                    <div className="relative h-[4.5rem] w-[4.5rem] overflow-hidden rounded-[1.4rem] border border-white/50">
                      <Image
                        src="/site-assets/profile-photo.jpeg"
                        alt="许怡然头像"
                        fill
                        sizes="72px"
                        className="object-cover"
                      />
                    </div>
                    <div className="space-y-1">
                      <p className="font-heading text-[1.7rem] text-[color:var(--ink-900)]">
                        许怡然
                      </p>
                      <p className="text-sm tracking-[0.24em] text-[color:var(--ink-700)] uppercase">
                        AI Product / Front-end / Creative Systems
                      </p>
                    </div>
                  </div>
                  <div className="paper-panel max-w-[20rem] rounded-[2rem] px-6 py-5">
                    <p className="text-xs tracking-[0.32em] text-[color:var(--gold)] uppercase">
                      Current Focus
                    </p>
                    <p className="mt-3 text-sm leading-7 text-[color:var(--ink-800)]/80">
                      复杂项目拆解、Agent 工作流、作品表达系统，以及将氛围感视觉翻译成真实可交付的前端界面。
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-end justify-end">
                <div className="paper-panel relative w-[26rem] rounded-[2.2rem] px-8 py-10 text-right opacity-0 [animation:fade-rise_1.1s_ease_forwards] [animation-delay:560ms]">
                  <div className="pointer-events-none absolute -top-8 right-10 h-28 w-28 rounded-full border border-[color:var(--gold-soft)] opacity-70" />
                  <p className="text-xs tracking-[0.36em] text-[color:var(--ink-700)] uppercase">
                    Hero Opening
                  </p>
                  <p className="mt-6 font-heading text-[2rem] leading-10 text-[color:var(--ink-900)]">
                    青灰远山与
                    <br />
                    流体墨痕之间，
                    <br />
                    先看到气韵，
                    <br />
                    再读到信息。
                  </p>
                  <div className="mt-8 flex justify-end">
                    <div className="h-px w-28 bg-[linear-gradient(90deg,transparent,rgba(180,154,99,0.64))]" />
                  </div>
                </div>
              </div>
            </div>
          </section>

          <div className="space-y-12 pt-12 pb-20">
            <SectionShell
              id="about"
              eyebrow="About"
              title="个人介绍"
              subtitle="用发散的创意构思，用结构化的方法收束交付。"
            >
              <AboutCardGrid cards={aboutCards} />
            </SectionShell>

            <SectionShell
              id="works"
              eyebrow="Works"
              title="作品集"
              subtitle="每个作品以一张卷面开场，点击后在右侧卷轴中继续阅读。"
            >
              <CircularGallery items={works} onSelect={updateWorkQuery} />
            </SectionShell>

            <SectionShell
              id="contact"
              eyebrow="Contact"
              title="联系入口"
              subtitle="把鼠标放上墨渍，微信号会从墨色里浮出来，也可以直接复制。"
            >
              <div className="paper-panel rounded-[2.4rem] px-12 py-12">
                <div className="grid grid-cols-[0.9fr_1.1fr] gap-12">
                  <div className="space-y-6">
                    <p className="font-heading text-[2.2rem] leading-12 text-[color:var(--ink-900)]">
                      如果你想把某个模糊想法，
                      <br />
                      变成更清晰、更能落地的作品，
                      <br />
                      可以从这里找到我。
                    </p>
                    <p className="max-w-[24rem] text-sm leading-8 text-[color:var(--ink-800)]/78">
                      这一区只做一件事：用一段有记忆点的交互，把联系方式变成网站结尾的收束动作。
                    </p>
                  </div>
                  <ContactReveal />
                </div>
              </div>
            </SectionShell>
          </div>
        </div>
      </div>

      <WorkDrawer work={selectedWork} isOpen={Boolean(selectedWork)} onClose={() => updateWorkQuery(null)} />
    </main>
  );
}
