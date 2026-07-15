"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";

import { readReturnState } from "@/lib/return-state";

interface ReturnHomeButtonProps {
  children: ReactNode;
  className?: string;
}

export function ReturnHomeButton({ children, className }: ReturnHomeButtonProps) {
  const router = useRouter();

  const handleClick = () => {
    const returnState = readReturnState();
    router.push(returnState?.path ?? "/");
  };

  return (
    <button type="button" onClick={handleClick} className={className}>
      {children}
    </button>
  );
}
