import { motion, AnimatePresence } from "motion/react";
import { X, CreditCard, ShieldCheck, Zap, Star, CheckCircle2, Loader2 } from "lucide-react";
import { useState } from "react";
import { cn } from "../lib/utils";

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  topicName: string;
  subTopicTitle: string;
  price: number;
}

export function PaymentModal({ isOpen, onClose, onSuccess, topicName, subTopicTitle, price }: PaymentModalProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [step, setStep] = useState<"details" | "processing" | "success">("details");

  const handlePayment = async () => {
    setIsProcessing(true);
    setStep("processing");
    
    // Simulate payment gateway processing
    await new Promise(resolve => setTimeout(resolve, 2500));
    
    setStep("success");
    setIsProcessing(false);
    
    // Wait a bit to show success state before closing
    setTimeout(() => {
      onSuccess();
      onClose();
      // Reset for next time
      setStep("details");
    }, 2000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={!isProcessing ? onClose : undefined}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />
          
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-md bg-[#0f1117] border border-white/10 rounded-3xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="p-6 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#4d9fff11] border border-[#4d9fff22] flex items-center justify-center">
                  <Zap className="w-5 h-5 text-[#4d9fff]" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white tracking-tight">Unlock Advanced</h3>
                  <p className="text-[10px] font-mono text-[#6b7899] uppercase tracking-widest">Premium Content</p>
                </div>
              </div>
              {!isProcessing && step !== "success" && (
                <button 
                  onClick={onClose}
                  className="p-2 hover:bg-white/5 rounded-full text-[#6b7899] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            <div className="p-8 flex flex-col gap-6">
              {step === "details" && (
                <>
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-[#6b7899]">Module</span>
                      <span className="text-sm font-bold text-white">{subTopicTitle}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-[#6b7899]">Topic</span>
                      <span className="text-sm font-bold text-[#4d9fff]">{topicName}</span>
                    </div>
                    <div className="h-px bg-white/5 my-2" />
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold text-white">Total Amount</span>
                      <span className="text-2xl font-black text-[#00e589]">₹{price}</span>
                    </div>
                  </div>

                  <div className="bg-white/3 border border-white/6 rounded-2xl p-4 flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                      <ShieldCheck className="w-5 h-5 text-[#00e589]" />
                      <span className="text-xs text-[#dde3f0]">Secure 256-bit SSL Encrypted Payment</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Star className="w-5 h-5 text-[#ffcc4d]" />
                      <span className="text-xs text-[#dde3f0]">Lifetime access to this module</span>
                    </div>
                  </div>

                  <button
                    onClick={handlePayment}
                    className="w-full py-4 bg-[#4d9fff] hover:bg-[#3d8fef] text-white rounded-2xl font-black text-lg transition-all shadow-xl shadow-[#4d9fff22] flex items-center justify-center gap-3 group"
                  >
                    <CreditCard className="w-6 h-6 group-hover:scale-110 transition-transform" />
                    Pay ₹{price} Now
                  </button>
                  
                  <p className="text-[10px] text-center text-[#6b7899] leading-relaxed">
                    By clicking "Pay Now", you agree to our Terms of Service and Privacy Policy. 
                    This is a one-time payment for lifetime access.
                  </p>
                </>
              )}

              {step === "processing" && (
                <div className="py-12 flex flex-col items-center justify-center gap-6 text-center">
                  <div className="relative">
                    <div className="w-20 h-20 rounded-full border-4 border-[#4d9fff22] border-t-[#4d9fff] animate-spin" />
                    <CreditCard className="absolute inset-0 m-auto w-8 h-8 text-[#4d9fff]" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <h3 className="text-xl font-bold text-white">Processing Payment</h3>
                    <p className="text-sm text-[#6b7899]">Please do not refresh or close this window...</p>
                  </div>
                </div>
              )}

              {step === "success" && (
                <div className="py-12 flex flex-col items-center justify-center gap-6 text-center">
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-20 h-20 rounded-full bg-[#00e58922] border-2 border-[#00e589] flex items-center justify-center"
                  >
                    <CheckCircle2 className="w-10 h-10 text-[#00e589]" />
                  </motion.div>
                  <div className="flex flex-col gap-2">
                    <h3 className="text-2xl font-black text-white tracking-tight">Payment Successful!</h3>
                    <p className="text-sm text-[#6b7899]">Module <span className="text-white font-bold">{subTopicTitle}</span> is now unlocked.</p>
                  </div>
                  <div className="text-[10px] font-mono text-[#00e589] uppercase tracking-widest animate-pulse">
                    Redirecting to content...
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
