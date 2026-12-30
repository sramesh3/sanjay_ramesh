import type { Go, Place } from "@/components/collection/destinations";
import { Context, idFor, lookup, validAction } from "./catalog";

const initial: Context = { current: "vault", busy: false };
let state = initial;
let controller: Go | undefined;
const listeners = new Set<() => void>();
export const snapshot = () => state;
export const serverSnapshot = () => initial;
export function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
function publish(current: string, busy: boolean) {
  if (state.current === current && state.busy === busy) return;
  state = {
    current,
    busy,
    previous:
      state.current !== current && lookup(state.current)
        ? state.current
        : state.previous,
  };
  for (const fn of listeners) fn();
}
export function connect(place: Place, busy: boolean, navigate: Go) {
  controller = navigate;
  publish(idFor(place), busy);
  return () => {
    if (controller === navigate) controller = undefined;
  };
}
export function classic(id: string) {
  publish(lookup(id) ? id : "classic", false);
}
export function visit(action: unknown, from: string) {
  if (
    !validAction(action) ||
    action.type !== "visit" ||
    !controller ||
    state.busy ||
    state.current !== from
  )
    return false;
  const target = lookup(action.id)!;
  controller(target.scene, target.index);
  return true;
}
// A second visit to the active project can reveal its existing notes. Only
// the currently mounted tunnel can supply this callback.
let exhibit: { id: string; open: () => void } | undefined;
export function registerNotes(index: number, open: () => void) {
  const active = { id: idFor({ scene: "projects", index }), open };
  exhibit = active;
  return () => {
    if (exhibit === active) exhibit = undefined;
  };
}
export function revealNotes(action: unknown) {
  if (
    !validAction(action) ||
    action.type !== "visit" ||
    !controller ||
    state.busy ||
    !exhibit ||
    exhibit.id !== action.id ||
    state.current !== action.id ||
    lookup(action.id)?.scene !== "projects"
  )
    return false;
  exhibit.open();
  return true;
}

export type Behavior =
  | "idle"
  | "hidden"
  | "attentive"
  | "thinking"
  | "explaining"
  | "travelling";
export const presenceEvent = "collection:guide";
export const greetEvent = "collection:greet";
export function greet() {
  if (!state.busy && pose !== "hidden")
    window.dispatchEvent(new Event(greetEvent));
}
let pose: Behavior = "idle";
export const behavior = () => pose;
export function signal(behavior: Behavior) {
  if (pose === behavior) return;
  pose = behavior;
  window.dispatchEvent(new CustomEvent(presenceEvent, { detail: behavior }));
}
