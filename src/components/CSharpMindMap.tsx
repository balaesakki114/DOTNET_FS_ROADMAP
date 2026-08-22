import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { Topic, SubTopic, Phase } from "../types/roadmap";
import { ROADMAP_DATA } from "../data/roadmapData";
import { 
  GitFork, 
  Search, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  ChevronRight, 
  ChevronDown, 
  CheckCircle2, 
  Lock, 
  Clock, 
  BookOpen, 
  HelpCircle, 
  Sparkles, 
  Layers, 
  Code2, 
  Maximize2, 
  Minimize2, 
  X, 
  Layout, 
  ArrowRight,
  ExternalLink,
  Zap,
  Folder,
  FolderOpen,
  Eye,
  Check,
  Compass,
  ChevronsUpDown,
  Filter,
  Plus,
  Minus
} from "lucide-react";
import { cn } from "../lib/utils";
import { Badge } from "./Badge";
import { motion, AnimatePresence } from "motion/react";

interface CSharpMindMapProps {
  topic?: Topic;
  topics?: Topic[];
  completedSubTopics: Set<string>;
  onSelectSubTopic: (topicIdOrSubTitle: string, subTitleOrOpenMode?: string | "grid" | "book" | "quiz", openMode?: "grid" | "book" | "quiz") => void;
  isSubTopicUnlocked?: (topicId: string, subTitle: string) => boolean;
  onClose?: () => void;
}

type ViewMode = "tree" | "columns" | "overview";
type LevelFilter = "all" | "Basic" | "Intermediate" | "Advanced";

export function CSharpMindMap({
  topic,
  topics = ROADMAP_DATA,
  completedSubTopics,
  onSelectSubTopic,
  isSubTopicUnlocked,
  onClose
}: CSharpMindMapProps) {
  // Use all topics from roadmap or fallback to single topic
  const allTopics = useMemo(() => {
    if (topics && topics.length > 0) return topics;
    if (topic) return [topic];
    return ROADMAP_DATA;
  }, [topics, topic]);

  // Active state & filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTopicId, setSelectedTopicId] = useState<string>("all");
  const [levelFilter, setLevelFilter] = useState<LevelFilter>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("tree");
  const [zoom, setZoom] = useState<number>(0.9);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Expansion state
  // Track expanded topics (topic.id)
  const [expandedTopics, setExpandedTopics] = useState<Set<string>>(() => {
    // Default expand C# or first 2 topics
    return new Set(["cs", "oops"]);
  });

  // Track expanded phases ("topicId:phaseIndex")
  const [expandedPhases, setExpandedPhases] = useState<Set<string>>(() => {
    return new Set(["cs:0", "cs:1", "oops:0"]);
  });

  // Selected subtopic for inspector drawer
  const [selectedNode, setSelectedNode] = useState<{
    topic: Topic;
    phase: Phase;
    phaseIndex: number;
    sub: SubTopic;
  } | null>(null);

  // Canvas pan / drag
  const containerRef = useRef<HTMLDivElement>(null);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Stats calculation
  const totalStats = useMemo(() => {
    let totalModules = 0;
    let completedModules = 0;
    let totalPhases = 0;

    allTopics.forEach(t => {
      totalPhases += t.phases.length;
      t.phases.forEach(p => {
        p.subs.forEach(s => {
          totalModules++;
          if (completedSubTopics.has(`${t.id}:${s.title}`)) {
            completedModules++;
          }
        });
      });
    });

    const percent = totalModules > 0 ? Math.round((completedModules / totalModules) * 100) : 0;
    return { totalModules, completedModules, totalPhases, percent };
  }, [allTopics, completedSubTopics]);

  // Topic color helpers
  const getTopicColor = (tId: string) => {
    const found = allTopics.find(t => t.id === tId);
    return found?.color || "#4d9fff";
  };

  // Helper to check unlock status
  const checkUnlocked = (tId: string, subTitle: string) => {
    if (isSubTopicUnlocked) {
      return isSubTopicUnlocked(tId, subTitle);
    }
    return true;
  };

  // Search filter helper
  const matchesSearch = useCallback((sub: SubTopic, phaseLabel: string, topicName: string) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      sub.title.toLowerCase().includes(q) ||
      (sub.detail && sub.detail.toLowerCase().includes(q)) ||
      phaseLabel.toLowerCase().includes(q) ||
      topicName.toLowerCase().includes(q) ||
      (sub.tags && sub.tags.some(t => t.toLowerCase().includes(q))) ||
      (sub.key && sub.key.some(k => k.toLowerCase().includes(q))) ||
      (sub.res && sub.res.some(r => r.n && r.n.toLowerCase().includes(q))) ||
      (sub.prac && sub.prac.some(p => p.n && p.n.toLowerCase().includes(q)))
    );
  }, [searchQuery]);

  // Level filter helper
  const matchesLevel = useCallback((sub: SubTopic) => {
    if (levelFilter === "all") return true;
    return sub.level === levelFilter;
  }, [levelFilter]);

  // Auto-expand nodes when searching
  useEffect(() => {
    if (searchQuery.trim().length > 0) {
      const newExpTopics = new Set<string>();
      const newExpPhases = new Set<string>();

      allTopics.forEach(t => {
        let hasTopicMatch = false;
        t.phases.forEach((p, pIdx) => {
          let hasPhaseMatch = false;
          p.subs.forEach(s => {
            if (matchesSearch(s, p.label, t.name) && matchesLevel(s)) {
              hasTopicMatch = true;
              hasPhaseMatch = true;
            }
          });
          if (hasPhaseMatch) {
            newExpPhases.add(`${t.id}:${pIdx}`);
          }
        });
        if (hasTopicMatch) {
          newExpTopics.add(t.id);
        }
      });

      setExpandedTopics(newExpTopics);
      setExpandedPhases(newExpPhases);
    }
  }, [searchQuery, allTopics, matchesSearch, matchesLevel]);

  // Toggle Topic Expand
  const toggleTopic = (tId: string) => {
    setExpandedTopics(prev => {
      const next = new Set(prev);
      if (next.has(tId)) {
        next.delete(tId);
      } else {
        next.add(tId);
      }
      return next;
    });
  };

  // Toggle Phase Expand
  const togglePhase = (tId: string, pIdx: number) => {
    const key = `${tId}:${pIdx}`;
    setExpandedPhases(prev => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  // Expand All
  const handleExpandAll = () => {
    const allT = new Set(allTopics.map(t => t.id));
    const allP = new Set<string>();
    allTopics.forEach(t => {
      t.phases.forEach((_, pIdx) => {
        allP.add(`${t.id}:${pIdx}`);
      });
    });
    setExpandedTopics(allT);
    setExpandedPhases(allP);
  };

  // Collapse All
  const handleCollapseAll = () => {
    setExpandedTopics(new Set());
    setExpandedPhases(new Set());
  };

  // Reset View / Center
  const handleResetView = () => {
    setZoom(0.9);
    setPan({ x: 0, y: 0 });
  };

  // Pan event handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("button") || (e.target as HTMLElement).closest("input")) {
      return;
    }
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStartRef.current.x,
      y: e.clientY - dragStartRef.current.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Zoom handlers
  const handleZoomIn = () => setZoom(z => Math.min(1.8, +(z + 0.15).toFixed(2)));
  const handleZoomOut = () => setZoom(z => Math.max(0.4, +(z - 0.15).toFixed(2)));

  // Navigation dispatch
  const navigateToSubTopic = (topicId: string, subTitle: string, mode?: "grid" | "book" | "quiz") => {
    // Check if onSelectSubTopic accepts (topicId, subTitle, mode) or (subTitle, mode)
    if (onSelectSubTopic.length >= 2) {
      onSelectSubTopic(topicId, subTitle, mode);
    } else {
      onSelectSubTopic(subTitle, mode);
    }
  };

  // Filtered topics according to selectedTopicId, search query, and level filter
  const visibleTopics = useMemo(() => {
    let topics = selectedTopicId === "all" ? allTopics : allTopics.filter(t => t.id === selectedTopicId);
    
    if (searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase().trim();
      topics = topics.filter(t => {
        const topicMatches = t.name.toLowerCase().includes(q) || t.desc.toLowerCase().includes(q);
        const subMatches = t.phases.some(p =>
          p.label.toLowerCase().includes(q) ||
          p.subs.some(s => matchesSearch(s, p.label, t.name) && matchesLevel(s))
        );
        return topicMatches || subMatches;
      });
    } else if (levelFilter !== "all") {
      topics = topics.filter(t => 
        t.phases.some(p => p.subs.some(s => matchesLevel(s)))
      );
    }
    
    return topics;
  }, [allTopics, selectedTopicId, searchQuery, levelFilter, matchesSearch, matchesLevel]);

  return (
    <div 
      ref={containerRef}
      className={cn(
        "relative flex flex-col w-full h-full bg-[#08090d] text-white select-none overflow-hidden font-sans",
        isFullscreen ? "fixed inset-0 z-[100]" : "flex-1"
      )}
    >
      {/* 1. TOP HEADER & TOOLBAR */}
      <header className="flex-shrink-0 z-30 bg-[#0d0f17]/95 border-b border-white/10 px-3 md:px-4 py-2.5 backdrop-blur-md flex flex-wrap items-center justify-between gap-2.5">
        {/* Left: Branding & Root Title */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 md:w-9 md:h-9 rounded-xl bg-gradient-to-br from-[#4d9fff] via-[#a855f7] to-[#00e589] flex items-center justify-center shadow-lg shadow-[#4d9fff25] border border-white/20 shrink-0">
            <GitFork className="w-4 h-4 md:w-5 md:h-5 text-white transform -rotate-90" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-xs md:text-base font-black tracking-tight text-white flex items-center gap-1.5">
                .NET Mind Map
              </h1>
              <span className="text-[9px] md:text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-[#00e58915] text-[#00e589] border border-[#00e58930] font-semibold">
                Tree
              </span>
            </div>
            <p className="text-[10px] md:text-[11px] text-[#8e9bb3] flex items-center gap-1.5">
              <span>{allTopics.length} Domains</span>
              <span>•</span>
              <span>{totalStats.totalModules} Topics ({totalStats.percent}%)</span>
            </p>
          </div>
        </div>

        {/* Center: Search & Quick Filters */}
        <div className="flex items-center gap-2 flex-1 max-w-md min-w-[140px] order-3 sm:order-2 w-full sm:w-auto">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#6b7899]" />
            <input
              type="text"
              placeholder="Search topics (e.g. LINQ, Span, Docker)..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-8 py-1.5 bg-white/5 border border-white/10 rounded-lg text-xs text-white placeholder:text-[#6b7899] focus:outline-none focus:border-[#4d9fff] transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6b7899] hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Right: View Controls, Zoom & Actions */}
        <div className="flex items-center gap-1.5 md:gap-2 order-2 sm:order-3 ml-auto">
          {/* Domain Quick Select */}
          <select
            value={selectedTopicId}
            onChange={e => setSelectedTopicId(e.target.value)}
            className="bg-white/5 border border-white/10 text-white text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:border-[#4d9fff] max-w-[120px] sm:max-w-[180px] truncate"
          >
            <option value="all" className="bg-[#0f111a]">All Domains</option>
            {allTopics.map(t => (
              <option key={t.id} value={t.id} className="bg-[#0f111a]">
                {t.icon} {t.name.replace(/^\d+\.\s*/, "")}
              </option>
            ))}
          </select>

          {/* Level Filter */}
          <div className="hidden xl:flex items-center bg-white/5 p-0.5 rounded-lg border border-white/10 text-xs">
            {(["all", "Basic", "Intermediate", "Advanced"] as const).map(lvl => (
              <button
                key={lvl}
                onClick={() => setLevelFilter(lvl)}
                className={cn(
                  "px-2 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer",
                  levelFilter === lvl 
                    ? "bg-[#4d9fff] text-white shadow-sm" 
                    : "text-[#8e9bb3] hover:text-white"
                )}
              >
                {lvl === "all" ? "All Levels" : lvl}
              </button>
            ))}
          </div>

          {/* Expand / Collapse All */}
          <div className="hidden sm:flex items-center gap-1 border-l border-white/10 pl-2">
            <button
              onClick={handleExpandAll}
              title="Expand All Branches"
              className="px-2 py-1.5 bg-white/5 hover:bg-white/10 text-white text-[11px] rounded-lg border border-white/10 flex items-center gap-1 cursor-pointer transition-colors"
            >
              <FolderOpen className="w-3 h-3 text-[#00e589]" />
              <span className="hidden md:inline">Expand</span>
            </button>
            <button
              onClick={handleCollapseAll}
              title="Collapse All Branches"
              className="px-2 py-1.5 bg-white/5 hover:bg-white/10 text-white text-[11px] rounded-lg border border-white/10 flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Folder className="w-3 h-3 text-[#ffcc4d]" />
              <span className="hidden md:inline">Collapse</span>
            </button>
          </div>

          {/* Header Zoom Controls (Desktop) */}
          <div className="hidden sm:flex items-center bg-white/5 rounded-lg border border-white/10 p-0.5">
            <button
              onClick={handleZoomOut}
              title="Zoom Out (-)"
              className="p-1.5 text-[#8e9bb3] hover:text-white hover:bg-white/10 rounded cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] font-mono px-1.5 text-[#8e9bb3] min-w-[34px] text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={handleZoomIn}
              title="Zoom In (+)"
              className="p-1.5 text-[#8e9bb3] hover:text-white hover:bg-white/10 rounded cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleResetView}
              title="Reset View"
              className="p-1.5 text-[#8e9bb3] hover:text-white hover:bg-white/10 rounded cursor-pointer ml-0.5 border-l border-white/10"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>

          {/* Fullscreen / Close */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
              className="p-1.5 text-[#8e9bb3] hover:text-white hover:bg-white/10 rounded-lg border border-white/10 cursor-pointer"
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
            {onClose && (
              <button
                onClick={onClose}
                title="Back to Roadmap"
                className="p-1.5 bg-white/5 hover:bg-red-500/20 text-[#8e9bb3] hover:text-red-400 rounded-lg border border-white/10 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* 2. MAIN INTERACTIVE CANVAS */}
      <div 
        className={cn(
          "flex-1 relative overflow-hidden cursor-grab active:cursor-grabbing select-none",
          isDragging && "cursor-grabbing"
        )}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* Background Grid Pattern */}
        <div 
          className="absolute inset-0 pointer-events-none opacity-20"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.15) 1px, transparent 0)`,
            backgroundSize: `${32 * zoom}px ${32 * zoom}px`,
            backgroundPosition: `${pan.x}px ${pan.y}px`
          }}
        />

        {/* Top-to-Bottom Tree View Container */}
        <div
          className="absolute inset-0 flex flex-col items-center p-8 transition-transform duration-75 origin-top"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          }}
        >
          {/* ======================================================== */}
          {/* LEVEL 0: ROOT NODE (.NET ECOSYSTEM)                     */}
          {/* ======================================================== */}
          <div className="flex flex-col items-center relative z-20">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="group relative cursor-pointer"
              onClick={handleExpandAll}
            >
              {/* Glow backdrop */}
              <div className="absolute -inset-1.5 bg-gradient-to-r from-[#4d9fff] via-[#a855f7] to-[#00e589] rounded-2xl blur-md opacity-40 group-hover:opacity-75 transition-opacity" />
              
              <div className="relative px-6 py-3.5 bg-[#0f121d] border-2 border-[#4d9fff] rounded-2xl shadow-2xl flex items-center gap-4 min-w-[280px]">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#4d9fff] to-[#6366f1] flex items-center justify-center shadow-inner border border-white/20 text-2xl font-black">
                  ⚡
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold tracking-wider text-[#00e589] uppercase">
                      Platform Root
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-white/10 text-white">
                      .NET 9
                    </span>
                  </div>
                  <h2 className="text-base font-black text-white tracking-tight">
                    .NET Ecosystem
                  </h2>
                  <p className="text-[11px] text-[#8e9bb3] flex items-center gap-1.5 mt-0.5">
                    <span>{allTopics.length} Main Tracks</span>
                    <span>•</span>
                    <span>{totalStats.totalModules} Topics</span>
                  </p>
                </div>

                <div className="ml-auto pl-3 border-l border-white/10 flex flex-col items-end">
                  <span className="text-xs font-mono font-bold text-[#00e589]">
                    {totalStats.percent}%
                  </span>
                  <span className="text-[9px] text-[#6b7899]">Mastery</span>
                </div>
              </div>
            </motion.div>

            {/* Root Vertical Trunk Downward */}
            <div className="w-0.5 h-12 bg-gradient-to-b from-[#4d9fff] to-[#6b7899]/60 relative">
              <div className="w-2 h-2 rounded-full bg-[#4d9fff] absolute -bottom-1 -left-[3px] ring-4 ring-[#4d9fff25]" />
            </div>
          </div>

          {/* ======================================================== */}
          {/* LEVEL 1: MAIN TOPIC NODES (C#, OOP, DSA, ASP.NET, etc.)   */}
          {/* ======================================================== */}
          <div className="relative z-10 flex items-start justify-center gap-8 md:gap-12 pt-2">
            {visibleTopics.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-center bg-[#0d101a] border border-white/10 rounded-2xl max-w-md mx-auto shadow-2xl">
                <Search className="w-8 h-8 text-[#6b7899] mb-3" />
                <h4 className="text-sm font-bold text-white mb-1">No topics or subtopics found</h4>
                <p className="text-xs text-[#8e9bb3] mb-4">
                  No matches found for <span className="text-[#4d9fff] font-mono">"{searchQuery}"</span>
                </p>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedTopicId("all");
                    setLevelFilter("all");
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#4d9fff] hover:bg-[#3d8fee] text-white text-xs font-semibold cursor-pointer transition-colors"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              visibleTopics.map((t, tIdx) => {
              const isTopicExpanded = expandedTopics.has(t.id);
              const totalSubsInTopic = t.phases.reduce((acc, p) => acc + p.subs.length, 0);
              const completedInTopic = t.phases.reduce((acc, p) => {
                return acc + p.subs.filter(s => completedSubTopics.has(`${t.id}:${s.title}`)).length;
              }, 0);
              const topicPercent = totalSubsInTopic > 0 ? Math.round((completedInTopic / totalSubsInTopic) * 100) : 0;
              const topicColor = t.color || "#4d9fff";

              return (
                <div key={t.id} className="flex flex-col items-center min-w-[280px] max-w-[340px]">
                  {/* Topic Card (STRICT SINGLE LINE HEADING) */}
                  <div
                    onClick={() => toggleTopic(t.id)}
                    className={cn(
                      "group relative w-full px-4 py-2.5 rounded-xl border transition-all duration-200 cursor-pointer shadow-lg flex items-center justify-between gap-3",
                      isTopicExpanded 
                        ? "bg-[#121624] border-white/30 ring-2 ring-white/10" 
                        : "bg-[#0d101a] border-white/10 hover:border-white/20 hover:bg-[#121624]"
                    )}
                    style={{
                      borderLeftColor: topicColor,
                      borderLeftWidth: "4px"
                    }}
                  >
                    {/* Left Icon & Single-line Title */}
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <span className="text-lg flex-shrink-0">{t.icon}</span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          {/* ONLY ONE LINE HEADING */}
                          <h3 className="text-xs font-bold text-white truncate whitespace-nowrap tracking-tight">
                            {t.name.replace(/^\d+\.\s*/, "")}
                          </h3>
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] text-[#8e9bb3] whitespace-nowrap">
                            {t.phases.length} Phases • {totalSubsInTopic} Topics
                          </span>
                          {topicPercent > 0 && (
                            <span className="text-[9px] font-mono text-[#00e589] bg-[#00e58915] px-1 rounded">
                              {topicPercent}%
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right Expand / Collapse Button */}
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <div 
                        className={cn(
                          "w-6 h-6 rounded-lg bg-white/5 group-hover:bg-white/10 flex items-center justify-center text-[#8e9bb3] group-hover:text-white transition-transform duration-200",
                          isTopicExpanded && "bg-white/10 text-white"
                        )}
                      >
                        {isTopicExpanded ? (
                          <ChevronDown className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5" />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* ======================================================== */}
                  {/* LEVEL 2: PHASES (WHEN TOPIC IS CLICKED / EXPANDED)       */}
                  {/* ======================================================== */}
                  <AnimatePresence>
                    {isTopicExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="flex flex-col items-center w-full relative pt-4"
                      >
                        {/* Connecting line down from Topic to Phases */}
                        <div className="w-0.5 h-4 bg-white/20 absolute top-0 left-1/2 -translate-x-1/2" />

                        <div className="flex flex-col items-center gap-5 w-full">
                          {t.phases.map((phase, pIdx) => {
                            const phaseKey = `${t.id}:${pIdx}`;
                            const isPhaseExpanded = expandedPhases.has(phaseKey);
                            const phaseMatchingSubs = phase.subs.filter(s => 
                              matchesSearch(s, phase.label, t.name) && matchesLevel(s)
                            );
                            const phaseCompleted = phase.subs.filter(s => 
                              completedSubTopics.has(`${t.id}:${s.title}`)
                            ).length;

                            return (
                              <div key={phaseKey} className="flex flex-col items-center w-full relative">
                                {/* Vertical connector */}
                                {pIdx > 0 && (
                                  <div className="w-0.5 h-4 bg-white/15 -mt-4 mb-0" />
                                )}

                                {/* PHASE CARD (STRICT SINGLE LINE HEADING) */}
                                <div
                                  onClick={() => togglePhase(t.id, pIdx)}
                                  className={cn(
                                    "w-full px-3 py-2 rounded-lg border transition-all cursor-pointer flex items-center justify-between gap-2 shadow-md",
                                    isPhaseExpanded 
                                      ? "bg-[#151928] border-white/25 text-white" 
                                      : "bg-[#0e111a] border-white/10 hover:border-white/20 text-[#c5cee0]"
                                  )}
                                >
                                  <div className="flex items-center gap-2 min-w-0 flex-1">
                                    <span 
                                      className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border"
                                      style={{
                                        borderColor: `${topicColor}55`,
                                        color: topicColor,
                                        backgroundColor: `${topicColor}15`
                                      }}
                                    >
                                      P{pIdx + 1}
                                    </span>
                                    {/* STRICT ONE LINE HEADING */}
                                    <span className="text-xs font-semibold truncate whitespace-nowrap text-white">
                                      {phase.label.replace(/^Phase\s*\d+\s*[-—:]\s*/i, "")}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-1.5 flex-shrink-0">
                                    <span className="text-[10px] font-mono text-[#8e9bb3] bg-white/5 px-1.5 py-0.5 rounded">
                                      {phaseCompleted}/{phase.subs.length}
                                    </span>
                                    <div className="text-[#8e9bb3]">
                                      {isPhaseExpanded ? (
                                        <ChevronDown className="w-3 h-3 text-white" />
                                      ) : (
                                        <ChevronRight className="w-3 h-3" />
                                      )}
                                    </div>
                                  </div>
                                </div>

                                {/* ======================================================== */}
                                {/* LEVEL 3: TOPIC NAMES (WHEN PHASE IS CLICKED / EXPANDED)  */}
                                {/* STRICT ONE LINE HEADING INSIDE CARD                      */}
                                {/* ======================================================== */}
                                <AnimatePresence>
                                  {isPhaseExpanded && (
                                    <motion.div
                                      initial={{ opacity: 0, height: 0 }}
                                      animate={{ opacity: 1, height: "auto" }}
                                      exit={{ opacity: 0, height: 0 }}
                                      transition={{ duration: 0.2 }}
                                      className="flex flex-col gap-1.5 w-full pl-3 pr-1 pt-2 relative border-l-2 border-dashed border-white/15 ml-3 my-1"
                                    >
                                      {phaseMatchingSubs.map((sub) => {
                                        const isCompleted = completedSubTopics.has(`${t.id}:${sub.title}`);
                                        const isUnlocked = checkUnlocked(t.id, sub.title);
                                        const isSelected = selectedNode?.sub.title === sub.title && selectedNode?.topic.id === t.id;

                                        return (
                                          <div
                                            key={sub.title}
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              setSelectedNode({
                                                topic: t,
                                                phase,
                                                phaseIndex: pIdx,
                                                sub
                                              });
                                            }}
                                            onDoubleClick={(e) => {
                                              e.stopPropagation();
                                              navigateToSubTopic(t.id, sub.title, "grid");
                                            }}
                                            className={cn(
                                              "group relative w-full px-2.5 py-1.5 rounded-lg border transition-all cursor-pointer flex items-center justify-between gap-2 shadow-sm text-left",
                                              isSelected
                                                ? "bg-[#1c2338] border-[#4d9fff] ring-1 ring-[#4d9fff]/50 shadow-md"
                                                : isCompleted
                                                ? "bg-[#0b1612] border-[#00e589]/30 hover:border-[#00e589]"
                                                : "bg-[#0b0d14] border-white/8 hover:border-white/20 hover:bg-[#121622]"
                                            )}
                                          >
                                            {/* Status indicator */}
                                            <div className="flex items-center gap-2 min-w-0 flex-1">
                                              {isCompleted ? (
                                                <CheckCircle2 className="w-3.5 h-3.5 text-[#00e589] flex-shrink-0" />
                                              ) : !isUnlocked ? (
                                                <Lock className="w-3 h-3 text-[#ffcc4d] flex-shrink-0" />
                                              ) : (
                                                <div 
                                                  className={cn(
                                                    "w-2 h-2 rounded-full flex-shrink-0",
                                                    sub.level === "Basic" && "bg-[#00e589]",
                                                    sub.level === "Intermediate" && "bg-[#4d9fff]",
                                                    sub.level === "Advanced" && "bg-[#f43f5e]"
                                                  )} 
                                                />
                                              )}

                                              {/* STRICT REQUIREMENT: ONLY ONE LINE HEADING */}
                                              <span 
                                                className={cn(
                                                  "text-xs font-medium truncate whitespace-nowrap flex-1",
                                                  isCompleted ? "text-[#a7f3d0]" : "text-[#e2e8f0]",
                                                  isSelected && "text-white font-semibold"
                                                )}
                                                title={sub.title}
                                              >
                                                {sub.title}
                                              </span>
                                            </div>

                                            {/* Right Mini Level Badge & Quick Actions */}
                                            <div className="flex items-center gap-1 flex-shrink-0">
                                              <span 
                                                className={cn(
                                                  "text-[9px] font-mono px-1 py-0.2 rounded font-medium",
                                                  sub.level === "Basic" && "bg-[#00e58910] text-[#00e589]",
                                                  sub.level === "Intermediate" && "bg-[#4d9fff10] text-[#4d9fff]",
                                                  sub.level === "Advanced" && "bg-[#f43f5e10] text-[#f43f5e]"
                                                )}
                                              >
                                                {sub.level.substring(0, 3)}
                                              </span>

                                              {/* Hover Direct Open Icon */}
                                              <button
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  navigateToSubTopic(t.id, sub.title, "grid");
                                                }}
                                                title="Open in Roadmap"
                                                className="opacity-0 group-hover:opacity-100 p-0.5 hover:text-[#4d9fff] text-[#8e9bb3] transition-opacity cursor-pointer"
                                              >
                                                <ExternalLink className="w-3 h-3" />
                                              </button>
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }))}
          </div>
        </div>

        {/* Quick Canvas Navigation Instructions (Floating Bottom-Left) */}
        <div className="absolute bottom-4 left-4 z-20 bg-[#0d101a]/90 border border-white/10 backdrop-blur-md px-3 py-2 rounded-xl text-[11px] text-[#8e9bb3] flex items-center gap-3 pointer-events-none hidden md:flex shadow-lg">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#00e589]" /> Drag to Pan
          </span>
          <span>•</span>
          <span>Scroll / +/- to Zoom</span>
          <span>•</span>
          <span>Click Node to Inspect</span>
        </div>

        {/* Floating Zoom & Canvas View Controls HUD (Always Visible & Consistent on Mobile & Desktop) */}
        <div className="absolute bottom-4 right-4 z-30 flex items-center gap-1.5 bg-[#0d101a]/95 border border-white/15 backdrop-blur-xl p-1.5 rounded-2xl shadow-2xl shadow-black/80">
          {/* Zoom Out Button (-) */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleZoomOut();
            }}
            title="Zoom Out (-)"
            aria-label="Zoom Out"
            className="w-9 h-9 sm:w-8 sm:h-8 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/15 active:scale-95 text-[#8e9bb3] hover:text-white transition-all cursor-pointer border border-white/10"
          >
            <Minus className="w-4 h-4" />
          </button>

          {/* Zoom Percentage */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setZoom(1);
            }}
            title="Reset Zoom to 100%"
            className="px-2 py-1 min-w-[42px] text-center font-mono text-xs font-bold text-white hover:text-[#4d9fff] transition-colors cursor-pointer"
          >
            {Math.round(zoom * 100)}%
          </button>

          {/* Zoom In Button (+) */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleZoomIn();
            }}
            title="Zoom In (+)"
            aria-label="Zoom In"
            className="w-9 h-9 sm:w-8 sm:h-8 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/15 active:scale-95 text-[#8e9bb3] hover:text-white transition-all cursor-pointer border border-white/10"
          >
            <Plus className="w-4 h-4" />
          </button>

          <div className="w-px h-5 bg-white/10 mx-0.5" />

          {/* Reset / Recenter View Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleResetView();
            }}
            title="Recenter Mind Map"
            aria-label="Recenter Mind Map"
            className="w-9 h-9 sm:w-8 sm:h-8 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/15 active:scale-95 text-[#8e9bb3] hover:text-white transition-all cursor-pointer border border-white/10"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {/* Mobile Quick Expand/Collapse Toggle */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (expandedTopics.size > 0) {
                handleCollapseAll();
              } else {
                handleExpandAll();
              }
            }}
            title={expandedTopics.size > 0 ? "Collapse All Nodes" : "Expand All Nodes"}
            className="sm:hidden w-9 h-9 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/15 active:scale-95 text-[#8e9bb3] hover:text-white transition-all cursor-pointer border border-white/10"
          >
            {expandedTopics.size > 0 ? (
              <Folder className="w-3.5 h-3.5 text-[#ffcc4d]" />
            ) : (
              <FolderOpen className="w-3.5 h-3.5 text-[#00e589]" />
            )}
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 3. SIDE INSPECTOR DRAWER (WHEN A SUBTOPIC IS CLICKED)   */}
      {/* ======================================================== */}
      <AnimatePresence>
        {selectedNode && (
          <motion.aside
            initial={{ x: 380, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 380, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="absolute top-0 right-0 bottom-0 w-full sm:w-[380px] md:w-[420px] bg-[#0d101a]/98 border-l border-white/10 z-40 backdrop-blur-xl flex flex-col shadow-2xl overflow-hidden"
          >
            {/* Drawer Header */}
            <div className="p-4 border-b border-white/10 flex items-start justify-between gap-3 bg-white/2">
              <div className="flex flex-col gap-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span 
                    className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border"
                    style={{
                      borderColor: `${selectedNode.topic.color}55`,
                      color: selectedNode.topic.color,
                      backgroundColor: `${selectedNode.topic.color}15`
                    }}
                  >
                    {selectedNode.topic.name.replace(/^\d+\.\s*/, "")}
                  </span>
                  <span className="text-[10px] font-mono text-[#8e9bb3] bg-white/5 px-2 py-0.5 rounded-full">
                    Phase {selectedNode.phaseIndex + 1}
                  </span>
                  <span 
                    className={cn(
                      "text-[10px] font-mono px-2 py-0.5 rounded-full font-bold",
                      selectedNode.sub.level === "Basic" && "bg-[#00e58915] text-[#00e589] border border-[#00e58930]",
                      selectedNode.sub.level === "Intermediate" && "bg-[#4d9fff15] text-[#4d9fff] border border-[#4d9fff30]",
                      selectedNode.sub.level === "Advanced" && "bg-[#f43f5e15] text-[#f43f5e] border border-[#f43f5e30]"
                    )}
                  >
                    {selectedNode.sub.level}
                  </span>
                </div>
                <h3 className="text-base font-bold text-white mt-1 leading-snug">
                  {selectedNode.sub.title}
                </h3>
              </div>

              <button
                onClick={() => setSelectedNode(null)}
                className="p-1.5 text-[#8e9bb3] hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
              {/* Summary Description */}
              <div className="p-3.5 bg-white/5 rounded-xl border border-white/5">
                <h4 className="text-[11px] font-mono font-bold text-[#8e9bb3] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#4d9fff]" /> Overview
                </h4>
                <p className="text-xs text-[#c5cee0] leading-relaxed">
                  {selectedNode.sub.detail}
                </p>
              </div>

              {/* Key Concepts Chips */}
              {selectedNode.sub.key && selectedNode.sub.key.length > 0 && (
                <div>
                  <h4 className="text-[11px] font-mono font-bold text-[#8e9bb3] uppercase tracking-wider mb-2">
                    Key Concepts
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedNode.sub.key.map((k, i) => (
                      <span
                        key={i}
                        className="text-[11px] px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-white font-medium"
                      >
                        {k}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Book Chapters Preview */}
              {selectedNode.sub.bookPages && selectedNode.sub.bookPages.length > 0 && (
                <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-[11px] font-mono font-bold text-[#8e9bb3] uppercase tracking-wider flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-[#00e589]" /> 
                      Book Chapters ({selectedNode.sub.bookPages.length})
                    </h4>
                  </div>
                  <div className="space-y-1.5">
                    {selectedNode.sub.bookPages.map(page => (
                      <div 
                        key={page.pageNumber}
                        className="text-xs text-[#8e9bb3] p-2 rounded-lg bg-black/20 border border-white/5 flex items-center justify-between"
                      >
                        <span className="truncate pr-2 font-medium text-white">
                          {page.chapterTitle}
                        </span>
                        <span className="text-[10px] font-mono text-[#00e589] flex-shrink-0">
                          Ch {page.pageNumber}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Quiz Preview */}
              {selectedNode.sub.quiz && selectedNode.sub.quiz.questions.length > 0 && (
                <div className="p-3 bg-white/5 rounded-xl border border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[#a855f7]/20 border border-[#a855f7]/40 flex items-center justify-center text-[#a855f7]">
                      <HelpCircle className="w-4 h-4" />
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-white">Interactive Quiz Available</h5>
                      <p className="text-[10px] text-[#8e9bb3]">
                        {selectedNode.sub.quiz.questions.length} Knowledge Checks
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => navigateToSubTopic(selectedNode.topic.id, selectedNode.sub.title, "quiz")}
                    className="px-3 py-1.5 bg-[#a855f7] hover:bg-[#9333ea] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    Take Quiz
                  </button>
                </div>
              )}
            </div>

            {/* Drawer Footer Actions */}
            <div className="p-4 border-t border-white/10 bg-white/2 flex flex-col gap-2">
              <button
                onClick={() => navigateToSubTopic(selectedNode.topic.id, selectedNode.sub.title, "grid")}
                className="w-full py-2.5 px-4 bg-gradient-to-r from-[#4d9fff] to-[#00e589] hover:opacity-95 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#4d9fff25] cursor-pointer"
              >
                <span>Open in Full Roadmap</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {selectedNode.sub.bookPages && selectedNode.sub.bookPages.length > 0 && (
                <button
                  onClick={() => navigateToSubTopic(selectedNode.topic.id, selectedNode.sub.title, "book")}
                  className="w-full py-2 px-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#00e589]" />
                  <span>Read Book Reader</span>
                </button>
              )}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
