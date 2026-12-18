import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  Points,
  Raycaster,
  Scene,
  ShaderMaterial,
  Sprite,
  SpriteMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { aiTools } from "../data/site";
import { projectLooks, PROJECTS, stops } from "../data/stops";
import { seededRandom } from "../library/circuit";
import { journey, lookOf, visitProject } from "../library/journey";
import { createLetters } from "./letters";
import { objects, SHOWCASE, SLOT } from "./objects";
import { createRig, drawTexture } from "./rig";

const SPACING = 17;
const BACK = -14;
const FRONT = 7.4;
const LAST = (stops.length - 1) * SPACING;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ease = (v) => v * v * (3 - 2 * v);

// Flat copper: each route is a list of [x, z] points drawn as joined strips.
function traceGeometry(routes) {
  const position = [];
  const along = [];
  const seed = [];
  const index = [];
  const vertex = (x, z, s, id) => {
    position.push(x, 0, z);
    along.push(s);
    seed.push(id);
    return position.length / 3 - 1;
  };
  routes.forEach(({ points, width = 0.09, pads = true, id = 0 }) => {
    let length = 0;
    const disc = (x, z, r, s) => {
      const centre = vertex(x, z, s, id);
      for (let k = 0; k <= 14; k += 1) {
        const angle = (k / 14) * Math.PI * 2;
        vertex(x + Math.cos(angle) * r, z + Math.sin(angle) * r, s, id);
        if (k) index.push(centre, centre + k + 1, centre + k);
      }
    };
    points.forEach(([x, z], i) => {
      if (i) {
        const [px, pz] = points[i - 1];
        const run = Math.hypot(x - px, z - pz);
        const nx = (-(z - pz) / run) * (width / 2);
        const nz = ((x - px) / run) * (width / 2);
        const first = vertex(px + nx, pz + nz, length, id);
        vertex(px - nx, pz - nz, length, id);
        length += run;
        vertex(x + nx, z + nz, length, id);
        vertex(x - nx, z - nz, length, id);
        index.push(first, first + 2, first + 1, first + 1, first + 2, first + 3);
      }
      const end = i === 0 || i === points.length - 1;
      disc(x, z, end && pads ? width * 1.9 : width / 2, length);
    });
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute("aAlong", new BufferAttribute(new Float32Array(along), 1));
  geometry.setAttribute("aSeed", new BufferAttribute(new Float32Array(seed), 1));
  geometry.setIndex(index);
  return geometry;
}

// The bus that links the stops. It runs in front of the objects, clear of the text,
// and climbs to a row of pads on either side of each one.
function busRoutes() {
  const routes = [];
  const reach = 3.2;
  for (let lane = 0; lane < 5; lane += 1) {
    const pad = 0.25 + lane * 0.34;
    const z = 2.45 + lane * 0.24;
    const climb = z - pad;
    for (let i = -1; i < stops.length; i += 1) {
      const from = i * SPACING + reach + lane * 0.1;
      const to = (i + 1) * SPACING - reach - lane * 0.1;
      routes.push({
        id: lane,
        points: [
          [from, pad],
          [from + climb, z],
          [to - climb, z],
          [to, pad],
        ],
      });
    }
  }
  for (let lane = 0; lane < 3; lane += 1) {
    routes.push({
      id: 5 + lane,
      width: 0.06,
      pads: false,
      points: [
        [-SPACING * 2, 6.35 + lane * 0.2],
        [LAST + SPACING * 2, 6.35 + lane * 0.2],
      ],
    });
  }
  return routes;
}

const busMaterial = (uniforms) =>
  new ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      attribute float aSeed;
      varying float vX, vSeed;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vX = world.x;
        vSeed = aSeed;
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uMask, uInk, uCopper;
      uniform float uHead, uTime;
      varying float vX, vSeed;
      void main() {
        // Copper shows through the mask faintly until the signal has passed.
        float lit = smoothstep(uHead, uHead - 1.5, vX);
        vec3 color = mix(mix(uMask, uInk, 0.16), uCopper, lit);
        float pulse = fract((vX - uTime * 5.0) / 19.0 + vSeed * 0.37);
        color = mix(color, uInk, smoothstep(0.95, 1.0, pulse) * lit);
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }`,
  });

function smallParts(random) {
  const spots = [];
  for (let i = 0; i < stops.length; i += 1) {
    for (let n = 0; n < 8; n += 1) {
      // A loose grid either side of the name, so no two parts overlap.
      const side = n < 4 ? -1 : 1;
      spots.push({
        x: i * SPACING + side * (6.4 + (n % 2) * 1.2 + random() * 0.5),
        z: 4.2 + Math.floor((n % 4) / 2) * 1.05 + random() * 0.4,
        across: random() > 0.5,
      });
    }
  }
  return spots;
}

async function loadLogo({ logo, color }) {
  const image = new Image();
  image.src = logo;
  await image.decode().catch(() => {});
  return drawTexture(256, 256, (ctx) => {
    ctx.beginPath();
    ctx.roundRect(14, 14, 228, 228, 52);
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.lineWidth = 14;
    ctx.strokeStyle = color;
    ctx.stroke();
    if (image.naturalWidth || image.width) ctx.drawImage(image, 64, 64, 128, 128);
  });
}

// The chip's party trick: traces run out to the tools, with sparks in their colours.
async function createTools(shared) {
  const group = new Group();
  const logos = await Promise.all(aiTools.map(loadLogo));
  const gap = (Math.PI * 2) / aiTools.length;
  const tools = aiTools.map(({ color }, i) => {
    const angle = Math.PI / 2 + gap / 2 + i * gap;
    const x = Math.cos(angle) * 4.5;
    const z = Math.sin(angle) * 4.1 - 0.3;
    const uniforms = { uColor: { value: new Color(color) }, uReach: { value: 0 }, ...shared };
    const bend = Math.min(Math.abs(x), Math.abs(z)) * 0.6;
    const wide = Math.abs(x) > Math.abs(z);
    const corner = wide
      ? [Math.sign(x) * (Math.abs(x) - bend), z - Math.sign(z) * bend]
      : [x - Math.sign(x) * bend, Math.sign(z) * (Math.abs(z) - bend)];
    const trace = new Mesh(
      traceGeometry([{ points: [wide ? [0, corner[1]] : [corner[0], 0], corner, [x, z]], width: 0.16 }]),
      new ShaderMaterial({
        uniforms,
        transparent: true,
        vertexShader: /* glsl */ `
          attribute float aAlong;
          varying float vAlong;
          void main() {
            vAlong = aAlong;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          uniform float uReach, uTime;
          varying float vAlong;
          void main() {
            if (vAlong > uReach) discard;
            float pulse = smoothstep(0.82, 1.0, fract(vAlong * 0.28 - uTime * 1.1));
            gl_FragColor = vec4(mix(mix(uColor, vec3(1.0), 0.2), vec3(1.0), pulse), 1.0);
            #include <colorspace_fragment>
          }`,
      }),
    );
    trace.position.y = 0.03;
    const tile = new Sprite(new SpriteMaterial({ map: logos[i], transparent: true }));
    tile.position.set(x, z < 0 ? 1.25 : 0.75, z);
    tile.scale.setScalar(0);
    group.add(trace, tile);
    return { tile, uniforms };
  });

  const count = 420;
  const random = seededRandom(9);
  const direction = new Float32Array(count * 3);
  const tint = new Float32Array(count * 3);
  const life = new Float32Array(count);
  const color = new Color();
  for (let i = 0; i < count; i += 1) {
    const tool = i % aiTools.length;
    const angle = Math.PI / 2 + gap / 2 + (tool + random() - 0.5) * gap;
    const speed = 2.5 + random() * 6.5;
    direction.set([Math.cos(angle) * speed, 3 + random() * 6, Math.sin(angle) * speed], i * 3);
    color.set(aiTools[tool].color).lerp(new Color("#fff"), random() * 0.45).toArray(tint, i * 3);
    life[i] = random();
  }
  const sparks = new BufferGeometry();
  sparks.setAttribute("position", new BufferAttribute(direction, 3));
  sparks.setAttribute("aTint", new BufferAttribute(tint, 3));
  sparks.setAttribute("aLife", new BufferAttribute(life, 1));
  const burst = { uAge: { value: 9 }, ...shared };
  const cloud = new Points(
    sparks,
    new ShaderMaterial({
      uniforms: burst,
      transparent: true,
      vertexShader: /* glsl */ `
        attribute vec3 aTint;
        attribute float aLife;
        uniform float uAge, uSize;
        varying vec4 vTint;
        void main() {
          float age = uAge * (0.75 + aLife * 0.5);
          vec3 p = position * age;
          p.y = max(0.05, 1.0 + position.y * age - 7.0 * age * age);
          vec4 view = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * view;
          gl_PointSize = uSize * (2.0 + aLife * 4.0) * smoothstep(1.5, 0.3, age) / -view.z;
          vTint = vec4(aTint, smoothstep(1.45, 0.8, age));
        }`,
      fragmentShader: /* glsl */ `
        varying vec4 vTint;
        void main() {
          if (vTint.a < 0.01) discard;
          gl_FragColor = vTint;
          #include <colorspace_fragment>
        }`,
    }),
  );
  cloud.renderOrder = 3;
  group.add(cloud);
  group.traverse((child) => {
    child.frustumCulled = false;
  });

  let since = 9;
  let wasOpen = false;
  let shown = 0;
  return {
    group,
    update(delta, open, still) {
      if (open && !wasOpen) since = 0;
      wasOpen = open;
      since += delta;
      shown = still ? Number(open) : clamp01(shown + (open ? delta : -delta * 3) * 1.15);
      burst.uAge.value = still ? 9 : since;
      cloud.visible = !still && since < 2.2;
      tools.forEach(({ tile, uniforms }, i) => {
        const k = clamp01(shown * 2.4 - 0.2 - i * 0.1);
        uniforms.uReach.value = ease(clamp01(k * 1.6)) * 7;
        const pop = clamp01(k * 2 - 0.8);
        const size = pop === 0 ? 0 : 1 + 1.9 * (pop - 1) ** 3 + 0.9 * (pop - 1) ** 2;
        tile.scale.setScalar(Math.max(0, size) * 1.3);
        tile.visible = pop > 0;
      });
    },
  };
}

export async function createBoard(canvas, { still, onChip }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  await Promise.all([
    document.fonts.load('800 100px "Archivo Variable"', "Yadao ₱"),
  ]);

  const random = seededRandom(21);
  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.5, 140);
  const shared = {
    uTime: { value: 0 },
    uSize: { value: 60 },
    uPointer: { value: new Vector3(0, -99, 0) },
  };
  const tint = {
    uMask: { value: new Color() },
    uGround: { value: new Color() },
    uInk: { value: new Color() },
    uCopper: { value: new Color() },
    uHead: { value: 0 },
    uTime: shared.uTime,
  };
  const colours = new Map(
    [...stops, ...projectLooks].map(({ id, mask, ground, ink, copper }) => [
      id,
      {
        uMask: new Color(mask),
        uGround: new Color(ground),
        uInk: new Color(ink),
        uCopper: new Color(copper),
      },
    ]),
  );
  // The colour of a stop right now. Projects takes the colours of whatever is open in it.
  const sample = (out, i, key) => {
    if (i !== PROJECTS) return out.copy(colours.get(stops[i].id)[key]);
    const { from, to, t } = journey.swap;
    return out
      .copy(colours.get(lookOf(from).id)[key])
      .lerp(colours.get(lookOf(to).id)[key], t);
  };
  const ahead = new Color();

  // The board: one long strip with a visible edge.
  const slab = new BoxGeometry(LAST + SPACING * 6, 0.5, FRONT - BACK);
  // It fades into the space behind, so there is no hard line behind the text.
  const top = new ShaderMaterial({
    uniforms: { uMask: tint.uMask, uGround: tint.uGround },
    vertexShader: /* glsl */ `
      varying float vZ;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vZ = world.z;
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uMask, uGround;
      varying float vZ;
      void main() {
        gl_FragColor = vec4(mix(uGround, uMask, smoothstep(-5.0, 2.6, vZ)), 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const edge = new MeshBasicMaterial();
  const board = new Mesh(slab, [edge, edge, top, edge, edge, edge]);
  board.position.set(LAST / 2, -0.27, (FRONT + BACK) / 2);
  scene.add(board);
  const rim = new Mesh(new PlaneGeometry(LAST + SPACING * 6, 0.06), new MeshBasicMaterial());
  rim.rotation.x = -Math.PI / 2;
  rim.position.set(LAST / 2, 0.005, FRONT - 0.35);
  scene.add(rim);

  const bus = new Mesh(traceGeometry(busRoutes()), busMaterial(tint));
  bus.position.y = 0.012;
  scene.add(bus);

  const spots = smallParts(random);
  const bodies = new InstancedMesh(
    new BoxGeometry(0.34, 0.2, 0.28),
    new MeshBasicMaterial({ color: "#0e1116" }),
    spots.length,
  );
  const caps = new InstancedMesh(
    new BoxGeometry(0.12, 0.22, 0.3),
    new MeshBasicMaterial(),
    spots.length * 2,
  );
  const matrix = new Matrix4();
  spots.forEach(({ x, z, across }, i) => {
    matrix.makeRotationY(across ? Math.PI / 2 : 0).setPosition(x, 0.1, z);
    bodies.setMatrixAt(i, matrix);
    [-0.22, 0.22].forEach((shift, side) => {
      matrix.setPosition(x + (across ? 0 : shift), 0.1, z + (across ? shift : 0));
      caps.setMatrixAt(i * 2 + side, matrix);
    });
  });
  scene.add(bodies, caps);

  // Projects has four objects in one place: the overview and each project. One shows at a time.
  const places = [
    ...stops.map((stop, i) => ({ stop, i, project: i === PROJECTS ? null : undefined })),
    ...projectLooks.map((stop) => ({ stop, i: PROJECTS, project: stop.id })),
  ];
  const isShown = ({ project }) => project === undefined || project === journey.swap.to;
  const OBJECT_Z = -0.4;
  const NAME_Z = 5.2;
  const letters = createLetters({ tint, camera, front: FRONT - 0.3, back: BACK });
  const stations = places.map(({ stop, i, project }) => {
    const { build, height, dots, reach = 2.7 } = objects[stop.id];
    const rig = createRig({ stop, shared, random, height, dots });
    const move = build(rig);
    rig.build();
    rig.root.position.set(i * SPACING, 0, OBJECT_Z);
    const name = letters.add(stop.print, {
      x: i * SPACING,
      z: NAME_Z,
      object: { reach, height, z: OBJECT_Z },
    });
    scene.add(rig.root, name.group);
    return { i, project, rig, move, name, reach, level: 0, push: 0, show: 0 };
  });

  const tools = await createTools(shared);
  tools.group.position.set(0, 0, -0.4);
  scene.add(tools.group);

  const pointer = { x: 0, y: 0, inside: false };
  const sway = { x: 0, y: 0 };
  const ray = new Raycaster();
  const ndc = new Vector2();
  const spot = new Vector2();
  const facing = new Plane(new Vector3(0, 0, 1), -0.4);
  const hit = new Vector3();
  let picked = -1;
  let frame = 0;
  let last = performance.now();
  let disposed = false;
  let narrow = false;
  let distance = 20;

  const resize = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    // Where the text sits below the scene, .stop reserves the room with its top padding.
    const room = Number.parseFloat(getComputedStyle(document.querySelector(".stop")).paddingTop);
    narrow = room > 0;
    const header = narrow ? 52 : 0;
    const sceneHeight = narrow ? room - header : height * 0.93;
    const aspect = width / sceneHeight;
    const half = Math.tan((camera.fov / 2) * (Math.PI / 180));
    distance = Math.max(11.6 / (2 * half), (narrow ? 9.8 : 15) / (2 * half * aspect));
    camera.aspect = aspect;
    camera.setViewOffset(width, sceneHeight, 0, -header, width, height);
    camera.updateProjectionMatrix();
    shared.uSize.value = ((sceneHeight * ratio) / (2 * half)) * 0.023;
    letters.setScale(narrow ? 0.76 : 1, narrow ? 4.6 : 7.4);
  };

  // Where an event is on the screen, the way the camera counts it: -1 to 1 each way.
  const spotOf = ({ clientX, clientY }) =>
    spot.set((clientX / window.innerWidth) * 2 - 1, 1 - (clientY / window.innerHeight) * 2);

  const locate = () => {
    ndc.set(pointer.x * 2 - 1, 1 - pointer.y * 2);
    ray.setFromCamera(ndc, camera);
    return ray.ray.intersectPlane(facing, hit);
  };

  const draw = (now) => {
    const delta = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!still) shared.uTime.value += delta;
    const time = still ? 2.4 : shared.uTime.value;
    const { position, toolsOpen } = journey;

    const from = Math.floor(position);
    const to = Math.min(from + 1, stops.length - 1);
    const mix = position - from;
    for (const key of ["uMask", "uGround", "uInk", "uCopper"]) {
      sample(tint[key].value, from, key).lerp(sample(ahead, to, key), mix);
    }
    edge.color.copy(tint.uMask.value).multiplyScalar(0.42);
    rim.material.color.copy(tint.uMask.value).lerp(tint.uInk.value, 0.45);
    caps.material.color.copy(tint.uCopper.value);

    const x = position * SPACING;
    tint.uHead.value = x + 3.6;
    sway.x += ((pointer.inside ? pointer.x - 0.5 : 0) - sway.x) * 0.06;
    sway.y += ((pointer.inside ? pointer.y - 0.5 : 0) - sway.y) * 0.06;
    // Between stops the camera lifts away from the board, then settles again.
    const lift = Math.sin(mix * Math.PI);
    const reach = distance + lift * 4;
    const pitch = 0.44 + lift * 0.1 + sway.y * 0.06;
    camera.position.set(
      x + sway.x * 1.6,
      1.15 + Math.sin(pitch) * reach,
      1 + Math.cos(pitch) * reach,
    );
    camera.lookAt(x, 1.15, 1);
    camera.rotation.z += lift * 0.035;
    camera.updateMatrixWorld();

    const found = !still && pointer.inside && locate();
    shared.uPointer.value.copy(found || hit.set(0, -99, 0));

    const leaving = stations.some((station) => !isShown(station) && station.show > 0);
    let standing = null;
    stations.forEach((station) => {
      const { i, project, rig, move, name } = station;
      // The old object sinks into the board before the new one is printed.
      if (!isShown(station)) station.show = still ? 0 : Math.max(0, station.show - delta * 2.6);
      else if (project === undefined || !leaving || still) station.show = 1;
      const away = Math.abs(position - i);
      const near = ease(clamp01(1.45 - away * 2.6)) * ease(station.show);
      const goal = near * (rig.height + 2);
      station.level = still ? goal : Math.min(goal, station.level + delta * rig.height * 1.1);
      rig.uniforms.uLevel.value = station.level;
      rig.root.visible = away < 0.6 && station.show > 0;
      const printed = ease(clamp01((0.9 - away) * 2.4)) * ease(station.show);
      name.show(still ? Math.round(printed) : printed);
      if (printed > 0.5) standing = name;
      station.push += ((away < 0.2 ? 1 : 0) - station.push) * 0.08;
      rig.uniforms.uPush.value = station.push;
      if (!rig.root.visible) return;
      const turn = move(time, { toolsOpen, picked })?.turn ?? 0;
      rig.root.rotation.y = turn + sway.x * 0.5 + (still ? 0 : Math.sin(time * 0.5) * 0.05);
    });
    letters.focus(standing);
    if (!still) letters.step(delta);
    tools.group.visible = position < 0.5;
    tools.update(delta, toolsOpen, still);
    renderer.render(scene, camera);
  };

  const loop = (now) => {
    if (disposed) return;
    frame = requestAnimationFrame(loop);
    if (!document.hidden) draw(now);
  };

  const current = (i) => stations.find((station) => station.i === i && isShown(station));

  // Is the pointer over the object at the current stop?
  const overObject = () => {
    const i = Math.round(journey.position);
    if (Math.abs(journey.position - i) > 0.15) return -1;
    const point = locate();
    if (!point) return -1;
    const { rig, reach } = current(i);
    const x = point.x - i * SPACING;
    const inside = Math.abs(x) < reach && point.y > -1.2 && point.y < rig.height;
    return inside ? i : -1;
  };
  // In the overview: which project is under the pointer?
  const pickProject = (over) => {
    if (over !== PROJECTS || journey.swap.to !== null) return -1;
    const x = hit.x - over * SPACING;
    return SHOWCASE.findIndex((mini) => Math.abs(x - mini.x) < SLOT / 2);
  };

  // The letters of a name can be picked up. A finger gets a little room for error.
  const root = document.documentElement;
  const taken = (event) =>
    event.target.closest?.("a, button, input, textarea, dialog, [data-copy]");
  const slopOf = (event) => (event.pointerType === "mouse" ? 0 : 14);
  let dropped = 0;
  const pressed = { x: 0, y: 0 };
  const onDown = (event) => {
    pressed.x = event.clientX;
    pressed.y = event.clientY;
    if (still || event.button || taken(event)) return;
    if (!letters.grab(spotOf(event), slopOf(event))) return;
    root.classList.add("holding-letter");
    event.preventDefault();
  };
  const onUp = () => {
    if (!letters.holding()) return;
    letters.release();
    root.classList.remove("holding-letter");
    dropped = performance.now();
  };
  // Touching a letter must not scroll the page, or it could never be dragged.
  const onTouch = (event) => {
    if (still || taken(event) || event.touches.length !== 1) return;
    if (letters.touching(spotOf(event.touches[0]), 14)) event.preventDefault();
  };

  const onMove = (event) => {
    pointer.x = event.clientX / window.innerWidth;
    pointer.y = event.clientY / window.innerHeight;
    pointer.inside = event.pointerType === "mouse";
    if (letters.holding()) {
      letters.drag(spotOf(event));
      return;
    }
    if (!pointer.inside) return;
    const free = !taken(event);
    const onLetter = free && !still && letters.over(spotOf(event));
    root.classList.toggle("over-letter", onLetter);
    const over = free && !onLetter ? overObject() : -1;
    picked = pickProject(over);
    root.classList.toggle("over-object", over >= 0);
    onChip("hover", over === 0);
  };
  const onLeave = () => {
    pointer.inside = false;
  };
  const onClick = (event) => {
    // Letting go of a letter is not a click on what is behind it.
    if (taken(event) || performance.now() - dropped < 400) return;
    // Nor is a drag across the board that happened to miss the letters.
    if (Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) > 10) return;
    pointer.x = event.clientX / window.innerWidth;
    pointer.y = event.clientY / window.innerHeight;
    const over = overObject();
    const project = pickProject(over);
    if (over === 0) onChip("press");
    else if (project >= 0) visitProject(SHOWCASE[project].id);
    else if (over > 0) current(over).level = 0;
    else onChip("away");
  };

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onDown);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);
  window.addEventListener("touchstart", onTouch, { passive: false });
  document.documentElement.addEventListener("pointerleave", onLeave);
  window.addEventListener("click", onClick);
  frame = requestAnimationFrame(loop);

  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
    window.removeEventListener("touchstart", onTouch);
    root.classList.remove("over-letter", "holding-letter");
    document.documentElement.removeEventListener("pointerleave", onLeave);
    window.removeEventListener("click", onClick);
    document.documentElement.classList.remove("over-object");
    scene.traverse(({ geometry, material }) => {
      geometry?.dispose();
      [material].flat().forEach((m) => {
        m?.map?.dispose();
        m?.uniforms?.uMap?.value.dispose();
        m?.dispose();
      });
    });
    renderer.dispose();
  };
}
