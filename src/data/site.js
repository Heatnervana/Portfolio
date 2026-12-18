// Everything you need to edit lives in this file.
// Any value left as null is left off the site until it is filled in.

export const profile = {
  firstName: "John",
  middleName: "Patrick",
  lastName: "Yadao",
  role: "AI-Native Developer",

  // Put the file in /public, then write its path, e.g. "/cv.pdf".
  cv: null,
  email: null,

  // Optional: a form service URL that accepts JSON, e.g. Formspree.
  // Without one, the contact form opens the visitor's email app instead.
  contactEndpoint: null,
};

// These pop up around the chip at the first stop. Logos are in /public/logos.
// They go clockwise from the bottom left. The colour is used for the traces and sparks that fly towards that tool.
export const aiTools = [
  { name: "Hermes", logo: "/logos/hermes.svg", color: "#f0a912" },
  { name: "Kimi", logo: "/logos/kimi.svg", color: "#12b5d8" },
  { name: "Codex", logo: "/logos/codex.svg", color: "#4a7dff" },
  { name: "Claude Code", logo: "/logos/claude-code.svg", color: "#e0703f" },
  { name: "Gemini", logo: "/logos/gemini.svg", color: "#12b36b" },
  { name: "Qwen", logo: "/logos/qwen.svg", color: "#7a4dff" },
  { name: "Python", logo: "/logos/python.svg", color: "#3776ab" },
];

export const socials = [
  { name: "LinkedIn", url: null },
  { name: "GitHub", url: "https://github.com/Heatnervana" },
];

export const bio =
  "I'm a Computer Engineering graduate and an AI-native developer. I also do hands-on IT support, so I'm as comfortable with a network fault as with a React app.";

export const statement =
  "First the spec, then the tests, then I build with AI.";

export const focusAreas = [
  "AI-driven development with LLM coding agents",
  "MCP, agent skills and RAG",
  "Full-stack web development",
  "IT systems & infrastructure",
];

export const method =
  "AI-driven development means coding agents do much of the typing while I decide what gets built. The spec tells them what to make, the tests tell us both when it works, and I review the result.";

// How a feature gets built, in order.
export const workflow = [
  {
    name: "Specify",
    detail:
      "Spec-driven development (SDD): I write down what it should do, including its security rules, then plan it and split it into tasks with Spec Kit.",
  },
  {
    name: "Test",
    detail:
      "Test-driven development (TDD): each behaviour starts as a test that fails.",
  },
  {
    name: "Build",
    detail:
      "AI-driven development (AIDD): Claude Code and Codex write code with me, using agent skills and MCP tools.",
  },
  {
    name: "Secure",
    detail:
      "Security audit: AI-written code is checked for common flaws, risky dependencies and leaked secrets.",
  },
  {
    name: "Check",
    detail:
      "The result is tested and reviewed against the spec before it counts as done.",
  },
];

// One entry per project. What each field is for:
//   category   the kind of work, e.g. "Web app" or "Networking"
//   status     optional: where it stands, e.g. "in use" or "prototype". null shows nothing
//   tagline    one line: what it does for someone
//   summary    two or three sentences: the problem, and what you built
//   facts      up to three specifics, e.g. { value: "40", label: "PCs supported" }
//   kinds      the types of work it covers, shown instead of facts
//   steps      how it works from start to finish, in order. Each has a one- or two-word
//              title, a sentence, and an icon named in src/library/icons.js
//   role       what you did yourself
//   image      a file in /public, e.g. "/projects/inventory.jpg", or null for no picture
//   wideImage  optional landscape picture for the opened project
export const projects = [
  {
    id: "voucher-tracking",
    name: "Voucher Tracking System",
    category: "Web app",
    status: null,
    tagline: "Finds an office's payment vouchers in one search.",
    summary:
      "A shared library for scanned payment vouchers. Staff search by voucher number, check number or payee and open the PDF from an office PC or phone. Text recognition reads the amount from each scan, and anything it can't read is flagged for an administrator to fill in.",
    facts: [
      { value: "OCR", label: "Reads amounts from scans" },
      { value: "2 roles", label: "Staff and administrators" },
      { value: "Private", label: "Runs on the office's own PC" },
    ],
    steps: [
      {
        icon: "upload",
        title: "Upload",
        detail: "An administrator uploads a batch of voucher PDFs.",
      },
      {
        icon: "scan",
        title: "Read",
        detail: "The system reads the amount on each first page in the background.",
      },
      {
        icon: "review",
        title: "Review",
        detail: "The administrator checks the batch, corrects anything unclear and saves it.",
      },
      {
        icon: "search",
        title: "Search",
        detail: "Staff search the library and open the voucher they need.",
      },
      {
        icon: "history",
        title: "Keep track",
        detail: "Deleted vouchers go to a recycle bin, and changes are kept in an activity history.",
      },
    ],
    role: "Sole developer, AI-driven with Codex, SDD and TDD",
    tech: ["Laravel", "PHP", "SQLite", "Tailwind CSS", "Vite", "Tesseract OCR"],
    image: null,
    liveUrl: null,
  },
  {
    id: "tindahan-pos",
    name: "TindahanPOS",
    category: "Desktop app",
    status: null,
    tagline: "A point of sale for sari-\u2060sari stores that works without internet.",
    summary:
      "A Windows till for small Philippine stores, built to keep selling through brownouts and dropped connections. It handles barcode scans, items sold by piece, pack or weight, cash, and recorded GCash or Maya payments. It has not been used in a real store yet.",
    facts: [
      { value: "Offline", label: "No internet needed" },
      { value: "581", label: "Automated tests passing" },
      { value: "5,000", label: "Products in speed tests" },
    ],
    steps: [
      {
        icon: "wallet",
        title: "Open the shift",
        detail: "The cashier opens a shift with the starting cash.",
      },
      {
        icon: "barcode",
        title: "Scan",
        detail: "Items are scanned or searched, then added to the cart.",
      },
      {
        icon: "pay",
        title: "Take payment",
        detail: "The cashier takes payment and the till works out the change.",
      },
      {
        icon: "save",
        title: "Save",
        detail: "The whole sale is saved in one step, so a power cut can't leave half a sale.",
      },
      {
        icon: "print",
        title: "Print and close",
        detail: "The receipt prints after saving, and the shift closes with a cash count.",
      },
    ],
    role: "Sole developer, AI-driven with Claude Code, Spec Kit and TDD",
    tech: ["Electron", "React", "TypeScript", "SQLite", "Tailwind CSS"],
    image: null,
    liveUrl: null,
  },
  {
    id: "sakay-lakad",
    name: "Sakay Lakad",
    category: "Mobile app",
    status: null,
    tagline: "Shows you how to get there, ride by ride.",
    summary:
      "A travel app for finding places in the Philippines and the way to reach them. Each route lists what to ride, the sign to look for, where to get off, and the cost and time. The demo uses made-up places and runs in the browser while the Android version is being set up.",
    facts: [
      { value: "Offline", label: "Saved routes open without signal" },
      { value: "2 ways", label: "Commute or own vehicle" },
      { value: "No account", label: "Needed to save a route" },
    ],
    steps: [
      {
        icon: "search",
        title: "Find a place",
        detail: "Search for a place or browse by category.",
      },
      {
        icon: "bus",
        title: "Pick how to go",
        detail: "Choose to commute or use your own vehicle.",
      },
      {
        icon: "clock",
        title: "Check the trip",
        detail: "Check the fare, travel time and effort before leaving.",
      },
      {
        icon: "route",
        title: "Ride by ride",
        detail: "Follow the numbered steps from ride to ride.",
      },
      {
        icon: "download",
        title: "Keep the route",
        detail: "Save the route to the device and open it later without a connection.",
      },
    ],
    role: "Sole developer, AI-driven with Codex and written specs",
    tech: ["React Native", "Expo", "TypeScript", "SQLite", "Zod"],
    image: null,
    liveUrl: null,
  },
  {
    id: "ai-agents",
    name: "AI Agents",
    category: "Chatbots, AI agents and RAG chatbots",
    status: null,
    tagline: "Assistants that answer questions and get tasks done.",
    summary:
      "A chatbot talks with people. An AI agent goes further and uses tools to finish a task. A RAG chatbot looks things up in your own documents before it answers, so the reply comes from them and not from guesswork.",
    facts: [],
    kinds: [
      {
        icon: "ask",
        name: "Chatbots",
        detail: "Answer common questions in plain language, at any hour.",
      },
      {
        icon: "bot",
        name: "AI agents",
        detail: "Plan the steps and use tools through MCP to finish a task.",
      },
      {
        icon: "find",
        name: "RAG chatbots",
        detail: "Search your files first, then answer from what they find.",
      },
    ],
    steps: [
      {
        icon: "ask",
        title: "Ask",
        detail: "Someone asks a question or gives a task.",
      },
      {
        icon: "find",
        title: "Look up",
        detail: "The assistant searches the documents for the parts that matter.",
      },
      {
        icon: "tool",
        title: "Act",
        detail: "If the task needs an action, it picks a tool and uses it.",
      },
      {
        icon: "reply",
        title: "Answer",
        detail: "It replies, and shows which document the answer came from.",
      },
      {
        icon: "person",
        title: "Hand over",
        detail: "If it can't find an answer, it says so and passes the question to a person.",
      },
    ],
    role: "Sole developer, AI-driven with Claude Code",
    tech: ["LLMs", "RAG", "MCP", "Agent skills", "Python"],
    image: null,
    liveUrl: null,
  },
];

// The 16 chips at the Toolkit stop.
export const skills = [
  { name: "Claude Code", category: "AI" },
  { name: "Codex", category: "AI" },
  { name: "MCP & skills", category: "AI" },
  { name: "RAG", category: "AI" },
  { name: "JavaScript", category: "Web" },
  { name: "React", category: "Web" },
  { name: "Node.js", category: "Web" },
  { name: "REST APIs", category: "Web" },
  { name: "Python", category: "Code and data" },
  { name: "SQL", category: "Code and data" },
  { name: "AI / ML", category: "Code and data" },
  { name: "Git", category: "Code and data" },
  { name: "IT Support", category: "IT" },
  { name: "Networking", category: "IT" },
  { name: "Linux", category: "IT" },
  { name: "Troubleshooting", category: "IT" },
];
