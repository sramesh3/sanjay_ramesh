"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Volume2,
  VolumeX,
  FastForward,
  Menu,
  X,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";
import { connect } from "@/companion/bridge";
import { Mark, Wordmark } from "./Brand";
import { createSound } from "./sound";
import VaultStage from "./VaultStage";

import Showroom from "./Showroom";
import Travel, { Trip } from "./Travel";
import Exhibit from "./Exhibit";
import {
  anticipate,
  cameras,
  defaultIndex,
  destinations,
  Go,
  isRoom,
  path,
  Place,
  resolve,
  rooms,
  sizeOf,
} from "./destinations";
import "./tour.css";

const views = [
  {
    key: "showroom",
    label: "Showroom",
    title: "Sanjay Ramesh",
    link: "about",
    cta: "About me",
  },
  {
    key: "wheel",
    label: "Wheel detail",
    title: "Experience",
    link: "experience",
    cta: "View experience",
  },
  {
    key: "rear",
    label: "Rear view",
    title: "Projects",
    link: "projects",
    cta: "View projects",
  },
] as const;

function remember() {
  try {
    sessionStorage.setItem("collection-entered", "1");
  } catch {}
}

export default function Collection({ headline }: { headline: string }) {
  const [place, setPlace] = useState<Place>({ scene: "vault", index: 0 });
  const { scene, index: item } = place;
  const room = isRoom(scene);
  const [menu, setMenu] = useState(false);
  const [trip, setTrip] = useState<Trip | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [visited, setVisited] = useState(false);
  const [lights, setLights] = useState(false);
  const [missing, setMissing] = useState(false);
  const [sound, setSound] = useState(false);
  const audio = useRef<ReturnType<typeof createSound> | null>(null);
  const tour = useRef<HTMLDivElement>(null);
  const index = views.findIndex((v) => v.key === scene);
  const view = views[index];
  const opening = scene === "opening";
  const inside = index >= 0;

  const finish = useCallback(() => {
    if (trip) setPlace(trip.to);
    setTrip(null);
    audio.current?.quiet();
  }, [trip]);
  const navigate = useCallback<Go>(
    (next, i = defaultIndex(next)) => {
      setMenu(false);
      const to = { scene: next, index: i };
      if (next === scene && item === i) return;
      if (next === "vault") {
        setLights(false);
        setVisited(false);
      } else remember();
      history.pushState(null, "", path(next, i));
      const lounge =
        (scene === "about" || scene === "contact") &&
        (next === "about" || next === "contact");
      const travel =
        next !== scene &&
        next !== "vault" &&
        !lounge &&
        (room || isRoom(next)) &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (travel) {
        const door = inside && next === "experience";
        anticipate(next, i);
        audio.current?.travel(door);
        setTrip({ to, door });
      } else {
        audio.current?.click();
        setPlace(to);
      }
    },
    [scene, item, room, inside],
  );
  useEffect(
    () => connect(place, !!trip || opening, navigate),
    [place, trip, opening, navigate],
  );
  const arrive = useCallback(() => {
    audio.current?.quiet();
    remember();
    history.pushState(null, "", path("showroom"));
    setPlace({ scene: "showroom", index: 0 });
  }, []);
  const play = useCallback(() => audio.current?.engage(), []);
  useEffect(() => {
    function restore(event?: HashChangeEvent) {
      let entered = false;
      try {
        entered = !!sessionStorage.getItem("collection-entered");
      } catch {}
      const restored = resolve(location.hash, entered && !event);
      if (restored.scene !== "vault") remember();
      else {
        setLights(false);
        setVisited(false);
      }
      audio.current?.quiet();
      setMenu(false);
      setTrip(null);
      setPlace(restored);
    }
    restore();
    window.addEventListener("hashchange", restore);
    return () => {
      window.removeEventListener("hashchange", restore);
      audio.current?.stop();
      audio.current = null;
    };
  }, []);
  useEffect(() => {
    if (!trip && (isRoom(scene) || views.some((v) => v.key === scene)))
      tour.current?.focus({ preventScroll: true });
  }, [scene, trip]);
  useEffect(() => {
    function keydown(e: KeyboardEvent) {
      if (
        e.defaultPrevented ||
        (e.target instanceof Element &&
          e.target.closest(".ask,input,textarea,select,[contenteditable]")) ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey
      )
        return;
      if (e.key === "Escape") {
        if (menu) {
          setMenu(false);
          menuButton.current?.focus();
        } else if (trip) finish();
        else if (opening) arrive();
        else if (room) navigate("showroom");
        return;
      }
      if (trip || menu || (!inside && !room)) return;
      const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      if (room) {
        const count = sizeOf(scene);
        if (count > 1) navigate(scene, (item + count + step) % count);
      } else
        navigate(cameras[(index + cameras.length + step) % cameras.length]);
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [
    arrive,
    finish,
    index,
    inside,
    item,
    menu,
    navigate,
    opening,
    room,
    scene,
    trip,
  ]);
  function toggleAudio() {
    if (audio.current) {
      audio.current.stop();
      audio.current = null;
    } else if (window.AudioContext) {
      audio.current = createSound();
      audio.current.click();
    }
    setSound(!!audio.current);
  }
  function change(step: number) {
    navigate(views[(index + step + views.length) % views.length].key);
  }
  return (
    <main
      className={`collection ${room ? "inside visiting" : inside ? "inside" : opening ? "opening" : "closed"}`}
    >
      <div
        ref={tour}
        tabIndex={-1}
        role="region"
        aria-label={room ? rooms[scene] : (view?.label ?? "Vault")}
        className={trip && place !== trip.to ? "tour departure" : "tour"}
        inert={!!trip}
      >
        {!room && (
          <div id="room" aria-hidden="true">
            <div className="composition">
              <picture>
                <source
                  media="(max-aspect-ratio: 1/1)"
                  srcSet="/collection/hall-tall.webp"
                />
                <img
                  id="hero-car"
                  src="/collection/hall.webp"
                  alt=""
                  onError={() => setMissing(true)}
                  onLoad={() => setMissing(false)}
                  style={{ visibility: missing ? "hidden" : "visible" }}
                />
              </picture>
              {!missing && (
                <div
                  className={
                    "headlamps " + (lights && index === 0 ? "lit" : "")
                  }
                >
                  <i />
                  <i />
                </div>
              )}
            </div>
            {index > 0 && <div key={view.key} className={"cut " + view.key} />}
          </div>
        )}
        {!room && !inside && (
          <VaultStage opening={opening} play={play} onEnter={arrive} />
        )}
        {!room && <div className="shade" />}
        {(index === 0 || (room && visited)) && (
          <Showroom
            lights={lights}
            enter={navigate}
            active={index === 0}
            onReady={setVisited}
          />
        )}
        {index === 0 && !missing && (
          <div className="composition points">
            {(["experience", "projects", "skills"] as const).map((key) => (
              <button
                key={key}
                className={"pin " + key}
                onFocus={() => anticipate(key)}
                onPointerEnter={() => anticipate(key)}
                onClick={() => navigate(key)}
              >
                <span>{key}</span>
              </button>
            ))}
          </div>
        )}
        {room && (
          <div className="destination">
            <Exhibit room={scene} index={item} go={navigate} />
          </div>
        )}
        <header
          className={"topline" + (menu ? " expanded" : "")}
          onBlur={(event) => {
            if (
              event.relatedTarget &&
              !event.currentTarget.contains(event.relatedTarget)
            )
              setMenu(false);
          }}
        >
          {room ? (
            <button className="home-link" onClick={() => navigate("showroom")}>
              <ArrowLeft size={18} /> Showroom
            </button>
          ) : inside ? (
            <button
              className="brand"
              onClick={() => navigate("vault")}
              aria-label="Return to vault"
            >
              <Mark />
            </button>
          ) : (
            <Mark />
          )}
          {(inside || room) && (
            <>
              <button
                ref={menuButton}
                className="directory"
                aria-expanded={menu}
                aria-controls="places"
                onClick={() => setMenu(!menu)}
              >
                {menu ? <X size={18} /> : <Menu size={18} />} Explore
              </button>
              <nav aria-label="Portfolio" id="places">
                {destinations.map((key) => (
                  <a
                    key={key}
                    aria-current={key === scene ? "page" : undefined}
                    href={path(key)}
                    onFocus={() => anticipate(key)}
                    onPointerEnter={() => anticipate(key)}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
                        return;
                      e.preventDefault();
                      navigate(key);
                    }}
                  >
                    {key}
                    <small>{rooms[key]}</small>
                  </a>
                ))}
              </nav>
            </>
          )}
          <Link className="classic-link" href="/portfolio" prefetch={false}>
            Classic portfolio <ArrowUpRight size={17} />
          </Link>
        </header>
        {!room && !inside && (
          <div className="identity" inert={opening}>
            <div className="eyebrow">Private collection</div>
            <Wordmark />
            <p>
              Software Engineer <i /> Applied AI
            </p>
            <button
              className="primary"
              onClick={() => setPlace({ scene: "opening", index: 0 })}
            >
              Enter the collection <ArrowRight size={20} />
            </button>
          </div>
        )}
        {opening && (
          <button className="skip" onClick={arrive}>
            Skip intro <FastForward size={15} />
          </button>
        )}
        {inside && (
          <>
            <div className="caption" key={scene}>
              <div className="eyebrow">
                {index === 0 ? "Software engineering & applied AI" : view.label}
              </div>
              <h1>{view.title}</h1>
              {index === 0 && <p>{headline}</p>}
              <button className="primary" onClick={() => navigate(view.link)}>
                {view.cta} <ArrowRight size={18} />
              </button>
              {index === 0 && (
                <button
                  className="secondary"
                  onClick={() => navigate("projects")}
                >
                  Projects <ArrowUpRight size={16} />
                </button>
              )}
            </div>
            <div className="angles" role="group" aria-label="Camera views">
              <button onClick={() => change(-1)} aria-label="Previous camera">
                <ChevronLeft />
              </button>
              <span aria-live="polite">
                0{index + 1} <b>/</b> 03 <em>{view.label}</em>
              </span>
              <button onClick={() => change(1)} aria-label="Next camera">
                <ChevronRight />
              </button>
            </div>
          </>
        )}
        <div className="tools">
          <button onClick={toggleAudio} aria-pressed={sound} aria-label="Sound">
            {sound ? <Volume2 size={19} /> : <VolumeX size={19} />}
            <span>Sound {sound ? "on" : "off"}</span>
          </button>
          {index === 0 && !missing && (
            <button
              className="beams"
              aria-pressed={lights}
              aria-label="High beams"
              title="High beams"
              onClick={() => {
                audio.current?.click();
                setLights(!lights);
              }}
            >
              <svg
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              >
                <path d="M11 5Q8 12 11 19C26 19 26 5 11 5ZM2 6H7M1 10H6M1 14H6M2 18H7" />
              </svg>
              <span>High beams</span>
            </button>
          )}
          {inside && (
            <button
              className="replay"
              onClick={() => navigate("vault")}
              aria-label="Replay entrance"
            >
              <RotateCcw size={17} />
              <span>Replay</span>
            </button>
          )}
        </div>
      </div>
      <Travel trip={trip} reveal={setPlace} finish={finish} />
    </main>
  );
}
