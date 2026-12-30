import { profile } from "@/data/profile";

export const rooms = {
  about: "Collector’s lounge",
  experience: "Driver’s seat",
  projects: "Wind tunnel",
  skills: "Engine workshop",
  education: "Heritage gallery",
  contact: "Collector’s lounge",
};
export type Room = keyof typeof rooms;
export const destinations = Object.keys(rooms) as Room[];
export const cameras = ["showroom", "wheel", "rear"] as const;
export type Camera = (typeof cameras)[number];
export type Scene = Room | Camera | "vault" | "opening";
export type Place = { scene: Scene; index: number };
export type Go = (scene: Scene, index?: number) => void;

export const skills = Object.keys(
  profile.skills,
) as (keyof typeof profile.skills)[];
export const isRoom = (value: string): value is Room =>
  Object.hasOwn(rooms, value);
const slug = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-$/, "");
const routes: Record<Room, string[]> = {
  experience: profile.experience.map((job) => slug(job.company)),
  projects: profile.projects.map((work) => slug(work.title)),
  education: ["bachelors", "masters", "coursework"],
  skills,
  about: ["profile", "interests"],
  contact: ["links"],
};
export const sizeOf = (scene: Room) => routes[scene].length;
export const defaultIndex = (scene: Scene) => (scene === "education" ? 1 : 0);
export function path(scene: Scene, index = defaultIndex(scene)) {
  const detail =
    isRoom(scene) && index !== defaultIndex(scene)
      ? "/" + routes[scene][index]
      : "";
  return "#" + scene + detail;
}
export function resolve(hash: string, returning: boolean): Place {
  const [key, code] = hash.slice(1).split("/");
  if (isRoom(key)) {
    const i = routes[key].indexOf(code);
    return { scene: key, index: i < 0 ? defaultIndex(key) : i };
  }
  return {
    scene:
      cameras.find((c) => c === key) ??
      (returning && key !== "vault" ? "showroom" : "vault"),
    index: 0,
  };
}
export const carShots = ["aero", "green", "silver"];
export function plateFor(scene: Scene, index: number) {
  switch (scene) {
    case "experience":
      return typeof window !== "undefined" &&
        window.matchMedia("(max-aspect-ratio: 1/1)").matches
        ? "console"
        : "cockpit";
    case "projects":
      return carShots[index % carShots.length];
    case "skills":
      return "bench";
    case "education":
      return "heritage";
    case "about":
    case "contact":
      return "lounge";
    case "rear":
    case "wheel":
      return scene;
    default:
      return "hall";
  }
}
export const plateUrl = (name: string) => "/collection/" + name + ".webp";
export function anticipate(scene: Scene, index = defaultIndex(scene)) {
  const name = plateFor(scene, index);
  if (name === "hall") return;
  const img = new Image();
  img.src = plateUrl(name);
  return img.decode().catch(() => {
    /* The text controls work without the plate. */
  });
}
export const number = (i: number) => String(i).padStart(2, "0");
