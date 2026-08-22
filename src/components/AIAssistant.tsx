import { useState, useEffect } from "react";
import { Resource } from "../types/roadmap";
import { cn } from "../lib/utils";

interface AIAssistantProps {
  resource: Resource;
  accent: string;
  bg: string;
  border: string;
}

export function AIAssistant({ resource, accent, bg, border }: AIAssistantProps) {
  const [activeTab, setActiveTab] = useState<"scenario" | "analogy" | "code" | "tip">("scenario");
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    setActiveTab("scenario");
  }, [resource]);

  const tabs = [
    { id: "scenario", label: "Scenario", emoji: "🏢" },
    { id: "analogy", label: "Analogy", emoji: "💡" },
    { id: "code", label: "Code", emoji: "💻" },
    { id: "tip", label: "Pro Tip", emoji: "🔥" },
  ] as const;

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "flex flex-col gap-2.5 p-3 rounded-md border transition-all w-full min-w-0 select-none border-l-[3px]",
        isHovered ? "bg-opacity-10" : "bg-opacity-5"
      )}
      style={{
        backgroundColor: bg,
        borderColor: border,
        borderLeftColor: accent,
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="shrink-0 w-6.5 h-6.5 rounded-md bg-[#4d9fff] bg-opacity-20 border border-[#4d9fff] border-opacity-30 flex items-center justify-center text-[#4d9fff] text-xs font-bold">
            AI
          </span>
          <div className="text-xs font-bold text-[#dde3f0] overflow-hidden text-ellipsis whitespace-nowrap">
            {resource.n}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-md bg-white/4 border border-white/8">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex items-center justify-center gap-1.5 font-mono text-[9px] font-bold rounded-sm px-2 py-1.5 cursor-pointer border transition-all whitespace-nowrap",
              activeTab === tab.id
                ? "bg-white/10 border-white/20 text-[#dde3f0]"
                : "bg-transparent border-transparent text-[#6b7899] hover:text-[#9aa5c4]"
            )}
          >
            {tab.emoji} {tab.label}
          </button>
        ))}
      </div>

      <div className="p-3 rounded-md bg-black/20 border border-white/6 min-h-[100px] flex flex-col gap-2.5">
        <div className="text-[11px] leading-relaxed text-[#9aa5c4] whitespace-pre-wrap font-mono">
          {resource[activeTab]}
        </div>
      </div>
    </div>
  );
}
