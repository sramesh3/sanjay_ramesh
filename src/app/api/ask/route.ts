import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import {
  Context,
  HISTORY_LIMIT,
  lookup,
  QUESTION_LIMIT,
  Turn,
} from "@/companion/catalog";
import { guide, unknown } from "@/companion/guide";
import { consult } from "@/companion/provider";

const bodyLimit = 16_384;
const minute = 60000;
const visitors = new Map<string, { until: number; count: number }>();
let total = 0,
  windowEnds = 0,
  active = 0,
  modelCalls = 0,
  dayEnds = 0;
function admit(id: string) {
  const now = Date.now();
  if (now >= windowEnds) {
    windowEnds = now + minute;
    total = 0;
    for (const [k, v] of visitors) if (v.until <= now) visitors.delete(k);
  }
  if (total >= 120) return false;
  total++;
  let slot = visitors.get(id);
  if (!slot || slot.until <= now) {
    slot = { count: 0, until: now + minute };
    visitors.set(id, slot);
  }
  return ++slot.count <= 16;
}
function reserve() {
  const now = Date.now();
  if (now >= dayEnds) {
    dayEnds = now + 86400000;
    modelCalls = 0;
  }
  const limit = Number(process.env.COMPANION_DAILY_MODEL_LIMIT ?? "40");
  if (!Number.isSafeInteger(limit) || modelCalls >= limit || active >= 3)
    return false;
  modelCalls++;
  active++;
  return true;
}
async function parse(request: Request) {
  if (Number(request.headers.get("content-length")) > bodyLimit)
    throw new RangeError();
  const reader = request.body?.getReader();
  if (!reader) return;
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0,
    raw = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > bodyLimit) {
      await reader.cancel();
      throw new RangeError();
    }
    raw += decoder.decode(value, { stream: true });
  }
  const data = JSON.parse(raw + decoder.decode());
  const question =
    typeof data?.question === "string" ? data.question.trim() : "";
  if (!question || question.length > QUESTION_LIMIT) return;
  const history: Turn[] = [];
  if (data.history !== undefined) {
    if (!Array.isArray(data.history) || data.history.length > HISTORY_LIMIT)
      return;
    for (const h of data.history) {
      if (
        typeof h?.question !== "string" ||
        h.question.length > QUESTION_LIMIT ||
        (h.source !== undefined && !lookup(h.source))
      )
        return;
      history.push({ question: h.question, source: h.source });
    }
  }
  const { current = "vault", previous, busy = false } = data.context ?? {};
  if (
    typeof busy !== "boolean" ||
    (!lookup(current) && current !== "vault" && current !== "classic") ||
    (previous !== undefined && !lookup(previous))
  )
    return;
  const context: Context = { current, previous, busy };
  return { question, history, context };
}
export async function POST(request: Request) {
  const session = request.headers
    .get("cookie")
    ?.match(/(?:^|;\s*)guide_session=([a-f0-9-]{36})(?:;|$)/)?.[1];
  const id = session ?? randomUUID();
  function send(body: object, status = 200) {
    const response = NextResponse.json(body, {
      status,
      headers: { "Cache-Control": "no-store" },
    });
    if (!session)
      response.cookies.set("guide_session", id, {
        httpOnly: true,
        sameSite: "strict",
        secure: new URL(request.url).protocol === "https:",
        path: "/api/ask",
      });
    if (status === 429) response.headers.set("Retry-After", "60");
    return response;
  }
  if (request.headers.get("sec-fetch-site") === "cross-site")
    return send({ error: "Please use the portfolio guide." }, 403);
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
    return send({ error: "Expected JSON." }, 415);
  if (!admit(id))
    return send(
      { error: "Please wait a minute before asking another question." },
      429,
    );
  let input;
  try {
    input = await parse(request);
  } catch (error) {
    if (error instanceof RangeError)
      return send({ error: "Message too large." }, 413);
  }
  if (!input) return send({ error: "Check the question and try again." }, 400);
  const { question, context, history } = input;
  const local = guide(question, context, history);
  if (local) return send(local);
  const key = process.env.GEMINI_API_KEY || process.env.GENAI_API_KEY;
  if (key && reserve()) {
    try {
      return send(
        (await consult(key, question, history, context, request.signal)) ??
          unknown(),
      );
    } catch {
      return send({ ...unknown(), local: true });
    } finally {
      active--;
    }
  }
  return send({ ...unknown(), local: true });
}
