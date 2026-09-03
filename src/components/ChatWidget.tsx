"use client";

import { FormEvent, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

interface Message {
  role: "user" | "bot";
  content: string;
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const question = input.trim();
    if (!question || loading) return;

    const nextMessages = [...messages, { role: "user" as const, content: question }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, messages: nextMessages }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to fetch a response.");
      setMessages((current) => [...current, { role: "bot", content: data.answer }]);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to fetch a response.";
      setMessages((current) => [...current, { role: "bot", content: `Error: ${message}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {open ? (
          <motion.section
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            id="portfolio-assistant"
            className="mb-3 flex h-[min(34rem,calc(100vh-8rem))] w-[min(25rem,calc(100vw-3rem))] flex-col overflow-hidden rounded-3xl border border-white/15 bg-slate-950 shadow-2xl shadow-black/50"
            aria-label="Portfolio assistant"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div>
                <p className="text-sm font-semibold text-white">Ask Sanjay</p>
                <p className="text-xs text-slate-400">Portfolio assistant</p>
              </div>
              <button onClick={() => setOpen(false)} className="rounded-full p-2 text-slate-400 transition hover:bg-white/10 hover:text-white" aria-label="Close portfolio assistant">Close</button>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-4 text-sm leading-6 text-slate-300">
                  Ask about my experience, projects, coursework, or technical interests.
                </div>
              ) : null}
              {messages.map((message, index) => (
                <div key={`${message.role}-${index}`} className={message.role === "user" ? "flex justify-end" : "flex justify-start"}>
                  <p className={message.role === "user" ? "max-w-[88%] rounded-2xl rounded-br-md bg-sky-400 px-3 py-2 text-sm leading-6 text-slate-950" : "max-w-[88%] whitespace-pre-wrap rounded-2xl rounded-bl-md bg-white/[0.08] px-3 py-2 text-sm leading-6 text-slate-200"}>
                    {message.content}
                  </p>
                </div>
              ))}
              {loading ? <p className="text-sm text-slate-400">Thinking...</p> : null}
            </div>
            <form onSubmit={handleSend} className="flex gap-2 border-t border-white/10 p-3">
              <label className="sr-only" htmlFor="chat-question">Ask a question</label>
              <input id="chat-question" value={input} onChange={(event) => setInput(event.target.value)} disabled={loading} placeholder="Ask about my work..." className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-white outline-none placeholder:text-slate-500 focus:border-sky-300/50" />
              <button type="submit" disabled={loading || !input.trim()} className="rounded-xl bg-sky-400 px-3 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-300 disabled:cursor-not-allowed disabled:opacity-50">Send</button>
            </form>
          </motion.section>
        ) : null}
      </AnimatePresence>
      <button onClick={() => setOpen((current) => !current)} className="ml-auto flex items-center gap-2 rounded-full border border-sky-200/20 bg-sky-400 px-4 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-sky-950/40 transition hover:bg-sky-300" aria-expanded={open} aria-controls="portfolio-assistant">
        {open ? "Close chat" : "Ask Sanjay"}
      </button>
    </div>
  );
}
