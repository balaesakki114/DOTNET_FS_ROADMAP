import React from "react";
import { cn } from "../lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export function Badge({ children, className, style }: BadgeProps) {
  return (
    <span
      className={cn(
        "font-mono text-[9px] px-2 py-0.5 rounded-sm border whitespace-nowrap align-middle",
        className
      )}
      style={style}
    >
      {children}
    </span>
  );
}
