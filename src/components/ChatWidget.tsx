"use client";

import { FormEvent, useState, useRef, useEffect } from "react";
import { ArrowUp, MessageCircle, X } from "lucide-react";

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

    const nextMessages = [
      ...messages,
      { role: "user" as const, content: question },
    ];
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
      if (!response.ok)
        throw new Error(data.error || "Unable to fetch a response.");
      setMessages((current) => [
        ...current,
        { role: "bot", content: data.answer },
      ]);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to fetch a response.";
      setMessages((current) => [
        ...current,
        { role: "bot", content: `Error: ${message}` },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const trigger = useRef<HTMLButtonElement>(null);
  const log = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, open, loading]);
  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  return (
    <div
      className="ask"
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
    >
      {open && (
        <section id="portfolio-assistant" aria-label="Portfolio assistant">
          <header>
            <div>
              <strong>Ask Sanjay</strong>
              <p>AI portfolio assistant</p>
            </div>
            <button aria-label="Close portfolio assistant" onClick={close}>
              <X size={19} />
            </button>
          </header>
          <div className="log" ref={log} role="log">
            {!messages.length && (
              <p>
                Ask about my experience, projects, coursework, or technical
                interests.
              </p>
            )}
            {messages.map((m, i) => (
              <p key={i} className={m.role}>
                {m.content}
              </p>
            ))}
            {loading && <p>Thinking…</p>}
          </div>
          <form onSubmit={handleSend}>
            <input
              autoFocus
              aria-label="Ask a question"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about my work…"
            />
            <button
              type="submit"
              aria-label="Send"
              disabled={loading || !input.trim()}
            >
              <ArrowUp size={21} />
            </button>
          </form>
        </section>
      )}
      <button
        className="ask-trigger"
        ref={trigger}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="portfolio-assistant"
        aria-label={open ? "Close chat" : "Ask Sanjay"}
      >
        <MessageCircle size={18} />
        {open ? "Close chat" : "Ask Sanjay"}
      </button>
    </div>
  );
}
