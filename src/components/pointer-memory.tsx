"use client";

import { useEffect } from "react";

type PointerSnapshot = {
  x: number;
  y: number;
};

let latestPointer: PointerSnapshot | null = null;

export function getLatestPointer() {
  return latestPointer;
}

export function PointerMemory() {
  useEffect(() => {
    const updatePointer = (event: PointerEvent | WheelEvent) => {
      latestPointer = {
        x: event.clientX,
        y: event.clientY,
      };
    };

    window.addEventListener("pointermove", updatePointer, { passive: true });
    window.addEventListener("pointerdown", updatePointer, { passive: true });
    window.addEventListener("wheel", updatePointer, { passive: true });

    return () => {
      window.removeEventListener("pointermove", updatePointer);
      window.removeEventListener("pointerdown", updatePointer);
      window.removeEventListener("wheel", updatePointer);
    };
  }, []);

  return null;
}
