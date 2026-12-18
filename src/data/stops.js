// The stops along the board, in order. Each one is a real circuit-board colour.
//   mask    the board itself      ground  the space around it (behind the text)
//   ink     text and silkscreen   copper  traces, pads and highlights
//   print   the name standing on the board in block letters: regular weight first, bold second
export const stops = [
  {
    id: "hero",
    label: "Start",
    print: ["John Patrick", "Yadao"],
    mask: "#2b5cf2",
    ground: "#1b41c9",
    ink: "#ffffff",
    copper: "#ffc94a",
  },
  {
    id: "projects",
    label: "Projects",
    print: ["My", "Projects"],
    mask: "#0e7c86",
    ground: "#085059",
    ink: "#ffffff",
    copper: "#ffc94a",
  },
  {
    id: "about",
    label: "Method",
    print: ["How I", "Build"],
    mask: "#232a36",
    ground: "#0e1116",
    ink: "#ffffff",
    copper: "#8fafff",
  },
  {
    id: "skills",
    label: "Toolkit",
    print: ["The", "Toolkit"],
    mask: "#5a35bd",
    ground: "#3f2290",
    ink: "#ffffff",
    copper: "#ffc94a",
  },
  {
    id: "contact",
    label: "Contact",
    print: ["Say", "Hello"],
    mask: "#ffd23d",
    ground: "#f4b90a",
    ink: "#0e1116",
    copper: "#1b41c9",
  },
];

// What the Projects stop turns into when one of them is opened. The ids match src/data/site.js.
export const projectLooks = [
  {
    id: "voucher-tracking",
    print: ["Voucher", "Tracking"],
    mask: "#fafbf7",
    ground: "#dfe3dc",
    ink: "#0e1116",
    copper: "#2b66f6",
  },
  {
    id: "tindahan-pos",
    print: ["Tindahan", "POS"],
    mask: "#c4301f",
    ground: "#971f12",
    ink: "#ffffff",
    copper: "#ffc94a",
  },
  {
    id: "sakay-lakad",
    print: ["Sakay", "Lakad"],
    mask: "#0f7350",
    ground: "#0a5038",
    ink: "#ffffff",
    copper: "#ffc94a",
  },
  {
    id: "ai-agents",
    print: ["AI", "Agents"],
    mask: "#c22a76",
    ground: "#8c1a53",
    ink: "#ffffff",
    copper: "#ffc94a",
  },
];

export const PROJECTS = stops.findIndex(({ id }) => id === "projects");
