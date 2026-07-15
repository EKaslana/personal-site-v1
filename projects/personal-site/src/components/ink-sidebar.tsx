"use client";

import { useCallback, useEffect, useRef } from "react";
import type { CSSProperties } from "react";

import { getLatestPointer } from "@/components/pointer-memory";
import type { SectionId, SectionItem } from "@/types/site";

const FALLOFF_CURVES = {
  smooth: (progress: number) => progress * progress * (3 - 2 * progress),
} as const;

const SIDEBAR_PROXIMITY_RADIUS = 132;
const SIDEBAR_ACTIVE_EFFECT = 0.82;
const SIDEBAR_SETTLE_EPSILON = 0.0015;
const SIDEBAR_SMOOTHING_MS = 120;
const SIDEBAR_BOUNDS_EXPANSION = {
  top: 10,
  right: 16,
  bottom: 10,
  left: 108,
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
  isVisible: boolean;
}

function isPointerInsideSidebarBounds(
  pointer: { x: number; y: number } | null,
  rect: DOMRect,
) {
  if (!pointer) {
    return false;
  }

  return (
    pointer.x >= rect.left - SIDEBAR_BOUNDS_EXPANSION.left &&
    pointer.x <= rect.right + SIDEBAR_BOUNDS_EXPANSION.right &&
    pointer.y >= rect.top - SIDEBAR_BOUNDS_EXPANSION.top &&
    pointer.y <= rect.bottom + SIDEBAR_BOUNDS_EXPANSION.bottom
  );
}

export function InkSidebar({ activeSection, items, onSelect, isVisible }: InkSidebarProps) {
  const listRef = useRef<HTMLOListElement | null>(null);
  const itemRefs = useRef<Array<HTMLLIElement | null>>([]);
  const currentRef = useRef<number[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef(0);
  const activeIndexRef = useRef(0);
  const focusIndexRef = useRef<number | null>(null);
  const isVisibleRef = useRef(isVisible);

  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.id === activeSection),
  );

  const computeTargets = useCallback(() => {
    const itemCount = itemRefs.current.length;
    const targets = Array.from({ length: itemCount }, () => 0);
    const list = listRef.current;

    if (!list) {
      return targets;
    }

    const pointer = getLatestPointer();
    const rect = list.getBoundingClientRect();
    const hasPointerInfluence = isPointerInsideSidebarBounds(pointer, rect);
    const ease = FALLOFF_CURVES.smooth;

    if (hasPointerInfluence && pointer) {
      const pointerY = pointer.y - rect.top;

      itemRefs.current.forEach((item, index) => {
        if (!item) {
          return;
        }

        const center = item.offsetTop + item.offsetHeight / 2;
        const distance = Math.abs(pointerY - center);
        const proximity = Math.max(0, 1 - distance / SIDEBAR_PROXIMITY_RADIUS);

        targets[index] = ease(proximity);
      });
    }

    if (focusIndexRef.current !== null) {
      targets[focusIndexRef.current] = 1;
    }

    return targets;
  }, []);

  const runFrame = useCallback(
    function step(now: number) {
      const dt = Math.min((now - lastRef.current) / 1000, 0.05);
      lastRef.current = now;
      const tau = SIDEBAR_SMOOTHING_MS / 1000;
      const easing = 1 - Math.exp(-dt / tau);
      const targets = isVisibleRef.current ? computeTargets() : itemRefs.current.map(() => 0);

      let moving = false;

      for (let index = 0; index < itemRefs.current.length; index += 1) {
        const item = itemRefs.current[index];

        if (!item) {
          continue;
        }

        const activeEffect = activeIndexRef.current === index ? SIDEBAR_ACTIVE_EFFECT : 0;
        const target = Math.max(targets[index] ?? 0, activeEffect);
        const current = currentRef.current[index] ?? 0;
        const next = current + (target - current) * easing;
        const settled = Math.abs(target - next) < SIDEBAR_SETTLE_EPSILON;
        const value = settled ? target : next;

        currentRef.current[index] = value;
        item.style.setProperty("--effect", value.toFixed(4));

        if (!settled) {
          moving = true;
        }
      }

      if (isVisibleRef.current || moving) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    },
    [computeTargets],
  );

  const startLoop = useCallback(() => {
    if (rafRef.current !== null) {
      return;
    }

    lastRef.current = window.performance.now();
    rafRef.current = window.requestAnimationFrame(runFrame);
  }, [runFrame]);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const syncEffectsToDom = useCallback(() => {
    itemRefs.current.forEach((item, index) => {
      if (!item) {
        return;
      }

      const activeEffect = activeIndexRef.current === index ? SIDEBAR_ACTIVE_EFFECT : 0;
      const value = Math.max(currentRef.current[index] ?? 0, activeEffect);

      currentRef.current[index] = value;
      item.style.setProperty("--effect", value.toFixed(4));
    });
  }, []);

  useEffect(() => {
    isVisibleRef.current = isVisible;

    if (isVisible) {
      startLoop();
    } else {
      focusIndexRef.current = null;
      stopLoop();
      syncEffectsToDom();
    }
  }, [isVisible, startLoop, stopLoop, syncEffectsToDom]);

  useEffect(() => {
    currentRef.current = items.map((_, index) => currentRef.current[index] ?? 0);
    syncEffectsToDom();
    if (isVisibleRef.current) {
      startLoop();
    }
  }, [items, startLoop, syncEffectsToDom]);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
    syncEffectsToDom();
    if (isVisibleRef.current) {
      startLoop();
    }
  }, [activeIndex, startLoop, syncEffectsToDom]);

  useEffect(
    () => () => {
      stopLoop();
    },
    [stopLoop],
  );

  return (
    <aside
      aria-hidden={!isVisible}
      className={`fixed top-[50vh] left-8 z-40 hidden -translate-y-1/2 transition-opacity duration-200 lg:block 2xl:left-12 ${
        isVisible ? "pointer-events-auto visible opacity-100" : "pointer-events-none invisible opacity-0"
      }`}
    >
      <nav aria-label="页面章节" className="ink-floating-sidebar pointer-events-auto" style={sidebarStyle}>
        <ol ref={listRef} className="ink-floating-sidebar__list">
          {items.map((item, index) => (
            <li
              key={item.id}
              ref={(element) => {
                itemRefs.current[index] = element;

                if (element) {
                  const activeEffect = activeIndexRef.current === index ? SIDEBAR_ACTIVE_EFFECT : 0;
                  const value = Math.max(currentRef.current[index] ?? 0, activeEffect);
                  element.style.setProperty("--effect", value.toFixed(4));
                }
              }}
              className="ink-floating-sidebar__item"
            >
              <button
                type="button"
                onClick={() => onSelect(item.id)}
                onPointerEnter={() => {
                  if (isVisibleRef.current) {
                    startLoop();
                  }
                }}
                onFocus={() => {
                  focusIndexRef.current = index;
                  startLoop();
                }}
                onBlur={() => {
                  focusIndexRef.current = null;
                  startLoop();
                }}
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
