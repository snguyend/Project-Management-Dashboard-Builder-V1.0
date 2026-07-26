/* eslint-disable @typescript-eslint/no-require-imports */
const path = require("node:path");
const fs = require("node:fs");
const pptxgen = require("pptxgenjs");

const output = path.join(__dirname, "..", "public", "templates", "PMO-Portfolio-Report-Template.pptx");

const COLORS = {
  navy: "16324F",
  blue: "0F6CBD",
  cyan: "00B7C3",
  violet: "744DA9",
  white: "FFFFFF",
  ink: "242424",
  muted: "616161",
  light: "F5F7FA",
  border: "D8E2EA",
  green: "107C10",
  amber: "8A5700",
  red: "C50F1F",
};

const pptx = new pptxgen();
pptx.layout = "LAYOUT_WIDE";
pptx.author = "Project Management Dashboard";
pptx.company = "Project Management";
pptx.subject = "Editable portfolio report template";
pptx.title = "Project Management Portfolio Report";
pptx.lang = "en-US";
pptx.theme = {
  headFontFace: "Arial",
  bodyFontFace: "Arial",
  lang: "en-US",
};
pptx.defineSlideMaster({
  title: "CONTENT",
  background: { color: COLORS.white },
  objects: [
    { text: { text: "Project Management", options: { x: 0.55, y: 0.25, w: 2.4, h: 0.3, fontFace: "Arial", fontSize: 11, bold: true, color: COLORS.navy, margin: 0 } } },
    { text: { text: "Portfolio report template · Replace example values with dashboard data", options: { x: 7.8, y: 7.08, w: 4.9, h: 0.2, fontFace: "Arial", fontSize: 8, color: COLORS.muted, align: "right", margin: 0 } } },
  ],
  slideNumber: { x: 12.72, y: 7.08, color: COLORS.muted, fontFace: "Arial", fontSize: 8 },
});

function addTitle(slide, title, subtitle) {
  slide.addText(title, { x: 0.55, y: 0.7, w: 8.9, h: 0.55, fontFace: "Arial", fontSize: 28, bold: true, color: COLORS.ink, margin: 0 });
  slide.addText(subtitle, { x: 0.55, y: 1.28, w: 10.8, h: 0.32, fontFace: "Arial", fontSize: 12, color: COLORS.muted, margin: 0 });
}

function addKpi(slide, x, label, value, detail, accent) {
  slide.addShape(pptx.ShapeType.roundRect, { x, y: 1.95, w: 2.35, h: 1.28, rectRadius: 0.06, fill: { color: COLORS.light }, line: { color: COLORS.border, width: 1 }, shadow: { type: "outer", color: "AAB7C4", opacity: 0.18, blur: 1, angle: 45, distance: 1 } });
  slide.addShape(pptx.ShapeType.ellipse, { x: x + 0.18, y: 2.16, w: 0.24, h: 0.24, fill: { color: accent }, line: { color: accent } });
  slide.addText(label, { x: x + 0.5, y: 2.08, w: 1.6, h: 0.25, fontFace: "Arial", fontSize: 10, bold: true, color: COLORS.muted, margin: 0 });
  slide.addText(value, { x: x + 0.18, y: 2.42, w: 1.95, h: 0.43, fontFace: "Arial", fontSize: 25, bold: true, color: COLORS.ink, margin: 0 });
  slide.addText(detail, { x: x + 0.18, y: 2.88, w: 1.95, h: 0.2, fontFace: "Arial", fontSize: 8.5, color: COLORS.muted, margin: 0 });
}

function addTaskBar(slide, y, task, owner, startX, width, color, progress) {
  slide.addText(task, { x: 0.65, y, w: 2.35, h: 0.28, fontFace: "Arial", fontSize: 10, bold: true, color: COLORS.ink, margin: 0 });
  slide.addText(owner, { x: 3.05, y, w: 1.3, h: 0.28, fontFace: "Arial", fontSize: 9, color: COLORS.muted, margin: 0 });
  slide.addShape(pptx.ShapeType.roundRect, { x: startX, y: y + 0.01, w: width, h: 0.22, rectRadius: 0.03, fill: { color: "E6E9ED" }, line: { color: "E6E9ED" } });
  slide.addShape(pptx.ShapeType.roundRect, { x: startX, y: y + 0.01, w: Math.max(0.12, width * progress), h: 0.22, rectRadius: 0.03, fill: { color }, line: { color } });
}

// Slide 1: title
{
  const slide = pptx.addSlide();
  slide.background = { color: COLORS.navy };
  slide.addShape(pptx.ShapeType.ellipse, { x: 8.35, y: -1.05, w: 5.3, h: 5.3, fill: { color: COLORS.violet, transparency: 18 }, line: { color: COLORS.violet, transparency: 100 } });
  slide.addShape(pptx.ShapeType.ellipse, { x: 9.65, y: 2.7, w: 4.2, h: 4.2, fill: { color: COLORS.cyan, transparency: 25 }, line: { color: COLORS.cyan, transparency: 100 } });
  slide.addText("PROJECT MANAGEMENT", { x: 0.72, y: 0.68, w: 3.7, h: 0.28, fontFace: "Arial", fontSize: 11, bold: true, color: "A9DDF5", charSpacing: 1.4, margin: 0 });
  slide.addText("Portfolio status report", { x: 0.72, y: 1.65, w: 7.3, h: 0.85, fontFace: "Arial", fontSize: 42, bold: true, color: COLORS.white, margin: 0 });
  slide.addText("A concise, editable summary of project health, schedule, risk, resources, and budget.", { x: 0.72, y: 2.72, w: 6.25, h: 0.72, fontFace: "Arial", fontSize: 17, color: "DCEAF5", breakLine: false, margin: 0 });
  slide.addShape(pptx.ShapeType.roundRect, { x: 0.72, y: 4.35, w: 3.05, h: 0.62, rectRadius: 0.05, fill: { color: COLORS.white, transparency: 88 }, line: { color: COLORS.white, transparency: 80 } });
  slide.addText("Reporting period", { x: 0.92, y: 4.5, w: 1.3, h: 0.18, fontFace: "Arial", fontSize: 9, bold: true, color: "A9DDF5", margin: 0 });
  slide.addText("Jul 2026", { x: 2.18, y: 4.43, w: 1.25, h: 0.3, fontFace: "Arial", fontSize: 15, bold: true, color: COLORS.white, align: "right", margin: 0 });
  slide.addText("Open this .pptx directly in Microsoft PowerPoint or Apple Keynote.", { x: 0.72, y: 6.72, w: 7.2, h: 0.24, fontFace: "Arial", fontSize: 9, color: "A9DDF5", margin: 0 });
  slide.addNotes("Replace the reporting period and subtitle with the current portfolio context.");
}

// Slide 2: portfolio snapshot
{
  const slide = pptx.addSlide("CONTENT");
  addTitle(slide, "Portfolio snapshot", "Example values illustrate the intended dashboard-to-deck mapping.");
  addKpi(slide, 0.55, "TOTAL PROJECTS", "24", "100% in reporting scope", COLORS.blue);
  addKpi(slide, 3.08, "ON TRACK", "67%", "16 projects green", COLORS.green);
  addKpi(slide, 5.61, "AT RISK", "5", "Amber health status", COLORS.amber);
  addKpi(slide, 8.14, "OFF TRACK", "3", "Immediate recovery action", COLORS.red);
  addKpi(slide, 10.67, "BUDGET Δ", "+4.2%", "Portfolio under plan", COLORS.cyan);

  slide.addText("Status distribution", { x: 0.55, y: 3.75, w: 2.5, h: 0.3, fontFace: "Arial", fontSize: 16, bold: true, color: COLORS.ink, margin: 0 });
  const statuses = [
    ["Completed", 6, COLORS.green],
    ["In progress", 12, COLORS.blue],
    ["On hold", 4, COLORS.amber],
    ["Not started", 2, COLORS.violet],
  ];
  statuses.forEach(([label, value, color], index) => {
    const y = 4.28 + index * 0.5;
    slide.addText(label, { x: 0.65, y, w: 1.4, h: 0.22, fontFace: "Arial", fontSize: 10, color: COLORS.ink, margin: 0 });
    slide.addShape(pptx.ShapeType.rect, { x: 2.05, y: y + 0.02, w: Number(value) * 0.32, h: 0.18, fill: { color }, line: { color } });
    slide.addText(String(value), { x: 6.05, y, w: 0.35, h: 0.22, fontFace: "Arial", fontSize: 10, bold: true, color: COLORS.ink, margin: 0 });
  });

  slide.addShape(pptx.ShapeType.roundRect, { x: 7.2, y: 3.72, w: 5.55, h: 2.65, rectRadius: 0.05, fill: { color: "EDF6FB" }, line: { color: "B9D9EA" } });
  slide.addText("Management focus", { x: 7.48, y: 4.02, w: 2.3, h: 0.28, fontFace: "Arial", fontSize: 16, bold: true, color: COLORS.navy, margin: 0 });
  slide.addText([
    { text: "Recover P-003 schedule", options: { bullet: true, breakLine: true } },
    { text: "Close two critical supplier risks", options: { bullet: true, breakLine: true } },
    { text: "Rebalance over-allocated engineering resources", options: { bullet: true } },
  ], { x: 7.48, y: 4.52, w: 4.75, h: 1.35, fontFace: "Arial", fontSize: 13, color: COLORS.ink, breakLine: false, paraSpaceAfterPt: 12, margin: 0.05 });
  slide.addNotes("Replace all example KPI values and management focus actions with current dashboard results.");
}

// Slide 3: project health
{
  const slide = pptx.addSlide("CONTENT");
  addTitle(slide, "Project health", "RAG status and health score should map directly from the calculation engine.");
  const rows = [
    ["P-001", "Apollo Modernization", "Marco Ruiz", "GREEN", "82", "55%", "+3.0%"],
    ["P-002", "Zephyr Expansion", "Marco Ruiz", "AMBER", "71", "40%", "-8.0%"],
    ["P-003", "Orion Launch", "Priya Shah", "RED", "44", "20%", "-22.0%"],
  ];
  slide.addTable(
    [
      ["Code", "Project", "Manager", "RAG", "Health", "% complete", "Budget Δ"],
      ...rows,
    ],
    {
      x: 0.6, y: 1.95, w: 12.1, h: 2.65,
      border: { type: "solid", color: COLORS.border, pt: 1 },
      fill: COLORS.white,
      color: COLORS.ink,
      fontFace: "Arial",
      fontSize: 12,
      margin: 0.09,
      rowH: 0.5,
      colW: [0.9, 2.8, 1.75, 1.2, 1.0, 1.35, 1.25],
      bold: false,
      autoFit: false,
    },
  );
  slide.addShape(pptx.ShapeType.roundRect, { x: 0.62, y: 5.15, w: 3.75, h: 1.03, rectRadius: 0.04, fill: { color: "E8F5E8" }, line: { color: "B7D9B7" } });
  slide.addText("GREEN · On track", { x: 0.88, y: 5.38, w: 1.8, h: 0.24, fontFace: "Arial", fontSize: 14, bold: true, color: COLORS.green, margin: 0 });
  slide.addText("Health ≥ 75", { x: 2.85, y: 5.4, w: 1.15, h: 0.2, fontFace: "Arial", fontSize: 10, color: COLORS.muted, align: "right", margin: 0 });
  slide.addShape(pptx.ShapeType.roundRect, { x: 4.78, y: 5.15, w: 3.75, h: 1.03, rectRadius: 0.04, fill: { color: "FFF4CE" }, line: { color: "E7C65A" } });
  slide.addText("AMBER · At risk", { x: 5.04, y: 5.38, w: 1.9, h: 0.24, fontFace: "Arial", fontSize: 14, bold: true, color: COLORS.amber, margin: 0 });
  slide.addText("50–74", { x: 7.1, y: 5.4, w: 1.05, h: 0.2, fontFace: "Arial", fontSize: 10, color: COLORS.muted, align: "right", margin: 0 });
  slide.addShape(pptx.ShapeType.roundRect, { x: 8.94, y: 5.15, w: 3.75, h: 1.03, rectRadius: 0.04, fill: { color: "FDE7E9" }, line: { color: "E7A7AD" } });
  slide.addText("RED · Off track", { x: 9.2, y: 5.38, w: 1.9, h: 0.24, fontFace: "Arial", fontSize: 14, bold: true, color: COLORS.red, margin: 0 });
  slide.addText("Health < 50", { x: 11.17, y: 5.4, w: 1.15, h: 0.2, fontFace: "Arial", fontSize: 10, color: COLORS.muted, align: "right", margin: 0 });
  slide.addNotes("Apply current filters before exporting so this table matches the active dashboard view.");
}

// Slide 4: editable Gantt roadmap
{
  const slide = pptx.addSlide("CONTENT");
  addTitle(slide, "P-001 · Apollo Modernization roadmap", "Editable Gantt view built from the Tasks sheet StartDate, DueDate, Status, Owner, and PercentComplete fields.");
  slide.addText("Task", { x: 0.65, y: 1.83, w: 2.2, h: 0.24, fontFace: "Arial", fontSize: 9, bold: true, color: COLORS.muted, margin: 0 });
  slide.addText("Owner", { x: 3.05, y: 1.83, w: 1.2, h: 0.24, fontFace: "Arial", fontSize: 9, bold: true, color: COLORS.muted, margin: 0 });
  ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep"].forEach((month, index) => {
    const x = 4.45 + index * 0.88;
    slide.addText(month, { x, y: 1.83, w: 0.7, h: 0.24, fontFace: "Arial", fontSize: 9, bold: true, color: COLORS.muted, align: "center", margin: 0 });
    slide.addShape(pptx.ShapeType.line, { x: x + 0.79, y: 2.1, w: 0, h: 3.7, line: { color: "E6E9ED", width: 1 } });
  });
  const tasks = [
    ["Solution design", "Tara", 4.48, 1.52, COLORS.blue, 1],
    ["Build core platform", "Alex", 5.42, 3.05, COLORS.violet, 0.72],
    ["Data migration", "Noah", 7.15, 2.25, COLORS.cyan, 0.48],
    ["User acceptance test", "Mina", 8.7, 1.65, COLORS.amber, 0.2],
    ["Go-live & stabilize", "Marco", 10.25, 1.7, COLORS.green, 0.05],
  ];
  tasks.forEach((task, index) => addTaskBar(slide, 2.35 + index * 0.68, ...task));
  slide.addShape(pptx.ShapeType.line, { x: 8.82, y: 2.08, w: 0, h: 3.65, line: { color: COLORS.red, width: 2, dash: "dash" } });
  slide.addText("TODAY", { x: 8.55, y: 5.88, w: 0.58, h: 0.18, fontFace: "Arial", fontSize: 8, bold: true, color: COLORS.red, align: "center", margin: 0 });
  slide.addNotes("Replace this example roadmap with project task dates. The web app Gantt tab is read-only in the MVP; editing remains in Excel.");
}

fs.mkdirSync(path.dirname(output), { recursive: true });
pptx.writeFile({ fileName: output }).then(() => {
  const size = fs.statSync(output).size;
  if (size < 10000) throw new Error(`Generated deck is unexpectedly small: ${size}`);
  console.log(`Created ${output} (${size} bytes)`);
});