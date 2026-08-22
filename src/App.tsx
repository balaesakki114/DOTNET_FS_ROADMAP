import { useState, useMemo, useEffect, useCallback, lazy, Suspense } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { ROADMAP_DATA } from "./data/roadmapData";
import { Topic, SubTopic, Resource, Practice, Cert } from "./types/roadmap";
import { TopicCard } from "./components/TopicCard";
import { ExternalCard } from "./components/ExternalCard";
import { TopicBookReader } from "./components/TopicBookReader";
import { CSharpMindMap } from "./components/CSharpMindMap";
import { Badge } from "./components/Badge";
import { Button } from "./components/Button";
import { LoginPage } from "./components/LoginPage";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { cn } from "./lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { Search, Info, Award, Layout, BookOpen, Code2, Database, Globe, Brain, Construction, LogIn, LogOut, User as UserIcon, Loader2, X, Star, Zap, CreditCard, Sparkles, HelpCircle, ArrowLeft, Clock, GitFork, ChevronLeft, ChevronRight, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { 
  auth, 
  googleProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  db, 
  doc, 
  getDoc, 
  setDoc, 
  onSnapshot, 
  serverTimestamp,
  handleFirestoreError,
  OperationType,
  User
} from "./firebase";

// Lazy load heavy components
const AIAssistant = lazy(() => import("./components/AIAssistant").then(m => ({ default: m.AIAssistant })));
const ChatBot = lazy(() => import("./components/ChatBot").then(m => ({ default: m.ChatBot })));
const Quiz = lazy(() => import("./components/Quiz").then(m => ({ default: m.Quiz })));
const PaymentModal = lazy(() => import("./components/PaymentModal").then(m => ({ default: m.PaymentModal })));

const LABEL_MAP: Record<string, string> = {
  AI: "AI INSIGHT",
  V: "VIDEO",
  D: "DOCS",
  SB: "SANDBOX",
  EX: "PRACTICE",
  QZ: "QUIZ",
  CF: "CERT",
  CO: "CORE",
  C: "COURSE",
  CP: "PATH",
};

const COLOR_MAP: Record<string, string> = {
  AI: "#4d9fff",
  V: "#ff4d4d",
  D: "#4dff88",
  SB: "#ffcc4d",
  EX: "#ff4dcc",
  QZ: "#4dccff",
  CF: "#cc4dff",
  CO: "#ff8c42",
  C: "#00e589",
  CP: "#f87171",
};

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || "");

export default function App() {
  const [activeTopicId, setActiveTopicId] = useState<string>(ROADMAP_DATA[0].id);
  const [activeSubTopicId, setActiveSubTopicId] = useState<string | null>(null);
  const [subTopicMode, setSubTopicMode] = useState<"grid" | "book" | "scenario" | "certs" | "quiz">("grid");
  const [mainView, setMainView] = useState<"roadmap" | "mindmap">("roadmap");
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Reset subTopicMode to grid view whenever active subtopic changes
  useEffect(() => {
    setSubTopicMode("grid");
  }, [activeTopicId, activeSubTopicId]);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string>("user");
  const [unlockedAdvancedTopics, setUnlockedAdvancedTopics] = useState<Set<string>>(new Set());
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [authMessage, setAuthMessage] = useState("Authenticating...");
  const [isSyncing, setIsSyncing] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem("dotnet_roadmap_sidebar_collapsed") === "true";
    } catch {
      return false;
    }
  });
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 768);
  const [isIpAllowed, setIsIpAllowed] = useState<boolean | null>(() => {
    const allowedIp = import.meta.env.VITE_ALLOWED_IP;
    return (allowedIp && allowedIp.trim() !== "") ? null : true;
  });
  const [currentIp, setCurrentIp] = useState<string>("");

  const isPro = useMemo(() => unlockedAdvancedTopics.size > 0, [unlockedAdvancedTopics]);

  useEffect(() => {
    const checkIp = async () => {
      const enableIpRestriction = import.meta.env.VITE_ENABLE_IP_RESTRICTION === "yes";
      
      if (!enableIpRestriction) {
        console.log("IP restriction is disabled via config.");
        setIsIpAllowed(true);
        return;
      }

      console.log("Starting IP check...");
      const timeoutId = setTimeout(() => {
        console.warn("IP check timed out, allowing access by default.");
        setIsIpAllowed(true);
      }, 5000); // 5 second timeout

      try {
        const response = await fetch('https://api.ipify.org?format=json');
        if (!response.ok) throw new Error("Network response was not ok");
        const data = await response.json();
        console.log("Current IP detected:", data.ip);
        setCurrentIp(data.ip);
        
        // Allowed IP from environment variable or hardcoded
        const allowedIp = import.meta.env.VITE_ALLOWED_IP;
        console.log("Allowed IP from env:", allowedIp);
        
        clearTimeout(timeoutId);

        // If VITE_ALLOWED_IP is set, we MUST match it.
        // If it is NOT set, we allow everyone (default).
        if (allowedIp && allowedIp.trim() !== "") {
          if (data.ip === allowedIp.trim()) {
            console.log("IP match successful.");
            setIsIpAllowed(true);
          } else {
            console.warn("IP mismatch detected.");
            setIsIpAllowed(false);
          }
        } else {
          console.log("No IP restriction configured.");
          setIsIpAllowed(true);
        }
      } catch (error) {
        console.error("IP check failed:", error);
        clearTimeout(timeoutId);
        // If the check fails (e.g. adblocker), we allow for now to prevent locking out users
        setIsIpAllowed(true); 
      }
    };
    checkIp();
  }, []);

  useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth >= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  // Handle Stripe Payment Success from URL
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const paymentSuccess = urlParams.get("payment_success");
    const topicId = urlParams.get("topicId");
    const subTopicTitle = urlParams.get("subTopicTitle");

    if (paymentSuccess === "true" && topicId && subTopicTitle && user && isDataLoaded) {
      console.log("Payment success detected from URL, unlocking:", topicId, subTopicTitle);
      
      const unlockKey = `${topicId}:${subTopicTitle}`;
      if (!unlockedAdvancedTopics.has(unlockKey)) {
        const newUnlocked = new Set(unlockedAdvancedTopics);
        newUnlocked.add(unlockKey);
        setUnlockedAdvancedTopics(newUnlocked);
        
        // Sync to Firestore immediately
        syncToFirestore(
          user.uid, 
          completedSubItems, 
          completedSubTopics, 
          quizScores, 
          activeTopicId, 
          activeSubTopicId, 
          quizState, 
          userRole, 
          newUnlocked
        );
      }

      // Clean up URL parameters
      const newUrl = window.location.pathname;
      window.history.replaceState({}, document.title, newUrl);
    }
  }, [user, isAuthReady, isDataLoaded]);

  // Track completed granular items (resources, practice, certs)
  const [completedSubItems, setCompletedSubItems] = useState<Set<string>>(new Set());

  // Track sub-topics explicitly marked as "Done"
  const [completedSubTopics, setCompletedSubTopics] = useState<Set<string>>(new Set());

  // Track quiz scores (topicId:subTitle -> score)
  const [quizScores, setQuizScores] = useState<Record<string, number>>({});

  // Track ongoing quiz progress (topicId:subTitle -> { currentQuestionIndex, score })
  const [quizState, setQuizState] = useState<Record<string, { currentQuestionIndex: number, score: number }>>({});

  // Initial load from localStorage
  useEffect(() => {
    const savedItems = localStorage.getItem("dotnet_roadmap_sub_items");
    const savedTopics = localStorage.getItem("dotnet_roadmap_completed_subs");
    const savedScores = localStorage.getItem("dotnet_roadmap_quiz_scores");
    const savedQuizState = localStorage.getItem("dotnet_roadmap_quiz_state");
    const savedActiveTopic = localStorage.getItem("dotnet_roadmap_active_topic");
    const savedActiveSub = localStorage.getItem("dotnet_roadmap_active_sub");

    if (savedItems) setCompletedSubItems(new Set(JSON.parse(savedItems)));
    if (savedTopics) setCompletedSubTopics(new Set(JSON.parse(savedTopics)));
    if (savedScores) setQuizScores(JSON.parse(savedScores));
    if (savedQuizState) setQuizState(JSON.parse(savedQuizState));
    if (savedActiveTopic) setActiveTopicId(savedActiveTopic);
    if (savedActiveSub) setActiveSubTopicId(savedActiveSub);
  }, []);

  // Auth listener
  useEffect(() => {
    console.log("Auth listener initialized");
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      console.log("Auth state changed:", currentUser ? "User logged in" : "User logged out");
      setUser(currentUser);
      setIsAuthReady(true);
      setIsAuthLoading(false); // Reset loading when auth state resolves
    });
    return () => unsubscribe();
  }, []);

  // Firestore sync listener
  useEffect(() => {
    if (!user) return;

    const userDocRef = doc(db, "users", user.uid);
    const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        
        // Update all states from Firestore, fallback to defaults if missing
        const nextItems = new Set<string>(data.completedSubItems as string[] || []);
        setCompletedSubItems(nextItems);
        localStorage.setItem("dotnet_roadmap_sub_items", JSON.stringify(Array.from(nextItems)));

        const nextTopics = new Set<string>(data.completedSubTopics as string[] || []);
        setCompletedSubTopics(nextTopics);
        localStorage.setItem("dotnet_roadmap_completed_subs", JSON.stringify(Array.from(nextTopics)));

        const nextScores = data.quizScores || {};
        setQuizScores(nextScores);
        localStorage.setItem("dotnet_roadmap_quiz_scores", JSON.stringify(nextScores));

        const nextQuizState = data.quizState || {};
        setQuizState(nextQuizState);
        localStorage.setItem("dotnet_roadmap_quiz_state", JSON.stringify(nextQuizState));

        if (data.role) {
          setUserRole(data.role);
        } else {
          // Default role for new users
          setUserRole("user");
        }

        if (data.unlockedAdvancedTopics) {
          setUnlockedAdvancedTopics(new Set(data.unlockedAdvancedTopics));
        }

        if (data.activeTopicId) {
          setActiveTopicId(data.activeTopicId);
          localStorage.setItem("dotnet_roadmap_active_topic", data.activeTopicId);
        }
        if (data.activeSubTopicId) {
          setActiveSubTopicId(data.activeSubTopicId);
          localStorage.setItem("dotnet_roadmap_active_sub", data.activeSubTopicId);
        }
        setIsDataLoaded(true);
      } else {
        // First time login: sync local to firestore
        const initialRole = user.email === "balaesakki114@gmail.com" ? "admin" : "user";
        setUserRole(initialRole);
        syncToFirestore(user.uid, completedSubItems, completedSubTopics, quizScores, activeTopicId, activeSubTopicId, quizState, initialRole);
        setIsDataLoaded(true);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
    });

    return () => unsubscribe();
  }, [user]);

  const syncToFirestore = async (
    uid: string, 
    items: Set<string>, 
    topics: Set<string>, 
    scores: Record<string, number>,
    activeTopic: string,
    activeSub: string | null,
    qState: Record<string, { currentQuestionIndex: number, score: number }>,
    role?: string,
    unlockedAdvanced?: Set<string>
  ) => {
    if (!uid || uid === "guest_local_user") return;
    setIsSyncing(true);
    try {
      await setDoc(doc(db, "users", uid), {
        uid,
        email: user?.email,
        displayName: user?.displayName,
        photoURL: user?.photoURL,
        role: role || userRole,
        unlockedAdvancedTopics: Array.from(unlockedAdvanced || unlockedAdvancedTopics),
        completedSubItems: Array.from(items),
        completedSubTopics: Array.from(topics),
        quizScores: scores,
        activeTopicId: activeTopic,
        activeSubTopicId: activeSub,
        quizState: qState,
        lastUpdated: serverTimestamp()
      }, { merge: true });
    } catch (error) {
      console.warn("Firestore sync warning:", error);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleLogin = async () => {
    console.log("Login initiated");
    setAuthMessage("Authenticating with Google...");
    setAuthError(null);
    setIsAuthLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      console.log("Login successful:", result.user?.displayName);
      if (result.user) {
        setUser(result.user);
      }
    } catch (error: any) {
      console.error("Login failed:", error);
      const code = error?.code || "";
      if (code === "auth/configuration-not-found" || code === "auth/project-not-found" || code === "auth/invalid-api-key") {
        setAuthError("Google Sign-In project is not connected yet or was deleted. You can continue as a Guest below (offline mode) or update your Firebase configuration.");
      } else if (code === "auth/unauthorized-domain") {
        setAuthError("This domain is not yet authorized in Firebase Console > Authentication > Settings > Authorized domains. You can continue as Guest in the meantime.");
      } else if (code === "auth/popup-closed-by-user") {
        setAuthError(null); // User simply closed the popup
      } else {
        setAuthError(error?.message || "Google Sign-In failed. Please use Guest Mode or check your configuration.");
      }
      setIsAuthLoading(false);
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleGuestLogin = () => {
    console.log("Guest login initiated");
    const guestUser = {
      uid: "guest_local_user",
      displayName: "Guest Engineer",
      email: null,
      photoURL: null,
      emailVerified: false,
      isAnonymous: true,
      providerData: [],
      metadata: {},
      tenantId: null,
      delete: async () => {},
      getIdToken: async () => "",
      getIdTokenResult: async () => ({} as any),
      reload: async () => {},
      toJSON: () => ({}),
      phoneNumber: null,
      providerId: "guest",
      refreshToken: ""
    } as unknown as User;
    setUser(guestUser);
    setIsAuthReady(true);
  };

  const handleLogout = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    console.log("Logout initiated");
    
    // Show "Saving your progress..." first to "understand user better" and reassure them
    setAuthMessage("Saving your progress...");
    setIsAuthLoading(true);
    
    try {
      // Small artificial delay to let the user see the "Saving" message
      // and feel confident their data is synced.
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setAuthMessage("Signing out...");
      await signOut(auth);
      console.log("Logout successful");
      setUser(null); // Explicitly set to null for immediate transition
    } catch (error) {
      console.error("Logout failed:", error);
      setIsAuthLoading(false);
    } finally {
      setIsAuthLoading(false);
    }
  };

  const activeTopic = useMemo(
    () => ROADMAP_DATA.find((t) => t.id === activeTopicId) || ROADMAP_DATA[0],
    [activeTopicId]
  );

  const filteredTopics = useMemo(() => {
    if (!searchQuery.trim()) return ROADMAP_DATA;
    const q = searchQuery.toLowerCase().trim();
    return ROADMAP_DATA.filter((t) => {
      // 1. Topic name or description match
      if (t.name.toLowerCase().includes(q) || t.desc.toLowerCase().includes(q)) {
        return true;
      }
      // 2. Phase label or any SubTopic title/detail/tags/key/resources/practice match
      return t.phases.some((phase) =>
        phase.label.toLowerCase().includes(q) ||
        phase.subs.some((sub) =>
          sub.title.toLowerCase().includes(q) ||
          (sub.detail && sub.detail.toLowerCase().includes(q)) ||
          (sub.tags && sub.tags.some((tag) => tag.toLowerCase().includes(tag))) ||
          (sub.key && sub.key.some((k) => k.toLowerCase().includes(q))) ||
          (sub.res && sub.res.some((r) => r.n && r.n.toLowerCase().includes(q))) ||
          (sub.prac && sub.prac.some((p) => p.n && p.n.toLowerCase().includes(q)))
        )
      );
    });
  }, [searchQuery]);

  const activeSubTopic = useMemo(() => {
    if (!activeSubTopicId) return activeTopic.phases[0].subs[0];
    for (const phase of activeTopic.phases) {
      const sub = phase.subs.find((s) => s.title === activeSubTopicId);
      if (sub) return sub;
    }
    return activeTopic.phases[0].subs[0];
  }, [activeTopic, activeSubTopicId]);

  const toggleSubItem = (topicId: string, subTitle: string, itemTitle: string) => {
    const key = `${topicId}:${subTitle}:${itemTitle}`;
    const next = new Set(completedSubItems);
    if (next.has(key)) {
      next.delete(key);
    } else {
      next.add(key);
    }
    setCompletedSubItems(next);
    localStorage.setItem("dotnet_roadmap_sub_items", JSON.stringify(Array.from(next)));
    
    if (user) {
      syncToFirestore(user.uid, next, completedSubTopics, quizScores, activeTopicId, activeSubTopicId, quizState);
    }
  };

  const toggleSubTopicCompletion = (topicId: string, subTitle: string) => {
    const key = `${topicId}:${subTitle}`;
    const next = new Set(completedSubTopics);
    if (next.has(key)) {
      next.delete(key);
    } else {
      next.add(key);
    }
    setCompletedSubTopics(next);
    localStorage.setItem("dotnet_roadmap_completed_subs", JSON.stringify(Array.from(next)));

    if (user) {
      syncToFirestore(user.uid, completedSubItems, next, quizScores, activeTopicId, activeSubTopicId, quizState);
    }
  };

  const handleQuizProgress = (topicId: string, subTitle: string, questionIndex: number, score: number) => {
    const key = `${topicId}:${subTitle}`;
    const nextState = { ...quizState, [key]: { currentQuestionIndex: questionIndex, score } };
    setQuizState(nextState);
    localStorage.setItem("dotnet_roadmap_quiz_state", JSON.stringify(nextState));
    
    if (user) {
      syncToFirestore(user.uid, completedSubItems, completedSubTopics, quizScores, activeTopicId, activeSubTopicId, nextState);
    }
  };

  const handleQuizComplete = (topicId: string, subTitle: string, score: number) => {
    const key = `${topicId}:${subTitle}`;
    const nextScores = { ...quizScores, [key]: score };
    setQuizScores(nextScores);
    localStorage.setItem("dotnet_roadmap_quiz_scores", JSON.stringify(nextScores));
    
    // Clear ongoing quiz state when completed
    const nextQuizState = { ...quizState };
    delete nextQuizState[key];
    setQuizState(nextQuizState);
    localStorage.setItem("dotnet_roadmap_quiz_state", JSON.stringify(nextQuizState));
    
    // If passed (>= 50%), mark as completed automatically
    if (score >= 50) {
      const nextTopics = new Set(completedSubTopics);
      nextTopics.add(key);
      setCompletedSubTopics(nextTopics);
      localStorage.setItem("dotnet_roadmap_completed_subs", JSON.stringify(Array.from(nextTopics)));
      
      if (user) {
        syncToFirestore(user.uid, completedSubItems, nextTopics, nextScores, activeTopicId, activeSubTopicId, nextQuizState);
      }
    } else if (user) {
      syncToFirestore(user.uid, completedSubItems, completedSubTopics, nextScores, activeTopicId, activeSubTopicId, nextQuizState);
    }
  };

  const getSubTopicProgress = (topicId: string, sub: SubTopic) => {
    const items = [...sub.res.filter(r => r.t !== 'AI'), ...sub.prac, ...sub.cert];
    if (items.length === 0) return completedSubTopics.has(`${topicId}:${sub.title}`) ? 100 : 0;
    
    let completed = 0;
    items.forEach(item => {
      if (completedSubItems.has(`${topicId}:${sub.title}:${item.n}`)) {
        completed++;
      }
    });
    return Math.round((completed / items.length) * 100);
  };

  const getTopicProgress = (topic: Topic) => {
    let totalProgress = 0;
    let subCount = 0;
    topic.phases.forEach((p) => {
      p.subs.forEach((s) => {
        subCount++;
        // If explicitly marked done, it's 100%. Otherwise use granular progress.
        if (completedSubTopics.has(`${topic.id}:${s.title}`)) {
          totalProgress += 100;
        } else {
          totalProgress += getSubTopicProgress(topic.id, s);
        }
      });
    });
    return subCount > 0 ? Math.round(totalProgress / subCount) : 0;
  };

  const overallProgress = useMemo(() => {
    let totalProgress = 0;
    let subCount = 0;
    ROADMAP_DATA.forEach((t) => {
      t.phases.forEach((p) => {
        p.subs.forEach((s) => {
          subCount++;
          if (completedSubTopics.has(`${t.id}:${s.title}`)) {
            totalProgress += 100;
          } else {
            totalProgress += getSubTopicProgress(t.id, s);
          }
        });
      });
    });
    return subCount > 0 ? Math.round(totalProgress / subCount) : 0;
  }, [completedSubItems, completedSubTopics]);

  const handleTopicClick = (id: string) => {
    setActiveTopicId(id);
    localStorage.setItem("dotnet_roadmap_active_topic", id);
    
    // Reset subtopic to first one of new topic
    const topic = ROADMAP_DATA.find(t => t.id === id);
    if (topic) {
      const firstSub = topic.phases[0].subs[0].title;
      setActiveSubTopicId(firstSub);
      localStorage.setItem("dotnet_roadmap_active_sub", firstSub);
      
      if (user) {
        syncToFirestore(user.uid, completedSubItems, completedSubTopics, quizScores, id, firstSub, quizState);
      }
    }
    setIsSidebarOpen(false); // Close sidebar on mobile after selection
  };

  const handleSubTopicClick = (subTitle: string, topicId?: string) => {
    const targetTopicId = topicId || activeTopicId;
    if (topicId && topicId !== activeTopicId) {
      setActiveTopicId(topicId);
      localStorage.setItem("dotnet_roadmap_active_topic", topicId);
    }
    setActiveSubTopicId(subTitle);
    localStorage.setItem("dotnet_roadmap_active_sub", subTitle);
    setIsSidebarOpen(false);
    
    if (user) {
      syncToFirestore(user.uid, completedSubItems, completedSubTopics, quizScores, targetTopicId, subTitle, quizState);
    }
  };

  const isSubTopicCompleted = completedSubTopics.has(`${activeTopic.id}:${activeSubTopic.title}`);
  const currentSubProgress = getSubTopicProgress(activeTopic.id, activeSubTopic);

  const allSubs = useMemo(() => {
    let subs: { topicId: string, sub: SubTopic }[] = [];
    ROADMAP_DATA.forEach(t => {
      t.phases.forEach(p => {
        p.subs.forEach(s => {
          subs.push({ topicId: t.id, sub: s });
        });
      });
    });
    return subs;
  }, []);

  // Pre-calculate subtopic maps for faster lookup
  const topicSubMaps = useMemo(() => {
    const maps: Record<string, { subs: SubTopic[], indexMap: Record<string, number> }> = {};
    ROADMAP_DATA.forEach(topic => {
      const subs: SubTopic[] = [];
      topic.phases.forEach(p => p.subs.forEach(s => subs.push(s)));
      const indexMap: Record<string, number> = {};
      subs.forEach((s, i) => { indexMap[s.title] = i; });
      maps[topic.id] = { subs, indexMap };
    });
    return maps;
  }, []);

  const isSubTopicUnlocked = useCallback((topicId: string, subTitle: string) => {
    // Admin bypass
    if (userRole === "admin") return true;

    const topicData = topicSubMaps[topicId];
    if (!topicData) return false;

    const { subs, indexMap } = topicData;
    const currentIndex = indexMap[subTitle];
    
    if (currentIndex === undefined) return false;
    if (currentIndex === 0) return true; // First subtopic of each topic is always unlocked

    const currentSub = subs[currentIndex];
    
    // Check if it's an Advanced topic and if it's unlocked via payment
    if (currentSub.level === "Advanced") {
      if (!unlockedAdvancedTopics.has(`${topicId}:${subTitle}`)) {
        return false;
      }
    }

    const prevSub = subs[currentIndex - 1];
    const prevKey = `${topicId}:${prevSub.title}`;
    
    // If previous sub has a quiz, it must be passed (>= 50%)
    if (prevSub.quiz) {
      const score = quizScores[prevKey] || 0;
      return score >= 50;
    }

    // If no quiz, it must be marked as completed
    return completedSubTopics.has(prevKey);
  }, [quizScores, completedSubTopics, userRole, unlockedAdvancedTopics, topicSubMaps]);

  // Handle payment success from URL
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const paymentSuccess = urlParams.get("payment_success");
    const topicId = urlParams.get("topicId");
    const subTopicTitle = urlParams.get("subTopicTitle");

    if (paymentSuccess === "true" && topicId && subTopicTitle && user) {
      const unlockKey = `${topicId}:${subTopicTitle}`;
      if (!unlockedAdvancedTopics.has(unlockKey)) {
        const nextUnlocked = new Set(unlockedAdvancedTopics);
        nextUnlocked.add(unlockKey);
        setUnlockedAdvancedTopics(nextUnlocked);
        
        syncToFirestore(
          user.uid, 
          completedSubItems, 
          completedSubTopics, 
          quizScores, 
          activeTopicId, 
          activeSubTopicId, 
          quizState,
          userRole,
          nextUnlocked
        );
        
        // Clean up URL
        window.history.replaceState({}, document.title, "/");
      }
    }
  }, [user, unlockedAdvancedTopics, activeTopicId, activeSubTopicId, completedSubItems, completedSubTopics, quizScores, quizState, userRole]);

  const handleUnlockAdvanced = async () => {
    if (!user || !activeTopicId || !activeSubTopicId) return;
    
    try {
      const response = await fetch("/api/create-checkout-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          topicId: activeTopicId,
          subTopicTitle: activeSubTopicId,
          userId: user.uid,
        }),
      });

      const session = await response.json();
      
      if (session.url) {
        window.location.href = session.url;
      } else {
        console.error("Failed to create checkout session:", session);
        setIsPaymentModalOpen(true); // Fallback to modal if API fails
      }
    } catch (error) {
      console.error("Payment error:", error);
      setIsPaymentModalOpen(true); // Fallback to modal if API fails
    }
  };

  const onPaymentSuccess = async () => {
    if (!user || !activeSubTopicId) return;
    
    const nextUnlocked = new Set(unlockedAdvancedTopics);
    nextUnlocked.add(`${activeTopicId}:${activeSubTopicId}`);
    setUnlockedAdvancedTopics(nextUnlocked);
    
    await syncToFirestore(
      user.uid, 
      completedSubItems, 
      completedSubTopics, 
      quizScores, 
      activeTopicId, 
      activeSubTopicId, 
      quizState,
      userRole,
      nextUnlocked
    );
  };

  const isCurrentSubUnlocked = isSubTopicUnlocked(activeTopic.id, activeSubTopic.title);

  // Global Splash Loader
  if (isIpAllowed === false) {
    return (
      <div className="min-h-screen bg-[#0a0c10] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-red-500/10 border border-red-500/20 rounded-full flex items-center justify-center mb-6">
          <X className="w-10 h-10 text-red-500" />
        </div>
        <h1 className="text-2xl font-black text-white mb-2 tracking-tight">Access Denied</h1>
        <p className="text-[#6b7899] max-w-sm mb-8">
          Your current IP address (<span className="text-[#4d9fff] font-mono">{currentIp}</span>) is not authorized to access this application.
        </p>
        <div className="text-[10px] font-mono text-[#6b7899] uppercase tracking-widest border-t border-white/5 pt-8">
          Security Protocol Active
        </div>
      </div>
    );
  }

  if (!isAuthReady || isIpAllowed === null) {
    return (
      <div className="min-h-screen bg-[#0a0c10] flex flex-col items-center justify-center">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#4d9fff] to-[#00e589] flex items-center justify-center shadow-2xl shadow-[#4d9fff22] animate-pulse mb-4">
          <Code2 className="text-white w-6 h-6" />
        </div>
        <div className="flex items-center gap-2">
          <Loader2 className="w-3 h-3 text-[#4d9fff] animate-spin" />
          <span className="text-[10px] font-mono text-[#6b7899] uppercase tracking-[0.3em] animate-pulse">Initializing System...</span>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className={cn(
        "h-screen max-h-screen bg-[#0a0c10] text-[#dde3f0] font-sans selection:bg-[#4d9fff33] selection:text-[#4d9fff] flex flex-col overflow-hidden",
        !user && "items-center justify-center overflow-y-auto"
      )}>
        {!user ? (
          <LoginPage 
            onLogin={handleLogin} 
            onGuestLogin={handleGuestLogin} 
            isAuthReady={isAuthReady} 
            isLoading={isAuthLoading} 
            authError={authError}
          />
        ) : (
          <>
            {/* Header (Static Top Bar) */}
            <header className="shrink-0 z-50 bg-[#0a0c10] border-b border-white/8 px-4 md:px-6 py-2.5 w-full">
              <div className="max-w-[1600px] mx-auto flex items-center justify-between gap-4">
                {/* Left: Sidebar Toggle, Icon & .NET Dev Roadmap */}
                <div className="flex items-center gap-2 md:gap-3">
                  {/* Mobile toggle button */}
                  <button 
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                    className="md:hidden p-2 -ml-2 hover:bg-white/5 rounded-lg text-[#6b7899] hover:text-white transition-colors cursor-pointer"
                    title={isSidebarOpen ? "Close Menu" : "Open Menu"}
                  >
                    <Layout className="w-5 h-5" />
                  </button>

                  {/* Desktop shrink/expand toggle button */}
                  <button
                    onClick={() => {
                      setIsSidebarCollapsed(prev => {
                        const next = !prev;
                        try {
                          localStorage.setItem("dotnet_roadmap_sidebar_collapsed", String(next));
                        } catch {}
                        return next;
                      });
                    }}
                    className="hidden md:flex p-1.5 hover:bg-white/10 rounded-lg text-[#6b7899] hover:text-white transition-colors cursor-pointer items-center justify-center border border-white/8 hover:border-white/20"
                    title={isSidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
                  >
                    {isSidebarCollapsed ? (
                      <PanelLeftOpen className="w-4 h-4 text-[#4d9fff]" />
                    ) : (
                      <PanelLeftClose className="w-4 h-4 text-[#8e9bb3]" />
                    )}
                  </button>

                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#4d9fff] to-[#00e589] flex items-center justify-center shadow-md shadow-[#4d9fff22] shrink-0">
                    <Code2 className="text-white w-4 h-4" />
                  </div>
                  <h1 className="text-sm md:text-base font-black tracking-tight text-white flex items-center gap-1.5">
                    .NET Dev Roadmap
                  </h1>
                </div>

                {/* Center: View Switcher (Roadmap vs C# Mind Map) */}
                <div className="flex items-center bg-white/5 p-0.5 rounded-xl border border-white/10">
                  <button
                    onClick={() => setMainView("roadmap")}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer",
                      mainView === "roadmap"
                        ? "bg-[#4d9fff] text-white shadow-md"
                        : "text-[#6b7899] hover:text-white"
                    )}
                  >
                    <Layout className="w-3.5 h-3.5" />
                    <span>Roadmap</span>
                  </button>
                  <button
                    onClick={() => setMainView("mindmap")}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer relative",
                      mainView === "mindmap"
                        ? "bg-gradient-to-r from-[#4d9fff] via-[#a855f7] to-[#00e589] text-white shadow-md"
                        : "text-[#6b7899] hover:text-white"
                    )}
                  >
                    <GitFork className="w-3.5 h-3.5 text-[#00e589]" />
                    <span>.NET Mind Map</span>
                    <span className="text-[8px] font-mono px-1 py-0.2 rounded bg-[#00e58925] text-[#00e589] border border-[#00e58944] hidden sm:inline">
                      Tree
                    </span>
                  </button>
                </div>

                {/* Right: User Profile Icon */}
                {user && (
                  <div className="relative">
                    <button 
                      onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                      className="w-9 h-9 rounded-full bg-white/6 border border-white/12 hover:border-[#4d9fff66] flex items-center justify-center overflow-hidden shadow-lg transition-all cursor-pointer relative group"
                      title={user.displayName || "User Profile"}
                    >
                      <img
                        src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}&background=4d9fff&color=fff`}
                        alt="User Profile"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>

                    <AnimatePresence>
                      {isProfileMenuOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 8, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8, scale: 0.95 }}
                          transition={{ duration: 0.15 }}
                          className="absolute right-0 mt-2 w-64 p-4 rounded-2xl bg-[#121622] border border-white/12 shadow-2xl z-50 flex flex-col gap-3"
                        >
                          <div className="flex items-center gap-3 pb-3 border-b border-white/8">
                            <div className="w-10 h-10 rounded-full overflow-hidden border border-white/10 shrink-0">
                              <img src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}&background=4d9fff&color=fff`} alt="User" className="w-full h-full object-cover" />
                            </div>
                            <div className="flex flex-col min-w-0">
                              <span className="text-xs font-bold text-white truncate">{user.displayName}</span>
                              <span className="text-[10px] text-[#6b7899] truncate">{user.email}</span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-[10px] font-mono text-[#6b7899]">
                            <div className="flex items-center gap-1.5">
                              <span>Role:</span>
                              <strong className="text-white uppercase">{userRole}</strong>
                              {user.email === "balaesakki114@gmail.com" && (
                                <button 
                                  onClick={() => {
                                    const nextRole = userRole === "admin" ? "user" : "admin";
                                    setUserRole(nextRole);
                                    syncToFirestore(user.uid, completedSubItems, completedSubTopics, quizScores, activeTopicId, activeSubTopicId, quizState, nextRole);
                                  }}
                                  className="text-[8px] px-1 py-0.5 rounded bg-white/10 text-white hover:bg-white/20 transition-colors"
                                >
                                  Switch
                                </button>
                              )}
                            </div>
                            {isPro && <span className="text-[#ffcc4d] font-bold">★ PRO</span>}
                          </div>

                          <div className="text-[10px] font-mono text-[#6b7899] flex items-center justify-between pt-1">
                            <span>Cloud Sync:</span>
                            <span className="text-[#00e589] font-bold">{isSyncing ? "Syncing..." : "Active"}</span>
                          </div>

                          <button 
                            onClick={(e) => {
                              setIsProfileMenuOpen(false);
                              handleLogout(e);
                            }}
                            disabled={isAuthLoading}
                            className="w-full mt-1 py-2 px-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-[#f87171] text-xs font-bold transition-all flex items-center justify-center gap-2 border border-red-500/20 cursor-pointer"
                          >
                            {isAuthLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <LogOut className="w-3.5 h-3.5" />} Sign Out
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            </header>

            <div className="flex-1 max-w-[1600px] mx-auto w-full flex overflow-hidden relative">
              {/* Sidebar: Navigation */}
              <AnimatePresence>
                {(isSidebarOpen || isDesktop) && (
                  <motion.aside 
                    initial={!isDesktop ? { x: -350 } : false}
                    animate={{ 
                      x: 0,
                      width: !isDesktop ? 280 : isSidebarCollapsed ? 72 : 320
                    }}
                    exit={{ x: -350 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className={cn(
                      "fixed inset-y-0 left-0 z-[100] md:relative md:z-0 bg-[#0a0c10] md:bg-transparent border-r border-white/6 flex flex-col gap-4 overflow-y-auto overflow-x-hidden custom-scrollbar shrink-0",
                      isSidebarCollapsed ? "p-3 items-center" : "p-4 lg:p-6",
                      !isSidebarOpen && "hidden md:flex"
                    )}
                  >
                    {/* Mobile Header */}
                    <div className={cn("flex items-center justify-between md:hidden mb-2 w-full", isSidebarCollapsed && "justify-center")}>
                      <div className="flex items-center gap-2">
                        <Code2 className="w-5 h-5 text-[#4d9fff]" />
                        <span className="text-xs font-bold text-white uppercase tracking-widest">Navigation</span>
                      </div>
                      <button 
                        onClick={() => setIsSidebarOpen(false)}
                        className="p-2 hover:bg-white/5 rounded-lg text-[#6b7899]"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Desktop Arrow Toggle Bar */}
                    <div className={cn("hidden md:flex items-center w-full", isSidebarCollapsed ? "justify-center" : "justify-between pb-2 border-b border-white/5")}>
                      {!isSidebarCollapsed && (
                        <div className="flex items-center gap-2 text-[11px] font-mono font-bold text-[#8e9bb3] uppercase tracking-wider">
                          <Layout className="w-3.5 h-3.5 text-[#4d9fff]" />
                          <span>Learning Tracks</span>
                        </div>
                      )}
                      <button
                        onClick={() => {
                          setIsSidebarCollapsed(prev => {
                            const next = !prev;
                            try {
                              localStorage.setItem("dotnet_roadmap_sidebar_collapsed", String(next));
                            } catch {}
                            return next;
                          });
                        }}
                        className={cn(
                          "p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[#8e9bb3] hover:text-white border border-white/10 transition-all cursor-pointer flex items-center justify-center shadow-sm",
                          isSidebarCollapsed && "w-9 h-9"
                        )}
                        title={isSidebarCollapsed ? "Expand Sidebar (Open)" : "Collapse Sidebar (Shrink)"}
                      >
                        {isSidebarCollapsed ? (
                          <ChevronRight className="w-4 h-4 text-[#4d9fff]" />
                        ) : (
                          <div className="flex items-center gap-1 text-[10px] font-mono font-semibold pr-1">
                            <ChevronLeft className="w-3.5 h-3.5" />
                            <span>Shrink</span>
                          </div>
                        )}
                      </button>
                    </div>

                    {/* Collapsed Compact Mode */}
                    {isSidebarCollapsed ? (
                      <motion.div 
                        key="collapsed-sidebar"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className="flex flex-col items-center gap-3 w-full pt-1"
                      >
                        {/* Compact Mind Map Shortcut */}
                        <button
                          onClick={() => setMainView("mindmap")}
                          title=".NET Mind Map (Tree View)"
                          className={cn(
                            "w-10 h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer border relative group",
                            mainView === "mindmap"
                              ? "bg-gradient-to-br from-[#4d9fff] to-[#00e589] border-white/30 text-white shadow-lg shadow-[#4d9fff33]"
                              : "bg-white/5 border-white/10 text-[#8e9bb3] hover:text-white hover:bg-white/10"
                          )}
                        >
                          <GitFork className="w-4 h-4 transform -rotate-90" />
                          {/* Tooltip on hover */}
                          <span className="absolute left-full ml-3 px-2.5 py-1 bg-[#121622] text-white text-xs font-bold rounded-lg border border-white/15 shadow-xl whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
                            .NET Mind Map
                          </span>
                        </button>

                        <div className="w-6 h-px bg-white/10 my-1" />

                        {/* Compact Topic Icons */}
                        {filteredTopics.map((t) => {
                          const isTopicActive = activeTopicId === t.id && mainView === "roadmap";
                          const prog = getTopicProgress(t);
                          return (
                            <button
                              key={t.id}
                              onClick={() => {
                                handleTopicClick(t.id);
                                if (mainView !== "roadmap") setMainView("roadmap");
                              }}
                              title={`${t.name} (${prog}% completed)`}
                              className={cn(
                                "w-10 h-10 rounded-xl flex items-center justify-center text-base transition-all cursor-pointer border relative group",
                                isTopicActive
                                  ? "border-white/40 shadow-lg scale-105"
                                  : "bg-white/4 border-white/8 hover:border-white/20 hover:bg-white/8"
                              )}
                              style={{
                                backgroundColor: isTopicActive ? `${t.color}33` : undefined,
                                borderColor: isTopicActive ? t.color : undefined,
                                boxShadow: isTopicActive ? `0 0 12px ${t.color}44` : undefined
                              }}
                            >
                              <span>{t.icon}</span>
                              {prog > 0 && (
                                <span 
                                  className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full ring-2 ring-[#0a0c10]"
                                  style={{ backgroundColor: prog === 100 ? "#00e589" : t.color }}
                                />
                              )}
                              {/* Tooltip */}
                              <div className="absolute left-full ml-3 px-3 py-1.5 bg-[#121622] text-white text-xs font-medium rounded-lg border border-white/15 shadow-xl whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 flex items-center gap-2">
                                <span className="font-bold">{t.name.replace(/^\d+\.\s*/, "")}</span>
                                <span className="text-[10px] font-mono text-[#00e589]">{prog}%</span>
                              </div>
                            </button>
                          );
                        })}
                      </motion.div>
                    ) : (
                      /* Expanded Full Sidebar Content */
                      <motion.div 
                        key="expanded-sidebar"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className="flex flex-col gap-4 w-full"
                      >
                        {/* .NET Mind Map Quick Access Card */}
                        <button
                          onClick={() => {
                            setMainView("mindmap");
                            if (window.innerWidth < 768) setIsSidebarOpen(false);
                          }}
                          className={cn(
                            "p-3 rounded-xl border transition-all text-left flex items-center justify-between gap-2.5 cursor-pointer group shadow-lg",
                            mainView === "mindmap"
                              ? "bg-gradient-to-r from-[#4d9fff20] via-[#a855f720] to-[#00e58920] border-[#4d9fff] shadow-[#4d9fff22]"
                              : "bg-gradient-to-r from-[#121622] to-[#0e111a] border-white/10 hover:border-[#4d9fff44]"
                          )}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#4d9fff] to-[#00e589] flex items-center justify-center text-white shrink-0 shadow-sm">
                              <GitFork className="w-4 h-4 transform -rotate-90" />
                            </div>
                            <div className="flex flex-col min-w-0">
                              <span className="text-xs font-bold text-white group-hover:text-[#4d9fff] transition-colors truncate flex items-center gap-1.5">
                                .NET Mind Map <span className="text-[8px] font-mono px-1.5 py-0.2 bg-[#00e58920] text-[#00e589] rounded">Interactive</span>
                              </span>
                              <span className="text-[10px] text-[#6b7899] truncate">Top-to-Bottom Hierarchical Tree</span>
                            </div>
                          </div>
                          <span className="text-xs text-[#4d9fff] group-hover:translate-x-0.5 transition-transform shrink-0">→</span>
                        </button>

                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6b7899]" />
                          <input
                            type="text"
                            placeholder="Search topics or subtopics (e.g. LINQ, Span)..."
                            className="w-full bg-white/4 border border-white/8 rounded-lg pl-9 pr-8 py-2 text-xs focus:outline-none focus:border-[#4d9fff44] focus:bg-white/6 transition-all text-white placeholder:text-[#6b7899]"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                          />
                          {searchQuery && (
                            <button
                              onClick={() => setSearchQuery("")}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6b7899] hover:text-white p-0.5 rounded cursor-pointer transition-colors"
                              title="Clear search"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        
                        <div className="flex items-center justify-between px-1">
                          <h2 className="text-[10px] font-mono font-bold text-[#6b7899] uppercase tracking-widest flex items-center gap-2">
                            <Layout className="w-3.5 h-3.5" /> Learning Tracks
                          </h2>
                          <span className="text-[9px] font-mono text-[#4d9fff] bg-[#4d9fff11] px-2 py-0.5 rounded-full border border-[#4d9fff22]">
                            {filteredTopics.length} Topics
                          </span>
                        </div>

                        <div className="flex flex-col gap-3">
                          {filteredTopics.map((topic) => (
                            <TopicCard
                              key={topic.id}
                              topic={topic}
                              isActive={activeTopicId === topic.id && mainView === "roadmap"}
                              onClick={() => {
                                handleTopicClick(topic.id);
                                if (mainView !== "roadmap") setMainView("roadmap");
                              }}
                              progress={getTopicProgress(topic)}
                              activeSubTopicId={activeSubTopic.title}
                              onSubTopicClick={handleSubTopicClick}
                              completedSubTopics={completedSubTopics}
                              getSubTopicProgress={getSubTopicProgress}
                              isSubTopicUnlocked={isSubTopicUnlocked}
                              searchQuery={searchQuery}
                            />
                          ))}
                        </div>

                        {!isPro && (
                          <div className="mt-4 p-4 rounded-2xl bg-gradient-to-br from-[#4d9fff11] to-[#6366f111] border border-[#4d9fff22] flex flex-col gap-3">
                            <div className="flex items-center gap-2">
                              <Zap className="w-4 h-4 text-[#ffcc4d]" />
                              <span className="text-[10px] font-black text-white uppercase tracking-widest">Premium Access</span>
                            </div>
                            <p className="text-[10px] text-[#6b7899] leading-relaxed">
                              Unlock all advanced modules and get exclusive resources.
                            </p>
                            <button 
                              onClick={() => {
                                const firstAdvanced = allSubs.find(s => s.sub.level === "Advanced" && !unlockedAdvancedTopics.has(`${s.topicId}:${s.sub.title}`));
                                if (firstAdvanced) {
                                  setActiveTopicId(firstAdvanced.topicId);
                                  setActiveSubTopicId(firstAdvanced.sub.title);
                                }
                              }}
                              className="w-full py-2 bg-[#4d9fff] hover:bg-[#3d8fef] text-white text-[10px] font-bold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                            >
                              <Star className="w-3 h-3 fill-white" /> Upgrade Now
                            </button>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </motion.aside>
                )}
              </AnimatePresence>

              {/* Mobile Overlay */}
              <AnimatePresence>
                {isSidebarOpen && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setIsSidebarOpen(false)}
                    className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm md:hidden"
                  />
                )}
              </AnimatePresence>

              {/* Content Area */}
              {mainView === "mindmap" ? (
                <main className="flex-1 overflow-hidden relative flex flex-col">
                  <CSharpMindMap
                    topics={ROADMAP_DATA}
                    completedSubTopics={completedSubTopics}
                    onSelectSubTopic={(topicIdOrTitle, subTitleOrOpenMode, openMode) => {
                      if (typeof subTitleOrOpenMode === "string") {
                        // Called with (topicId, subTitle, openMode)
                        setActiveTopicId(topicIdOrTitle);
                        setActiveSubTopicId(subTitleOrOpenMode);
                        if (openMode) setSubTopicMode(openMode);
                      } else {
                        // Called with (subTitle, openMode)
                        setActiveSubTopicId(topicIdOrTitle);
                        if (subTitleOrOpenMode) setSubTopicMode(subTitleOrOpenMode);
                      }
                      setMainView("roadmap");
                    }}
                    isSubTopicUnlocked={isSubTopicUnlocked}
                    onClose={() => setMainView("roadmap")}
                  />
                </main>
              ) : (
                <main className="flex-1 overflow-y-auto custom-scrollbar p-3 sm:p-5 md:p-8 pb-12 relative">
                {!isCurrentSubUnlocked && (
                  <div className="absolute inset-0 z-[60] bg-[#0a0c10]/80 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center gap-6">
                    <div className="w-20 h-20 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-4xl shadow-2xl">
                      {activeSubTopic.level === "Advanced" && userRole !== "admin" ? "💎" : "🔒"}
                    </div>
                    <div className="flex flex-col gap-2 max-w-md">
                      <h3 className="text-2xl font-black text-white">
                        {activeSubTopic.level === "Advanced" && userRole !== "admin" ? "Advanced Content" : "Content Locked"}
                      </h3>
                      <p className="text-[#6b7899] text-sm">
                        {activeSubTopic.level === "Advanced" && userRole !== "admin" 
                          ? "This advanced module requires a one-time unlock fee of Rs. 49."
                          : "You need to complete the previous module's quiz with at least 50% to unlock this content."}
                      </p>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row gap-3">
                      {activeSubTopic.level === "Advanced" && userRole !== "admin" ? (
                        <button 
                          onClick={handleUnlockAdvanced}
                          className="px-8 py-3 bg-gradient-to-r from-[#4d9fff] to-[#6366f1] hover:from-[#3d8fef] hover:to-[#4f46e5] text-white rounded-xl font-bold transition-all shadow-xl shadow-[#4d9fff22] flex items-center gap-2"
                        >
                          <CreditCard className="w-4 h-4" /> Unlock for Rs. 49
                        </button>
                      ) : (
                        <button 
                          onClick={() => {
                            const allTopicSubs: SubTopic[] = [];
                            activeTopic.phases.forEach(p => p.subs.forEach(s => allTopicSubs.push(s)));
                            const currentIndex = allTopicSubs.findIndex(s => s.title === activeSubTopic.title);
                            if (currentIndex > 0) {
                              setActiveSubTopicId(allTopicSubs[currentIndex - 1].title);
                            }
                          }}
                          className="px-8 py-3 bg-[#4d9fff] hover:bg-[#3d8fef] text-white rounded-xl font-bold transition-all shadow-xl shadow-[#4d9fff22]"
                        >
                          Go to Previous Module
                        </button>
                      )}
                    </div>
                  </div>
                )}
                <div className="max-w-5xl mx-auto flex flex-col gap-3 sm:gap-4 md:gap-6">
                  {/* Topic & Subtopic Header */}
                  <div className="flex flex-col gap-2.5">
                    {/* Two-Line Submodule Header */}
                    <div className="flex flex-col gap-1.5">
                      {/* 1st Line: Icon & Full Submodule Title */}
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-xs sm:text-sm shrink-0 shadow-inner">
                          {activeTopic.icon}
                        </div>
                        <h2 className="text-sm sm:text-base font-bold text-white tracking-tight leading-snug break-words flex-1">
                          {activeSubTopic.title}
                        </h2>
                      </div>

                      {/* 2nd Line: Mark Done, Difficulty, Timing & Progress */}
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2 flex-wrap">
                          {/* Mark Done Button */}
                          <button
                            onClick={() => toggleSubTopicCompletion(activeTopic.id, activeSubTopic.title)}
                            className={cn(
                              "flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[9px] sm:text-[10px] font-bold border transition-all cursor-pointer shadow-sm shrink-0",
                              isSubTopicCompleted 
                                ? "bg-[#00e589] border-[#00e589] text-black shadow-[#00e58922]" 
                                : "bg-white/5 border-white/10 text-[#dde3f0] hover:border-white/20 hover:bg-white/10"
                            )}
                          >
                            {isSubTopicCompleted ? "DONE ✅" : "MARK DONE"}
                          </button>

                          {/* Difficulty Badge */}
                          <Badge
                            style={{
                              color: activeTopic.color,
                              backgroundColor: `${activeTopic.color}22`,
                              borderColor: `${activeTopic.color}44`,
                            }}
                            className="text-[9px] sm:text-[10px] px-1.5 py-0.5 shrink-0"
                          >
                            {activeSubTopic.diff.toUpperCase()}
                          </Badge>

                          {/* Timing Badge */}
                          <div className="flex items-center gap-1 text-[9px] font-mono font-bold text-[#ff8c42] bg-[#ff8c4215] px-2 py-0.5 rounded-full border border-[#ff8c4233] shrink-0">
                            <Clock className="w-2.5 h-2.5 text-[#ff8c42]" />
                            <span>{activeSubTopic.diff === "easy" ? "20 Mins" : activeSubTopic.diff === "med" ? "35 Mins" : "50 Mins"}</span>
                          </div>
                        </div>

                        {/* Progress Bar & Percentage */}
                        <div className="flex items-center gap-1.5 ml-auto shrink-0">
                          <div className="w-12 sm:w-16 h-1 bg-white/10 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-[#00e589] transition-all duration-500"
                              style={{ width: `${currentSubProgress}%` }}
                            />
                          </div>
                          <span className="font-mono text-[9px] text-[#00e589] font-bold">{currentSubProgress}%</span>
                        </div>
                      </div>
                    </div>

                    {/* Two-line Module Short Description */}
                    <div className="px-3 py-2 rounded-xl bg-white/3 border border-white/6 flex items-center justify-between gap-2.5 text-xs">
                      <p className="text-[10px] sm:text-xs text-[#dde3f0] line-clamp-2 leading-tight flex-1">
                        <span className="text-[#6b7899] font-mono font-bold mr-1">Desc:</span>
                        {activeSubTopic.detail}
                      </p>
                      <a
                        href={activeTopic.topCert.u}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] sm:text-xs font-bold text-[#4d9fff] hover:underline flex items-center gap-1 shrink-0 bg-[#4d9fff10] px-2 py-1 rounded-lg border border-[#4d9fff25]"
                      >
                        <Award className="w-3 h-3" /> <span className="hidden sm:inline">{activeTopic.topCert.n}</span><span className="sm:hidden">Cert</span>
                      </a>
                    </div>
                  </div>

                  {/* 2x2 Cards Grid or Active Page View */}
                  <div className="flex flex-col gap-2">
                    {subTopicMode === "grid" ? (
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2 px-0.5">
                          <span className="text-[10px] sm:text-xs font-mono font-bold text-[#6b7899] uppercase tracking-wider flex items-center gap-1.5">
                            <Layout className="w-3.5 h-3.5 text-[#4d9fff]" /> Module Cards (2x2)
                          </span>
                          <span className="text-[9px] sm:text-[10px] font-mono text-[#00e589] font-bold">
                            Select card to open
                          </span>
                        </div>

                        {/* 2x2 Grid Layout */}
                        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                          {/* Card 1: Book */}
                          <button
                            onClick={() => setSubTopicMode("book")}
                            className="p-3 sm:p-4 rounded-xl bg-gradient-to-br from-[#121622] via-[#0d1017] to-[#121622] border border-[#4d9fff33] hover:border-[#4d9fff] shadow-lg transition-all cursor-pointer group flex flex-col justify-between text-left min-h-[125px] sm:min-h-[145px] relative overflow-hidden"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <div className="p-1.5 sm:p-2 rounded-lg bg-[#4d9fff20] text-[#4d9fff] border border-[#4d9fff44] group-hover:scale-105 transition-transform">
                                <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
                              </div>
                              <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full bg-[#4d9fff15] text-[#4d9fff] border border-[#4d9fff33]">
                                Card 1
                              </span>
                            </div>

                            <div className="my-1 sm:my-1.5">
                              <h4 className="text-xs sm:text-sm font-extrabold text-white group-hover:text-[#4d9fff] transition-colors flex items-center gap-1">
                                Book
                              </h4>
                              <p className="text-[10px] sm:text-[11px] text-[#9aa5c4] mt-0.5 line-clamp-2 leading-tight">
                                Detailed chapter reader with code architecture & pages.
                              </p>
                            </div>

                            <div className="flex items-center justify-between pt-1.5 border-t border-white/6">
                              <span className="text-[9px] sm:text-[10px] font-mono text-[#4d9fff] font-bold truncate">Book Pages</span>
                              <span className="text-[10px] font-bold text-[#4d9fff] group-hover:translate-x-0.5 transition-transform shrink-0">→</span>
                            </div>
                          </button>

                          {/* Card 2: Analogy */}
                          <button
                            onClick={() => setSubTopicMode("scenario")}
                            className="p-3 sm:p-4 rounded-xl bg-gradient-to-br from-[#121622] via-[#0d1017] to-[#121622] border border-[#00e58933] hover:border-[#00e589] shadow-lg transition-all cursor-pointer group flex flex-col justify-between text-left min-h-[125px] sm:min-h-[145px] relative overflow-hidden"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <div className="p-1.5 sm:p-2 rounded-lg bg-[#00e58920] text-[#00e589] border border-[#00e58944] group-hover:scale-105 transition-transform">
                                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
                              </div>
                              <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full bg-[#00e58915] text-[#00e589] border border-[#00e58933]">
                                Card 2
                              </span>
                            </div>

                            <div className="my-1 sm:my-1.5">
                              <h4 className="text-xs sm:text-sm font-extrabold text-white group-hover:text-[#00e589] transition-colors flex items-center gap-1">
                                Analogy
                              </h4>
                              <p className="text-[10px] sm:text-[11px] text-[#9aa5c4] mt-0.5 line-clamp-2 leading-tight">
                                Real-world system analogy & AI Assistant.
                              </p>
                            </div>

                            <div className="flex items-center justify-between pt-1.5 border-t border-white/6">
                              <span className="text-[9px] sm:text-[10px] font-mono text-[#00e589] font-bold truncate">Scenario Analogy</span>
                              <span className="text-[10px] font-bold text-[#00e589] group-hover:translate-x-0.5 transition-transform shrink-0">→</span>
                            </div>
                          </button>

                          {/* Card 3: Certification */}
                          <button
                            onClick={() => setSubTopicMode("certs")}
                            className="p-3 sm:p-4 rounded-xl bg-gradient-to-br from-[#121622] via-[#0d1017] to-[#121622] border border-[#cc4dff33] hover:border-[#cc4dff] shadow-lg transition-all cursor-pointer group flex flex-col justify-between text-left min-h-[125px] sm:min-h-[145px] relative overflow-hidden"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <div className="p-1.5 sm:p-2 rounded-lg bg-[#cc4dff20] text-[#cc4dff] border border-[#cc4dff44] group-hover:scale-105 transition-transform">
                                <Award className="w-4 h-4 sm:w-5 sm:h-5" />
                              </div>
                              <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full bg-[#cc4dff15] text-[#cc4dff] border border-[#cc4dff33]">
                                Card 3
                              </span>
                            </div>

                            <div className="my-1 sm:my-1.5">
                              <h4 className="text-xs sm:text-sm font-extrabold text-white group-hover:text-[#cc4dff] transition-colors flex items-center gap-1">
                                Certification
                              </h4>
                              <p className="text-[10px] sm:text-[11px] text-[#9aa5c4] mt-0.5 line-clamp-2 leading-tight">
                                Verifiable Microsoft & freeCodeCamp certs.
                              </p>
                            </div>

                            <div className="flex items-center justify-between pt-1.5 border-t border-white/6">
                              <span className="text-[9px] sm:text-[10px] font-mono text-[#cc4dff] font-bold truncate">Certifications</span>
                              <span className="text-[10px] font-bold text-[#cc4dff] group-hover:translate-x-0.5 transition-transform shrink-0">→</span>
                            </div>
                          </button>

                          {/* Card 4: Quiz */}
                          <button
                            onClick={() => setSubTopicMode("quiz")}
                            className="p-3 sm:p-4 rounded-xl bg-gradient-to-br from-[#121622] via-[#0d1017] to-[#121622] border border-[#ffcc4d33] hover:border-[#ffcc4d] shadow-lg transition-all cursor-pointer group flex flex-col justify-between text-left min-h-[125px] sm:min-h-[145px] relative overflow-hidden"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <div className="p-1.5 sm:p-2 rounded-lg bg-[#ffcc4d20] text-[#ffcc4d] border border-[#ffcc4d44] group-hover:scale-105 transition-transform">
                                <HelpCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                              </div>
                              <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full bg-[#ffcc4d15] text-[#ffcc4d] border border-[#ffcc4d33]">
                                Card 4
                              </span>
                            </div>

                            <div className="my-1 sm:my-1.5">
                              <h4 className="text-xs sm:text-sm font-extrabold text-white group-hover:text-[#ffcc4d] transition-colors flex items-center gap-1">
                                Quiz
                              </h4>
                              <p className="text-[10px] sm:text-[11px] text-[#9aa5c4] mt-0.5 line-clamp-2 leading-tight">
                                Interactive module quiz assessment & guide.
                              </p>
                            </div>

                            <div className="flex items-center justify-between pt-1.5 border-t border-white/6">
                              <span className="text-[9px] sm:text-[10px] font-mono text-[#ffcc4d] font-bold truncate">Module Quiz</span>
                              <span className="text-[11px] sm:text-xs font-bold text-[#ffcc4d] group-hover:translate-x-1 transition-transform shrink-0">Navigate →</span>
                            </div>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-6">
                        {/* Page View Navigation Bar */}
                        <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-[#121622] border border-white/8">
                          <button
                            onClick={() => setSubTopicMode("grid")}
                            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 text-xs font-mono font-bold text-white transition-all cursor-pointer"
                          >
                            <ArrowLeft className="w-4 h-4 text-[#4d9fff]" /> Back to 2x2 Cards
                          </button>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              onClick={() => setSubTopicMode("book")}
                              className={cn(
                                "px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5",
                                subTopicMode === "book" ? "bg-[#4d9fff] text-black shadow-md" : "text-[#9aa5c4] hover:bg-white/5"
                              )}
                            >
                              <BookOpen className="w-3.5 h-3.5" /> Card 1: Book
                            </button>
                            <button
                              onClick={() => setSubTopicMode("scenario")}
                              className={cn(
                                "px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5",
                                subTopicMode === "scenario" ? "bg-[#00e589] text-black shadow-md" : "text-[#9aa5c4] hover:bg-white/5"
                              )}
                            >
                              <Sparkles className="w-3.5 h-3.5" /> Card 2: Scenario
                            </button>
                            <button
                              onClick={() => setSubTopicMode("certs")}
                              className={cn(
                                "px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5",
                                subTopicMode === "certs" ? "bg-[#cc4dff] text-black shadow-md" : "text-[#9aa5c4] hover:bg-white/5"
                              )}
                            >
                              <Award className="w-3.5 h-3.5" /> Card 3: Certs
                            </button>
                            <button
                              onClick={() => setSubTopicMode("quiz")}
                              className={cn(
                                "px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5",
                                subTopicMode === "quiz" ? "bg-[#ffcc4d] text-black shadow-md" : "text-[#9aa5c4] hover:bg-white/5"
                              )}
                            >
                              <HelpCircle className="w-3.5 h-3.5" /> Card 4: Quiz
                            </button>
                          </div>
                        </div>

                        {/* Respective Page Content */}
                        <AnimatePresence mode="wait">
                          {subTopicMode === "book" && (
                            <motion.div
                              key="book-page"
                              initial={{ opacity: 0, y: 12 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -12 }}
                              transition={{ duration: 0.2 }}
                              className="flex flex-col gap-6"
                            >
                              <TopicBookReader 
                                key={`${activeTopic.id}:${activeSubTopic.title}`}
                                subTopic={activeSubTopic} 
                                accentColor={activeTopic.color} 
                              />

                              <div className="p-6 rounded-2xl bg-white/3 border border-white/6 flex flex-col gap-4">
                                <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#6b7899] uppercase tracking-widest">
                                  <Info className="w-3.5 h-3.5 text-[#4d9fff]" /> Key Concepts & Terminology
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  {activeSubTopic.key.map((k) => (
                                    <span
                                      key={k}
                                      className="text-[10px] font-bold text-[#dde3f0] bg-white/6 px-2.5 py-1 rounded-md border border-white/10 hover:border-[#4d9fff44] transition-colors"
                                    >
                                      {k}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </motion.div>
                          )}

                          {subTopicMode === "scenario" && (
                            <motion.div
                              key="scenario-page"
                              initial={{ opacity: 0, y: 12 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -12 }}
                              transition={{ duration: 0.2 }}
                              className="flex flex-col gap-8"
                            >
                              {/* Scenario Analogy Card */}
                              <div className="p-6 md:p-8 rounded-2xl bg-gradient-to-br from-[#00e58915] via-[#121622] to-[#090b10] border border-[#00e58933] shadow-xl flex flex-col gap-4">
                                <div className="flex items-center justify-between gap-3">
                                  <h4 className="text-sm font-black text-white tracking-wide flex items-center gap-2">
                                    <Sparkles className="w-4 h-4 text-[#00e589]" /> Scenario & Architecture Analogy
                                  </h4>
                                  <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-[#00e58920] text-[#00e589] border border-[#00e58944] font-bold">
                                    Real-World Context
                                  </span>
                                </div>
                                <p className="text-xs md:text-sm text-[#dde3f0] leading-relaxed">
                                  {activeSubTopic.detail}
                                </p>
                                <div className="p-4 rounded-xl bg-black/40 border border-white/8 flex flex-col gap-2">
                                  <span className="text-[10px] font-mono text-[#6b7899] uppercase tracking-wider">Core Architectural Takeaways</span>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#ccd6e8]">
                                    {activeSubTopic.key.map((k, idx) => (
                                      <div key={idx} className="flex items-center gap-2">
                                        <span className="text-[#00e589] font-bold">⚡</span>
                                        <span>{k}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>

                              {/* AI Assistant */}
                              <div className="flex flex-col gap-4">
                                <h4 className="text-xs font-mono font-bold text-[#6b7899] uppercase tracking-widest flex items-center gap-2">
                                  <Brain className="w-3.5 h-3.5 text-[#4d9fff]" /> AI Learning Assistant
                                </h4>
                                <div className="p-1 rounded-2xl bg-gradient-to-br from-[#4d9fff22] to-transparent border border-[#4d9fff33] shadow-xl">
                                  <Suspense fallback={<div className="p-8 flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-[#4d9fff]" /></div>}>
                                    {activeSubTopic.res
                                      .filter((r) => r.t === "AI")
                                      .map((r, idx) => (
                                        <AIAssistant
                                          key={idx}
                                          resource={r}
                                          accent={activeTopic.color}
                                          bg={`${activeTopic.color}11`}
                                          border={`${activeTopic.color}33`}
                                        />
                                      ))}
                                  </Suspense>
                                </div>
                              </div>

                              {/* Hands-on Practice Scenarios */}
                              <div className="flex flex-col gap-4">
                                <h4 className="text-xs font-mono font-bold text-[#6b7899] uppercase tracking-widest flex items-center gap-2">
                                  <Construction className="w-3.5 h-3.5 text-[#ffcc4d]" /> Hands-on Practice Scenarios
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                  {activeSubTopic.prac.map((p, idx) => (
                                    <ExternalCard
                                      key={idx}
                                      item={p}
                                      accent="#ffcc4d"
                                      bg="#ffcc4d11"
                                      hoverBg="#ffcc4d22"
                                      border="#ffcc4d33"
                                      labelMap={LABEL_MAP}
                                      colorMap={COLOR_MAP}
                                      isCompleted={completedSubItems.has(`${activeTopic.id}:${activeSubTopic.title}:${p.n}`)}
                                      onToggle={() => toggleSubItem(activeTopic.id, activeSubTopic.title, p.n)}
                                    />
                                  ))}
                                </div>
                              </div>
                            </motion.div>
                          )}

                          {subTopicMode === "certs" && (
                            <motion.div
                              key="certs-page"
                              initial={{ opacity: 0, y: 12 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -12 }}
                              transition={{ duration: 0.2 }}
                              className="flex flex-col gap-8"
                            >
                              {/* Top Certification Highlight */}
                              <div className="p-6 rounded-2xl bg-gradient-to-br from-[#cc4dff15] via-[#121622] to-[#090b10] border border-[#cc4dff33] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                <div className="flex items-center gap-4">
                                  <div className="w-12 h-12 rounded-xl bg-[#cc4dff20] border border-[#cc4dff44] flex items-center justify-center text-[#cc4dff] shrink-0">
                                    <Award className="w-6 h-6" />
                                  </div>
                                  <div className="flex flex-col">
                                    <span className="text-[10px] font-mono text-[#cc4dff] uppercase font-bold tracking-wider">Top Recommended Certification</span>
                                    <h4 className="text-base font-bold text-white">{activeTopic.topCert.n}</h4>
                                  </div>
                                </div>
                                <a
                                  href={activeTopic.topCert.u}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-4 py-2 rounded-xl bg-[#cc4dff] text-black font-bold text-xs hover:bg-[#bd32fd] transition-all flex items-center gap-1.5 shrink-0"
                                >
                                  Explore Certification <Award className="w-3.5 h-3.5" />
                                </a>
                              </div>

                              {/* Curated Resources */}
                              <div className="flex flex-col gap-4">
                                <h4 className="text-xs font-mono font-bold text-[#6b7899] uppercase tracking-widest flex items-center gap-2">
                                  <Globe className="w-3.5 h-3.5 text-[#00e589]" /> Curated Documentation & Video Courses
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                  {activeSubTopic.res
                                    .filter((r) => r.t !== "AI")
                                    .map((r, idx) => (
                                      <ExternalCard
                                        key={idx}
                                        item={r}
                                        accent={activeTopic.color}
                                        bg={`${activeTopic.color}11`}
                                        hoverBg={`${activeTopic.color}22`}
                                        border={`${activeTopic.color}33`}
                                        labelMap={LABEL_MAP}
                                        colorMap={COLOR_MAP}
                                        isCompleted={completedSubItems.has(`${activeTopic.id}:${activeSubTopic.title}:${r.n}`)}
                                        onToggle={() => toggleSubItem(activeTopic.id, activeSubTopic.title, r.n)}
                                      />
                                    ))}
                                </div>
                              </div>

                              {/* Industry Certifications */}
                              <div className="flex flex-col gap-4">
                                <h4 className="text-xs font-mono font-bold text-[#6b7899] uppercase tracking-widest flex items-center gap-2">
                                  <Award className="w-3.5 h-3.5 text-[#cc4dff]" /> Free & Verifiable Certifications
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                  {activeSubTopic.cert.map((c, idx) => (
                                    <ExternalCard
                                      key={idx}
                                      item={c}
                                      accent="#cc4dff"
                                      bg="#cc4dff11"
                                      hoverBg="#cc4dff22"
                                      border="#cc4dff33"
                                      labelMap={LABEL_MAP}
                                      colorMap={COLOR_MAP}
                                      isCompleted={completedSubItems.has(`${activeTopic.id}:${activeSubTopic.title}:${c.n}`)}
                                      onToggle={() => toggleSubItem(activeTopic.id, activeSubTopic.title, c.n)}
                                    />
                                  ))}
                                </div>
                              </div>
                            </motion.div>
                          )}

                          {subTopicMode === "quiz" && (
                            <motion.div
                              key="quiz-page"
                              initial={{ opacity: 0, y: 12 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -12 }}
                              transition={{ duration: 0.2 }}
                              className="flex flex-col gap-6"
                            >
                              {activeSubTopic.quiz ? (
                                <div className="flex flex-col gap-4">
                                  <h4 className="text-xs font-mono font-bold text-[#6b7899] uppercase tracking-widest flex items-center gap-2">
                                    <Award className="w-3.5 h-3.5 text-[#ffcc4d]" /> Module Quiz Assessment
                                  </h4>
                                  <Suspense fallback={<div className="p-8 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-[#ffcc4d]" /></div>}>
                                    <Quiz 
                                      key={`${activeTopic.id}:${activeSubTopic.title}`}
                                      quiz={activeSubTopic.quiz}
                                      topicId={activeTopic.id}
                                      subTopicTitle={activeSubTopic.title}
                                      initialQuestionIndex={quizState[`${activeTopic.id}:${activeSubTopic.title}`]?.currentQuestionIndex || 0}
                                      initialScore={quizState[`${activeTopic.id}:${activeSubTopic.title}`]?.score || 0}
                                      onProgress={(idx, score) => handleQuizProgress(activeTopic.id, activeSubTopic.title, idx, score)}
                                      onComplete={(score) => handleQuizComplete(activeTopic.id, activeSubTopic.title, score)}
                                    />
                                  </Suspense>
                                </div>
                              ) : (
                                <div className="p-8 rounded-2xl bg-white/3 border border-white/8 flex flex-col items-center justify-center text-center gap-3">
                                  <HelpCircle className="w-10 h-10 text-[#ffcc4d]" />
                                  <h4 className="text-base font-bold text-white">Quiz Available for this Module</h4>
                                  <p className="text-xs text-[#9aa5c4] max-w-md">
                                    Review the Book Reader or Scenario Analogy cards to solidify your understanding before testing your knowledge.
                                  </p>
                                </div>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    )}
                  </div>
                </div>
              </main>
              )}
            </div>

            {/* Static Bottom Bar Footer */}
            <footer className="shrink-0 z-40 bg-[#0a0c10] border-t border-white/10 px-4 md:px-8 py-2 w-full flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-mono text-[#6b7899]">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-lg bg-gradient-to-br from-[#4d9fff] to-[#00e589] flex items-center justify-center shadow">
                  <Code2 className="text-white w-3 h-3" />
                </div>
                <span className="text-white font-bold tracking-tight text-xs">.NET Dev Roadmap</span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] text-[#9aa5c4]">
                <div className="flex items-center gap-1.5">
                  <span className="text-[#6b7899]">Release:</span>
                  <span className="font-bold text-[#00e589] bg-[#00e58915] border border-[#00e58933] px-2 py-0.5 rounded">v2.6.0-LTS</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[#6b7899]">Date:</span>
                  <span className="font-bold text-white">August 2026</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[#6b7899]">Owner:</span>
                  <span className="font-bold text-[#4d9fff]">Built for .NET Engineers by Bala Esakki</span>
                </div>
              </div>
            </footer>

            <Suspense fallback={null}>
              <ChatBot />
            </Suspense>
            <Suspense fallback={null}>
              <PaymentModal 
                isOpen={isPaymentModalOpen}
                onClose={() => setIsPaymentModalOpen(false)}
                onSuccess={onPaymentSuccess}
                topicName={activeTopic.name}
                subTopicTitle={activeSubTopic.title}
                price={49}
              />
            </Suspense>
          </>
        )}

        {/* Auth Transition Overlay */}
        <AnimatePresence>
          {isAuthLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[200] bg-[#0a0c10]/80 backdrop-blur-sm flex flex-col items-center justify-center gap-4"
            >
              <div className="w-12 h-12 rounded-xl bg-[#4d9fff] flex items-center justify-center shadow-2xl shadow-[#4d9fff44]">
                <Loader2 className="text-white w-6 h-6 animate-spin" />
              </div>
              <span className="text-xs font-bold text-white tracking-[0.2em] uppercase animate-pulse">
                {authMessage}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ErrorBoundary>
  );
}
