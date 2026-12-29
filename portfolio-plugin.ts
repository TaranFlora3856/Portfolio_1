// Vite plugin: reads content/portfolio.xlsx and content/images while the site is built
// and exposes them as the "virtual:portfolio" module.
import { readdir, readFile, utimes } from "node:fs/promises";
import path from "node:path";
import readXlsxFile from "read-excel-file/node";
import type { Plugin } from "vite";

import { parsePortfolio, type ContentFiles } from "./src/lib/portfolio/parse";

const VIRTUAL_ID = "virtual:portfolio";
// The module is the spreadsheet file itself, so saving it refreshes server and browser alike.
const QUERY = "?portfolio-content";

async function listContent(contentDir: string): Promise<ContentFiles> {
  const entries = (dir: string) => readdir(dir, { withFileTypes: true }).catch(() => []);
  const contentEntries = await entries(contentDir);
  const imageEntries = await entries(path.join(contentDir, "images"));
  const folders: Record<string, string[]> = {};
  for (const entry of imageEntries) {
    if (!entry.isDirectory()) continue;
    const inside = await entries(path.join(contentDir, "images", entry.name));
    folders[entry.name] = inside.filter((file) => file.isFile()).map((file) => file.name);
  }
  return {
    folders,
    imageFiles: imageEntries.filter((e) => e.isFile()).map((e) => e.name),
    contentFiles: contentEntries.filter((e) => e.isFile()).map((e) => e.name),
  };
}

export function portfolioContent(): Plugin {
  let contentDir = path.resolve("content");
  const moduleId = () =>
    `${path.join(contentDir, "portfolio.xlsx").split(path.sep).join("/")}${QUERY}`;

  return {
    name: "portfolio-content",
    enforce: "pre",
    configResolved(config) {
      contentDir = path.resolve(config.root, "content");
    },
    resolveId(id) {
      return id === VIRTUAL_ID ? moduleId() : undefined;
    },
    async load(id) {
      if (!id.endsWith(QUERY)) return undefined;

      const workbook = path.join(contentDir, "portfolio.xlsx");
      this.addWatchFile(workbook);
      const buffer = await readFile(workbook).catch(() => {
        throw new Error("content/portfolio.xlsx is missing. It holds all the text on the site.");
      });
      const sheets = await readXlsxFile(buffer);
      const files = await listContent(contentDir);
      const { portfolio, issues } = parsePortfolio(sheets, files);
      for (const issue of issues) this.warn(issue);

      // Each photo (and the résumé) becomes an import so it is copied into the built site.
      const imports: string[] = [];
      const asset = (relative: string) => {
        const token = `__asset${imports.length}__`;
        const file = `${path.join(contentDir, relative).split(path.sep).join("/")}?url`;
        imports.push(`import a${imports.length} from ${JSON.stringify(file)};`);
        return token;
      };
      const { profile, projects } = portfolio;
      if (profile.photo) profile.photo = asset(profile.photo);
      if (profile.resume) profile.resume = asset(profile.resume);
      for (const project of projects) {
        for (const image of project.images) image.src = asset(image.src);
      }

      const data = JSON.stringify(portfolio).replace(/"__asset(\d+)__"/g, "a$1");
      return [
        ...imports,
        `export const portfolio = ${data};`,
        `export const contentIssues = ${JSON.stringify(issues)};`,
      ].join("\n");
    },
    // A photo added or removed doesn't edit any imported file, so mark the spreadsheet as changed.
    configureServer(server) {
      const imagesDir = path.join(contentDir, "images") + path.sep;
      const refresh = (file: string) => {
        if (!path.resolve(file).startsWith(imagesDir)) return;
        const now = new Date();
        utimes(path.join(contentDir, "portfolio.xlsx"), now, now).catch(() => {});
      };
      server.watcher?.add(imagesDir);
      server.watcher?.on("add", refresh);
      server.watcher?.on("unlink", refresh);
    },
    // Editing the spreadsheet or adding a photo refreshes the preview.
    hotUpdate({ file }) {
      if (!path.resolve(file).startsWith(contentDir + path.sep)) return undefined;
      const module = this.environment.moduleGraph.getModuleById(moduleId());
      if (!module) return undefined;
      this.environment.moduleGraph.invalidateModule(module);
      if (this.environment.name === "client") this.environment.hot.send({ type: "full-reload" });
      return [module];
    },
  };
}
