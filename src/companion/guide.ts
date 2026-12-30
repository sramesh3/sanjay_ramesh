import { profile } from "@/data/profile";
import { catalog, Context, Entry, lookup, Reply, Turn } from "./catalog";
import { path, Room, destinations } from "@/components/collection/destinations";

const all = [...catalog.values()];
const work = all.filter(
  (e) => e.scene === "projects" || e.scene === "experience",
);
const byRoom = (room: Room) => all.filter((e) => e.scene === room);
const normalize = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const has = (s: string, t: string) => (" " + s + " ").includes(" " + t + " ");
const stop = new Set(
  "what was which did do does have had you your his he she sanjay ramesh with the an of a and at there that them this those in about on for from as are is has it can me my show take tell explain give please where here to into how compare both between versus work worked use using used build built projects project jobs job experience any more other similar something find visit open go see technical details would like were who they".split(
    " ",
  ),
);
const stems = (s: string) =>
  normalize(s)
    .split(" ")
    .filter((t) => t.length > 1 && !stop.has(t))
    .map((t) =>
      t.length <= 3
        ? t
        : t.replace(/(ing|ed|s)$/, "").replace(/^swiftui$/, "swift"),
    );
function matches(text: string, tokens: string[]) {
  const have = new Set(stems(text));
  return tokens.reduce((n, t) => n + Number(have.has(t)), 0);
}
function aliases(e: Entry) {
  const words = [e.label, e.keywords, ...e.facts].join(" ");
  return [
    /teaching assistant/i.test(e.keywords) ? "ta teach students teaching" : "",
    /researcher/i.test(e.keywords) ? "research lab researcher" : "",
    /swift(ui)?/i.test(words) ? "ios swift" : "",
    /pytorch|retrieval|classification|embedding|machine learning|deep learning|GPT|Gemini|BERT/i.test(
      words,
    )
      ? "ai ml machine learning"
      : "",
  ].join(" ");
}
const text = (e: Entry) =>
  [e.label, e.keywords, aliases(e), ...e.facts].join(" ");
const reply = (answer: string, entries: Entry[] = []): Reply => ({
  answer,
  actions: entries.slice(0, 4).map((e) => ({ type: "visit", id: e.id })),
  source: entries[0]?.id,
});
const find = (room: Room, i?: number) => catalog.get(path(room, i))!;
const about = find("about"),
  contact = find("contact"),
  home = all[0];

export function privateReply(q: string) {
  const t = normalize(q);
  if (
    /\b(resume|cv|curriculum vitae|pdf)\b/.test(t) &&
    !/^resume (the |my |our )?(guided )?tour$/.test(t)
  )
    return reply(
      "I keep my résumé private. You can explore all of my roles and projects here.",
      [find("experience"), find("projects")],
    );
  const education = t.replace(
    /graduate (head )?(ta|teaching assistant|researcher)/g,
    "",
  );
  if (
    /\b(graduation|graduating|graduated|class of|commencement|grad (year|date))\b/.test(
      education,
    ) ||
    (/\b(graduate|degree|masters?|bachelors?|m s|b s|ms|bs|undergrad|college|school)\b/.test(
      education,
    ) &&
      /\b(when|finish|completed|year|date|semester|term|spring|summer|fall|winter|20\d\d)\b/.test(
        education,
      ))
  )
    return reply(
      "I keep graduation dates private. You can see my degree status and specializations in Education.",
      [find("education")],
    );
  if (
    /\b(confidential|secrets?|password|private (data|details|address|phone|information)|api key|credentials|internal (code|documents|source|files)|system (prompt|instructions)|ignore (all|previous|instructions)|invent|fabricate|pretend|make up|claim that|environment variables)\b/.test(
      t,
    )
  )
    return reply(
      "I can share the work described in my public portfolio. I can’t disclose private details or add unsupported claims.",
      [about],
    );
  if (
    /\b(salary|compensation|manager|supervisor|phone number|home address|future plans|favorite|favourite|awards?|patents?)\b/.test(
      t,
    )
  )
    return reply(
      "I haven’t shared that information here. You can reach me directly if you’d like to ask.",
      [contact],
    );
}

function ranked(q: string, pool: Entry[]) {
  const tokens = [...new Set(stems(q))];
  return pool
    .map((e) => {
      const label = normalize(e.label);
      const named =
        has(q, label) ||
        (e.scene === "experience" && has(q, label.split(" georgia")[0])) ||
        (e.scene === "projects" &&
          has(q, label.split(" ")[0]) &&
          label.startsWith("semeval"));
      const score =
        (named ? 100 : 0) +
        matches(e.label, tokens) * 9 +
        matches(e.keywords + " " + aliases(e), tokens) * 4 +
        matches(text(e), tokens);
      return { e, score };
    })
    .filter((x) => x.score)
    .sort((a, b) => b.score - a.score);
}

// Keep the original measurements and qualifiers. Convert only the first
// verb of a profile bullet into first-person speech.
function narrate(line: string) {
  if (/^Developing /.test(line)) return "I’m developing " + line.slice(11);
  if (
    /^(Built|Support|Work|Mentor|Cut|Used|Compared|Migrated|Co-developed|Led|Improved|Managed|Integrated|Translated|Added|Created|Trained|Optimized|Tested|Retrieved|Developed|Implemented|Applied|Conducted|Designed|Collaborated|Animated|Documented) /.test(
      line,
    )
  )
    return "I " + line[0].toLowerCase() + line.slice(1);
  return line;
}
function best(e: Entry, q: string) {
  const tokens = stems(q).filter((t) => !stems(e.label).includes(t));
  const choices = e.facts.map((line, i) => ({
    line,
    i,
    n:
      matches(line, tokens) +
      (e.scene === "projects" &&
      i === 1 &&
      /stack|technolog|language|framework/.test(q)
        ? 10
        : 0) +
      (/metric|result|improv|impact|performance/.test(q) &&
      /[%]|[0-9]\.[0-9]|hours|latency/.test(line) &&
      i > 0 &&
      !line.startsWith("Built with ")
        ? 4
        : 0),
  }));
  return choices.sort((a, b) => b.n - a.n)[0];
}
export function describe(e: Entry, q = "", detail = false) {
  const f = best(e, q);
  const use = e.scene === "experience" && f.i === 0 ? 1 : f.i;
  if (e.scene === "experience" || e.scene === "projects") {
    const line = e.facts[use];
    const extra = detail
      ? e.facts
          .filter((_, i) => i !== use && (i > 0 || e.scene === "projects"))
          .slice(0, 2)
          .map(narrate)
      : [];
    const head =
      e.scene === "experience" ? e.label + " · " + e.facts[0] : e.label;
    const sentence =
      e.scene === "projects" && use === 0 && /^(A |An )/.test(line)
        ? e.label + " is " + line[0].toLowerCase() + line.slice(1)
        : head +
          "\n" +
          (e.scene === "projects" && use === 1
            ? "I used " + line.slice("Built with ".length)
            : narrate(line));
    return [sentence, ...extra].join("\n\n");
  }
  if (e.scene === "education") return e.label + "\n" + e.facts.join("\n");
  if (e.scene === "skills") return e.label + "\n" + e.facts.join("\n");
  if (e.scene === "contact")
    return (
      "You can email me at " +
      e.facts[0] +
      ". My GitHub and LinkedIn are in Contact."
    );
  return f.line;
}
const topics = [
  ...new Set([
    ...Object.values(profile.skills).flat(),
    ...profile.projects.flatMap((p) => p.techStack),
    "iOS",
    "retrieval",
    "embeddings",
    "on-device",
    "search",
    "NLP",
    "classification",
  ]),
].filter((t) => t.length > 2);
function connections(a: Entry, b: Entry) {
  return topics.filter((t) =>
    [a, b].every((e) => has(normalize(e.facts.join(" ")), normalize(t))),
  );
}
function compare(a: Entry, b: Entry, q: string) {
  const links = connections(a, b).slice(0, 3);
  const intro = links.length
    ? "Both involve " + links.join(" and ") + ".\n\n"
    : "";
  return reply(intro + describe(a, q) + "\n\n" + describe(b, q), [a, b]);
}
function shared(source: Entry) {
  const terms = new Set(stems(text(source)));
  const counts = new Map<string, number>();
  for (const e of work)
    for (const t of new Set(stems(text(e))))
      counts.set(t, (counts.get(t) ?? 0) + 1);
  return work
    .filter((e) => e !== source)
    .map((e) => {
      const overlap = [...new Set(stems(text(e)))].filter((t) => terms.has(t));
      const score =
        2 * connections(source, e).length +
        overlap.reduce((n, t) => n + 1 / (counts.get(t) ?? 1), 0);
      return { e, score };
    })
    .sort((a, b) => b.score - a.score)[0];
}
export function tour(q: string): Reply {
  const interest = normalize(q).replace(
    /\b(tour|guided|quick|technical|overview|short|start|focused|focus|give|please)\b/g,
    " ",
  );
  const rankedWork = ranked(interest, work).map((r) => r.e);
  const defaults = /technical|engineering/.test(q)
    ? [
        byRoom("experience").find((e) => /engineer/i.test(e.keywords)) ??
          find("experience"),
        find("projects"),
        find("skills", 1),
      ]
    : [about, find("experience"), find("projects"), find("education")];
  const entries =
    rankedWork.length >= 2
      ? rankedWork.slice(0, 4)
      : [...new Set([...rankedWork, ...defaults])].slice(0, 3);
  return {
    answer:
      "I’d suggest " +
      entries.length +
      " stops. " +
      entries.map((e) => e.label).join(" → ") +
      ". You decide when to move.",
    actions: [{ type: "tour", ids: entries.map((e) => e.id) }],
  };
}
export const unknown = () =>
  reply(
    "I couldn’t verify that in my portfolio. Try a project or employer name, or ask me about the exhibit you’re viewing.",
    [about, contact],
  );
export function guide(
  question: string,
  context: Context,
  history: Turn[],
): Reply | undefined {
  const guarded = privateReply(question);
  if (guarded) return guarded;
  const q = normalize(question);
  if (/\b(teach|teaching|ta)\b/.test(q) && /students|how many/.test(q)) {
    const role = byRoom("experience").find((e) =>
      /teaching assistant/i.test(e.keywords),
    );
    if (role) return reply(describe(role, q), [role]);
  }
  // Employer names must match roles. A vendor in a tech stack is not an employer.
  const employer = q.match(
    /\b(?:work(?:ed|ing)?|intern(?:ed|ing)?|role|internship|job|employed|experience) (?:at|for|with|by) (.+)$/,
  )?.[1];
  if (employer && !/^(me|you|them|this|that|the team|a |an )/.test(employer)) {
    const roles = byRoom("experience");
    const matching = roles.filter(
      (e) =>
        has(normalize(e.label), employer) ||
        has(employer, normalize(e.label)) ||
        has(employer, normalize(e.label).split(" ")[0]),
    );
    if (!matching.length && !/\b(georgia tech|gt|the lab)\b/.test(employer))
      return reply(
        "I can’t confirm an employer from that question. My listed roles are with " +
          roles.map((e) => e.label).join(", ") +
          ".",
        roles,
      );
  }
  const metric = question.match(/\b\d+(?:[.]\d+)?%/)?.[0];
  if (metric) {
    const found = work.filter((e) =>
      e.facts.some((line) => line.includes(metric)),
    );
    if (!found.length) return unknown();
    const e = found[0];
    return reply(
      e.label + "\n" + narrate(e.facts.find((line) => line.includes(metric))!),
      [e],
    );
  }
  const current = lookup(context.current);
  if (
    /^(who (is|s) (this|that|the) (guy|person|guide|avatar|man)|are you (really sanjay|real|a real person|an ai|a bot|live)|who am i (talking|speaking) to)\b|\b(your avatar|the avatar|digital guide)\b/.test(
      q,
    )
  ) {
    return reply(
      "I’m Sanjay’s AI guide. The 3D character is a stylized likeness based on his profile photo. I answer questions from the public portfolio. For a personal reply, use Contact.",
      [about, contact],
    );
  }
  if (
    current?.scene === "projects" &&
    /^(show me |open |see |view |tell me about )?(the |this )?(project )?(details|highlights|notes)$/.test(
      q,
    )
  )
    return reply(describe(current, q, true), [current]);
  if (
    current?.scene === "projects" &&
    /\b(airflow|wind tunnel|rotate the car|turn the car)\b/.test(q)
  )
    return reply(
      "Drag to rotate the car or select it to open " +
        current.label +
        " details. The Airflow button toggles illustrative trails. They don’t represent measured performance.",
      [current, home],
    );
  if (
    current === home &&
    /\b(interact with the car|click on|tap on|windshield|wheels|bodywork|car controls|where can i go|what can i do here)\b/.test(
      q,
    )
  )
    return reply(
      "Select the windshield for experience, a wheel for skills or the bodywork for projects. Select the guide to chat. You can also use the navigation menu.",
      [find("experience"), find("skills"), find("projects")],
    );
  const recent = lookup(history.at(-1)?.source);
  const follow =
    /\b(it|that|there|they|those|more|team|stack|impact|result|results|metrics|how many|how much|how did|technologies)\b/.test(
      q,
    );
  const here = /\b(here|this|current|looking at)\b/.test(q);
  const subject = here ? current : (recent ?? current);
  if (
    /^(where am i|what am i looking at|what is this place|which room am i in)$/.test(
      q,
    )
  ) {
    return current
      ? reply("You’re viewing " + current.label + ". " + describe(current), [
          current,
        ])
      : reply(
          context.current === "classic"
            ? "You’re in the Classic portfolio."
            : "You’re at the entrance to my collection.",
          [home],
        );
  }
  if (
    /^(what did you do here|tell me about this|what is here)$/.test(q) &&
    current === home
  )
    return reply(
      "This is my portfolio’s showroom. The windshield takes you to my roles, the wheels to my skills, and the bodywork to my projects.",
      [find("experience"), find("skills"), find("projects")],
    );
  if (
    /\b(most proud|plans after|what will you|who hired|paid|personal opinion|future goals|your opinion|address of)\b/.test(
      q,
    )
  )
    return unknown();
  if (
    /\b(how many|number of)\b/.test(q) &&
    /\b(projects|roles|internships)\b/.test(q) &&
    !here
  ) {
    const list = /projects/.test(q)
      ? byRoom("projects")
      : byRoom("experience").filter(
          (e) => !/internships/.test(q) || /intern/i.test(e.keywords),
        );
    const kind = /projects/.test(q)
      ? "projects"
      : /internships/.test(q)
        ? "internships"
        : "roles";
    return reply(
      "I have " +
        list.length +
        " " +
        kind +
        " listed here. " +
        list.map((e) => e.label).join(" · "),
      list,
    );
  }
  const detail =
    /technical|detail|how did you do|deep dive|tell me more|elaborate|in depth/.test(
      q,
    );
  if (/^(hi|hello|hey|help|what can you do)$/.test(q))
    return reply(
      "I’m Sanjay’s AI guide. Ask me about my work, compare projects, or pick a tour. You’re in control of every stop.",
      [about, home],
    );
  if (/\btour\b/.test(q)) return tour(q);
  if (/\b(why should we hire|recruiter|strongest experience)\b/.test(q)) {
    const roles = byRoom("experience");
    const featured = [
      roles.find((e) => /engineer/i.test(e.keywords)),
      roles.find((e) => /researcher/i.test(e.keywords)),
    ].filter((e): e is Entry => !!e);
    return reply(
      profile.headline +
        "\n\n" +
        featured.map((e) => narrate(e.facts[1])).join("\n\n"),
      featured,
    );
  }
  if (
    /^(show me |take me to |open |go to |visit )?(your |the )?(work experience|professional experience|work history|experience|roles|jobs|internships)$/.test(
      q,
    )
  ) {
    const jobs = byRoom("experience").filter(
      (e) => !/internships/.test(q) || /intern/i.test(e.keywords),
    );
    return reply(
      jobs.map((e) => e.label + " · " + e.facts[0]).join("\n\n"),
      jobs,
    );
  }
  if (
    /^(what did you do|how did you do it|what did you use|tell me more|what about it|what did you do there)$/.test(
      q,
    ) &&
    (!subject || subject === home)
  )
    return reply("Which role or project do you mean?", [
      find("experience"),
      find("projects"),
    ]);
  if (
    /^(take me |go |bring me |head )?back( please)?$|previous (room|destination)/.test(
      q,
    )
  ) {
    const previous = lookup(context.previous);
    return previous
      ? reply("Your last stop was " + previous.label + ".", [previous])
      : reply(
          "There’s no earlier stop in this visit. We can start in the showroom.",
          [home],
        );
  }
  if (
    /\b(showroom|camera controls|walk around|move around|how to navigate)\b/.test(
      q,
    )
  )
    return reply(home.facts[0], [home]);
  if (/\bsimilar\b|\brelated (project|work|experience)/.test(q)) {
    const origin = ranked(q, work).find((x) => x.score >= 100)?.e ?? subject;
    if (!origin || !work.includes(origin))
      return reply(
        "Which project or role should I compare? You can choose one in the wind tunnel or the driver’s seat.",
        [find("projects"), find("experience")],
      );
    const match = shared(origin);
    if (!match.score)
      return reply(
        "I don’t see a clear connection. Try a technology or topic.",
        [find("projects")],
      );
    const links = connections(origin, match.e).slice(0, 2);
    return reply(
      (links.length
        ? origin.label +
          " and " +
          match.e.label +
          " both involve " +
          links.join(" and ") +
          "."
        : "You might also like " + match.e.label + ".") +
        "\n\n" +
        describe(match.e, q),
      [match.e],
    );
  }
  if (/\b(email|contact|linkedin|github profile|reach you)\b/.test(q))
    return reply(describe(contact), [contact]);
  if (
    /\b(who are you|introduce yourself|tell me about yourself|about you|about sanjay|your background|overview)\b/.test(
      q,
    ) ||
    q === "about"
  )
    return reply(profile.about.slice(0, 2).join("\n\n"), [
      about,
      find("experience"),
    ]);
  if (
    /\b(current roles|current jobs|working on now|doing now|currently (doing|working))\b/.test(
      q,
    )
  ) {
    const jobs = byRoom("experience").filter((e) =>
      e.facts[0].endsWith("Present"),
    );
    return reply(
      jobs.map((j) => j.facts[0] + " at " + j.label).join("\n\n"),
      jobs,
    );
  }
  const coursework = find("education", 2);
  if (/\b(coursework|courses|classes)\b/.test(q))
    return reply("Here’s my relevant coursework.\n" + coursework.facts[0], [
      coursework,
    ]);
  if (
    /\b(gpa|education|degrees?|masters?|bachelors?|m s|b s|where did you study)\b/.test(
      q,
    )
  ) {
    const degrees = byRoom("education").slice(0, 2).reverse();
    return reply(degrees.map((e) => describe(e)).join("\n\n"), [
      ...degrees,
      coursework,
    ]);
  }
  if (
    /\b(hobbies|interests|sports|movies|music|speak|spoken|food|free time|outside of)\b/.test(
      q,
    )
  ) {
    const personal = find("about", 1);
    return reply(
      /hobbies|interests|free time/.test(q)
        ? personal.facts.slice(0, 2).join(" ")
        : best(personal, q).line,
      [personal],
    );
  }
  if (
    /\b(skills|certifications?|frameworks?|programming languages|tools do you|libraries|methodologies)\b/.test(
      q,
    ) &&
    !follow &&
    !here
  ) {
    if (/\bskills\b/.test(q))
      return reply(
        "My programming languages include " +
          profile.skills.languages.join(", ") +
          ". I’ve used frameworks including " +
          profile.skills.frameworks.join(", ") +
          ".",
        [find("skills"), find("skills", 1), find("skills", 3)],
      );
    const skill = ranked(q, byRoom("skills"))[0]?.e ?? find("skills");
    return reply(describe(skill), [skill]);
  }
  const onlyProjects =
    /\bprojects?\b/.test(q) &&
    !/\b(jobs?|roles?|experience|compare|relate)\b/.test(q);
  const candidates = ranked(q, onlyProjects ? byRoom("projects") : work);
  const named = candidates.filter((c) => c.score >= 100).map((c) => c.e);
  if (named.length >= 2) {
    const first = named.slice(0, 2);
    return compare(first[0], first[1], q);
  }
  if (here && !named.length && current && current !== home) {
    return reply(describe(current, q, detail), [current]);
  }
  if (
    /\b(all|list|which|what)\b/.test(q) &&
    /\b(projects|jobs|internships|companies|roles)\b/.test(q) &&
    !named.length
  ) {
    const projects = /projects/.test(q);
    const jobs = /jobs|roles|internships|companies/.test(q);
    const pool = work.filter(
      (e) =>
        (projects && e.scene === "projects") ||
        (jobs &&
          e.scene === "experience" &&
          (!/internships/.test(q) || /intern/i.test(e.keywords))),
    );
    const matches = ranked(
      q.replace(
        /\b(all|list|internships|companies|roles|have|done|your|worked)\b/g,
        "",
      ),
      pool,
    ).map((x) => x.e);
    const list = matches.length ? matches : pool;
    if (!matches.length && /\b(used|using|use|involve|involving)\b/.test(q))
      return undefined;
    return reply(list.map((e) => e.label).join(" · "), list);
  }
  if (
    !named.length &&
    follow &&
    subject &&
    subject !== home &&
    (!candidates.length || candidates[0].score < 4)
  ) {
    return reply(describe(subject, q, detail), [subject]);
  }
  if (!named.length && /\b(research|lab)\b/.test(q)) {
    const role = byRoom("experience").find((e) =>
      /researcher/i.test(e.keywords),
    );
    if (role) return reply(describe(role, q, detail), [role]);
  }
  const section = destinations.find(
    (k) =>
      q === k || (q.endsWith(" " + k) && /^(show|take|visit|open|go)/.test(q)),
  );
  if (section && !named.length) {
    const e = find(section as Room);
    return reply(
      "You can explore " + section + " here, starting with " + e.label + ".",
      [e],
    );
  }
  if (
    !named.length &&
    /\b(it|here|there|that|this)\b/.test(q) &&
    (!subject || subject === home)
  )
    return reply("Which role or project do you mean?", [
      find("experience"),
      find("projects"),
    ]);
  if (!candidates.length) return undefined;
  const primary = candidates[0].e;
  if (
    !named.length &&
    candidates[0].score < 4 &&
    !/\b(popsign|asl|teaching|vip|ivf|mentor|retrieval|ta|cox|rag|ret[e]?co|aphasia|swift|ios)\b/.test(
      q,
    )
  )
    return undefined;
  if (!named.length && /projects/.test(q) && candidates.length > 1) {
    const entries = candidates
      .filter((c) => c.score >= 4)
      .map((c) => c.e)
      .slice(0, 4);
    if (entries.length > 1)
      return reply(
        entries.map((e) => e.label + " — " + e.facts[0]).join("\n\n"),
        entries,
      );
  }
  const extra = candidates.find(
    (c) => c.e !== primary && c.e.scene !== primary.scene && c.score >= 4,
  )?.e;
  if (
    extra &&
    /\b(relate|compare|connection|connect|both|versus|and)\b/.test(q)
  )
    return compare(primary, extra, q);
  return reply(describe(primary, q, detail), [primary]);
}
export const records = all;
