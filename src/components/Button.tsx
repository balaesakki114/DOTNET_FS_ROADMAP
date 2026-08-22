import React from "react";
import { cn } from "../lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  emoji?: string;
  count?: number;
  label?: string;
  color?: string;
  active?: boolean;
}

export function Button({
  emoji,
  count,
  label,
  color = "#4d9fff",
  active,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center gap-1.5 font-mono text-[10px] font-bold rounded-md px-2.5 py-1.5 cursor-pointer border-2 transition-all whitespace-nowrap",
        active ? "bg-opacity-20" : "bg-transparent",
        className
      )}
      style={{
        borderColor: color ? `${color}88` : "currentColor",
        color: color,
        backgroundColor: active ? `${color}20` : "transparent",
      }}
      {...props}
    >
      {emoji} {count !== undefined && count} {label} {children}
    </button>
  );
}
