import { describe, expect, it } from "vitest";

import { parsePortfolio, type ContentFiles, type SheetInput } from "@/lib/portfolio/parse";

const header = ["Name", "Summary", "Photo folder", "Show", "Link"];
const sheets = (rows: unknown[][]): SheetInput[] => [
  {
    sheet: "Profile",
    data: [
      ["Field", "Value"],
      ["Name", "Sam"],
    ],
  },
  { sheet: "Projects", data: [header, ...rows] },
];
const files = (folders: ContentFiles["folders"] = {}): ContentFiles => ({
  folders,
  imageFiles: [],
  contentFiles: [],
});

describe("content from the spreadsheet and photo folders", () => {
  it("shows projects in spreadsheet order and hides rows marked no", () => {
    const { portfolio } = parsePortfolio(
      sheets([["Second"], ["Hidden", "", "", "no"], ["First"]]),
      files(),
    );
    expect(portfolio.projects.map((p) => p.name)).toEqual(["Second", "First"]);
  });

  it("uses the photos in the project's folder, first by file name as the cover", () => {
    const { portfolio } = parsePortfolio(
      sheets([["Robot Arm", "", "robot-arm"]]),
      files({ "robot-arm": ["10-test.jpg", "2-wiring-loom.JPG", "notes.txt"] }),
    );
    expect(portfolio.projects[0]?.images).toEqual([
      { src: "images/robot-arm/2-wiring-loom.JPG", caption: "Wiring loom" },
      { src: "images/robot-arm/10-test.jpg", caption: "Test" },
    ]);
  });

  it("keeps a project with a missing folder and says so", () => {
    const { portfolio, issues } = parsePortfolio(sheets([["Line Follower"]]), files());
    expect(portfolio.projects).toHaveLength(1);
    expect(issues.join(" ")).toContain("content/images/line-follower");
  });

  it("only lets web addresses become links", () => {
    const { portfolio } = parsePortfolio(
      sheets([
        ["A", "", "", "", "javascript:alert(1)"],
        ["B", "", "", "", "github.com/sam"],
      ]),
      files(),
    );
    expect(portfolio.projects.map((p) => p.link)).toEqual(["", "https://github.com/sam"]);
  });

  it("refuses to build without the Projects tab", () => {
    expect(() => parsePortfolio([{ sheet: "Profile", data: [] }], files())).toThrow("Projects");
  });
});
