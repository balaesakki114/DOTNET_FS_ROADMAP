import React, { useState, useEffect } from "react";
import { BookPage, SubTopic } from "../types/roadmap";
import { cn } from "../lib/utils";
import { 
  BookOpen, 
  ChevronLeft, 
  ChevronRight, 
  Bookmark, 
  CheckCircle2, 
  Sparkles, 
  Terminal, 
  Copy, 
  Check, 
  BookMarked,
  Flame,
  ArrowRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface TopicBookReaderProps {
  subTopic: SubTopic;
  accentColor?: string;
}

export const TopicBookReader: React.FC<TopicBookReaderProps> = ({ 
  subTopic, 
  accentColor = "#4d9fff" 
}) => {
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [isCopied, setIsCopied] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);

  // Construct pages: use explicit subTopic.bookPages if available, else generate 3 structured pages from subtopic metadata
  const pages: BookPage[] = subTopic.bookPages && subTopic.bookPages.length > 0 
    ? subTopic.bookPages 
    : [
        {
          pageNumber: 1,
          chapterTitle: `Chapter 1: Deep Dive into ${subTopic.title}`,
          subtitle: `Core Architecture & Fundamentals`,
          content: subTopic.detail,
          keyTakeaways: subTopic.key.map(k => `Master key concept: ${k}`),
          proTip: `Focus on how ${subTopic.title} fits into modern high-performance application architectures.`
        },
        {
          pageNumber: 2,
          chapterTitle: `Chapter 2: Essential Implementation Patterns`,
          subtitle: `Practices & Technical Requirements`,
          content: `In production software engineering, ${subTopic.title} plays a pivotal role in ensuring clean architecture, system scalability, and maintainable codebase structures.\n\nWhen implementing this pattern, always adhere to framework standards, clean code paradigms, and optimal resource management.`,
          codeSnippet: subTopic.res.find(r => r.code)?.code || `// Example Implementation Pattern for ${subTopic.title}\npublic class ${subTopic.title.replace(/[^a-zA-Z0-9]/g, "")}Handler\n{\n    public async Task ExecuteAsync()\n    {\n        // Standard pattern setup\n        await Task.CompletedTask;\n    }\n}`,
          keyTakeaways: subTopic.tags.map(t => `Topic Tag: ${t}`),
          proTip: `Always run automated unit tests and integration tests to validate implementation edge cases.`
        },
        {
          pageNumber: 3,
          chapterTitle: `Chapter 3: Real-World Scenarios & Production Best Practices`,
          subtitle: `Enterprise Guidelines & Key Summary`,
          content: `Deploying ${subTopic.title} at enterprise scale requires careful consideration of security, thread-safety, performance profiling, and continuous monitoring.\n\nReview the curated resources, practice sandboxes, and certification paths provided below to reinforce your hands-on mastery.`,
          keyTakeaways: [
            "Ensure full test coverage across edge cases",
            "Follow official runtime guidelines and style conventions",
            "Benchmark hot code paths for memory allocation efficiency"
          ],
          proTip: `Complete the practice exercises and quiz in this module to mark your mastery.`
        }
      ];

  // Reset to page 1 whenever active subtopic changes
  useEffect(() => {
    setCurrentPageIndex(0);
    setIsBookmarked(false);
  }, [subTopic.title]);

  const currentPage = pages[currentPageIndex] || pages[0];
  const totalPages = pages.length;

  const handleNext = () => {
    if (currentPageIndex < totalPages - 1) {
      setCurrentPageIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentPageIndex > 0) {
      setCurrentPageIndex(prev => prev - 1);
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Header bar */}
      <div className="flex items-center justify-between gap-3">
        <h4 className="text-xs font-mono font-bold text-[#6b7899] uppercase tracking-widest flex items-center gap-2">
          <BookOpen className="w-3.5 h-3.5 text-[#4d9fff]" /> Detailed Topic Reader (Book View)
        </h4>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[#4d9fff15] text-[#4d9fff] border border-[#4d9fff33] font-bold">
            Chapter {currentPageIndex + 1} of {totalPages}
          </span>
        </div>
      </div>

      {/* Book Frame / Reader Card */}
      <div 
        className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#121622] to-[#0d1018] border border-white/10 shadow-2xl flex flex-col min-h-[420px]"
        style={{
          boxShadow: `0 10px 40px -10px ${accentColor}15, 0 0 0 1px rgba(255,255,255,0.06)`
        }}
      >
        {/* Book Header Bar */}
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 bg-black/40 border-b border-white/8">
          <div className="flex items-center gap-2 min-w-0">
            <div 
              className="w-2 h-2 rounded-full animate-pulse shrink-0"
              style={{ backgroundColor: accentColor }}
            />
            <span className="text-xs font-black text-white tracking-wide truncate">
              {currentPage.chapterTitle}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setIsBookmarked(!isBookmarked)}
              className={cn(
                "flex items-center gap-1.5 text-[10px] font-mono px-2.5 py-1 rounded-lg border transition-all cursor-pointer",
                isBookmarked 
                  ? "bg-[#ffcc4d22] text-[#ffcc4d] border-[#ffcc4d44]" 
                  : "bg-white/5 text-[#6b7899] border-white/8 hover:text-white hover:bg-white/10"
              )}
            >
              {isBookmarked ? (
                <>
                  <BookMarked className="w-3 h-3 text-[#ffcc4d]" /> Bookmarked
                </>
              ) : (
                <>
                  <Bookmark className="w-3 h-3" /> Bookmark
                </>
              )}
            </button>
          </div>
        </div>

        {/* Book Spine Accent Line */}
        <div 
          className="h-1 w-full bg-gradient-to-r from-transparent via-[#4d9fff] to-transparent opacity-40"
          style={{
            backgroundImage: `linear-gradient(to right, transparent, ${accentColor}, transparent)`
          }}
        />

        {/* Page Content Body */}
        <div className="p-6 md:p-8 flex-1 flex flex-col justify-between relative min-h-[320px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPageIndex}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="flex flex-col gap-6"
            >
              {/* Chapter Subtitle & Number */}
              <div>
                {currentPage.subtitle && (
                  <span className="text-[10px] font-mono font-bold text-[#4d9fff] uppercase tracking-widest block mb-1">
                    {currentPage.subtitle}
                  </span>
                )}
                <h3 className="text-lg md:text-xl font-black text-white tracking-tight leading-snug">
                  {currentPage.chapterTitle}
                </h3>
              </div>

              {/* Text Paragraphs */}
              <div className="text-xs md:text-sm text-[#ccd6e8] leading-relaxed whitespace-pre-line font-sans space-y-3">
                {currentPage.content}
              </div>

              {/* Code Snippet Box (if available) */}
              {currentPage.codeSnippet && (
                <div className="flex flex-col gap-2 my-2">
                  <div className="flex items-center justify-between px-3 py-1.5 bg-[#090b10] border border-white/10 rounded-t-xl text-[10px] font-mono text-[#6b7899]">
                    <span className="flex items-center gap-1.5 text-white/70">
                      <Terminal className="w-3 h-3 text-[#4d9fff]" /> Code Example
                    </span>
                    <button
                      onClick={() => handleCopyCode(currentPage.codeSnippet!)}
                      className="flex items-center gap-1 text-[#4d9fff] hover:underline cursor-pointer"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3 h-3 text-[#00e589]" />
                          <span className="text-[#00e589]">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="p-4 bg-[#07090e] border border-t-0 border-white/10 rounded-b-xl overflow-x-auto text-[11px] font-mono text-[#4d9fff] leading-relaxed selection:bg-[#4d9fff33]">
                    <code>{currentPage.codeSnippet}</code>
                  </pre>
                </div>
              )}

              {/* Key Takeaways */}
              {currentPage.keyTakeaways && currentPage.keyTakeaways.length > 0 && (
                <div className="p-4 rounded-xl bg-white/3 border border-white/8 flex flex-col gap-2.5">
                  <span className="text-[10px] font-mono font-bold text-[#6b7899] uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 className="w-3 h-3 text-[#00e589]" /> Key Takeaways
                  </span>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-[#dde3f0]">
                    {currentPage.keyTakeaways.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-[#00e589] font-bold text-xs mt-0.5">✓</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Pro Tip Box */}
              {currentPage.proTip && (
                <div className="p-3.5 rounded-xl bg-[#ffcc4d10] border border-[#ffcc4d33] flex items-start gap-3">
                  <Flame className="w-4 h-4 text-[#ffcc4d] shrink-0 mt-0.5" />
                  <div className="flex flex-col gap-0.5 text-xs text-[#ffcc4d]">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider">PRO TIP</span>
                    <p className="text-[#dde3f0] text-xs leading-relaxed">{currentPage.proTip}</p>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Book Footer & Traversing Pagination Bar */}
        <div className="px-6 py-4 bg-black/50 border-t border-white/8 flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Previous Page Button */}
          <button
            onClick={handlePrev}
            disabled={currentPageIndex === 0}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer w-full sm:w-auto justify-center",
              currentPageIndex === 0
                ? "opacity-30 border-white/5 bg-white/2 text-[#6b7899] cursor-not-allowed"
                : "border-white/10 bg-white/5 text-white hover:bg-white/10 hover:border-white/20"
            )}
          >
            <ChevronLeft className="w-4 h-4" /> Previous Page
          </button>

          {/* Page Indicators / Page Jump Buttons */}
          <div className="flex items-center gap-1.5">
            {pages.map((p, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentPageIndex(idx)}
                className={cn(
                  "w-7 h-7 rounded-lg text-[11px] font-mono font-bold transition-all cursor-pointer flex items-center justify-center border",
                  currentPageIndex === idx
                    ? "bg-[#4d9fff] text-white border-[#4d9fff] shadow-[0_0_12px_#4d9fffaa]"
                    : "bg-white/5 text-[#6b7899] border-white/8 hover:bg-white/10 hover:text-white"
                )}
                title={`Go to Page ${idx + 1}`}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          {/* Next Page Button / Chapter Done */}
          <button
            onClick={handleNext}
            disabled={currentPageIndex === totalPages - 1}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer w-full sm:w-auto justify-center",
              currentPageIndex === totalPages - 1
                ? "opacity-40 border-[#00e589] bg-[#00e58915] text-[#00e589] cursor-default"
                : "border-[#4d9fff44] bg-[#4d9fff] text-white hover:bg-[#3d8fef] shadow-lg shadow-[#4d9fff22]"
            )}
          >
            {currentPageIndex === totalPages - 1 ? (
              <>
                Chapter Complete <CheckCircle2 className="w-4 h-4 text-[#00e589]" />
              </>
            ) : (
              <>
                Next Page <ChevronRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
