"use client";

import { profile } from "@/data/profile";
import { Timeline, TimelineEntry } from "@/components/ui/Timeline";

export default function ExperienceSection() {
  const data: TimelineEntry[] = profile.experience.map((item) => ({
    title: item.dateRange,
    content: (
      <>
        <h4 className="text-xl font-bold text-white mb-2">
          {item.title} @ {item.company}
        </h4>
        <ul className="list-disc list-inside space-y-2 text-white">
          {item.bullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>
      </>
    ),
  }));

  return (
    <section
      id="experience"
      className="border-t border-white/8 bg-gradient-to-b from-black via-slate-950 to-black px-4 pt-8 pb-20"
    >
      <Timeline data={data} />
    </section>
  );
}
