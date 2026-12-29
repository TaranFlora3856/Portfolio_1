import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown } from "lucide-react";
import { portfolio } from "virtual:portfolio";

import { ProjectCard } from "@/components/project-card";
import { Button } from "@/components/ui/button";

const { profile, projects } = portfolio;
const pageTitle = [profile.name, profile.title].filter(Boolean).join(" | ");

// No og:image here, so hosting can supply a social preview.
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: pageTitle },
      { name: "description", content: profile.headline },
      { property: "og:title", content: pageTitle },
      { property: "og:description", content: profile.headline },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Home,
});

function Home() {
  const titleBlock = [
    { label: "Name", value: profile.name },
    { label: "Discipline", value: profile.title },
    { label: "Status", value: profile.status },
    { label: "Location", value: profile.location },
  ].filter((cell) => cell.value);

  return (
    <>
      <section className="drafting-grid border-b border-foreground/80">
        <div className="mx-auto max-w-6xl px-5 pb-10 pt-14 sm:px-8 sm:pt-20">
          <h1 className="max-w-4xl text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
            {profile.headline}
          </h1>
          {profile.about[0] && (
            <p className="mt-6 max-w-2xl text-lg text-muted-foreground">{profile.about[0]}</p>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <a href="#projects">
                See projects
                <ArrowDown aria-hidden />
              </a>
            </Button>
            {profile.email && (
              <Button asChild size="lg" variant="outline">
                <a href={`mailto:${profile.email}`}>Email me</a>
              </Button>
            )}
          </div>

          {/* Laid out like the title block on an engineering drawing. */}
          <dl className="mt-12 grid gap-px border border-foreground/80 bg-foreground/80 sm:grid-cols-2 lg:flex">
            {titleBlock.map((cell) => (
              <div key={cell.label} className="bg-card px-4 py-3 lg:flex-auto">
                <dt className="annotation uppercase text-muted-foreground">{cell.label}</dt>
                <dd className="mt-1 flex items-center gap-2 font-medium">
                  {cell.label === "Status" && (
                    <span aria-hidden className="size-2 shrink-0 rounded-full bg-signal" />
                  )}
                  {cell.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="projects" className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <div className="mb-8 flex items-baseline justify-between gap-4 border-b border-border pb-3">
          <h2 className="text-3xl font-bold">Projects</h2>
          <span className="annotation text-muted-foreground">
            {projects.length} {projects.length === 1 ? "entry" : "entries"}
          </span>
        </div>
        {projects.length === 0 ? (
          <p className="text-muted-foreground">Projects are on their way.</p>
        ) : (
          <div className="grid gap-8 md:grid-cols-2">
            {projects.map((project, index) => (
              <ProjectCard key={project.slug} project={project} index={index} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
