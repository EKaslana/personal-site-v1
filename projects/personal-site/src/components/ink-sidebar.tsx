"use client";

import { useCallback, useEffect, useRef } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";

import type { SectionId, SectionItem } from "@/types/site";

const FALLOFF_CURVES = {
  linear: (progress: number) => progress,
  smooth: (progress: number) => progress * progress * (3 - 2 * progress),
  sharp: (progress: number) => progress * progress * progress,
} as const;

const sidebarStyle = {
  "--accent-color": "rgba(180, 154, 99, 0.96)",
  "--text-color": "rgba(45, 66, 84, 0.5)",
  "--marker-color": "rgba(67, 96, 116, 0.3)",
  "--marker-length": "54px",
  "--marker-gap": "10px",
  "--max-shift": "18px",
  "--item-gap": "18px",
  "--font-size": "1.08rem",
  "--subtitle-size": "0.62rem",
  "--smoothing": "120ms",
} as CSSProperties;

interface InkSidebarProps {
  activeSection: SectionId;
  items: SectionItem[];
  onSelect: (id: SectionId) => void;
  visibilityProgress: number;
}

export function InkSidebar({ activeSection, items, onSelect, visibilityProgress }: InkSidebarProps) {
  const listRef = useRef<HTMLOListElement | null>(null);
  const itemRefs = useRef<Array<HTMLLIElement | null>>([]);
  const targetsRef = useRef<number[]>([]);
  const currentRef = useRef<number[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef(0);
  const activeIndexRef = useRef(0);
  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.id === activeSection),
  );

  const runFrame = useCallback(function step(now: number) {
    const dt = Math.min((now - lastRef.current) / 1000, 0.05);
    lastRef.current = now;
    const tau = 120 / 1000;
    const easing = 1 - Math.exp(-dt / tau);

    let moving = false;

    for (let index = 0; index < itemRefs.current.length; index += 1) {
      const item = itemRefs.current[index];

      if (!item) {
        continue;
      }

      const activeEffect = activeIndexRef.current === index ? 0.82 : 0;
      const target = Math.max(targetsRef.current[index] ?? 0, activeEffect);
      const current = currentRef.current[index] ?? 0;
      const next = current + (target - current) * easing;
      const settled = Math.abs(target - next) < 0.0015;
      const value = settled ? target : next;

      currentRef.current[index] = value;
      item.style.setProperty("--effect", value.toFixed(4));

      if (!settled) {
        moving = true;
      }
    }

    rafRef.current = moving ? window.requestAnimationFrame(step) : null;
  }, []);

  const startLoop = useCallback(() => {
    if (rafRef.current !== null) {
      return;
    }

    lastRef.current = window.performance.now();
    rafRef.current = window.requestAnimationFrame(runFrame);
  }, [runFrame]);

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLOListElement>) => {
      const list = listRef.current;

      if (!list) {
        return;
      }

      const rect = list.getBoundingClientRect();
      const pointerY = event.clientY - rect.top;
      const ease = FALLOFF_CURVES.smooth;

      itemRefs.current.forEach((item, index) => {
        if (!item) {
          return;
        }

        const center = item.offsetTop + item.offsetHeight / 2;
        const distance = Math.abs(pointerY - center);
        const proximity = Math.max(0, 1 - distance / 132);

        targetsRef.current[index] = ease(proximity);
      });

      startLoop();
    },
    [startLoop],
  );

  const handlePointerLeave = useCallback(() => {
    targetsRef.current = itemRefs.current.map(() => 0);
    startLoop();
  }, [startLoop]);

  const handleFocus = useCallback(
    (index: number) => {
      targetsRef.current = itemRefs.current.map((_, itemIndex) => (itemIndex === index ? 1 : 0));
      startLoop();
    },
    [startLoop],
  );

  useEffect(() => {
    targetsRef.current = items.map((_, index) => targetsRef.current[index] ?? 0);
    currentRef.current = items.map((_, index) => currentRef.current[index] ?? 0);
    startLoop();
  }, [items, startLoop]);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
    startLoop();
  }, [activeIndex, startLoop]);

  useEffect(
    () => () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    },
    [],
  );

  const sidebarTop = 18 + visibilityProgress * 32;
  const sidebarOffsetX = (1 - visibilityProgress) * -18;
  const sidebarBlur = (1 - visibilityProgress) * 6;
  const isInteractive = visibilityProgress > 0.96;

  return (
    <aside
      className="pointer-events-none fixed left-8 z-40 hidden xl:block 2xl:left-12"
      style={{
        top: `${sidebarTop}vh`,
        opacity: visibilityProgress,
        filter: `blur(${sidebarBlur}px)`,
        transform: `translate3d(${sidebarOffsetX}px, -50%, 0)`,
      }}
    >
      <nav
        aria-label="页面章节"
        className={`ink-floating-sidebar ${isInteractive ? "pointer-events-auto" : "pointer-events-none"}`}
        style={sidebarStyle}
      >
        <ol
          ref={listRef}
          className="ink-floating-sidebar__list"
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          {items.map((item, index) => (
            <li
              key={item.id}
              ref={(element) => {
                itemRefs.current[index] = element;
              }}
              className="ink-floating-sidebar__item"
            >
              <button
                type="button"
                onClick={() => onSelect(item.id)}
                onFocus={() => handleFocus(index)}
                onBlur={handlePointerLeave}
                aria-current={item.id === activeSection ? "location" : undefined}
                className="ink-floating-sidebar__button"
              >
                <span aria-hidden="true" className="ink-floating-sidebar__marker" />
                <span className="ink-floating-sidebar__label">
                  <span className="ink-floating-sidebar__eyebrow">
                    <span className="ink-floating-sidebar__index">{item.index}</span>
                    <span className="ink-floating-sidebar__text">{item.label}</span>
                  </span>
                  <span className="ink-floating-sidebar__subtitle">{item.subtitle}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </nav>
    </aside>
  );
}
