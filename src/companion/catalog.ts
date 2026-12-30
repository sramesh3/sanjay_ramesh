import { profile } from "@/data/profile";
import {
  path,
  skills,
  Room,
  rooms,
  Place,
  isRoom,
} from "@/components/collection/destinations";

export const QUESTION_LIMIT = 500;
export const HISTORY_LIMIT = 4;
export type Entry = {
  id: string;
  scene: Room | "showroom";
  index: number;
  label: string;
  facts: string[];
  keywords: string;
};
function entry(
  scene: Entry["scene"],
  index: number,
  label: string,
  facts: string[],
  keywords = "",
): Entry {
  return { scene, index, id: path(scene, index), label, facts, keywords };
}
const records = [
  entry("showroom", 0, "Showroom", [
    "Drag to orbit the car. Walk with WASD or the touch pad. The arrows approach doors. If 3D is unavailable, use the guided views or Explore.",
  ]),
  entry(
    "about",
    0,
    "About Sanjay",
    [profile.headline, ...profile.about],
    "background bio overview",
  ),
  entry(
    "about",
    1,
    "Interests",
    profile.interests,
    "hobbies sports music movies personal languages spoken",
  ),
  ...profile.experience.map((j, i) =>
    entry(
      "experience",
      i,
      j.company,
      [j.title + " · " + j.dateRange, ...j.bullets],
      j.title,
    ),
  ),
  ...profile.projects.map((p, i) =>
    entry(
      "projects",
      i,
      p.title,
      [
        p.description,
        "Built with " + p.techStack.join(", ") + ".",
        ...p.highlights,
        ...(p.notes ?? []),
      ],
      p.techStack.join(" "),
    ),
  ),
  ...skills.map((s, i) =>
    entry(
      "skills",
      i,
      s[0].toUpperCase() + s.slice(1),
      [profile.skills[s].join(", ")],
      s,
    ),
  ),
  ...[...profile.education]
    .reverse()
    .map((d, i) =>
      entry(
        "education",
        i,
        d.degree,
        [
          d.school + " · " + d.status + " · GPA " + d.gpa,
          d.specializations.join(", "),
        ],
        d.status === "Current"
          ? "masters graduate ms"
          : "bachelors undergraduate bs",
      ),
    ),
  entry(
    "education",
    2,
    "Relevant coursework",
    [profile.coursework.join(", ")],
    "courses classes coursework",
  ),
  entry(
    "contact",
    0,
    "Contact",
    [profile.contact.email, profile.contact.github, profile.contact.linkedin],
    "email reach linkedin github",
  ),
];
export const catalog = new Map(records.map((e) => [e.id, e]));
export const lookup = (id: unknown) =>
  typeof id === "string" ? catalog.get(id) : undefined;
export const idFor = (p: Place) =>
  isRoom(p.scene)
    ? path(p.scene, p.index)
    : p.scene === "vault" || p.scene === "opening"
      ? "vault"
      : "#showroom";
export const locationName = (id: string) => {
  const e = lookup(id);
  if (!e) return id === "classic" ? "Classic portfolio" : "Collection entrance";
  return e.scene === "showroom" ? e.label : rooms[e.scene] + " · " + e.label;
};
export type Context = { current: string; previous?: string; busy: boolean };
export type Turn = { question: string; source?: string };
export type Action =
  | { type: "visit"; id: string }
  | { type: "tour"; ids: string[] };
export function validAction(a: unknown): a is Action {
  if (
    !a ||
    typeof a !== "object" ||
    Array.isArray(a) ||
    Object.keys(a).length !== 2 ||
    !("type" in a)
  )
    return false;
  if (a.type === "visit") return "id" in a && !!lookup(a.id);
  return (
    a.type === "tour" &&
    "ids" in a &&
    Array.isArray(a.ids) &&
    a.ids.length >= 2 &&
    a.ids.length <= 5 &&
    new Set(a.ids).size === a.ids.length &&
    a.ids.every((id) => !!lookup(id))
  );
}
export type Reply = {
  answer: string;
  actions: Action[];
  source?: string;
  local?: boolean;
};
