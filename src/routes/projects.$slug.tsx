import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import { portfolio } from "virtual:portfolio";

import { figureNumber, NoPhoto, Tags } from "@/components/project-card";
import { Button } from "@/components/ui/button";

const { profile, projects } = portfolio;

export const Route = createFileRoute("/projects/$slug")({
  loader: ({ params }) => {
    const index = projects.findIndex((project) => project.slug === params.slug);
    const project = projects[index];
    if (!project) throw notFound();
    return { project, index };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: `Project not found | ${profile.name}` },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const { project } = loaderData;
    const title = `${project.name} | ${profile.name}`;
    return {
      meta: [
        { title },
        { name: "description", content: project.summary },
        { property: "og:title", content: title },
        { property: "og:description", content: project.summary },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: ProjectPage,
  notFoundComponent: ProjectMissing,
});

function ProjectMissing() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-24 sm:px-8">
      <h1 className="text-3xl font-bold">Project not found</h1>
      <p className="mt-3 text-muted-foreground">It may have been renamed or removed.</p>
      <Button asChild className="mt-6">
        <Link to="/">See all projects</Link>
      </Button>
    </div>
  );
}

function ProjectPage() {
  const { project, index } = Route.useLoaderData();
  const [cover, ...gallery] = project.images;
  const previous = projects[index - 1];
  const next = projects[index + 1];
  const specs = [
    { label: "Year", value: project.year },
    { label: "Field", value: project.category },
    { label: "Result", value: project.result },
    { label: "My role", value: project.role },
  ].filter((spec) => spec.value);

  return (
    <article className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
      <Link
        to="/"
        className="annotation inline-flex items-center gap-2 uppercase text-muted-foreground hover:text-primary"
      >
        <ArrowLeft aria-hidden className="size-4" />
        All projects
      </Link>

      <header className="mt-8 max-w-3xl">
        <p className="annotation uppercase text-primary">
          {figureNumber(index)}
          {project.category && ` · ${project.category}`}
        </p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">{project.name}</h1>
        <p className="mt-4 text-xl text-muted-foreground">{project.summary}</p>
      </header>

      <figure className="mt-10 border border-foreground/80 bg-card">
        {cover ? (
          <img
            src={cover.src}
            alt={cover.caption ? `${project.name}: ${cover.caption}` : project.name}
            fetchPriority="high"
            className="max-h-[40rem] w-full object-cover"
          />
        ) : (
          <NoPhoto />
        )}
        {cover?.caption && (
          <figcaption className="annotation border-t border-foreground/80 px-4 py-2">
            {cover.caption}
          </figcaption>
        )}
      </figure>

      <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-5 text-lg leading-relaxed">
          {project.description.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>

        <aside className="self-start border border-foreground/80 bg-card">
          <dl className="divide-y divide-border">
            {specs.map((spec) => (
              <div key={spec.label} className="px-4 py-3">
                <dt className="annotation uppercase text-muted-foreground">{spec.label}</dt>
                <dd className="mt-1 font-medium">{spec.value}</dd>
              </div>
            ))}
            {project.tools.length > 0 && (
              <div className="px-4 py-3">
                <dt className="annotation uppercase text-muted-foreground">Tools</dt>
                <dd className="mt-2">
                  <Tags items={project.tools} />
                </dd>
              </div>
            )}
          </dl>
          {project.link && (
            <div className="border-t border-border p-4">
              <Button asChild className="w-full">
                <a href={project.link} target="_blank" rel="noreferrer">
                  Open project link
                  <ExternalLink aria-hidden />
                </a>
              </Button>
            </div>
          )}
        </aside>
      </div>

      {gallery.length > 0 && (
        <div
          className={
            gallery.length > 1
              ? "mt-14 grid grid-cols-2 items-start gap-4 lg:grid-cols-4"
              : "mt-14 grid gap-8 md:grid-cols-2"
          }
        >
          {gallery.map((image, i) => (
            <figure key={image.src} className="border border-foreground/80 bg-card">
              <img
                src={image.src}
                alt={`${project.name}: ${image.caption || `photo ${i + 2}`}`}
                loading="lazy"
                className={gallery.length > 1 ? "aspect-[3/2] w-full object-cover" : "w-full"}
              />
              {image.caption && (
                <figcaption className="annotation border-t border-foreground/80 px-4 py-2">
                  {image.caption}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      )}

      <nav
        aria-label="More projects"
        className="mt-16 flex flex-wrap justify-between gap-4 border-t border-foreground/80 pt-6"
      >
        {previous ? (
          <Link
            to="/projects/$slug"
            params={{ slug: previous.slug }}
            className="inline-flex items-center gap-2 font-medium hover:text-primary"
          >
            <ArrowLeft aria-hidden className="size-4" />
            {previous.name}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link
            to="/projects/$slug"
            params={{ slug: next.slug }}
            className="inline-flex items-center gap-2 font-medium hover:text-primary"
          >
            {next.name}
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        )}
      </nav>
    </article>
  );
}
