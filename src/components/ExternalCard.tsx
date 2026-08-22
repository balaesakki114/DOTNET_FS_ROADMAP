import { useState } from "react";
import { Resource, Practice, Cert } from "../types/roadmap";
import { cn } from "../lib/utils";

interface ExternalCardProps {
  item: Resource | Practice | Cert;
  accent: string;
  bg: string;
  hoverBg: string;
  border: string;
  labelMap: Record<string, string>;
  colorMap: Record<string, string>;
  isCompleted?: boolean;
  onToggle?: () => void;
}

export function ExternalCard({
  item,
  accent,
  bg,
  hoverBg,
  border,
  labelMap,
  colorMap,
  isCompleted,
  onToggle,
}: ExternalCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  const openLink = (url: string | undefined, e: React.MouseEvent) => {
    if (!url) return;
    e.stopPropagation();
    e.preventDefault();
    try {
      const w = window.open(url, "_blank", "noopener,noreferrer");
      if (w) {
        w.focus();
        return;
      }
    } catch (err) {}
    try {
      const a = document.createElement("a");
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    } catch (err) {}
    window.location.href = url;
  };

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "flex items-start gap-3 p-3 rounded-xl cursor-pointer border transition-all w-full min-w-0 select-none border-l-[3px]",
        isHovered ? "bg-opacity-7" : "bg-opacity-3",
        isCompleted && "opacity-60 grayscale-[0.5]"
      )}
      style={{
        backgroundColor: isHovered ? hoverBg : bg,
        borderColor: border,
        borderLeftColor: isCompleted ? "#00e589" : accent,
      }}
    >
      <div 
        onClick={(e) => {
          e.stopPropagation();
          onToggle?.();
        }}
        className={cn(
          "shrink-0 w-5 h-5 mt-0.5 rounded border-2 flex items-center justify-center transition-all",
          isCompleted 
            ? "bg-[#00e589] border-[#00e589] text-black" 
            : "bg-transparent border-white/20 hover:border-white/40"
        )}
      >
        {isCompleted && <span className="text-[10px] font-bold">✓</span>}
      </div>

      <div 
        className="flex-1 min-w-0 flex items-start gap-2.5"
        onClick={(e) => openLink(item.u, e)}
      >
        <span
          className="font-mono text-[8px] px-1.5 py-0.5 mt-0.5 rounded-sm border shrink-0 whitespace-nowrap font-bold"
          style={{
            color: colorMap[item.t] || "#4d9fff",
            backgroundColor: `${colorMap[item.t] || "#4d9fff"}22`,
            borderColor: `${colorMap[item.t] || "#4d9fff"}55`,
          }}
        >
          {labelMap[item.t] || item.t}
        </span>
        <div className="flex-1 min-w-0">
          <div className={cn(
            "text-xs font-bold text-[#dde3f0] overflow-hidden text-ellipsis whitespace-nowrap",
            isCompleted && "line-through opacity-50"
          )}>
            {item.n}
          </div>
          <div className="font-mono text-[9px] text-[#4d9fff] opacity-75 overflow-hidden text-ellipsis whitespace-nowrap">
            {item.u}
          </div>
        </div>
      </div>
      
      <div 
        onClick={(e) => openLink(item.u, e)}
        className="shrink-0 w-7 h-7 mt-0.5 rounded-lg bg-white/6 border border-white/12 flex items-center justify-center text-[#9aa5c4] text-sm hover:bg-white/10 transition-colors"
      >
        ↗
      </div>
    </div>
  );
}
