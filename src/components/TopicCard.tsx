import { Topic, SubTopic } from "../types/roadmap";
import { Badge } from "./Badge";
import { cn } from "../lib/utils";
import { Lock } from "lucide-react";

interface TopicCardProps {
  topic: Topic;
  isActive: boolean;
  onClick: () => void;
  progress: number;
  activeSubTopicId?: string | null;
  onSubTopicClick?: (subTitle: string, topicId?: string) => void;
  completedSubTopics?: Set<string>;
  getSubTopicProgress?: (topicId: string, sub: SubTopic) => number;
  isSubTopicUnlocked?: (topicId: string, subTitle: string) => boolean;
  searchQuery?: string;
}

const matchesSub = (sub: SubTopic, query: string) => {
  const q = query.toLowerCase().trim();
  if (!q) return true;
  return (
    sub.title.toLowerCase().includes(q) ||
    (sub.detail && sub.detail.toLowerCase().includes(q)) ||
    (sub.tags && sub.tags.some(t => t.toLowerCase().includes(q))) ||
    (sub.key && sub.key.some(k => k.toLowerCase().includes(q))) ||
    (sub.res && sub.res.some(r => r.n && r.n.toLowerCase().includes(q))) ||
    (sub.prac && sub.prac.some(p => p.n && p.n.toLowerCase().includes(q)))
  );
};

export function TopicCard({ 
  topic, 
  isActive, 
  onClick, 
  progress,
  activeSubTopicId,
  onSubTopicClick,
  completedSubTopics,
  getSubTopicProgress,
  isSubTopicUnlocked,
  searchQuery = ""
}: TopicCardProps) {
  const isSearching = searchQuery.trim().length > 0;
  const q = searchQuery.toLowerCase().trim();

  // Filter phases and subtopics when searching
  const displayedPhases = isSearching 
    ? topic.phases.map(phase => {
        const isPhaseMatch = phase.label.toLowerCase().includes(q);
        const matchingSubs = phase.subs.filter(sub => isPhaseMatch || matchesSub(sub, searchQuery));
        return {
          ...phase,
          subs: matchingSubs
        };
      }).filter(phase => phase.subs.length > 0)
    : topic.phases;

  const totalMatches = isSearching 
    ? displayedPhases.reduce((acc, p) => acc + p.subs.length, 0)
    : 0;

  const shouldShowSubs = (isActive || isSearching) && onSubTopicClick && displayedPhases.length > 0;
  return (
    <div className="flex flex-col gap-1 w-full min-w-0">
      {/* Topic Card Item */}
      <div
        onClick={onClick}
        className={cn(
          "group flex flex-col gap-2.5 p-3 rounded-xl cursor-pointer border transition-all w-full min-w-0 select-none relative overflow-hidden",
          isActive
            ? "bg-opacity-20 border-opacity-70 shadow-lg"
            : "bg-opacity-5 border-opacity-15 hover:bg-opacity-10 hover:border-opacity-30"
        )}
        style={{
          backgroundColor: `${topic.color}1a`,
          borderColor: isActive ? topic.color : `${topic.color}33`,
          boxShadow: isActive ? `0 0 16px ${topic.color}22` : "none",
        }}
      >
        <div className="flex items-center justify-between gap-2.5 relative z-10 w-full min-w-0">
          {/* Icon and Titles */}
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <span className="shrink-0 w-9 h-9 rounded-lg bg-white/6 border border-white/12 flex items-center justify-center text-lg shadow-inner group-hover:scale-105 transition-transform">
              {topic.icon}
            </span>
            <div className="flex flex-col min-w-0 flex-1">
              <div 
                className="text-xs sm:text-sm font-bold text-[#dde3f0] truncate tracking-tight" 
                title={topic.name}
              >
                {topic.name}
              </div>
              <div 
                className="font-mono text-[9px] sm:text-[10px] text-[#6b7899] truncate" 
                title={topic.desc}
              >
                {topic.desc}
              </div>
            </div>
          </div>

          {/* Level Badge, Progress & Search Match Indicator */}
          <div className="flex flex-col items-end gap-1 shrink-0">
            <div className="flex items-center gap-1.5">
              {isSearching && totalMatches > 0 && (
                <span className="text-[9px] font-mono font-bold text-[#4d9fff] bg-[#4d9fff22] border border-[#4d9fff44] px-1.5 py-0.2 rounded">
                  {totalMatches} found
                </span>
              )}
              <Badge
                className="shrink-0 text-[9px] px-1.5 py-0.5 whitespace-nowrap font-medium max-w-[90px] truncate"
                style={{
                  color: topic.color,
                  backgroundColor: `${topic.color}22`,
                  borderColor: `${topic.color}44`,
                }}
              >
                {topic.level}
              </Badge>
            </div>
            <span className="font-mono text-[9px] font-bold" style={{ color: topic.color }}>
              {progress}%
            </span>
          </div>
        </div>
        
        {/* Progress bar */}
        <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden relative z-10">
          <div 
            className="h-full transition-all duration-500 rounded-full"
            style={{ 
              width: `${progress}%`,
              backgroundColor: topic.color
            }}
          />
        </div>
      </div>

      {/* Subtopics List when Active or when Searching */}
      {shouldShowSubs && (
        <div className="flex flex-col gap-1 ml-3 mt-1 border-l-2 border-white/10 pl-3 py-1.5">
          {displayedPhases.map((phase, pIdx) => (
            <div key={pIdx} className="flex flex-col gap-1 mb-2.5 last:mb-0 w-full min-w-0">
              <div 
                className="text-[9px] font-mono font-bold text-[#6b7899] uppercase tracking-wider mb-1 truncate" 
                title={phase.label}
              >
                {phase.label}
              </div>
              {phase.subs.map((sub) => {
                const isSubActive = activeSubTopicId === sub.title && isActive;
                const isDone = completedSubTopics?.has(`${topic.id}:${sub.title}`);
                const subProgress = getSubTopicProgress ? getSubTopicProgress(topic.id, sub) : 0;
                const isUnlocked = isSubTopicUnlocked ? isSubTopicUnlocked(topic.id, sub.title) : true;
                const isDirectMatch = isSearching && (
                  sub.title.toLowerCase().includes(q) ||
                  (sub.detail && sub.detail.toLowerCase().includes(q)) ||
                  (sub.tags && sub.tags.some(t => t.toLowerCase().includes(q))) ||
                  (sub.key && sub.key.some(k => k.toLowerCase().includes(q)))
                );
                
                return (
                  <div
                    key={sub.title}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isUnlocked) {
                        onSubTopicClick(sub.title, topic.id);
                      }
                    }}
                    title={sub.title}
                    className={cn(
                      "flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-all group/sub relative w-full min-w-0",
                      !isUnlocked 
                        ? "opacity-40 cursor-not-allowed grayscale" 
                        : "cursor-pointer",
                      isSubActive 
                        ? "bg-[#4d9fff22] text-[#4d9fff] border border-[#4d9fff44] shadow-[0_0_10px_#4d9fff22]" 
                        : isDirectMatch
                          ? "bg-[#4d9fff12] text-white border border-[#4d9fff33] hover:bg-[#4d9fff22]"
                          : isDone
                            ? "text-[#00e589] hover:bg-[#00e58911]"
                            : "text-[#9aa5c4] hover:bg-white/5 hover:text-[#dde3f0]"
                    )}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <span className={cn(
                        "shrink-0 w-1.5 h-1.5 rounded-full transition-all relative",
                        isDone 
                          ? "bg-[#00e589] shadow-[0_0_8px_#00e589cc]" 
                          : isSubActive || isDirectMatch
                            ? "bg-[#4d9fff] shadow-[0_0_8px_#4d9fffcc]"
                            : subProgress > 0 
                              ? "bg-[#4d9fff] opacity-50" 
                              : "bg-white/20"
                      )} />
                      <span className="truncate flex-1 min-w-0">{sub.title}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {!isUnlocked ? (
                        <Lock className="w-3 h-3 text-[#6b7899]" />
                      ) : isDone ? (
                        <span className="text-[10px] leading-none">✅</span>
                      ) : subProgress > 0 ? (
                        <span className="text-[9px] font-mono text-[#4d9fff] font-bold">{subProgress}%</span>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
