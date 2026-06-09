"use client";

import React, { useState, useRef, useEffect } from "react";
import { AssetInputs, LiabilityInputs, InvestorProfile } from "../types";
import { chatAdvisor } from "../actions/chatAdvisor";
import { Send, BrainCircuit, RefreshCw } from "lucide-react";

interface ChatAssistantProps {
  assets: AssetInputs;
  liabilities: LiabilityInputs;
  profile: InvestorProfile;
}

function parseInlineMarkdown(text: string) {
  // Split by bold markers
  const parts = text.split(/\*\*([^*]+)\*\*/g);
  return parts.map((part, idx) => {
    if (idx % 2 === 1) {
      return <strong key={idx} className="font-extrabold text-white">{part}</strong>;
    }
    return part;
  });
}

function formatMessage(content: string) {
  if (!content) return "";
  
  // Split content by paragraph breaks
  const paragraphs = content.split(/\n\n+/);
  
  return paragraphs.map((para, paraIdx) => {
    const lines = para.split("\n").filter(line => line.trim() !== "");
    
    // Check if the lines form a bullet list
    const isBulletList = lines.every(line => line.trim().startsWith("*") || line.trim().startsWith("-"));
    if (isBulletList && lines.length > 0) {
      return (
        <ul key={paraIdx} className="list-disc pl-4 space-y-1.5 mb-3 last:mb-0 text-zinc-300">
          {lines.map((line, lineIdx) => {
            const cleanLine = line.replace(/^[*-\s]+/, "");
            return (
              <li key={lineIdx}>
                {parseInlineMarkdown(cleanLine)}
              </li>
            );
          })}
        </ul>
      );
    }
    
    // Check if the lines form a numbered list
    const isNumberedList = lines.every(line => /^\d+\.\s/.test(line.trim()));
    if (isNumberedList && lines.length > 0) {
      return (
        <ol key={paraIdx} className="list-decimal pl-4 space-y-1.5 mb-3 last:mb-0 text-zinc-300">
          {lines.map((line, lineIdx) => {
            const cleanLine = line.replace(/^\d+\.\s+/, "");
            return (
              <li key={lineIdx}>
                {parseInlineMarkdown(cleanLine)}
              </li>
            );
          })}
        </ol>
      );
    }

    // Otherwise, parse it as a standard paragraph
    return (
      <p key={paraIdx} className="mb-2.5 last:mb-0 text-zinc-200">
        {lines.map((line, lineIdx) => {
          // Check for individual line bullets that might not be grouped
          const isBullet = line.trim().startsWith("*") || line.trim().startsWith("-");
          const isNum = /^\d+\.\s/.test(line.trim());
          
          if (isBullet) {
            return (
              <span key={lineIdx} className="block pl-4 relative before:content-['•'] before:absolute before:left-1 text-zinc-300">
                {parseInlineMarkdown(line.replace(/^[*-\s]+/, ""))}
              </span>
            );
          }
          if (isNum) {
            return (
              <span key={lineIdx} className="block pl-4 relative text-zinc-300">
                <span className="absolute left-0 font-semibold">{line.match(/^\d+\./)?.[0]}</span>
                {parseInlineMarkdown(line.replace(/^\d+\.\s+/, ""))}
              </span>
            );
          }

          return (
            <React.Fragment key={lineIdx}>
              {lineIdx > 0 && <br />}
              {parseInlineMarkdown(line)}
            </React.Fragment>
          );
        })}
      </p>
    );
  });
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export default function ChatAssistant({ assets, liabilities, profile }: ChatAssistantProps) {
  const [input, setInput] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      role: "assistant",
      content: `Greetings! I am AuraWealth AI, your portfolio consultant. I have analyzed your assets, liabilities, and stated goal of **${profile.goal.toUpperCase()}**.
        
How can I assist you further? You can ask me to:
* Outline a monthly budget to pay off your debts.
* Suggest specific tax-advantaged account operations.
* Explain the risks associated with the recommended allocation.`,
    },
  ]);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input.trim();
    setInput("");
    setLoading(true);

    // Append user message
    const updatedMessages = [...messages, { role: "user" as const, content: userText }];
    setMessages(updatedMessages);

    try {
      const result = await chatAdvisor(assets, liabilities, profile, updatedMessages);
      if (result.success && result.reply) {
        setMessages((prev) => [...prev, { role: "assistant" as const, content: result.reply! }]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant" as const,
            content: `Error: ${result.error || "I encountered a communication anomaly. Please try again."}`,
          },
        ]);
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Failed to interface with reasoning server.";
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant" as const,
          content: `Connection failed: ${errMsg}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="flex flex-col bg-zinc-950/95 backdrop-blur-xl border-zinc-900 w-full h-[480px] border-t lg:border-t-0 lg:flex lg:relative lg:h-full lg:w-[380px] lg:min-w-[380px] lg:border-l"
    >
      <div className="w-full h-full flex flex-col relative overflow-hidden">
        {/* Subtle grid pattern background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-5 pointer-events-none" />

        {/* CHAT HEADER */}
        <div className="relative z-10 px-4 py-3.5 border-b border-zinc-800/80 bg-zinc-900/40 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center">
              <BrainCircuit className="w-4.5 h-4.5 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold text-white tracking-tight">AuraWealth AI</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <span className="text-[10px] text-zinc-500 font-medium block">Active Consultation</span>
            </div>
          </div>
        </div>

        {/* MESSAGE LOG SCROLL CONTAINER */}
        <div
          ref={scrollRef}
          className="relative z-10 flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth min-h-0 text-xs"
        >
          {messages.map((msg, idx) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={idx}
                className={`flex ${isUser ? "justify-end" : "justify-start"} animate-fade-in`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed font-medium ${
                    isUser
                      ? "bg-emerald-500 text-black rounded-tr-none font-semibold whitespace-pre-wrap"
                      : "bg-zinc-900/80 border border-zinc-800 text-zinc-200 rounded-tl-none whitespace-normal"
                  }`}
                >
                  {isUser ? msg.content : formatMessage(msg.content)}
                </div>
              </div>
            );
          })}

          {/* Typing Loader */}
          {loading && (
            <div className="flex justify-start animate-pulse">
              <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl rounded-tl-none px-4 py-3 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce [animation-delay:-0.3s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce [animation-delay:-0.15s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce" />
              </div>
            </div>
          )}
        </div>

        {/* CHAT INPUT FIELD FOOTER */}
        <form
          onSubmit={handleSendMessage}
          className="relative z-10 p-3 border-t border-zinc-800/80 bg-zinc-900/20 flex gap-2"
        >
          <input
            type="text"
            placeholder="Ask about debt payoff, saving tips..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 rounded-xl border border-zinc-800 bg-black/40 px-3.5 py-2 text-xs text-white placeholder-zinc-600 outline-none focus:border-emerald-500 focus:bg-black/60 focus:ring-1 focus:ring-emerald-500/20 font-medium"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300 ${
              !input.trim() || loading
                ? "bg-zinc-900 text-zinc-600 border border-zinc-850 cursor-not-allowed"
                : "bg-emerald-500 text-black hover:bg-emerald-400 cursor-pointer shadow-sm active:scale-90"
            }`}
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </form>
      </div>
    </div>
  );
}
