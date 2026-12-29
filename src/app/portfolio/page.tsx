import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Download, Plus } from "lucide-react";
import { Mark } from "@/components/collection/Brand";
import { profile as p } from "@/data/profile";
import "./portfolio.css";

export const metadata = { title: "Sanjay Ramesh | Portfolio" };
const sections = [
  "About",
  "Experience",
  "Projects",
  "Skills",
  "Education",
  "Contact",
];

function Bullets({ lines }: { lines: string[] }) {
  return (
    <ul>
      {lines.map((line) => (
        <li key={line}>{line}</li>
      ))}
    </ul>
  );
}
function Heading({ title }: { title: string }) {
  return (
    <h2>
      <span>0{sections.indexOf(title)}</span>
      {title}
    </h2>
  );
}
function Contacts() {
  return (
    <div className="links">
      <a href={"mailto:" + p.contact.email}>
        {p.contact.email} <ArrowUpRight />
      </a>
      <a href={p.contact.github}>
        GitHub <ArrowUpRight />
      </a>
      <a href={p.contact.linkedin}>
        LinkedIn <ArrowUpRight />
      </a>
    </div>
  );
}

export default function Portfolio() {
  return (
    <div className="portfolio">
      <header>
        <Link prefetch={false} href="/#showroom">
          <Mark /> Showroom
        </Link>
        <nav aria-label="Sections">
          {sections.map((s) => (
            <a href={"#" + s.toLowerCase()} key={s}>
              {s}
            </a>
          ))}
        </nav>
        <a href="/Sanjay-Ramesh.pdf" download>
          Résumé <Download size={16} />
        </a>
      </header>
      <main>
        <section id="about">
          <div>
            <div className="kicker">Software engineering &amp; applied AI</div>
            <h1>{p.name}</h1>
            {p.about.map((line) => (
              <p key={line}>{line}</p>
            ))}
            <Contacts />
          </div>
          <Image
            src="/images/profile.jpeg"
            alt={p.name}
            width={400}
            height={460}
            sizes="(max-width: 740px) 150px, 360px"
            priority
          />
        </section>
        <section id="experience">
          <Heading title="Experience" />
          {p.experience.map((job) => (
            <article key={job.company}>
              <div className="dates">{job.dateRange}</div>
              <div>
                <h3>{job.company}</h3>
                <p className="role">{job.title}</p>
                <Bullets lines={job.bullets} />
              </div>
            </article>
          ))}
        </section>
        <section id="projects">
          <Heading title="Projects" />
          {p.projects.map((project, i) => (
            <details key={project.title} open={i === 0}>
              <summary>
                <span className="dates">
                  {project.dateRange || "0" + (i + 1)}
                </span>
                <span>
                  <strong>{project.title}</strong>
                  {project.description}
                </span>
                <Plus size={22} />
              </summary>
              <div className="spec">
                <Bullets
                  lines={[...project.highlights, ...(project.notes ?? [])]}
                />
                <p className="role">{project.techStack.join(" · ")}</p>
              </div>
            </details>
          ))}
        </section>
        <section id="skills">
          <Heading title="Skills" />
          {Object.entries(p.skills).map(([key, list]) => (
            <article key={key}>
              <h3>{key}</h3>
              <p>{list.join("  ·  ")}</p>
            </article>
          ))}
        </section>
        <section id="education">
          <Heading title="Education" />
          {p.education.map((d) => (
            <article key={d.degree}>
              <div className="dates">
                {d.completion ? "Completed " + d.completion : "Current"}
              </div>
              <div>
                <h3>{d.degree}</h3>
                <p className="role">{d.school}</p>
                <p>
                  {d.specializations.join(" · ")}
                  {d.gpa && " · GPA " + d.gpa}
                </p>
                {!!d.coursework.length && (
                  <p>Relevant coursework includes {d.coursework.join(", ")}.</p>
                )}
              </div>
            </article>
          ))}
        </section>
        <section id="contact">
          <Heading title="Contact" />
          <p>
            I’m always glad to connect about engineering, applied AI, mobile
            products, and research.
          </p>
          <Contacts />
          <a className="primary" href="/Sanjay-Ramesh.pdf" download>
            Download résumé <Download size={17} />
          </a>
        </section>
        <a className="return" href="#about">
          Back to top ↑
        </a>
      </main>
    </div>
  );
}
