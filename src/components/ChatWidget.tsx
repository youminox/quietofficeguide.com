"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/client-constants";
import { detectUserAmazonRegion } from "@/lib/amazon";

interface RecommendedProduct {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  url: string;
}

interface ChatMsg {
  id: string;
  role: "user" | "assistant";
  text: string;
  options?: string[];
  products?: RecommendedProduct[];
}

const DEFAULT_WELCOME =
  "Hi! I am the QuietOfficeGuide.com AI Acoustic Advisor (mini model). Share your home office dimensions, Zoom echo issue, or door noise leak—I will estimate how many panels you need, total pack cost, and matching Amazon gear.";

const INITIAL_CHIPS = [
  "Calculate panels for a 10x12 office",
  "How do I stop echo on Zoom calls?",
  "How to seal a hollow-core office door?",
  "Best dynamic mic for an untreated room",
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState("web");
  const [region, setRegion] = useState<"US" | "ES">("US");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    let vid = window.localStorage.getItem("qog_visitor_id");
    if (!vid) {
      vid = `v_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
      window.localStorage.setItem("qog_visitor_id", vid);
    }
    setVisitorId(vid);
    const savedSid = window.localStorage.getItem("qog_chat_session_id");
    if (savedSid) setSessionId(savedSid);

    fetch(CHAT_ENDPOINT)
      .then((r) => r.json())
      .then((cfg) => {
        if (cfg.is_enabled === false) setEnabled(false);
        setMessages([
          {
            id: "welcome",
            role: "assistant",
            text: cfg.welcome_message || DEFAULT_WELCOME,
            options: INITIAL_CHIPS,
          },
        ]);
      })
      .catch(() => {
        setMessages([
          {
            id: "welcome",
            role: "assistant",
            text: DEFAULT_WELCOME,
            options: INITIAL_CHIPS,
          },
        ]);
      });

    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_CHAT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open, loading]);

  if (!enabled) return null;

  const trackClick = (targetUrl: string, title?: string) => {
    fetch(CHAT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "click",
        session_id: sessionId,
        visitor_id: visitorId,
        article_title: title || "Amazon Gear",
        target_url: targetUrl,
        page_url: window.location.href,
      }),
    }).catch(() => {});
  };

  const sendMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || loading) return;

    setMessages((prev) => [...prev, { id: `u_${Date.now()}`, role: "user", text: clean }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: clean,
          session_id: sessionId,
          visitor_id: visitorId,
          page_url: window.location.href,
          region,
        }),
      });
      const data = await res.json();
      if (data.session_id) {
        setSessionId(data.session_id);
        window.localStorage.setItem("qog_chat_session_id", data.session_id);
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: "assistant",
          text: data.reply || "Could you share your office dimensions or echo symptoms?",
          products: Array.isArray(data.products) ? data.products : [],
          options: Array.isArray(data.options) ? data.options : [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          role: "assistant",
          text: "Connection error. Please try again or use our Acoustic Panel Calculator on the home page.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open Acoustic Advisor Chat"
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 rounded-full bg-slate-950 px-4 py-3 text-sm font-extrabold text-white shadow-2xl border border-teal-500/40 hover:bg-slate-900 transition cursor-pointer"
      >
        <span className="flex h-2.5 w-2.5 rounded-full bg-teal-400 animate-pulse" />
        <span>Acoustic AI Advisor</span>
      </button>

      {open && (
        <div className="fixed bottom-20 right-4 sm:right-6 z-50 flex h-[520px] max-h-[80vh] w-[calc(100vw-2rem)] sm:w-[390px] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-[#09131b] px-5 py-4 text-white">
            <div>
              <p className="font-display text-sm font-extrabold">QuietOfficeGuide AI</p>
              <p className="text-[11px] text-teal-300">Home Office Acoustics · Mini Model</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full p-1.5 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
              aria-label="Close chat"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
            {messages.map((m) => (
              <div key={m.id} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                    m.role === "user"
                      ? "bg-teal-700 text-white rounded-br-sm"
                      : "bg-white text-slate-800 border border-slate-200 rounded-bl-sm shadow-2xs"
                  }`}
                >
                  {m.text}
                </div>

                {m.products && m.products.length > 0 && (
                  <div className="mt-2 w-full space-y-2">
                    {m.products.map((p) => (
                      <a
                        key={p.id}
                        href={p.url}
                        target="_blank"
                        rel="sponsored noopener noreferrer"
                        onClick={() => trackClick(p.url, p.title)}
                        className="block rounded-xl border border-amber-300 bg-amber-50/80 p-3 hover:bg-amber-100/70 transition"
                      >
                        <p className="text-[10px] font-extrabold uppercase text-amber-800">{p.badge}</p>
                        <p className="text-xs font-bold text-slate-900 mt-0.5">{p.title}</p>
                        <p className="text-[11px] font-bold text-teal-700 mt-1">View on Amazon ↗</p>
                      </a>
                    ))}
                  </div>
                )}

                {m.options && m.options.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => sendMessage(opt)}
                        className="rounded-full border border-teal-600/30 bg-white px-3 py-1 text-[11px] font-semibold text-teal-800 hover:bg-teal-50 cursor-pointer"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="text-xs text-slate-500 italic px-2">Calculating acoustic recommendation...</div>
            )}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-slate-200 bg-white p-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about room size, echo, or door seals..."
              className="flex-1 rounded-full border border-slate-300 px-4 py-2 text-xs sm:text-sm focus:border-teal-600 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-full bg-teal-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-teal-600 disabled:opacity-40 cursor-pointer"
            >
              Send
            </button>
          </form>
        </div>
      )}
    </>
  );
}
