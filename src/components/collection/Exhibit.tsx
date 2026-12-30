import { registerNotes } from "@/companion/bridge";
import WindCar from "./WindCar";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  List,
  Wind,
  X,
  BookOpen,
  Mail,
} from "lucide-react";
import { profile } from "@/data/profile";
import {
  Go,
  number,
  plateFor,
  plateUrl,
  Room,
  rooms,
  sizeOf,
  skills,
} from "./destinations";

type Props = { room: Room; index: number; go: Go };
const labels = {
  experience: profile.experience.map((j) => j.company),
  projects: profile.projects.map((p) => p.title),
  skills,
};
function Selector({ room, index, go }: Props) {
  if (room !== "experience" && room !== "projects" && room !== "skills")
    return null;
  return (
    <div className="instrument">
      <h1>
        {room}{" "}
        <b>
          {number(index + 1)} / {number(sizeOf(room))}
        </b>
      </h1>
      <label>
        <List size={17} /> All{" "}
        {room === "experience"
          ? "roles"
          : room === "skills"
            ? "groups"
            : "projects"}
        <select
          value={index}
          aria-label={"Select " + room}
          onChange={(e) => go(room, Number(e.target.value))}
        >
          {labels[room].map((title, i) => (
            <option value={i} key={title}>
              {number(i + 1)}　{title}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
function Tuner({ room, index, go }: Props) {
  const count = sizeOf(room);
  return (
    <div className="tuner">
      <button
        aria-label="Previous entry"
        onClick={() => go(room, (index + count - 1) % count)}
      >
        <ChevronLeft size={19} />
      </button>
      <div>
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            aria-label={
              room in labels
                ? labels[room as keyof typeof labels][i]
                : "Entry " + (i + 1)
            }
            aria-current={index === i ? "step" : undefined}
            onClick={() => go(room, i)}
          />
        ))}
      </div>
      <button
        aria-label="Next entry"
        onClick={() => go(room, (index + 1) % count)}
      >
        <ChevronRight size={19} />
      </button>
    </div>
  );
}
function Notes({ items }: { items: string[] }) {
  return (
    <ul className="notes">
      {items.map((line) => (
        <li key={line}>{line}</li>
      ))}
    </ul>
  );
}
// Keep an overflow cue on touch devices with invisible native scroll bars.
function Reader({
  children,
  catalog = false,
}: {
  children: ReactNode;
  catalog?: boolean;
}) {
  const el = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = el.current!;
    function update() {
      node.classList.toggle(
        "continued",
        node.scrollHeight - node.clientHeight - node.scrollTop > 2,
      );
    }
    const observer = new ResizeObserver(update);
    observer.observe(node);
    for (const child of node.children) observer.observe(child);
    node.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      node.removeEventListener("scroll", update);
    };
  }, []);
  return (
    <article
      className={catalog ? "catalog" : "reader"}
      ref={el}
      aria-live="polite"
      tabIndex={0}
    >
      {children}
    </article>
  );
}
function Cockpit(props: Props) {
  const role = profile.experience[props.index];
  return (
    <div className="dash">
      <button
        className="paddle"
        aria-label="Shift to next role"
        onClick={() =>
          props.go("experience", (props.index + 1) % profile.experience.length)
        }
      >
        <span>Next role</span>
      </button>
      <section className="glass">
        <Selector {...props} />
        <Reader key={role.company}>
          <h2>{role.company}</h2>
          <h3>{role.title}</h3>
          <p className="period">{role.dateRange}</p>
          <Notes items={role.bullets} />
        </Reader>
        <Tuner {...props} />
      </section>
    </div>
  );
}
function Streamlines() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1672 941"
      className="streamlines"
      fill="none"
    >
      <defs>
        <linearGradient id="mist">
          <stop stopColor="white" stopOpacity="0" />
          <stop offset=".34" stopColor="#fff7ea" />
          <stop offset=".73" stopColor="#efeeea" />
          <stop offset="1" stopColor="#fff" stopOpacity=".1" />
        </linearGradient>
      </defs>
      {Array.from({ length: 9 }, (_, i) => {
        const d =
          "M 0 " +
          (581 - i * 36) +
          " C 416 " +
          (581 - i * 36) +
          " 438 " +
          (454 - i * 28) +
          " 685 " +
          (454 - i * 28) +
          " S 915 " +
          (374 - i * 26) +
          " 1100 " +
          (379 - i * 26) +
          " S 1460 " +
          (419 - i * 31) +
          " 1690 " +
          (410 - i * 28);
        return (
          <g key={i}>
            <path d={d} stroke="url(#mist)" opacity=".27" />
            <path
              d={d}
              stroke={i === 1 ? "#ffc880" : "url(#mist)"}
              strokeWidth={i === 1 ? 2 : 1.5}
              strokeDasharray="145 344 10 75"
              style={{
                animationDelay: -i * 0.57 + "s",
                animationDuration: 1.36 - i * 0.085 + "s",
              }}
            />
          </g>
        );
      })}
    </svg>
  );
}
function Tunnel(props: Props) {
  const [air, setAir] = useState(true);
  const [detail, setDetail] = useState<number | null>(null);
  const { index, room } = props;
  useEffect(() => registerNotes(index, () => setDetail(index)), [index]);
  const project = profile.projects[index],
    open = detail === index;
  return (
    <section className={"exhibit tunnel" + (open ? " reading" : "")}>
      <div className="registration">
        <div
          key={index}
          className="vehicle"
          style={{
            backgroundImage: "url(" + plateUrl(plateFor(room, index)) + ")",
          }}
        />
        {air && <Streamlines />}
        <WindCar
          index={index}
          air={air}
          toggle={() => setDetail(open ? null : index)}
        />
        <button className="air" aria-pressed={air} onClick={() => setAir(!air)}>
          <Wind size={18} /> Airflow {air ? "on" : "off"}
        </button>
      </div>
      <div className="editorial">
        <Selector {...props} />
        <Reader key={index + String(open)}>
          <h2>
            {project.title.split(" ").map((word, i) => (
              <span key={i}>
                {i > 0 ? " " : null}
                <span className="title-word">{word}</span>
              </span>
            ))}
          </h2>
          {!open ? (
            <>
              <p>{project.description}</p>
              <p className="tech">{project.techStack.join("   ·   ")}</p>
            </>
          ) : (
            <Notes items={[...project.highlights, ...(project.notes ?? [])]} />
          )}
        </Reader>
        <button
          className="expand"
          aria-expanded={open}
          onClick={() => setDetail(open ? null : index)}
        >
          {open ? (
            <>
              Overview <X size={16} />
            </>
          ) : (
            <>
              Project details <ArrowUpRight size={17} />
            </>
          )}
        </button>
        <Tuner {...props} />
      </div>
    </section>
  );
}
const anchors = [
  [54, 18],
  [72, 24],
  [82, 41],
  [52, 57],
  [84, 66],
  [48, 76],
];
function Workshop(props: Props) {
  const { index, go } = props;
  const selected = skills[index];
  return (
    <section className="exhibit workshop">
      <div className="registration">
        {anchors.map(([x, y], i) => (
          <button
            key={i}
            style={{ left: x + "%", top: y + "%" }}
            className="inspection"
            aria-label={skills[i]}
            aria-pressed={i === index}
            onClick={() => go("skills", i)}
          >
            {number(i + 1)}
            <span>{skills[i]}</span>
          </button>
        ))}
      </div>
      <div className="editorial">
        <Selector {...props} />
        <Reader key={index}>
          <h2>{selected}</h2>
          <ul className={selected === "certifications" ? "notes" : "parts"}>
            {profile.skills[selected].map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </Reader>
        <Tuner {...props} />
      </div>
    </section>
  );
}
function Gallery({ index, go }: Props) {
  const entries = [profile.education[1], profile.education[0]];
  const [previous, setPrevious] = useState(1);
  return (
    <section className={"gallery bay-" + index}>
      <h1 className="museum-label">Education</h1>
      <div className="bays" inert={index === 2}>
        {entries.map((degree, i) => (
          <button
            key={degree.degree}
            aria-pressed={index === i}
            onClick={() => go("education", i)}
          >
            <span>{i ? "Master’s" : "Bachelor’s"}</span>
          </button>
        ))}
      </div>
      {index === 2 ? (
        <Reader catalog>
          <h2>Relevant coursework</h2>
          <ul>
            {profile.coursework.map((course) => (
              <li key={course}>{course}</li>
            ))}
          </ul>
        </Reader>
      ) : (
        <article className="plaque" key={index} aria-live="polite">
          <h2>{entries[index].degree}</h2>
          <p>
            {entries[index].school} · {entries[index].status}
          </p>
          <p>
            {entries[index].specializations.join(" · ")}　 GPA{" "}
            {entries[index].gpa}
          </p>
        </article>
      )}
      <button
        className="courses"
        aria-expanded={index === 2}
        onClick={() => {
          if (index !== 2) setPrevious(index);
          go("education", index === 2 ? previous : 2);
        }}
      >
        {index === 2 ? (
          <>
            <X size={16} /> Back to degrees
          </>
        ) : (
          <>
            <BookOpen size={16} /> Relevant coursework
          </>
        )}
      </button>
    </section>
  );
}
function Lounge({ room, index, go }: Props) {
  const { contact } = profile;
  const links = room === "contact";
  return (
    <section className="exhibit lounge">
      <div className="registration">
        <button
          className="inspection book"
          aria-label="Open interests"
          aria-pressed={!!index}
          onClick={() => go("about", 1)}
        >
          <BookOpen size={17} />
          <span>Interests</span>
        </button>
        <button
          className="inspection desk"
          aria-label="Open contact"
          aria-pressed={links}
          onClick={() => go("contact")}
        >
          <Mail size={17} />
          <span>Contact</span>
        </button>
      </div>
      <div className="editorial">
        <h1 className="museum-label">{rooms[room]}</h1>
        <Reader key={room + index}>
          <div className="author">
            <Image
              width={70}
              height={70}
              src="/images/profile.jpeg"
              alt="Sanjay Ramesh"
            />
            <h2>{links ? "Contact" : index ? "Interests" : "About me"}</h2>
          </div>
          {links ? (
            <div className="addresses">
              {[
                [contact.email, "mailto:" + contact.email],
                ["LinkedIn", contact.linkedin],
                ["GitHub", contact.github],
              ].map(([label, url]) => (
                <a
                  href={url}
                  key={url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {label}
                  <ArrowUpRight size={18} />
                </a>
              ))}
            </div>
          ) : (
            (index ? profile.interests : profile.about).map((line) => (
              <p key={line}>{line}</p>
            ))
          )}
        </Reader>
        <div className="pages">
          {["About", "Interests", "Contact"].map((label, i) => (
            <button
              key={label}
              aria-pressed={links ? i === 2 : i === index}
              onClick={() => (i === 2 ? go("contact") : go("about", i))}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
export default function Exhibit(props: Props) {
  switch (props.room) {
    case "experience":
      return <Cockpit {...props} />;
    case "projects":
      return <Tunnel {...props} />;
    case "skills":
      return <Workshop {...props} />;
    case "education":
      return <Gallery {...props} />;
    default:
      return <Lounge {...props} />;
  }
}
