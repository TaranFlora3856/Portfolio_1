// Turns the spreadsheet rows and the list of files in content/ into the site's data.
// Pure (no file access) so it can run in the build and in tests.
import type { Portfolio, Project, ProjectImage } from "./types";

export type SheetInput = { sheet: string; data: unknown[][] };

export type ContentFiles = {
  /** Folder name inside content/images -> file names in it. */
  folders: Record<string, string[]>;
  /** Files directly inside content/images. */
  imageFiles: string[];
  /** Files directly inside content/. */
  contentFiles: string[];
};

export type ParsedContent = {
  /** Image and résumé values are paths relative to content/. */
  portfolio: Portfolio;
  issues: string[];
};

const WEB_IMAGE = /\.(jpe?g|png|webp|gif|avif|svg)$/i;
const UNSUPPORTED_IMAGE = /\.(heic|heif|tiff?|bmp|raw|dng)$/i;
const CAMERA_NAME = /^(img|dsc|dscn|dcim|pxl|mvimg|photo|image|screenshot|screen shot|whatsapp)\b/i;

export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

function text(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) {
    // Spreadsheets turn "Jun 2026" into a date on their own.
    return value.toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
  }
  return String(value).trim();
}

function paragraphs(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function list(value: string): string[] {
  return value
    .split(/[,;\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

/** Only ordinary web links are allowed; "github.com/me" gets https:// added. */
export function webLink(value: string): string {
  if (!value) return "";
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value}`;
  return /^https?:\/\/[^\s]+\.[^\s]+$/i.test(withScheme) ? withScheme : "";
}

/** Rows of a tab as objects keyed by lower-cased column title. Empty rows are dropped. */
function records(sheets: SheetInput[], name: string) {
  const found = sheets.find((s) => s.sheet.trim().toLowerCase() === name.toLowerCase());
  if (!found) return null;
  const [header = [], ...rows] = found.data;
  const columns = header.map((cell) => text(cell).toLowerCase());
  return {
    columns,
    rows: rows
      .map((row, index) => ({
        line: index + 2,
        get: (column: string) => text(row[columns.indexOf(column.toLowerCase())]),
        empty: row.every((cell) => text(cell) === ""),
      }))
      .filter((row) => !row.empty),
  };
}

function captionFor(file: string): string {
  const base = file.replace(/\.[^.]+$/, "");
  if (CAMERA_NAME.test(base.replace(/[_-]+/g, " "))) return "";
  const words = base
    .replace(/^\d+[\s_.-]*/, "")
    .replace(/[_-]+/g, " ")
    .trim();
  if (!words || /^[\d\s()]+$/.test(words)) return "";
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function usableImages(files: string[], where: string, issues: string[]): string[] {
  const usable: string[] = [];
  for (const file of files) {
    if (file.startsWith(".")) continue;
    if (UNSUPPORTED_IMAGE.test(file)) {
      issues.push(`${where}/${file}: browsers can't show this type. Save it as JPG or PNG.`);
    } else if (/[?#]/.test(file)) {
      issues.push(`${where}/${file}: remove "?" or "#" from the file name.`);
    } else if (WEB_IMAGE.test(file)) {
      usable.push(file);
    }
  }
  return usable.sort((a, b) => a.localeCompare(b, "en", { numeric: true, sensitivity: "base" }));
}

export function parsePortfolio(sheets: SheetInput[], files: ContentFiles): ParsedContent {
  const issues: string[] = [];

  const profileTab = records(sheets, "Profile");
  const projectsTab = records(sheets, "Projects");
  if (!profileTab) throw new Error('portfolio.xlsx needs a tab called "Profile".');
  if (!projectsTab) throw new Error('portfolio.xlsx needs a tab called "Projects".');
  if (!projectsTab.columns.includes("name")) {
    throw new Error('The "Projects" tab needs a column called "Name" in its first row.');
  }

  const fields = new Map(
    profileTab.rows.map((row) => [row.get("field").toLowerCase(), row.get("value")]),
  );
  const field = (name: string) => fields.get(name.toLowerCase()) ?? "";

  const links: { label: string; url: string }[] = [];
  for (const label of ["LinkedIn", "GitHub", "Website"]) {
    const raw = field(label);
    const url = webLink(raw);
    if (url) links.push({ label, url });
    else if (raw) issues.push(`Profile tab: "${raw}" is not a web address, so ${label} is hidden.`);
  }

  const rootImages = usableImages(files.imageFiles, "images", issues);
  const photo = rootImages.find((file) => /^profile\./i.test(file));
  const resume = files.contentFiles.find((file) =>
    /^(resume|résumé|cv)\.pdf$/i.test(file.normalize()),
  );

  const usedSlugs = new Set<string>();
  const usedFolders = new Set<string>();
  const projects: Project[] = [];

  for (const row of projectsTab.rows) {
    const name = row.get("name");
    if (/^(no|n|false|0|hide|hidden)$/i.test(row.get("show"))) {
      const hidden = slugify(row.get("photo folder") || name);
      if (hidden) usedFolders.add(hidden);
      continue;
    }
    if (!name) {
      issues.push(`Projects tab, row ${row.line}: skipped because it has no Name.`);
      continue;
    }

    const base = slugify(name) || `project-${row.line}`;
    let slug = base;
    for (let n = 2; usedSlugs.has(slug); n += 1) slug = `${base}-${n}`;
    usedSlugs.add(slug);

    const wanted = slugify(row.get("photo folder") || name);
    const folder = Object.keys(files.folders).find((dir) => slugify(dir) === wanted);
    let images: ProjectImage[] = [];
    if (folder) {
      usedFolders.add(wanted);
      images = usableImages(files.folders[folder] ?? [], `images/${folder}`, issues).map(
        (file) => ({
          src: `images/${folder}/${file}`,
          caption: captionFor(file),
        }),
      );
    }
    if (images.length === 0) {
      issues.push(
        `"${name}" has no photos. Add some to content/images/${row.get("photo folder") || slug}.`,
      );
    }

    const rawLink = row.get("link");
    const link = webLink(rawLink);
    if (rawLink && !link) issues.push(`"${name}": "${rawLink}" is not a web address.`);

    projects.push({
      slug,
      name,
      summary: row.get("summary"),
      description: paragraphs(row.get("description")),
      category: row.get("category"),
      year: row.get("year"),
      role: row.get("role"),
      tools: list(row.get("tools")),
      result: row.get("result"),
      link,
      images,
    });
  }

  for (const folder of Object.keys(files.folders)) {
    if (!usedFolders.has(slugify(folder))) {
      issues.push(`content/images/${folder} isn't used by any row in the Projects tab.`);
    }
  }

  const skills = (records(sheets, "Skills")?.rows ?? [])
    .map((row) => ({ group: row.get("group"), items: list(row.get("skills")) }))
    .filter((skill) => skill.group || skill.items.length > 0);

  const experience = (records(sheets, "Experience")?.rows ?? [])
    .map((row) => ({
      role: row.get("role"),
      organisation: row.get("organisation"),
      dates: row.get("dates"),
      details: row.get("details"),
    }))
    .filter((item) => item.role || item.organisation);

  const name = field("Name");
  if (!name) issues.push("Profile tab: add your Name.");

  return {
    portfolio: {
      profile: {
        name: name || "Your Name",
        title: field("Title"),
        headline: field("Headline") || field("Title") || name,
        about: paragraphs(field("About")),
        blurb: paragraphs(field("Blurb")),
        status: field("Status"),
        location: field("Location"),
        email: field("Email"),
        phone: field("Phone"),
        links,
        photo: photo ? `images/${photo}` : null,
        resume: resume ?? null,
      },
      projects,
      skills,
      experience,
    },
    issues,
  };
}
