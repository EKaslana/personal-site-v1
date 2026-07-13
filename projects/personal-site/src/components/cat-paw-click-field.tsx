"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";

interface PawMark {
  id: number;
  x: number;
  y: number;
  size: number;
  rotation: number;
  scale: number;
}

interface CatPawClickFieldProps {
  children: ReactNode;
  className?: string;
}

type PawMarkStyle = CSSProperties & {
  "--paw-rotation": string;
  "--paw-scale": string;
};

const MARK_LIFETIME_MS = 820;
const MAX_MARKS = 10;
const MAX_CLICK_DISTANCE = 10;
const PAW_ASPECT_RATIO = 528 / 555;

export function CatPawClickField({ children, className }: CatPawClickFieldProps) {
  const [marks, setMarks] = useState<PawMark[]>([]);
  const nextIdRef = useRef(0);
  const mouseDownRef = useRef<{ x: number; y: number } | null>(null);
  const timeoutIdsRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timeoutIdsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId));
      timeoutIdsRef.current = [];
    };
  }, []);

  const handleMouseDownCapture = (event: MouseEvent<HTMLElement>) => {
    if (event.button !== 0) {
      mouseDownRef.current = null;
      return;
    }

    mouseDownRef.current = {
      x: event.clientX,
      y: event.clientY,
    };
  };

  const handleClickCapture = (event: MouseEvent<HTMLElement>) => {
    if (event.button !== 0 || event.detail === 0) {
      return;
    }

    const mouseDown = mouseDownRef.current;
    mouseDownRef.current = null;

    if (!mouseDown) {
      return;
    }

    const distance = Math.hypot(event.clientX - mouseDown.x, event.clientY - mouseDown.y);
    if (distance > MAX_CLICK_DISTANCE) {
      return;
    }

    const id = nextIdRef.current++;
    const nextMark: PawMark = {
      id,
      x: event.clientX,
      y: event.clientY,
      size: 35 + Math.random() * 9,
      rotation: -16 + Math.random() * 32,
      scale: 0.92 + Math.random() * 0.18,
    };

    setMarks((current) => [...current.slice(-(MAX_MARKS - 1)), nextMark]);

    const timeoutId = window.setTimeout(() => {
      setMarks((current) => current.filter((mark) => mark.id !== id));
      timeoutIdsRef.current = timeoutIdsRef.current.filter((entry) => entry !== timeoutId);
    }, MARK_LIFETIME_MS);

    timeoutIdsRef.current.push(timeoutId);
  };

  return (
    <main
      className={className}
      onMouseDownCapture={handleMouseDownCapture}
      onClickCapture={handleClickCapture}
    >
      {children}
      <div className="cat-paw-layer" aria-hidden="true">
        {marks.map((mark) => {
          const style: PawMarkStyle = {
            left: `${mark.x}px`,
            top: `${mark.y}px`,
            width: `${mark.size}px`,
            height: `${mark.size * PAW_ASPECT_RATIO}px`,
            "--paw-rotation": `${mark.rotation}deg`,
            "--paw-scale": String(mark.scale),
          };

          return (
            <span key={mark.id} className="cat-paw-mark" style={style}>
              <Image
                src="/site-assets/cat-paw-print.png"
                alt=""
                fill
                sizes="88px"
                draggable={false}
                unoptimized
              />
            </span>
          );
        })}
      </div>
    </main>
  );
}
