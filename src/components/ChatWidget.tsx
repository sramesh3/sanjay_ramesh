"use client";

import {
  FormEvent,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUp,
  ArrowUpRight,
  ChevronRight,
  Compass,
  Pause,
  Play,
  Square,
  Trash2,
  X,
  EyeOff,
  MapPin,
} from "lucide-react";
import { profile } from "@/data/profile";
import {
  Action,
  Entry,
  HISTORY_LIMIT,
  locationName,
  lookup,
  QUESTION_LIMIT,
  Reply,
  validAction,
} from "@/companion/catalog";
import {
  classic,
  greetEvent,
  revealNotes,
  serverSnapshot,
  signal,
  snapshot,
  subscribe,
  visit,
} from "@/companion/bridge";
import { isRoom, path } from "./collection/destinations";
import "./companion.css";

type Exchange = { question: string; reply?: Reply; error?: string };
type Tour = { ids: string[]; at: number; paused: boolean };

function classicPlace() {
  const key = location.hash.slice(1);
  if (!isRoom(key)) return classic("classic");
  const index =
    key === "projects"
      ? [...document.querySelectorAll("#projects details")].findIndex((n) =>
          n.hasAttribute("open"),
        )
      : -1;
  classic(index >= 0 ? path(key, index) : path(key));
}

export default function ChatWidget() {
  const context = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const current = lookup(context.current);
  const pathname = usePathname(),
    router = useRouter();
  const standard = pathname === "/portfolio";
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<Exchange[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [tour, setTour] = useState<Tour>();
  const trigger = useRef<HTMLButtonElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const request = useRef<AbortController>(undefined);
  const pending = useRef<string>(undefined);
  const stop = tour && lookup(tour.ids[tour.at]);
  const atStop = stop?.id === context.current;
  const locked = context.busy || busy;
  const contextQuestion =
    current && current.scene !== "showroom"
      ? "What did you do here?"
      : "What are your current roles?";
  useEffect(() => {
    if (!standard) return;
    classicPlace();
    function toggle(e: Event) {
      if (e.target instanceof HTMLDetailsElement && e.target.open) {
        if (e.target.id === "interests") {
          classic(path("about", 1));
          return;
        }
        const i = [...document.querySelectorAll("#projects details")].indexOf(
          e.target,
        );
        if (i >= 0) classic(path("projects", i));
      }
    }
    document.addEventListener("toggle", toggle, true);
    window.addEventListener("hashchange", classicPlace);
    return () => {
      document.removeEventListener("toggle", toggle, true);
      window.removeEventListener("hashchange", classicPlace);
    };
  }, [standard]);
  useEffect(() => {
    if (log.current)
      log.current.scrollTop =
        history.length || notice ? log.current.scrollHeight : 0;
  }, [history, busy, open, notice, tour, atStop]);
  useEffect(() => {
    const last = history.at(-1);
    const explaining = open && !hidden && !context.busy && !busy && last?.reply;
    signal(
      hidden
        ? "hidden"
        : context.busy
          ? "travelling"
          : !open
            ? "idle"
            : busy
              ? "thinking"
              : explaining
                ? "explaining"
                : "attentive",
    );
    if (explaining) {
      const timer = setTimeout(() => signal("attentive"), 1850);
      return () => clearTimeout(timer);
    }
  }, [busy, context.busy, history, open, hidden]);
  useEffect(() => {
    function greet() {
      setOpen(true);
      field.current?.focus({ preventScroll: true });
    }
    window.addEventListener(greetEvent, greet);
    return () => window.removeEventListener(greetEvent, greet);
  }, []);
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (atStop || context.busy) pending.current = undefined;
    if (
      tour &&
      !context.busy &&
      !atStop &&
      !tour.paused &&
      pending.current !== stop?.id
    )
      setTour({ ...tour, paused: true });
  }, [tour, context.busy, atStop, stop?.id]);
  function close() {
    setOpen(false);
    trigger.current?.focus();
  }
  function clear() {
    request.current?.abort();
    request.current = undefined;
    setBusy(false);
    setHistory([]);
    setTour(undefined);
    setNotice("");
    setInput("");
    field.current?.focus();
  }
  function go(target: Entry) {
    const latest = snapshot();
    if (locked || latest.busy || latest.current !== context.current)
      return false;
    if (!standard)
      return visit({ type: "visit", id: target.id }, context.current);
    if (target.scene === "showroom") {
      router.push("/#showroom");
      return true;
    }
    const parent = document.getElementById(target.scene);
    if (!parent) return false;
    const group = target.scene === "projects" ? "details" : "article";
    const index =
      target.scene === "education" && target.index < 2
        ? 1 - target.index
        : target.index;
    const el =
      target.scene === "about" && index === 1
        ? (document.getElementById("interests") ?? parent)
        : (parent.querySelectorAll(group)[index] ?? parent);
    if (el instanceof HTMLDetailsElement) el.open = true;
    window.history.pushState(null, "", "#" + target.scene);
    el.scrollIntoView({ block: "center" });
    classic(target.id);
    return true;
  }
  function take(action: Action, step?: number) {
    if (!validAction(action)) return;
    const at = step ?? 0;
    const target = lookup(action.type === "tour" ? action.ids[at] : action.id);
    if (!target || !go(target)) {
      setNotice("That stop isn’t available right now. Try again after travel.");
      return;
    }
    setNotice("");
    if (action.type === "tour") {
      pending.current = target.id;
      setTour({ ids: action.ids, at, paused: false });
    } else if (tour) setTour({ ...tour, paused: true });
    if (matchMedia("(max-width: 740px)").matches || standard) close();
  }
  function control(command: string) {
    if (!tour) return false;
    const action: Action = { type: "tour", ids: tour.ids };
    if (/^(end|stop|exit)( the)?( tour)?$/.test(command)) {
      setTour(undefined);
      setNotice("Tour ended. You can keep exploring.");
      return true;
    }
    if (/^pause( the)?( tour)?$/.test(command)) {
      setTour({ ...tour, paused: true });
      return true;
    }
    if (/^resume( the| my| our)?( guided)?( tour)?$/.test(command)) {
      take(action, tour.at);
      return true;
    }
    if (/^(next|skip|continue)( stop| the tour)?$/.test(command)) {
      if (tour.at + 1 < tour.ids.length) take(action, tour.at + 1);
      else {
        setTour(undefined);
        setNotice("That was the last stop. Thanks for exploring.");
      }
      return true;
    }
    return false;
  }
  async function send(raw: string) {
    const question = raw.trim();
    if (!question || locked || request.current) return;
    setInput("");
    setNotice("");
    const command = question.toLowerCase().replace(/[.!?]+$/, "");
    if (control(command)) return;
    if (!tour && /^(pause|resume|stop)( the)? tour$/.test(command)) {
      setNotice(
        "There’s no tour in progress. Ask for a quick or technical tour.",
      );
      return;
    }
    const turns = history
      .filter((t) => t.reply)
      .slice(-HISTORY_LIMIT)
      .map((t) => ({ question: t.question, source: t.reply?.source }));
    const next = history.slice(-29);
    setHistory([...next, { question }]);
    setBusy(true);
    const abort = new AbortController();
    request.current = abort;
    const timeout = setTimeout(() => abort.abort(), 11000);
    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, context, history: turns }),
        signal: abort.signal,
      });
      if (!response.ok)
        throw new Error(response.status === 429 ? "limit" : "network");
      const data = await response.json();
      if (typeof data.answer !== "string" || !Array.isArray(data.actions))
        throw Error();
      const reply: Reply = {
        answer: data.answer,
        actions: data.actions.filter(validAction),
        source: lookup(data.source)?.id,
        local: !!data.local,
      };
      if (request.current === abort) setHistory([...next, { question, reply }]);
    } catch (err) {
      if (request.current === abort)
        setHistory([
          ...next,
          {
            question,
            error:
              err instanceof Error && err.message === "limit"
                ? "Please wait a minute before asking again."
                : "I couldn’t reach the guide. Try again.",
          },
        ]);
    } finally {
      clearTimeout(timeout);
      if (request.current === abort) {
        request.current = undefined;
        setBusy(false);
        field.current?.focus({ preventScroll: true });
      }
    }
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    void send(input);
  }
  const tunnel = !standard && current?.scene === "projects";
  const prompts = [
    tunnel ? "Show me the project details" : contextQuestion,
    current && ["experience", "projects"].includes(current.scene)
      ? "Show me something similar"
      : "Which projects and jobs used Swift?",
    "Give me a quick tour",
  ];
  function actionButton(a: Action, i: number) {
    const entry = a.type === "visit" ? lookup(a.id) : undefined;
    if (entry?.id === context.current && !standard) {
      if (entry.scene !== "projects") return null;
      return (
        <button
          type="button"
          key={i}
          disabled={locked}
          onClick={() => {
            if (revealNotes(a)) close();
            else setNotice("Open the project again to see its details.");
          }}
        >
          Open project details <ChevronRight size={14} />
        </button>
      );
    }
    return (
      <button type="button" key={i} disabled={locked} onClick={() => take(a)}>
        {a.type === "tour" ? "Start tour" : entry?.label}
        <ChevronRight size={14} />
      </button>
    );
  }
  return (
    <div
      className="ask"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          close();
        }
      }}
    >
      {open && (
        <section
          id="portfolio-assistant"
          role="region"
          aria-label="Portfolio assistant"
        >
          <header>
            <div>
              <strong>Sanjay’s AI guide</strong>
              <p>Text only · AI representation</p>
            </div>
            <div className="guide-icons">
              <button
                title="Clear conversation"
                aria-label="Clear conversation"
                onClick={clear}
              >
                <Trash2 size={16} />
              </button>
              <button
                title="Hide guide"
                aria-label="Hide guide"
                onClick={() => {
                  close();
                  setHidden(true);
                }}
              >
                <EyeOff size={17} />
              </button>
              <button
                title="Minimize"
                aria-label="Close portfolio assistant"
                onClick={close}
              >
                <X size={20} />
              </button>
            </div>
          </header>
          <div className="guide-location">
            <MapPin size={14} />
            <span>
              {context.busy ? "Travelling…" : locationName(context.current)}
            </span>
          </div>
          {tour && stop && (
            <div className="guide-tour">
              <div>
                <strong>
                  {tour.paused ? "Paused" : "Tour"} · {tour.at + 1}/
                  {tour.ids.length}
                </strong>
                <button
                  aria-label={tour.paused ? "Resume tour" : "Pause tour"}
                  disabled={locked}
                  onClick={() => control(tour.paused ? "resume" : "pause")}
                >
                  {tour.paused ? <Play size={15} /> : <Pause size={15} />}
                </button>
                <button aria-label="Stop tour" onClick={() => control("stop")}>
                  <Square size={14} />
                </button>
                <button disabled={locked} onClick={() => control("next")}>
                  {tour.at + 1 === tour.ids.length ? "Finish" : "Next"}
                  <ChevronRight size={14} />
                </button>
              </div>
              <p>{stop.label}</p>
            </div>
          )}
          <div className="log" ref={log} role="log" tabIndex={0}>
            {!history.length && (
              <>
                <h2>
                  {tunnel
                    ? "Inside the wind tunnel"
                    : "Where would you like to start?"}
                </h2>
                <p>
                  {tunnel
                    ? "You’re looking at " +
                      current.label +
                      ". Ask how I built it or compare it with another project."
                    : "Ask about my work or choose a tour. I’ll suggest stops and let you decide when to move."}
                </p>
                <div className="guide-actions">
                  {prompts.map((p) => (
                    <button key={p} disabled={locked} onClick={() => send(p)}>
                      {p}
                      <ArrowUpRight size={15} />
                    </button>
                  ))}
                </div>
              </>
            )}
            {history.map(({ question, reply, error }, i) => (
              <div key={i}>
                <p className="user">{question}</p>
                {reply && (
                  <>
                    <p>{reply.answer}</p>
                    {reply.local && (
                      <small>Using local portfolio information only.</small>
                    )}
                    <div className="guide-actions">
                      {reply.actions.map(actionButton)}
                      {reply.source === "#contact" && (
                        <>
                          <a href={"mailto:" + profile.contact.email}>Email</a>
                          <a href={profile.contact.github}>GitHub</a>
                          <a href={profile.contact.linkedin}>LinkedIn</a>
                        </>
                      )}
                    </div>
                  </>
                )}
                {error && (
                  <p>
                    {error}{" "}
                    <button disabled={locked} onClick={() => send(question)}>
                      Retry
                    </button>
                  </p>
                )}
              </div>
            ))}
            {tour && stop && atStop && !tour.paused && (
              <p className="stop-note">
                {stop.scene === "experience" ? stop.facts[1] : stop.facts[0]}
              </p>
            )}
            {busy && (
              <p role="status">
                Checking the portfolio…{" "}
                <button onClick={() => request.current?.abort()}>Cancel</button>
              </p>
            )}
            {notice && <p role="status">{notice}</p>}
          </div>
          <small className="privacy-note">
            Questions may go to Google Gemini. Please omit private details.
          </small>
          <form onSubmit={submit}>
            <input
              ref={field}
              autoFocus
              maxLength={QUESTION_LIMIT}
              aria-label="Ask a question"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                context.busy ? "Arriving shortly…" : "Ask about this exhibit…"
              }
            />
            <button
              type="submit"
              aria-label="Send"
              disabled={locked || !input.trim()}
            >
              <ArrowUp size={20} />
            </button>
          </form>
        </section>
      )}
      <button
        className={"ask-trigger" + (hidden ? " dormant" : "")}
        ref={trigger}
        onClick={() => {
          setHidden(false);
          setOpen(!open);
        }}
        aria-expanded={open}
        aria-controls="portfolio-assistant"
        aria-label={
          hidden ? "Restore guide" : open ? "Close chat" : "Ask Sanjay"
        }
        title={hidden ? "Restore guide" : undefined}
      >
        <Compass size={hidden ? 14 : 18} />
        {!hidden &&
          (open
            ? "Minimize"
            : tour
              ? "Tour " + (tour.at + 1) + "/" + tour.ids.length
              : "Ask Sanjay")}
      </button>
    </div>
  );
}
