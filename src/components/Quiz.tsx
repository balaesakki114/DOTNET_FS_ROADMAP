import { useState, useEffect } from "react";
import { QuizData, QuizQuestion } from "../types/roadmap";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle2, XCircle, ChevronRight, RotateCcw, Trophy, AlertCircle } from "lucide-react";
import { cn } from "../lib/utils";

interface QuizProps {
  quiz: QuizData;
  onComplete: (score: number) => void;
  onProgress?: (questionIndex: number, score: number) => void;
  initialQuestionIndex?: number;
  initialScore?: number;
  topicId: string;
  subTopicTitle: string;
}

export function Quiz({ 
  quiz, 
  onComplete, 
  onProgress,
  initialQuestionIndex = 0,
  initialScore = 0,
  topicId, 
  subTopicTitle 
}: QuizProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(initialQuestionIndex);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(initialScore);
  const [isFinished, setIsFinished] = useState(false);

  // Sync with props if they change (e.g. from Firestore)
  useEffect(() => {
    setCurrentQuestionIndex(initialQuestionIndex);
  }, [initialQuestionIndex]);

  useEffect(() => {
    setScore(initialScore);
  }, [initialScore]);

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const totalQuestions = quiz.questions.length;

  const handleAnswerSelect = (index: number) => {
    if (isAnswered) return;
    setSelectedAnswer(index);
  };

  const handleConfirm = () => {
    if (selectedAnswer === null) return;
    
    const isCorrect = selectedAnswer === currentQuestion.correctAnswer;
    const nextScore = isCorrect ? score + 1 : score;
    
    if (isCorrect) {
      setScore(nextScore);
    }
    setIsAnswered(true);
    
    // Report progress after answering
    if (onProgress) {
      onProgress(currentQuestionIndex, nextScore);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      const nextIndex = currentQuestionIndex + 1;
      setCurrentQuestionIndex(nextIndex);
      setSelectedAnswer(null);
      setIsAnswered(false);
      
      // Report progress when moving to next question
      if (onProgress) {
        onProgress(nextIndex, score);
      }
    } else {
      setIsFinished(true);
      const finalScorePercent = Math.round((score / totalQuestions) * 100);
      onComplete(finalScorePercent);
    }
  };

  const resetQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setScore(0);
    setIsFinished(false);
    if (onProgress) {
      onProgress(0, 0);
    }
  };

  const passingScore = 50;
  const finalPercent = Math.round((score / totalQuestions) * 100);
  const isPassed = finalPercent >= passingScore;

  if (isFinished) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center p-8 bg-white/5 border border-white/10 rounded-2xl text-center gap-6"
      >
        <div className={cn(
          "w-20 h-20 rounded-full flex items-center justify-center text-4xl shadow-2xl",
          isPassed ? "bg-[#00e58922] text-[#00e589] shadow-[#00e58922]" : "bg-[#ff4d4d22] text-[#ff4d4d] shadow-[#ff4d4d22]"
        )}>
          {isPassed ? <Trophy className="w-10 h-10" /> : <AlertCircle className="w-10 h-10" />}
        </div>
        
        <div className="flex flex-col gap-2">
          <h3 className="text-2xl font-black text-white">
            {isPassed ? "Quiz Completed!" : "Keep Practicing!"}
          </h3>
          <p className="text-[#6b7899] text-sm max-w-xs">
            {isPassed 
              ? `Great job! You scored ${finalPercent}%. You've unlocked the next section.` 
              : `You scored ${finalPercent}%. You need at least ${passingScore}% to unlock the next section.`}
          </p>
        </div>

        <div className="flex flex-col gap-3 w-full max-w-xs">
          {!isPassed && (
            <button
              onClick={resetQuiz}
              className="flex items-center justify-center gap-2 w-full py-3 bg-white/10 hover:bg-white/15 text-white rounded-xl font-bold transition-all"
            >
              <RotateCcw className="w-4 h-4" /> Try Again
            </button>
          )}
          {isPassed && (
            <div className="py-3 px-4 bg-[#00e58911] border border-[#00e58922] rounded-xl text-[#00e589] text-xs font-bold flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> Content Unlocked
            </div>
          )}
        </div>
      </motion.div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-6 bg-white/5 border border-white/10 rounded-2xl">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1 min-w-0">
          <span className="text-[10px] font-mono font-bold text-[#4d9fff] uppercase tracking-widest">Knowledge Check</span>
          <h3 className="text-sm font-bold text-white truncate">{subTopicTitle}</h3>
        </div>
        <div className="text-[10px] font-mono text-[#6b7899] font-bold shrink-0 mt-1">
          Question {currentQuestionIndex + 1} of {totalQuestions}
        </div>
      </div>

      <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
        <motion.div 
          className="h-full bg-[#4d9fff]"
          initial={{ width: 0 }}
          animate={{ width: `${((currentQuestionIndex + 1) / totalQuestions) * 100}%` }}
        />
      </div>

      <div className="flex flex-col gap-6">
        <p className="text-base font-medium text-[#dde3f0] leading-relaxed">
          {currentQuestion.question}
        </p>

        <div className="grid grid-cols-1 gap-3">
          {currentQuestion.options.map((option, idx) => {
            const isCorrect = idx === currentQuestion.correctAnswer;
            const isSelected = idx === selectedAnswer;
            
            let stateClasses = "bg-white/5 border-white/10 text-[#9aa5c4] hover:bg-white/10 hover:border-white/20";
            
            if (isAnswered) {
              if (isCorrect) {
                stateClasses = "bg-[#00e58911] border-[#00e58944] text-[#00e589]";
              } else if (isSelected) {
                stateClasses = "bg-[#ff4d4d11] border-[#ff4d4d44] text-[#ff4d4d]";
              } else {
                stateClasses = "bg-white/2 border-white/5 text-[#6b7899] opacity-50";
              }
            } else if (isSelected) {
              stateClasses = "bg-[#4d9fff11] border-[#4d9fff] text-[#4d9fff]";
            }

            return (
              <button
                key={idx}
                onClick={() => handleAnswerSelect(idx)}
                disabled={isAnswered}
                className={cn(
                  "flex items-center justify-between gap-4 p-4 rounded-xl border-2 text-left transition-all group",
                  stateClasses
                )}
              >
                <span className="text-sm font-medium">{option}</span>
                {isAnswered && isCorrect && <CheckCircle2 className="w-5 h-5 shrink-0" />}
                {isAnswered && isSelected && !isCorrect && <XCircle className="w-5 h-5 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-white/8">
        {!isAnswered ? (
          <button
            onClick={handleConfirm}
            disabled={selectedAnswer === null}
            className="px-8 py-3 bg-[#4d9fff] hover:bg-[#3d8fef] disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-bold transition-all flex items-center gap-2"
          >
            Confirm Answer
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="px-8 py-3 bg-white text-black hover:bg-[#f3f3f3] rounded-xl font-bold transition-all flex items-center gap-2"
          >
            {currentQuestionIndex === totalQuestions - 1 ? "Finish Quiz" : "Next Question"}
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
