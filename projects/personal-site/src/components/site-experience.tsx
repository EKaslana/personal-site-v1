"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { AboutCardGrid } from "@/components/about-card-grid";
import { CatPawClickField } from "@/components/cat-paw-click-field";
import { CircularGallery } from "@/components/circular-gallery";
import { ContactReveal } from "@/components/contact-reveal";
import { InkBackground } from "@/components/ink-background";
import { InkHero } from "@/components/ink-hero";
import { InkSidebar } from "@/components/ink-sidebar";
import { SectionShell } from "@/components/section-shell";
import { clearReturnState, readReturnState, saveReturnState } from "@/lib/return-state";
import { siteSections, aboutCards, works } from "@/lib/site-data";
import type { SectionId } from "@/types/site";

const SIDEBAR_REVEAL_VIEWPORT_RATIO = 0.82;
const ACTIVE_SECTION_VIEWPORT_RATIO = 0.35;

export function SiteExperience() {
  const router = useRouter();
  const [activeSection, setActiveSection] = useState<SectionId>("home");
  const [isSidebarVisible, setIsSidebarVisible] = useState(false);

  useEffect(() => {
    const returnState = readReturnState();

    if (!returnState) {
      return;
    }

    const currentPath = `${window.location.pathname}${window.location.search}${window.location.hash}`;

    if (currentPath !== returnState.path) {
      return;
    }

    let frameA = 0;
    let frameB = 0;

    frameA = window.requestAnimationFrame(() => {
      frameB = window.requestAnimationFrame(() => {
        window.scrollTo(0, returnState.scrollY);
        clearReturnState();
      });
    });

    return () => {
      window.cancelAnimationFrame(frameA);
      window.cancelAnimationFrame(frameB);
    };
  }, []);

  useEffect(() => {
    const updateActiveSection = () => {
      const sections = Array.from(
        document.querySelectorAll<HTMLElement>("[data-section-id]"),
      );

      if (sections.length === 0) {
        return;
      }

      const anchorY = window.innerHeight * ACTIVE_SECTION_VIEWPORT_RATIO;
      const sectionAtAnchor = sections
        .map((section) => ({
          id: section.getAttribute("data-section-id") as SectionId | null,
          top: section.getBoundingClientRect().top,
        }))
        .filter((section): section is { id: SectionId; top: number } => section.id !== null)
        .filter((section) => section.top <= anchorY)
        .at(-1);

      if (sectionAtAnchor) {
        setActiveSection(sectionAtAnchor.id);
        return;
      }

      const nearestSection = sections
        .map((section) => ({
          id: section.getAttribute("data-section-id") as SectionId | null,
          top: section.getBoundingClientRect().top,
        }))
        .filter((section): section is { id: SectionId; top: number } => section.id !== null)
        .sort((a, b) => Math.abs(a.top - anchorY) - Math.abs(b.top - anchorY))[0];

      if (nearestSection) {
        setActiveSection(nearestSection.id);
      }
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);

    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, []);

  useEffect(() => {
    const updateSidebarVisibility = () => {
      const aboutSection = document.getElementById("about");

      if (!aboutSection) {
        setIsSidebarVisible(false);
        return;
      }

      // Tie sidebar visibility to the first content section instead of hero height,
      // so visual edits in the landing section do not accidentally suppress it.
      const aboutTop = aboutSection.getBoundingClientRect().top;
      const revealLine = window.innerHeight * SIDEBAR_REVEAL_VIEWPORT_RATIO;
      setIsSidebarVisible(aboutTop <= revealLine);
    };

    updateSidebarVisibility();
    window.addEventListener("scroll", updateSidebarVisibility, { passive: true });
    window.addEventListener("resize", updateSidebarVisibility);

    return () => {
      window.removeEventListener("scroll", updateSidebarVisibility);
      window.removeEventListener("resize", updateSidebarVisibility);
    };
  }, []);

  const scrollToSection = (id: SectionId) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <CatPawClickField className="relative min-h-screen overflow-x-hidden text-[color:var(--ink-900)]">
      <InkBackground />
      <InkSidebar
        activeSection={activeSection}
        items={siteSections}
        onSelect={scrollToSection}
        isVisible={isSidebarVisible}
      />

      <div className="relative z-10">
        <InkHero onNavigate={scrollToSection} />
        <div className="mx-auto max-w-[1380px] px-6 sm:px-10 lg:px-16 xl:pl-[15rem] 2xl:pl-[18rem]">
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
            subtitle="沿弧形轨道浏览作品，点击当前画面进入该作品的独立卷页。"
          >
            <CircularGallery
              items={works}
              onSelect={(work) => {
                saveReturnState({
                  path: `${window.location.pathname}${window.location.search}${window.location.hash}`,
                  scrollY: window.scrollY,
                });
                router.push(`/works/${work.slug}`);
              }}
            />
          </SectionShell>

          <SectionShell
            id="contact"
            eyebrow="Contact"
            title="联系入口"
            subtitle="将鼠标放在墨云上，点击可让墨云扩散开，并且复制微信号。"
          >
            <div className="grid gap-14 border-y border-[color:var(--line-strong)] py-12 lg:grid-cols-[0.9fr_1.1fr] lg:py-16">
              <div className="space-y-6">
                <p className="font-heading text-[clamp(2rem,3vw,3.2rem)] leading-[1.5] text-[color:var(--ink-900)]">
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
          </SectionShell>
        </div>
      </div>
    </CatPawClickField>
  );
}
