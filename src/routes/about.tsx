import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { portfolio } from "virtual:portfolio";

import { Tags } from "@/components/project-card";
import { ContactButtons } from "@/components/site-layout";

const { profile, skills, experience } = portfolio;
const pageTitle = `About | ${profile.name}`;
const description = `Skills, education and experience of ${profile.name}${profile.title ? `, ${profile.title}` : ""}.`;

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: pageTitle },
      { name: "description", content: description },
      { property: "og:title", content: pageTitle },
      { property: "og:description", content: description },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: About,
});

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-16">
      <h2 className="mb-6 border-b border-foreground/80 pb-3 text-2xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

function About() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-16 sm:px-8">
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">About me</h1>
      <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-start">
        {profile.photo && (
          <img
            src={profile.photo}
            alt={profile.name}
            fetchPriority="high"
            className="aspect-[4/5] w-56 shrink-0 border border-foreground/80 object-cover"
          />
        )}
        <div className="min-w-0 flex-1">
          <div className="space-y-4 text-lg leading-relaxed">
            {[...profile.about, ...profile.blurb].map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
          <div className="mt-8">
            <ContactButtons />
          </div>
        </div>
      </div>

      {skills.length > 0 && (
        <Section title="Skills">
          <dl className="divide-y divide-border">
            {skills.map((skill, i) => (
              <div key={i} className="grid gap-2 py-4 sm:grid-cols-[12rem_minmax(0,1fr)]">
                <dt className="font-semibold">{skill.group}</dt>
                <dd>
                  <Tags items={skill.items} />
                </dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      {experience.length > 0 && (
        <Section title="Education and experience">
          <ol className="space-y-8">
            {experience.map((item, i) => (
              <li key={i} className="grid gap-1 sm:grid-cols-[12rem_minmax(0,1fr)]">
                <p className="annotation pt-1 uppercase text-muted-foreground">{item.dates}</p>
                <div>
                  <h3 className="text-lg font-bold">{item.role}</h3>
                  <p className="text-primary">{item.organisation}</p>
                  {item.details && <p className="mt-2 text-muted-foreground">{item.details}</p>}
                </div>
              </li>
            ))}
          </ol>
        </Section>
      )}
    </div>
  );
}
