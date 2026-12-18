import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Path,
  Shape,
  SphereGeometry,
  TorusGeometry,
} from "three";
import { skills, workflow } from "../data/site";
import { drawTexture, SANS, textTexture } from "./rig";

// Each builder adds pieces to a rig and returns a function that moves them.
// x runs along the board, y is up, z comes towards the viewer. y = 0 is the board.

const box = (x, y, z) => new BoxGeometry(x, y, z);
const rod = (r, h, sides = 20) => new CylinderGeometry(r, r, h, sides);
const wave = (time, speed, offset = 0) => Math.sin(time * speed + offset);
const QUARTER = Math.PI / 2;

function chip(rig) {
  rig.piece("base");
  rig.piece("grid");
  rig.piece("frame");
  rig.piece("lid");

  rig.add("base", box(4, 0.24, 4), { at: [0, 0.3, 0], tone: "dark" });
  for (let side = 0; side < 4; side += 1) {
    const angle = side * QUARTER;
    const place = (along, out, y) => ({
      at: [
        Math.cos(angle) * out - Math.sin(angle) * along,
        y,
        -Math.sin(angle) * out - Math.cos(angle) * along,
      ],
      turn: [0, angle, 0],
      tone: "copper",
    });
    for (let i = -3; i <= 3; i += 1) {
      rig.add("base", box(0.5, 0.1, 0.24), place(i * 0.52, 2.2, 0.3));
      rig.add("base", box(0.1, 0.3, 0.24), place(i * 0.52, 2.44, 0.15));
    }
  }
  for (let x = -3; x <= 3; x += 1) {
    for (let z = -3; z <= 3; z += 1) {
      rig.add("grid", box(0.3, 0.12, 0.3), {
        at: [x * 0.48, 0, z * 0.48],
        tone: "copper",
      });
    }
  }
  for (const s of [-1, 1]) {
    rig.add("frame", box(3.7, 0.3, 0.6), { at: [0, 0, s * 1.55] });
    rig.add("frame", box(0.6, 0.3, 2.5), { at: [s * 1.55, 0, 0] });
  }
  rig.add("lid", box(2.7, 0.3, 2.7), { tone: "ink" });
  const initials = drawTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#fff";
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "center";
    ctx.letterSpacing = "-6px";
    ctx.font = SANS.replace("100px", "290px");
    ctx.fillText("JP", w / 2, h * 0.7);
  });
  rig.decal("lid", initials, 2.3, 2.3, {
    at: [0, 0.165, 0],
    turn: [-QUARTER, 0, 0],
    tone: "mask",
  });

  let open = 1;
  return (time, { toolsOpen }) => {
    // The layers float apart, and snap together when the chip switches on.
    open += ((toolsOpen ? 0.04 : 1) - open) * 0.16;
    const breathe = 1 + wave(time, 1.1) * 0.06;
    rig.piece("grid").position.y = 0.46 + open * 0.75 * breathe;
    rig.piece("frame").position.y = 0.6 + open * 1.6 * breathe;
    rig.piece("lid").position.y = 0.72 + open * 2.6 * breathe;
    return { turn: 0.62 * open };
  };
}

const voucherFace = (highlight) =>
  drawTexture(512, 640, (ctx, w, h) => {
    ctx.fillStyle = "#fff";
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 6;
    if (!highlight) {
      ctx.font = SANS.replace("100px", "42px");
      ctx.fillText("PAYMENT VOUCHER", 36, 84);
      ctx.fillRect(36, 112, w - 72, 8);
      [170, 210, 250, 330, 370, 410].forEach((y, i) =>
        ctx.fillRect(36, y, [300, 380, 230, 400, 340, 260][i], 14),
      );
      ctx.strokeRect(250, 470, w - 290, 100);
      ctx.fillRect(36, h - 60, 170, 8);
    } else {
      ctx.font = SANS.replace("100px", "58px");
      ctx.fillText("₱ 00.00", 268, 542);
    }
  });

function vouchers(rig) {
  const tray = "tray";
  rig.add(tray, box(4.1, 0.18, 4.2), { at: [0, 0.14, 0] });
  rig.add(tray, box(4.1, 1.5, 0.18), { at: [0, 0.9, 2.05] });
  rig.add(tray, box(4.1, 2.1, 0.18), { at: [0, 1.2, -2.05] });
  rig.add(tray, box(0.18, 1.5, 4), { at: [-2, 0.9, 0] });
  rig.add(tray, box(0.18, 1.5, 4), { at: [2, 0.9, 0] });
  rig.add(tray, box(1.3, 0.55, 0.06), { at: [0, 1, 2.18], tone: "ink" });
  rig.decal(tray, textTexture("VOUCHERS"), 1.1, 0.28, {
    at: [0, 1, 2.22],
    tone: "mask",
  });

  for (let i = 0; i < 8; i += 1) {
    if (i === 4) continue;
    const z = -1.65 + i * 0.45;
    const lean = -0.1 - (i % 3) * 0.02;
    rig.add("sheets", box(3.3, 2.5, 0.05), {
      at: [((i * 7) % 3) * 0.12 - 0.12, 1.5 + (i % 2) * 0.12, z],
      turn: [lean, 0, 0],
    });
    rig.add("sheets", box(0.7, 0.26, 0.05), {
      at: [-1.2 + (i % 4) * 0.8, 2.87 + (i % 2) * 0.12, z - 0.14],
      turn: [lean, 0, 0],
      tone: i % 3 ? "mask" : "copper",
    });
  }

  rig.piece("found", [0, 2, 0.2], [-0.08, 0, 0]);
  rig.add("found", box(3.1, 3.9, 0.07));
  rig.decal("found", voucherFace(false), 3.1, 3.9, { at: [0, 0, 0.05] });
  rig.decal("found", voucherFace(true), 3.1, 3.9, {
    at: [0, 0, 0.06],
    tone: "copper",
  });
  rig.piece("scan");
  rig.add("scan", box(3.6, 0.09, 0.3), { tone: "copper", outline: false });

  return (time) => {
    const cycle = (time % 7) / 7;
    const up = Math.min(1, cycle / 0.2, (1 - cycle) / 0.15);
    const lift = up * up * (3 - 2 * up);
    const found = rig.piece("found");
    found.position.y = 1.9 + lift * 1.75;
    const scan = rig.piece("scan");
    scan.position.set(0, found.position.y - 0.3 + wave(time, 2.2) * 1.4, 0.3);
    scan.visible = lift > 0.95;
  };
}

function store(rig) {
  const s = "stall";
  rig.add(s, box(5.2, 0.16, 3.4), { at: [0, 0.1, 0] });
  rig.add(s, box(5, 1.35, 0.9), { at: [0, 0.85, 1.05] });
  rig.add(s, box(5.3, 0.14, 1.2), { at: [0, 1.6, 1.1], tone: "ink" });
  for (let i = 0; i < 5; i += 1) {
    rig.add(s, box(0.84, 0.95, 0.06), { at: [-1.96 + i * 0.98, 0.82, 1.53] });
  }
  rig.add(s, box(5, 4, 0.14), { at: [0, 2.1, -1.45] });
  for (const x of [-2.45, 2.45]) {
    rig.add(s, box(0.16, 4.1, 0.16), { at: [x, 2.1, 1.4], tone: "ink" });
    rig.add(s, box(0.12, 4, 2.8), { at: [x, 2.1, -0.05] });
  }
  [2.15, 3.05].forEach((y, row) => {
    rig.add(s, box(4.7, 0.1, 0.7), { at: [0, y, -1.05], tone: "ink" });
    for (let i = 0; i < 9; i += 1) {
      const x = -2 + i * 0.5;
      const tone = (i + row) % 3 ? "mask" : "copper";
      if ((i + row) % 2) {
        rig.add(s, rod(0.17, 0.46, 12), { at: [x, y + 0.28, -1], tone });
      } else {
        rig.add(s, box(0.36, 0.58, 0.3), { at: [x, y + 0.34, -1], tone });
      }
    }
  });
  // The awning: slats sloping down towards the street.
  for (let i = 0; i < 10; i += 1) {
    rig.add("awning", box(0.6, 0.08, 2.1), {
      at: [-2.7 + i * 0.6, 4.12, 1.2],
      turn: [0.42, 0, 0],
      tone: i % 2 ? "ink" : "copper",
    });
    rig.add("awning", box(0.6, 0.34, 0.06), {
      at: [-2.7 + i * 0.6, 3.53, 2.17],
      tone: i % 2 ? "ink" : "copper",
    });
  }
  rig.add("awning", box(4.2, 0.85, 0.16), { at: [0, 5, 0.35], tone: "ink" });
  rig.decal("awning", textTexture("TINDAHAN", { width: 1024, height: 190 }), 3.9, 0.72, {
    at: [0, 5, 0.45],
    tone: "mask",
  });

  // The till on the counter.
  rig.piece("till", [1.35, 1.67, 1.15], [0, -0.3, 0]);
  rig.add("till", box(1.05, 0.16, 0.7), { at: [0, 0.08, 0], tone: "dark" });
  rig.add("till", box(1.15, 0.78, 0.09), {
    at: [0, 0.66, -0.12],
    turn: [-0.22, 0, 0],
    tone: "dark",
  });
  rig.decal("till", textTexture("₱ 00.00", { width: 384, height: 160 }), 0.95, 0.4, {
    at: [0, 0.68, -0.05],
    turn: [-0.22, 0, 0],
    tone: "copper",
  });
  for (const x of [-1.9, -1.35, -0.8]) {
    rig.add(s, rod(0.21, 0.5, 14), { at: [x, 1.93, 1.2] });
    rig.add(s, rod(0.23, 0.1, 14), { at: [x, 2.22, 1.2], tone: "copper" });
  }
  // Sachets hang in strips, as they do in every sari-sari store.
  const strips = [-2.05, -1.5, -0.95, 0.1, 0.6, 2.05];
  strips.forEach((x, n) => {
    rig.piece(`strip${n}`, [x, 3.42, 1.75]);
    for (let k = 0; k < 3; k += 1) {
      rig.add(`strip${n}`, box(0.36, 0.3, 0.03), {
        at: [0, -0.18 - k * 0.34, 0],
        tone: n % 2 ? "copper" : "ink",
      });
    }
  });
  return (time) => {
    strips.forEach((x, n) => {
      rig.piece(`strip${n}`).rotation.x = wave(time, 1.7, n * 0.8) * 0.14;
    });
  };
}

function jeepney(rig, { pins = true } = {}) {
  const b = "body";
  rig.piece(b);
  rig.add(b, box(5.3, 0.22, 1.9), { at: [0, 0.72, 0], tone: "dark" });
  rig.add(b, box(3.9, 0.95, 1.9), { at: [-0.65, 1.3, 0] });
  for (const z of [-0.96, 0.96]) {
    rig.add(b, box(3.9, 0.2, 0.05), { at: [-0.65, 1.42, z], tone: "copper" });
    rig.add(b, box(3.9, 0.07, 0.05), { at: [-0.65, 1.1, z], tone: "ink" });
    for (let i = 0; i < 6; i += 1) {
      rig.add(b, box(0.13, 0.95, 0.1), { at: [-2.53 + i * 0.75, 2.25, z * 0.95] });
    }
  }
  rig.add(b, box(4.3, 0.2, 2.1), { at: [-0.6, 2.8, 0], tone: "ink" });
  rig.add(b, box(0.1, 0.85, 1.7), { at: [1.25, 2.25, 0], turn: [0, 0, 0.16] });
  // Hood, grille and lamps.
  rig.add(b, box(1.35, 0.75, 1.4), { at: [1.95, 1.2, 0] });
  rig.add(b, box(0.08, 0.62, 1.2), { at: [2.66, 1.2, 0], tone: "ink" });
  for (let i = 0; i < 4; i += 1) {
    rig.add(b, box(0.05, 0.5, 0.08), { at: [2.72, 1.2, -0.42 + i * 0.28], tone: "dark" });
  }
  rig.add(b, box(0.24, 0.2, 2), { at: [2.85, 0.75, 0], tone: "copper" });
  for (const z of [-0.82, 0.82]) {
    rig.add(b, new SphereGeometry(0.2, 14, 10), {
      at: [2.6, 1.42, z],
      tone: "copper",
      outline: false,
    });
    rig.add(b, box(1.25, 0.1, 0.42), { at: [1.8, 1.16, z * 1.12], tone: "copper" });
  }
  rig.add(b, new ConeGeometry(0.1, 0.36, 10), { at: [2.35, 1.75, 0], tone: "ink" });
  // Roof rack, with someone's shopping on it.
  for (const z of [-0.85, 0.85]) {
    rig.add(b, box(3.5, 0.06, 0.06), { at: [-0.8, 3.22, z], tone: "copper" });
  }
  for (let i = 0; i < 5; i += 1) {
    rig.add(b, box(0.06, 0.34, 1.76), { at: [-2.5 + i * 0.85, 3.05, 0], tone: "copper" });
  }
  rig.add(b, box(0.95, 0.62, 0.95), { at: [-1.9, 3.28, 0.1] });
  rig.add(b, box(0.7, 0.45, 0.8), { at: [-0.85, 3.18, -0.15], tone: "ink" });
  rig.add(b, box(2.5, 0.5, 0.1), { at: [-0.4, 3.42, 1], tone: "ink" });
  rig.decal(b, textTexture("SAKAY LAKAD", { width: 1024, height: 190 }), 2.35, 0.44, {
    at: [-0.4, 3.42, 1.07],
    tone: "mask",
  });

  const wheels = [
    [-1.75, 1],
    [1.75, 1],
    [-1.75, -1],
    [1.75, -1],
  ];
  wheels.forEach(([x, z], n) => {
    rig.piece(`wheel${n}`, [x, 0.52, z * 0.86]);
    rig.add(`wheel${n}`, rod(0.52, 0.32, 24), { turn: [QUARTER, 0, 0], tone: "dark" });
    rig.add(`wheel${n}`, rod(0.24, 0.36, 6), { turn: [QUARTER, 0, 0], tone: "copper" });
  });

  // Where you are, and where you get off.
  const marker = new Shape();
  marker.moveTo(0, 0);
  marker.lineTo(0.5, 0.95);
  marker.absarc(0, 1.28, 0.6, -0.56, Math.PI + 0.56, false);
  marker.lineTo(0, 0);
  const hole = new Path();
  hole.absarc(0, 1.28, 0.24, 0, Math.PI * 2, true);
  marker.holes.push(hole);
  (pins ? [-3.75, 3.95] : []).forEach((x, n) => {
    rig.piece(`pin${n}`, [x, 0.1, -0.8], [0, n ? -0.25 : 0.25, 0]);
    rig.add(
      `pin${n}`,
      new ExtrudeGeometry(marker, { depth: 0.2, bevelEnabled: false, curveSegments: 20 }),
      { tone: n ? "copper" : "ink" },
    );
  });

  return (time) => {
    rig.piece(b).position.y = Math.abs(wave(time, 5)) * 0.05;
    rig.piece(b).rotation.z = wave(time, 2.5) * 0.008;
    wheels.forEach((_, n) => {
      rig.piece(`wheel${n}`).rotation.z = -time * 2.4;
    });
    if (pins) rig.piece("pin1").position.y = 0.1 + Math.abs(wave(time, 2.2)) * 0.3;
  };
}

// A small robot. Beside it: a chat bubble (chatbots), a gear (agents that use tools)
// and a stack of pages it reads from (RAG chatbots).
function agent(rig, { pins: extras = true } = {}) {
  rig.piece("torso");
  rig.add("torso", box(2.5, 1.5, 1.6), { at: [0, 1.15, 0] });
  rig.add("torso", box(1.5, 0.75, 0.08), { at: [0, 1.2, 0.84], tone: "ink" });
  rig.decal("torso", textTexture("AI", { width: 256, height: 128 }), 1.3, 0.65, {
    at: [0, 1.2, 0.89],
    tone: "mask",
  });
  // It stands on legs like a chip's.
  for (let i = 0; i < 5; i += 1) {
    for (const z of [-0.6, 0.6]) {
      rig.add("torso", box(0.2, 0.42, 0.2), { at: [-0.96 + i * 0.48, 0.2, z], tone: "copper" });
    }
  }
  for (const x of [-1.45, 1.45]) {
    rig.add("torso", box(0.34, 1.1, 0.5), { at: [x, 1.25, 0], tone: "copper" });
  }
  rig.add("torso", rod(0.32, 0.4), { at: [0, 2.05, 0], tone: "dark" });

  const HEAD = 3.2;
  rig.piece("head", [0, HEAD, 0]);
  rig.add("head", box(3.1, 1.95, 1.8));
  rig.add("head", box(2.6, 1.4, 0.1), { at: [0, 0, 0.92], tone: "dark" });
  for (const x of [-1.66, 1.66]) {
    rig.add("head", rod(0.42, 0.24), { at: [x, 0, 0], turn: [0, 0, QUARTER], tone: "copper" });
  }
  rig.add("head", rod(0.05, 0.6, 8), { at: [0, 1.25, 0], tone: "ink" });
  rig.add("head", new SphereGeometry(0.2, 14, 10), {
    at: [0, 1.65, 0],
    tone: "copper",
    outline: false,
  });
  rig.add("head", box(0.8, 0.1, 0.04), { at: [0, -0.4, 0.99], tone: "ink", outline: false });
  rig.piece("eyes", [0, HEAD + 0.14, 0]);
  for (const x of [-0.62, 0.62]) {
    rig.add("eyes", box(0.42, 0.52, 0.04), { at: [x, 0, 0.99], tone: "copper", outline: false });
  }

  const PAGES = [0.16, 0.36, 0.56, 0.76];
  if (extras) {
    const bubble = new Shape();
    [
      [-1.05, -0.55],
      [-0.1, -0.55],
      [0.75, -1.05],
      [0.55, -0.55],
      [1.05, -0.55],
      [1.05, 0.6],
      [-1.05, 0.6],
    ].forEach(([x, y], i) => (i ? bubble.lineTo(x, y) : bubble.moveTo(x, y)));
    rig.piece("bubble", [-2.95, 4.1, 0.3]);
    rig.add("bubble", new ExtrudeGeometry(bubble, { depth: 0.2, bevelEnabled: false }), {
      tone: "ink",
    });
    for (let i = 0; i < 3; i += 1) {
      rig.piece(`dot${i}`, [-3.5 + i * 0.55, 4.12, 0.56]);
      rig.add(`dot${i}`, new SphereGeometry(0.16, 14, 10), { tone: "dark", outline: false });
    }

    const gear = new Shape();
    const TEETH = 8;
    for (let i = 0; i < TEETH * 4; i += 1) {
      const angle = ((i + 0.5) / (TEETH * 4)) * Math.PI * 2;
      const r = i % 4 < 2 ? 1 : 0.74;
      const point = [Math.cos(angle) * r, Math.sin(angle) * r];
      if (i) gear.lineTo(...point);
      else gear.moveTo(...point);
    }
    const hole = new Path();
    hole.absarc(0, 0, 0.34, 0, Math.PI * 2, true);
    gear.holes.push(hole);
    rig.piece("gear", [2.95, 3.95, 0]);
    rig.add("gear", new ExtrudeGeometry(gear, { depth: 0.26, bevelEnabled: false }), {
      tone: "copper",
    });

    PAGES.forEach((y, i) => {
      rig.add("pages", box(1.5, 0.12, 1.5), {
        at: [2.95 + (i % 2) * 0.08, y, 0.1],
        turn: [0, (i - 1.5) * 0.08, 0],
        tone: i % 2 ? "copper" : "mask",
      });
    });
    rig.piece("page", [2.95, 1.6, 0.1], [-0.12, -0.2, 0]);
    rig.add("page", box(1.15, 1.45, 0.06), { tone: "ink" });
    [0.45, 0.2, -0.05, -0.3].forEach((y, i) =>
      rig.add("page", box([0.8, 0.65, 0.8, 0.45][i], 0.09, 0.03), {
        at: [0, y, 0.05],
        tone: i === 1 ? "copper" : "dark",
        outline: false,
      }),
    );
  }

  return (time) => {
    const nod = wave(time, 1.3) * 0.05;
    const look = wave(time, 0.6) * 0.16;
    for (const name of ["head", "eyes"]) {
      rig.piece(name).rotation.y = look;
      rig.piece(name).position.y = HEAD + nod + (name === "eyes" ? 0.14 : 0);
    }
    rig.piece("eyes").scale.y = time % 3.6 < 0.14 ? 0.12 : 1;
    if (!extras) return;
    for (let i = 0; i < 3; i += 1) {
      rig.piece(`dot${i}`).position.y = 4.12 + Math.max(0, wave(time, 4, -i * 0.7)) * 0.2;
    }
    rig.piece("gear").rotation.z = time * 0.6;
    rig.piece("page").position.y = 1.75 + wave(time, 1.1) * 0.16;
  };
}

function method(rig) {
  // One stair per step of the workflow: Specify, Test, Build, Secure, Check.
  const STEP = 1.76;
  const last = workflow.length - 1;
  const steps = workflow.map(({ name }, i) => ({
    name,
    x: (i - last / 2) * STEP,
    top: 0.8 + i * 0.5,
  }));
  steps.forEach(({ name, x, top }, i) => {
    rig.add("stairs", box(STEP - 0.12, top, 2.6), { at: [x, top / 2 + 0.02, 0] });
    rig.add("stairs", box(STEP - 0.06, 0.1, 2.66), { at: [x, top, 0], tone: "copper" });
    rig.decal("stairs", textTexture(name, { width: 512, height: 140 }), 1.46, 0.4, {
      at: [x, top - 0.38, 1.32],
    });
    rig.piece(`top${i}`, [x, top + 0.06, -0.25]);
  });
  // Specify: a written page.
  rig.add("top0", box(1.15, 1.5, 0.07), { at: [0, 0.8, 0], turn: [-0.12, 0.15, 0] });
  [0.45, 0.2, -0.05, -0.3].forEach((y, i) =>
    rig.add("top0", box([0.8, 0.6, 0.75, 0.45][i], 0.07, 0.03), {
      at: [-0.02, 0.8 + y, 0.06 - y * 0.12],
      turn: [-0.12, 0.15, 0],
      tone: i ? "ink" : "copper",
      outline: false,
    }),
  );
  // Test: the failing test comes first.
  rig.add("top1", new TorusGeometry(0.62, 0.09, 8, 32), {
    at: [0, 0.78, 0],
    outline: false,
  });
  for (const turn of [QUARTER / 2, -QUARTER / 2]) {
    rig.add("top1", box(0.75, 0.15, 0.13), {
      at: [0, 0.78, 0],
      turn: [0, 0, turn],
      tone: "copper",
    });
  }
  // Build: blocks going together.
  rig.add("top2", box(0.7, 0.7, 0.7), { at: [-0.37, 0.36, 0] });
  rig.add("top2", box(0.7, 0.7, 0.7), { at: [0.37, 0.36, 0] });
  rig.piece("block", [steps[2].x, 0, -0.25]);
  rig.add("block", box(0.7, 0.7, 0.7), { tone: "copper" });
  // Secure: a shield with a keyhole.
  const shield = new Shape();
  shield.moveTo(-0.56, 0.6);
  shield.lineTo(0.56, 0.6);
  shield.lineTo(0.56, 0.05);
  shield.quadraticCurveTo(0.5, -0.45, 0, -0.68);
  shield.quadraticCurveTo(-0.5, -0.45, -0.56, 0.05);
  rig.add("top3", new ExtrudeGeometry(shield, { depth: 0.16, bevelEnabled: false }), {
    at: [0, 0.8, -0.08],
    tone: "copper",
  });
  const keyhole = new Shape();
  keyhole.absarc(0, 0.14, 0.16, -0.9, Math.PI + 0.9, false);
  keyhole.lineTo(-0.13, -0.3);
  keyhole.lineTo(0.13, -0.3);
  rig.add("top3", new ExtrudeGeometry(keyhole, { depth: 0.05, bevelEnabled: false }), {
    at: [0, 0.8, 0.08],
    tone: "dark",
    outline: false,
  });
  // Check: the same ring as the test, now ticked.
  rig.add("top4", new TorusGeometry(0.62, 0.09, 8, 32), {
    at: [0, 0.78, 0],
    tone: "copper",
    outline: false,
  });
  const tick = new Shape();
  [
    [-0.32, 0.02],
    [-0.2, 0.14],
    [-0.07, 0],
    [0.24, 0.32],
    [0.36, 0.2],
    [-0.07, -0.24],
  ].forEach(([x, y], i) => (i ? tick.lineTo(x, y) : tick.moveTo(x, y)));
  rig.add("top4", new ExtrudeGeometry(tick, { depth: 0.12, bevelEnabled: false }), {
    at: [0, 0.74, -0.06],
    tone: "ink",
  });

  // The method itself, on a sign over the first steps.
  for (const x of [-4.2, -1.1]) {
    rig.add("sign", box(0.1, 3.9, 0.1), { at: [x, 1.95, -1.05], tone: "copper" });
  }
  rig.add("sign", box(3.7, 0.82, 0.14), { at: [-2.65, 3.75, -1], tone: "ink" });
  rig.decal(
    "sign",
    textTexture("AI-driven development", { width: 1024, height: 190 }),
    3.5,
    0.65,
    { at: [-2.65, 3.75, -0.92], tone: "mask" },
  );

  rig.piece("spark");
  rig.add("spark", new SphereGeometry(0.17, 14, 10), { tone: "ink", outline: false });

  return (time) => {
    rig.piece("block").position.y =
      steps[2].top + 1.15 + Math.abs(wave(time, 1.6)) * 0.45;
    rig.piece("top1").rotation.y = wave(time, 0.9) * 0.35;
    rig.piece("top3").rotation.y = wave(time, 0.9, 0.5) * 0.35;
    rig.piece("top4").rotation.y = wave(time, 0.9, 1) * 0.35;
    // A signal hops from step to step, then starts again.
    const t = (time * 0.75) % steps.length;
    const from = Math.floor(t);
    const hop = Math.min(1, (t - from) * 1.5);
    const a = steps[from];
    const c = steps[Math.min(from + 1, last)];
    const spark = rig.piece("spark");
    spark.position.set(
      a.x + (c.x - a.x) * hop,
      a.top + (c.top - a.top) * hop + 0.25 + Math.sin(hop * Math.PI) * 0.9,
      1.05,
    );
    spark.visible = !(from === last && hop === 1);
  };
}

function toolkit(rig) {
  const columns = 4;
  skills.forEach(({ name, category }, i) => {
    const row = Math.floor(i / columns);
    const key = `chip${i}`;
    rig.piece(
      key,
      [((i % columns) - 1.5) * 2.2, 0, 1.9 - row * 1.35],
      [0.62, 0, 0],
    );
    const tone = category === "AI" ? "copper" : "mask";
    rig.add(key, box(1.95, 0.3, 0.86), { tone });
    for (let leg = 0; leg < 6; leg += 1) {
      for (const z of [-0.48, 0.48]) {
        rig.add(key, box(0.12, 0.34, 0.08), {
          at: [-0.8 + leg * 0.32, -0.14, z],
          tone: "ink",
          outline: false,
        });
      }
    }
    rig.decal(key, textTexture(name, { width: 512, height: 170 }), 1.75, 0.58, {
      at: [0, 0.16, 0],
      turn: [-QUARTER, 0, 0],
      tone: category === "AI" ? "mask" : "ink",
    });
  });
  return (time) => {
    skills.forEach((_, i) => {
      const row = Math.floor(i / columns);
      rig.piece(`chip${i}`).position.y =
        0.65 + row * 1.02 + wave(time, 1.5, (i % columns) * 0.7 + row * 0.9) * 0.1;
    });
  };
}

function envelope(rig) {
  const shape = (points) => {
    const outline = new Shape();
    points.forEach(([x, y], i) => (i ? outline.lineTo(x, y) : outline.moveTo(x, y)));
    return new ExtrudeGeometry(outline, { depth: 0.09, bevelEnabled: false });
  };
  rig.piece("mail", [0, 0.15, 0], [-0.1, 0, 0]);
  rig.add("mail", box(5, 3.1, 0.1), { at: [0, 1.55, -0.3] });
  // The open flap behind, then the front folds.
  rig.add("mail", shape([[-2.5, 3.1], [0, 4.9], [2.5, 3.1]]), { at: [0, 0, -0.4] });
  rig.add("mail", shape([[-2.5, 0], [-2.5, 3.1], [0, 1.4]]), { at: [0, 0, 0.14] });
  rig.add("mail", shape([[2.5, 0], [0, 1.4], [2.5, 3.1]]), { at: [0, 0, 0.14] });
  rig.add("mail", shape([[-2.5, 0], [0, 1.85], [2.5, 0]]), { at: [0, 0, 0.26] });

  rig.piece("letter", [0, 2, 0], [-0.1, 0, 0]);
  rig.add("letter", box(4.3, 2.9, 0.08), { tone: "ink" });
  rig.decal(
    "letter",
    drawTexture(860, 580, (ctx) => {
      ctx.fillStyle = "#fff";
      ctx.font = SANS.replace("100px", "200px");
      ctx.letterSpacing = "-5px";
      ctx.fillText("Hello,", 60, 225);
    }),
    4.3,
    2.9,
    { at: [0, 0, 0.05], tone: "mask" },
  );
  return (time) => {
    const rise = 3.35 + wave(time, 1.2) * 0.18;
    rig.piece("letter").position.set(0, rise, -0.05 - rise * 0.1);
  };
}

// The projects in miniature, each on its own block. SLOT is the space each one gets.
export const SLOT = 2.3;
export const SHOWCASE = [
  { id: "voucher-tracking", label: "Vouchers", scale: 0.4, build: vouchers },
  { id: "tindahan-pos", label: "TindahanPOS", scale: 0.38, build: store },
  { id: "sakay-lakad", label: "Sakay Lakad", scale: 0.36, build: jeepney },
  { id: "ai-agents", label: "AI Agents", scale: 0.46, build: agent },
].map((mini, i, all) => ({ ...mini, x: (i - (all.length - 1) / 2) * SLOT }));

function showcase(rig) {
  const BLOCK = 0.95;
  const minis = SHOWCASE.map(({ id, label, x, scale, build }) => {
    rig.add("blocks", box(SLOT - 0.2, BLOCK, 2.2), { at: [x, BLOCK / 2 + 0.02, 0] });
    rig.add("blocks", box(SLOT - 0.13, 0.1, 2.27), { at: [x, BLOCK, 0], tone: "copper" });
    rig.decal("blocks", textTexture(label, { width: 512, height: 130 }), 1.95, 0.495, {
      at: [x, BLOCK / 2 - 0.02, 1.12],
    });
    const mini = rig.inside(id, [x, BLOCK + 0.05, 0], scale);
    return { mini, move: build(mini, { pins: false }) };
  });
  return (time, state) => {
    minis.forEach(({ mini, move }, i) => {
      move(time, state);
      // The one under the pointer lifts off its block.
      const goal = BLOCK + 0.05 + (state.picked === i ? 0.4 : 0);
      mini.group.position.y += (goal - mini.group.position.y) * 0.15;
    });
  };
}

export const objects = {
  projects: { build: showcase, height: 4.4, dots: 17000, reach: 4.8 },
  hero: { build: chip, height: 4.6, dots: 15000 },
  // The projects, opened.
  "voucher-tracking": { build: vouchers, height: 6, dots: 15000 },
  "tindahan-pos": { build: store, height: 5.7, dots: 17000 },
  "sakay-lakad": { build: jeepney, height: 4, dots: 15000 },
  "ai-agents": { build: agent, height: 5.2, dots: 16000 },
  about: { build: method, height: 4.8, dots: 13000 },
  skills: { build: toolkit, height: 4.7, dots: 6000 },
  contact: { build: envelope, height: 5.2, dots: 14000 },
};
