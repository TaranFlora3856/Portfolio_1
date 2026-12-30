import { Link } from "@tanstack/react-router";
import { Download, Mail } from "lucide-react";
import { contentIssues, portfolio } from "virtual:portfolio";

import { Button } from "@/components/ui/button";

const { profile } = portfolio;

const navLink = "annotation uppercase text-muted-foreground transition-colors hover:text-primary";

export function SiteHeader() {
  return (
    <header className="border-b border-foreground/80 bg-background">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4 sm:px-8">
        <Link to="/" className="font-display text-lg font-bold tracking-tight">
          {profile.name}
        </Link>
        <nav aria-label="Main" className="flex items-center gap-6">
          <Link
            to="/"
            className={navLink}
            activeProps={{ className: "text-primary! underline underline-offset-8" }}
            activeOptions={{ exact: true }}
          >
            Projects
          </Link>
          <Link
            to="/about"
            className={navLink}
            activeProps={{ className: "text-primary! underline underline-offset-8" }}
          >
            About
          </Link>
          <a href="#contact" className={navLink}>
            Contact
          </a>
        </nav>
      </div>
    </header>
  );
}

export function ContactButtons({ inverted = false }: { inverted?: boolean }) {
  const variant = inverted ? "secondary" : "outline";
  return (
    <div className="flex flex-wrap gap-3">
      {profile.email && (
        <Button asChild variant={inverted ? "secondary" : "default"}>
          <a href={`mailto:${profile.email}`}>
            <Mail aria-hidden />
            Email me
          </a>
        </Button>
      )}
      {profile.resume && (
        <Button asChild variant={variant}>
          <a href={profile.resume} download={`${profile.name} - Resume.pdf`}>
            <Download aria-hidden />
            Résumé
          </a>
        </Button>
      )}
      {profile.links.map((link) => (
        <Button asChild variant={variant} key={link.label}>
          <a href={link.url} target="_blank" rel="noreferrer">
            {link.label}
          </a>
        </Button>
      ))}
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer id="contact" className="bg-foreground text-background">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        {profile.status && <p className="annotation mb-3 uppercase opacity-70">{profile.status}</p>}
        <h2 className="text-3xl font-bold sm:text-4xl">Get in touch</h2>
        {profile.email && <p className="mt-3 break-all text-lg opacity-85">{profile.email}</p>}
        {profile.phone && (
          <p className="mt-1 text-lg opacity-85">
            <a href={`tel:${profile.phone.replace(/[^\d+]/g, "")}`} className="hover:underline">
              {profile.phone}
            </a>
          </p>
        )}
        <div className="mt-6">
          <ContactButtons inverted />
        </div>
        <p className="annotation mt-12 border-t border-background/25 pt-4 opacity-60">
          {[profile.name, profile.title, profile.location].filter(Boolean).join(" · ")}
        </p>
      </div>
    </footer>
  );
}

/** Spreadsheet or photo problems, shown in the preview only and never on the live site. */
export function ContentIssues() {
  if (!import.meta.env.DEV || contentIssues.length === 0) return null;
  return (
    <aside className="border-b-2 border-signal bg-card px-5 py-3 text-sm sm:px-8">
      <p className="font-semibold">Check your content folder (only you can see this)</p>
      <ul className="mt-1 list-disc pl-5 text-muted-foreground">
        {contentIssues.map((issue) => (
          <li key={issue}>{issue}</li>
        ))}
      </ul>
    </aside>
  );
}
