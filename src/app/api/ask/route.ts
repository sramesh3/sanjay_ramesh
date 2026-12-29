import { NextResponse } from "next/server";
import { chatKnowledgeBase, type ExperienceItem, type ProjectItem } from "@/data/profile";

interface ChatMessage {
  role: "user" | "bot";
  content: string;
}

interface GeminiPart {
  text?: string;
}

interface GeminiCandidate {
  content?: {
    parts?: GeminiPart[];
  };
}

interface GeminiResponse {
  candidates?: GeminiCandidate[];
  error?: {
    code?: number;
    message?: string;
  };
}

const GEMINI_MODEL = "gemini-2.5-flash";
const MAX_RETRIES = 3;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractAnswer(data: GeminiResponse) {
  return (
    data.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("")
      .trim() ?? ""
  );
}

function tokenize(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 2);
}

function scoreText(text: string, queryTokens: string[]) {
  const haystack = text.toLowerCase();
  return queryTokens.reduce((score, token) => {
    if (!haystack.includes(token)) {
      return score;
    }

    return score + (text.toLowerCase().includes(token) ? 1 : 0);
  }, 0);
}

function pickRelevantProjects(question: string) {
  const tokens = tokenize(question);

  return [...chatKnowledgeBase.projects]
    .map((project) => ({
      project,
      score: scoreText(
        [project.title, project.description, project.techStack.join(" "), project.highlights.join(" ")].join(" "),
        tokens
      ),
    }))
    .sort((a, b) => b.score - a.score)
    .filter((entry) => entry.score > 0)
    .slice(0, 3)
    .map((entry) => entry.project);
}

function pickRelevantExperience(question: string) {
  const tokens = tokenize(question);

  return [...chatKnowledgeBase.experience]
    .map((experience) => ({
      experience,
      score: scoreText(
        [experience.title, experience.company, experience.bullets.join(" ")].join(" "),
        tokens
      ),
    }))
    .sort((a, b) => b.score - a.score)
    .filter((entry) => entry.score > 0)
    .slice(0, 2)
    .map((entry) => entry.experience);
}

function formatProject(project: ProjectItem) {
  return [
    `Project: ${project.title}`,
    `Description: ${project.description}`,
    ...(project.dateRange ? [`Project dates: ${project.dateRange}`] : []),
    `Tech Stack: ${project.techStack.join(", ")}`,
    ...project.highlights.map((highlight) => `- ${highlight}`),
    ...(project.notes ?? []).map((note) => `- ${note}`),
  ].join("\n");
}

function formatExperience(experience: ExperienceItem) {
  return [
    `Experience: ${experience.title} @ ${experience.company} (${experience.dateRange})`,
    ...experience.bullets.map((bullet) => `- ${bullet}`),
  ].join("\n");
}

function buildProfileContext(question: string) {
  const relevantProjects = pickRelevantProjects(question);
  const relevantExperience = pickRelevantExperience(question);
  const fallbackProjects =
    relevantProjects.length > 0 ? relevantProjects : chatKnowledgeBase.projects.slice(0, 3);
  const fallbackExperience =
    relevantExperience.length > 0
      ? relevantExperience
      : chatKnowledgeBase.experience.slice(0, 2);

  return [
    "Current roles:",
    ...chatKnowledgeBase.experience
      .filter((role) => role.dateRange.endsWith("Present"))
      .map((role) => `- ${role.title} at ${role.company}`),
    "All other listed roles are completed, including the Adobe internship.",
    "",
    "Core Summary:",
    ...chatKnowledgeBase.summary.map((line) => `- ${line}`),
    "",
    "Contact:",
    `- Email: ${chatKnowledgeBase.contact.email}`,
    `- LinkedIn: ${chatKnowledgeBase.contact.linkedin}`,
    `- GitHub: ${chatKnowledgeBase.contact.github}`,
    "",
    "Education:",
    ...chatKnowledgeBase.education.flatMap((education) => [
      `- ${education.school}: ${education.degree}${education.gpa ? `, GPA ${education.gpa}` : ""} (${education.status})`,
      `- Specializations: ${education.specializations.join(", ")}`,
      ...(education.coursework.length > 0
        ? [`- Relevant Coursework: ${education.coursework.join(", ")}`]
        : []),
    ]),
    "",
    "Skills:",
    `- Languages: ${chatKnowledgeBase.skills.languages.join(", ")}`,
    `- Frameworks: ${chatKnowledgeBase.skills.frameworks.join(", ")}`,
    `- Libraries: ${chatKnowledgeBase.skills.libraries.join(", ")}`,
    `- Tools: ${chatKnowledgeBase.skills.tools.join(", ")}`,
    `- Methodologies: ${chatKnowledgeBase.skills.methodologies.join(", ")}`,
    `- Certifications: ${chatKnowledgeBase.skills.certifications.join(", ")}`,
    "",
    "Relevant Experience:",
    ...fallbackExperience.map((experience) => formatExperience(experience)),
    "",
    "Relevant Projects:",
    ...fallbackProjects.map((project) => formatProject(project)),
    "",
    "Personal Interests:",
    ...chatKnowledgeBase.interests.map((interest) => `- ${interest}`),
  ].join("\n");
}

function buildPrompt(question: string, messages: ChatMessage[]) {
  const recentMessages = messages.slice(-6);
  const conversation = recentMessages
    .map((message) => `${message.role === "user" ? "Visitor" : "Sanjay"}: ${message.content}`)
    .join("\n");

  return `
You are Sanjay Ramesh answering questions on his personal portfolio website.
Answer in first person as Sanjay.
Be concise, warm, and helpful.
Prefer the portfolio facts below over assumptions.
Use the listed role and degree statuses. Never infer or confirm graduation dates, class years, or degree timelines, even if a visitor suggests one.
Do not provide, recreate, or link to a résumé or CV. Direct visitors to the portfolio for professional details.
If a detail is missing, say you are not fully sure instead of inventing it.

Portfolio facts:
${buildProfileContext(question)}

Recent conversation:
${conversation || "No prior messages."}

Visitor's latest question:
${question}
`.trim();
}

// Handle private requests locally, including visitor-supplied guesses. Keep
// ordinary questions about the Graduate Head TA role and its duties working.
const documentRequest = /\b(?:resume|cv|curriculum vitae)\b|\.pdf\b/i;
const graduation = /\b(?:graduation|graduating|graduated|grad (?:date|year)|class of|commencement)\b/i;
const degree = /\b(?:graduate|grad|degree|bachelor(?:s)?|master(?:s)?|[mb]\.?s|undergrad(?:uate)?)\b/i;
const timing = /\b(?:when|year|date|semester|term|spring|summer|fall|winter|20\d{2})\b/i;

function privateReply(text: string) {
  const normalized = text.normalize("NFKD").replace(/\p{M}/gu, "").replace(/\s+/g, " ");
  if (documentRequest.test(normalized)) {
    return "I share my experience, projects, and skills on this website. Choose Classic portfolio to see them all in one place.";
  }

  const educationText = normalized.replace(/\bgraduate (?:head )?(?:teaching assistant|ta|researcher)\b/gi, "");
  if (graduation.test(educationText) || (degree.test(educationText) && timing.test(educationText))) {
    return "I keep my graduation dates private. I’m pursuing an M.S. in Computer Science at Georgia Tech, specializing in machine learning, and hold a B.S. in Computer Science from Georgia Tech.";
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      question?: string;
      messages?: ChatMessage[];
    };

    const question = body.question?.trim();
    const messages = Array.isArray(body.messages) ? body.messages : [];

    if (!question) {
      return NextResponse.json({ error: "Question is required." }, { status: 400 });
    }

    const reply = privateReply(question);
    if (reply) return NextResponse.json({ answer: reply });

    const apiKey = process.env.GEMINI_API_KEY || process.env.GENAI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Missing GEMINI_API_KEY in the server environment." },
        { status: 500 }
      );
    }

    const prompt = buildPrompt(
      question,
      messages.filter((m) => typeof m?.content === "string" && !privateReply(m.content))
    );
    let answer = "";
    let lastStatus = 500;
    let lastError = "Gemini request failed.";

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [{ text: prompt }],
              },
            ],
          }),
          signal: AbortSignal.timeout(15000),
        }
      );

      const data = (await response.json()) as GeminiResponse;

      if (response.ok) {
        answer = extractAnswer(data);
        break;
      }

      lastStatus = response.status;
      lastError = data.error?.message || "Gemini request failed.";

      if (response.status === 503 && attempt < MAX_RETRIES) {
        await sleep(1000 * (attempt + 1));
        continue;
      }

      break;
    }

    if (!answer) {
      return NextResponse.json(
        {
          error:
            lastStatus === 503
              ? "Gemini is temporarily overloaded on the free tier. Please wait a few seconds and try again."
              : lastError || "Gemini returned an empty response.",
        },
        { status: lastStatus === 503 ? 503 : lastStatus || 502 }
      );
    }

    return NextResponse.json({ answer: privateReply(answer) ?? answer });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected server error.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
