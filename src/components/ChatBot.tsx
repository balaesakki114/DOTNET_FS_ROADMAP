import { useState, useRef, useEffect } from "react";
import { GoogleGenAI } from "@google/genai";
import { motion, AnimatePresence } from "motion/react";
import { MessageCircle, X, Send, Bot, User, Loader2, Minimize2, Maximize2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { cn } from "../lib/utils";

interface Message {
  role: "user" | "model";
  text: string;
}

export function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { role: "model", text: "Hello! I'm your .NET Roadmap Assistant. Ask me anything about DSA, Frontend, System Design, or .NET development!" }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: userMessage }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const model = "gemini-3-flash-preview";
      
      const chat = ai.chats.create({
        model: model,
        config: {
          systemInstruction: `You are an expert .NET Developer Roadmap Assistant. 
          Your goal is to help users understand topics related to:
          1. .NET Development (C#, ASP.NET Core, Entity Framework)
          2. Data Structures & Algorithms (DSA)
          3. Frontend Development (HTML, CSS, JS, TS, React, Redux)
          4. System Design (Scalability, Caching, Messaging, Microservices)
          5. Cloud (Azure services)
          
          Provide detailed, clear, and professional explanations. Use code examples where helpful. 
          If a user asks something unrelated to these topics, politely redirect them back to the roadmap.
          Keep your tone encouraging and technical.`,
        },
      });

      // We send the whole history for context
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const result = await ai.models.generateContent({
        model: model,
        contents: [
          ...history,
          { role: "user", parts: [{ text: userMessage }] }
        ],
        config: {
          systemInstruction: `You are an expert .NET Developer Roadmap Assistant. 
          Your goal is to help users understand topics related to:
          1. .NET Development (C#, ASP.NET Core, Entity Framework)
          2. Data Structures & Algorithms (DSA)
          3. Frontend Development (HTML, CSS, JS, TS, React, Redux)
          4. System Design (Scalability, Caching, Messaging, Microservices)
          5. Cloud (Azure services)
          
          Provide detailed, clear, and professional explanations. Use code examples where helpful. 
          If a user asks something unrelated to these topics, politely redirect them back to the roadmap.
          Keep your tone encouraging and technical.`,
        }
      });

      const responseText = result.text || "I'm sorry, I couldn't generate a response.";
      setMessages((prev) => [...prev, { role: "model", text: responseText }]);
    } catch (error) {
      console.error("ChatBot Error:", error);
      setMessages((prev) => [...prev, { role: "model", text: "Sorry, I encountered an error. Please try again later." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-[100] flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ 
              opacity: 1, 
              y: 0, 
              scale: 1,
              height: isMinimized ? "60px" : "500px",
              width: window.innerWidth < 480 ? "calc(100vw - 2rem)" : "380px"
            }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="bg-[#0f1117] border border-white/12 rounded-2xl shadow-2xl flex flex-col overflow-hidden mb-4"
          >
            {/* Header */}
            <div className="p-4 bg-gradient-to-r from-[#4d9fff22] to-[#00e58922] border-b border-white/8 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#4d9fff] to-[#00e589] flex items-center justify-center">
                  <Bot className="text-white w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white leading-none">Roadmap AI</h3>
                  <span className="text-[10px] text-[#00e589] font-mono font-bold uppercase tracking-wider">Online</span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button 
                  onClick={() => setIsMinimized(!isMinimized)}
                  className="p-1.5 hover:bg-white/6 rounded-md text-[#6b7899] transition-colors"
                >
                  {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
                </button>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 hover:bg-white/6 rounded-md text-[#6b7899] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            {!isMinimized && (
              <>
                <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 custom-scrollbar">
                  {messages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={cn(
                        "flex gap-3 max-w-[85%]",
                        msg.role === "user" ? "self-end flex-row-reverse" : "self-start"
                      )}
                    >
                      <div className={cn(
                        "w-7 h-7 rounded-full shrink-0 flex items-center justify-center",
                        msg.role === "user" ? "bg-[#4d9fff22]" : "bg-[#00e58922]"
                      )}>
                        {msg.role === "user" ? <User className="w-4 h-4 text-[#4d9fff]" /> : <Bot className="w-4 h-4 text-[#00e589]" />}
                      </div>
                      <div className={cn(
                        "p-3 rounded-2xl text-sm leading-relaxed",
                        msg.role === "user" 
                          ? "bg-[#4d9fff] text-white rounded-tr-none" 
                          : "bg-white/5 text-[#dde3f0] border border-white/8 rounded-tl-none"
                      )}>
                        <div className="prose prose-invert prose-sm max-w-none">
                          <ReactMarkdown>
                            {msg.text}
                          </ReactMarkdown>
                        </div>
                      </div>
                    </div>
                  ))}
                  {isLoading && (
                    <div className="flex gap-3 self-start">
                      <div className="w-7 h-7 rounded-full bg-[#00e58922] flex items-center justify-center">
                        <Bot className="w-4 h-4 text-[#00e589]" />
                      </div>
                      <div className="p-3 rounded-2xl bg-white/5 border border-white/8 rounded-tl-none">
                        <Loader2 className="w-4 h-4 text-[#6b7899] animate-spin" />
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="p-4 border-t border-white/8 bg-white/2">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Ask a question..."
                      className="w-full bg-white/4 border border-white/12 rounded-xl pl-4 pr-12 py-3 text-sm focus:outline-none focus:border-[#4d9fff44] focus:bg-white/6 transition-all"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSend()}
                    />
                    <button
                      onClick={handleSend}
                      disabled={isLoading || !input.trim()}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-[#4d9fff] text-white rounded-lg hover:bg-[#3d8fef] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => {
          setIsOpen(true);
          setIsMinimized(false);
        }}
        className={cn(
          "w-14 h-14 rounded-full bg-gradient-to-br from-[#4d9fff] to-[#00e589] flex items-center justify-center shadow-2xl shadow-[#4d9fff44] text-white transition-all",
          isOpen && "scale-0 opacity-0 pointer-events-none"
        )}
      >
        <MessageCircle className="w-7 h-7" />
      </motion.button>
    </div>
  );
}
