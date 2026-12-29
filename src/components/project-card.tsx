import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import type { Project } from "@/lib/portfolio/types";

export function figureNumber(index: number) {
  return `FIG. ${String(index + 1).padStart(2, "0")}`;
}

export function NoPhoto() {
  return (
    <div className="drafting-grid flex aspect-[3/2] items-center justify-center">
      <span className="annotation bg-card px-2 py-1 text-muted-foreground">No photo yet</span>
    </div>
  );
}

export function ProjectCard({ project, index }: { project: Project; index: number }) {
  const cover = project.images[0];
  return (
    <Link
      to="/projects/$slug"
      params={{ slug: project.slug }}
      className="group flex flex-col border border-foreground/80 bg-card transition-shadow hover:shadow-[6px_6px_0_0_var(--primary)] focus-visible:shadow-[6px_6px_0_0_var(--primary)]"
    >
      <div className="overflow-hidden border-b border-foreground/80">
        {cover ? (
          <img
            src={cover.src}
            alt={project.name}
            loading={index < 2 ? "eager" : "lazy"}
            fetchPriority={index === 0 ? "high" : "auto"}
            className="aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
          />
        ) : (
          <NoPhoto />
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="annotation flex flex-wrap justify-between gap-2 uppercase text-muted-foreground">
          <span className="text-primary">{figureNumber(index)}</span>
          <span>{[project.category, project.year].filter(Boolean).join(" · ")}</span>
        </p>
        <h3 className="mt-3 flex items-start justify-between gap-3 text-xl font-bold">
          {project.name}
          <ArrowUpRight
            aria-hidden
            className="mt-1 size-5 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
          />
        </h3>
        <p className="mt-2 text-muted-foreground">{project.summary}</p>
        <Tags items={project.tools} className="mt-auto pt-4" />
      </div>
    </Link>
  );
}

export function Tags({ items, className = "" }: { items: string[]; className?: string }) {
  if (items.length === 0) return null;
  return (
    <ul className={`flex flex-wrap gap-1.5 ${className}`}>
      {items.map((item, i) => (
        <li key={`${item}-${i}`} className="annotation rounded-sm border border-border px-2 py-0.5">
          {item}
        </li>
      ))}
    </ul>
  );
}
