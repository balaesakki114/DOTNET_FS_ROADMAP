import { motion } from "motion/react";
import { LogIn, Code2, Database, Globe, Brain, Construction, Layout, BookOpen, Loader2, Sparkles, ShieldCheck } from "lucide-react";

interface LoginPageProps {
  onLogin: () => void;
  onGuestLogin?: () => void;
  isAuthReady: boolean;
  isLoading: boolean;
  authError?: string | null;
}

const GoogleLogo = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
);

const MicrosoftLogo = () => (
  <svg viewBox="0 0 23 23" className="w-5 h-5 shrink-0">
    <path fill="#f35325" d="M1 1h10v10H1z"/>
    <path fill="#81bc06" d="M12 1h10v10H12z"/>
    <path fill="#05a6f0" d="M1 12h10v10H1z"/>
    <path fill="#ffba08" d="M12 12h10v10H12z"/>
  </svg>
);

const InnovativeLogo = () => (
  <div className="relative w-20 h-20 md:w-24 md:h-24 flex items-center justify-center">
    <motion.div 
      animate={{ rotate: 360 }}
      transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      className="absolute inset-0 rounded-3xl border-2 border-dashed border-[#4d9fff]/30"
    />
    <div className="w-16 h-16 md:w-20 md:h-20 rounded-3xl bg-gradient-to-br from-[#4d9fff] via-[#6366f1] to-[#00e589] flex items-center justify-center shadow-2xl shadow-[#4d9fff44] relative z-10">
      <svg viewBox="0 0 24 24" className="w-8 h-8 md:w-10 md:h-10 text-white fill-current">
        <path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71L12 2z" />
      </svg>
    </div>
    <motion.div 
      animate={{ scale: [1, 1.2, 1] }}
      transition={{ duration: 2, repeat: Infinity }}
      className="absolute -top-1 -right-1 md:-top-2 md:-right-2 w-6 h-6 md:w-8 md:h-8 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center"
    >
      <Sparkles className="w-3 h-3 md:w-4 md:h-4 text-[#ffcc4d]" />
    </motion.div>
  </div>
);

export function LoginPage({ onLogin, onGuestLogin, isAuthReady, isLoading, authError }: LoginPageProps) {
  return (
    <div className="min-h-screen bg-[#0a0c10] flex flex-col items-center justify-center p-4 md:p-6 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-[#4d9fff]/10 blur-[120px] rounded-full animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-[#00e589]/10 blur-[120px] rounded-full animate-pulse" />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-2xl w-full flex flex-col items-center gap-8 md:gap-10 z-10"
      >
        {/* Logo & Title */}
        <div className="flex flex-col items-center gap-6 md:gap-8 text-center">
          <InnovativeLogo />
          <div className="flex flex-col gap-3 md:gap-4">
            <div className="flex items-center justify-center gap-2 md:gap-3 mb-1">
              <MicrosoftLogo />
              <span className="text-[9px] md:text-[10px] font-mono font-bold text-[#6b7899] uppercase tracking-[0.3em]">Microsoft Ecosystem</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter leading-tight px-2">
              ELEVATE YOUR <br />
              <span className="bg-gradient-to-r from-[#4d9fff] to-[#00e589] bg-clip-text text-transparent">.NET MASTERY</span>
            </h1>
            <p className="text-[#9aa5c4] text-base md:text-lg max-w-lg mx-auto leading-relaxed font-medium px-4">
              The definitive interactive roadmap for modern .NET engineers. 
              Accelerate your career with AI-guided learning.
            </p>
          </div>
        </div>

        {/* Auth Error Banner if previous project deleted or credentials changed */}
        {authError && (
          <motion.div 
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 flex flex-col gap-1 text-center"
          >
            <span className="text-xs font-bold text-amber-400">Google Sign-in Notice</span>
            <p className="text-[11px] text-[#dde3f0]/80 leading-snug">
              {authError}
            </p>
          </motion.div>
        )}

        {/* Feature Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4 w-full max-w-lg px-4">
          {[
            { icon: Layout, label: "Structured Paths", desc: "From basics to advanced", color: "#4d9fff" },
            { icon: Brain, label: "AI Mentorship", desc: "24/7 technical guidance", color: "#00e589" },
            { icon: Database, label: "Cloud Sync", desc: "Progress saved everywhere", color: "#ffcc4d" },
            { icon: ShieldCheck, label: "Verified Content", desc: "Industry standards", color: "#ff4d4d" },
          ].map((feature, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * i }}
              className="p-4 md:p-5 rounded-2xl bg-white/5 border border-white/10 flex items-start gap-4 group hover:bg-white/10 hover:border-white/20 transition-all cursor-default"
            >
              <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl flex items-center justify-center bg-white/5 group-hover:scale-110 transition-transform shrink-0">
                <feature.icon className="w-4 h-4 md:w-5 md:h-5" style={{ color: feature.color }} />
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-xs md:text-sm font-bold text-white">{feature.label}</span>
                <span className="text-[10px] md:text-[11px] text-[#6b7899] font-medium">{feature.desc}</span>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Login & Guest Buttons */}
        <div className="w-full flex flex-col items-center gap-3 px-4 max-w-sm">
          <button
            onClick={onLogin}
            disabled={!isAuthReady || isLoading}
            className="w-full flex items-center justify-center gap-4 px-6 md:px-8 py-3.5 md:py-4 bg-white text-black hover:bg-[#f3f3f3] disabled:opacity-50 disabled:cursor-not-allowed rounded-2xl font-black text-base transition-all shadow-2xl shadow-white/10 group active:scale-[0.98] cursor-pointer"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <div className="flex items-center gap-3">
                <GoogleLogo />
                <span>Sign in with Google</span>
              </div>
            )}
          </button>

          {onGuestLogin && (
            <button
              onClick={onGuestLogin}
              className="w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-[#9aa5c4] hover:text-white border border-white/10 hover:border-white/20 text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Continue as Guest (Local Offline Mode)</span>
            </button>
          )}
          
          <div className="flex items-center gap-3 text-[#6b7899] font-mono text-[8px] md:text-[9px] uppercase tracking-[0.25em] mt-2">
            <div className="w-8 md:w-12 h-[1px] bg-white/10" />
            Enterprise Grade Security
            <div className="w-8 md:w-12 h-[1px] bg-white/10" />
          </div>
        </div>
      </motion.div>

      {/* Footer Info */}
      <div className="hidden sm:flex absolute bottom-8 left-1/2 -translate-x-1/2 items-center gap-10 opacity-40 grayscale hover:grayscale-0 transition-all">
        <div className="flex items-center gap-2">
          <Construction className="w-4 h-4 text-white" />
          <span className="text-[10px] font-bold text-white tracking-widest uppercase">Production Ready</span>
        </div>
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-white" />
          <span className="text-[10px] font-bold text-white tracking-widest uppercase">Global Standards</span>
        </div>
      </div>
    </div>
  );
}
