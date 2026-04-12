"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";

interface Message {
  role: "user" | "bot";
  content: string;
}

export default function ChatWidget() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    const question = input.trim();
    if (!question) return;

    const nextMessages = [...messages, { role: "user" as const, content: question }];

    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, messages: nextMessages }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Unable to fetch response.");
      }

      const { answer } = data;
      setMessages((prev) => [...prev, { role: "bot", content: answer }]);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to fetch response.";

      setMessages((prev) => [...prev, { role: "bot", content: `Error: ${message}` }]);
    }

    setLoading(false);
  };

  return (
    <div className="mx-auto flex max-w-xl flex-col space-y-4 rounded-[2rem] border border-white/10 bg-slate-950/80 p-6 shadow-2xl shadow-black/30 backdrop-blur-md">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Portfolio Assistant</p>
          <h3 className="mt-1 text-lg font-semibold text-white">Ask Sanjay Bot</h3>
        </div>
        <div className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">
          Live
        </div>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto max-h-96 rounded-2xl border border-white/8 bg-black/30 p-4">
        {messages.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.03] p-5 text-sm leading-7 text-slate-400">
            Ask about my projects, experience, coursework, technical skills, or what kind of work I enjoy most.
          </div>
        ) : null}
        {messages.map((msg, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, x: msg.role === "bot" ? -20 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className={
              msg.role === "user"
                ? "flex items-center justify-end space-x-2"
                : "flex items-center justify-start space-x-2"
            }
          >
            {msg.role === "bot" && (
              <img
                src="images/profile.jpeg"
                alt="Bot Profile"
                width={32}
                height={32}
                className="rounded-full border border-slate-600"
              />
            )}
            <span
              className={
                `inline-block max-w-[85%] px-4 py-3 rounded-2xl whitespace-pre-wrap text-white shadow-md leading-6` +
                (msg.role === "user"
                  ? " bg-blue-500"
                  : " bg-slate-800")
              }
            >
              {msg.content}
            </span>
            {msg.role === "user" && (
              <img
                src="images/user.jpeg"
                alt="User Profile"
                width={32}
                height={32}
                className="rounded-full border border-slate-600"
              />
            )}
          </motion.div>
        ))}
      </div>

      <div className="flex items-center space-x-2">
        <motion.textarea
          rows={2}
          value={input}
          onChange={(e) => setInput(e.currentTarget.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void handleSend();
            }
          }}
          className="flex-1 resize-none rounded-2xl border border-white/8 bg-black/25 p-3 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
          placeholder="Ask about my projects, experience, or skills..."
          disabled={loading}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        />
        <motion.button
          onClick={handleSend}
          disabled={loading}
          className="rounded-2xl bg-blue-600 px-4 py-3 text-white shadow-md hover:bg-blue-700 disabled:opacity-50 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {loading ? "…" : "Send"}
        </motion.button>
      </div>
    </div>
  );
}
