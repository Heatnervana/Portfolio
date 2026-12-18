import { Body, Box, PointToPointConstraint, Vec3, World } from "cannon-es";
import {
  ExtrudeGeometry,
  Group,
  Mesh,
  Plane,
  Raycaster,
  ShaderMaterial,
  ShapePath,
  Vector3,
} from "three";
import outlines from "./glyphs.json";

// The name of each stop stands on the board as loose block letters. They can be
// picked up, thrown and knocked over, and they go back when you leave the stop.
// Everything here is measured from the middle of the name: x runs along it,
// y is up and z comes towards the viewer.

const CAP = 0.92; // the tallest a capital may stand
const WIDTH = 11.2; // the widest a whole name may be
const TRACKING = 0.05; // space between letters, in ems
const WORD_GAP = 0.34; // space between the regular word and the bold one, in ems
const DEPTH = 0.42; // how thick a letter is, compared with its height
const LIGHT = new Vector3(-0.45, 0.8, 0.55).normalize();

const CAP_RATIO = outlines.bold.capHeight / outlines.bold.unitsPerEm;
const [MOVE, LINE, QUAD, CUBIC] = [0, 1, 2, 3];

// One capital as a flat outline, one em tall.
function outlineOf({ unitsPerEm, glyphs }, char) {
  const glyph = glyphs[char];
  if (!glyph) return null;
  const path = new ShapePath();
  const { path: d } = glyph;
  const at = (i) => d[i] / unitsPerEm;
  for (let i = 0; i < d.length; ) {
    const type = d[i];
    if (type === MOVE) path.moveTo(at(i + 1), at(i + 2));
    else if (type === LINE) path.lineTo(at(i + 1), at(i + 2));
    else if (type === QUAD) path.quadraticCurveTo(at(i + 1), at(i + 2), at(i + 3), at(i + 4));
    else if (type === CUBIC) {
      path.bezierCurveTo(at(i + 1), at(i + 2), at(i + 3), at(i + 4), at(i + 5), at(i + 6));
    }
    i += [3, 3, 5, 7, 1][type];
  }
  return { shapes: path.toShapes(), advance: glyph.advance / unitsPerEm };
}

// Where each letter of a name goes, in ems, before the name is sized to fit.
function setOut(words) {
  const placed = [];
  let x = 0;
  words.forEach((word, n) => {
    const font = outlines[n === words.length - 1 ? "bold" : "regular"];
    if (n) x += WORD_GAP;
    for (const char of word.toUpperCase()) {
      const outline = outlineOf(font, char);
      if (outline) {
        placed.push({ shapes: outline.shapes, x });
        x += outline.advance + TRACKING;
      } else {
        x += font.space / font.unitsPerEm;
      }
    }
  });
  return { placed, width: x - TRACKING };
}

const letterMaterial = (tint, uLevel) =>
  new ShaderMaterial({
    uniforms: { uInk: tint.uInk, uMask: tint.uMask, uCopper: tint.uCopper, uLevel },
    vertexShader: /* glsl */ `
      varying float vFace, vY, vLight;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vec3 n = normalize(mat3(modelMatrix) * normal);
        vLight = dot(n, vec3(${LIGHT.toArray().map((v) => v.toFixed(3)).join(",")}));
        vFace = step(0.9, abs(normal.z));
        vY = world.y;
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uInk, uMask, uCopper;
      uniform float uLevel;
      varying float vFace, vY, vLight;
      void main() {
        // Like everything else on the board, the letters are printed from the bottom up.
        if (vY > uLevel) discard;
        float lit = smoothstep(-0.6, 0.9, vLight);
        vec3 side = mix(uMask * 0.5, uInk, 0.28) * (0.7 + 0.3 * lit);
        vec3 color = mix(side, uInk * (0.9 + 0.1 * lit), vFace);
        color = mix(color, uCopper, smoothstep(0.1, 0.0, uLevel - vY));
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }`,
  });

export function createLetters({ tint, camera, front, back }) {
  const world = new World({ gravity: new Vec3(0, -30, 0) });
  world.allowSleep = true;
  world.defaultContactMaterial.friction = 0.45;
  world.defaultContactMaterial.restitution = 0.05;

  const board = new Body({ type: Body.STATIC });
  world.addBody(board);
  const hand = new Body({ type: Body.KINEMATIC, collisionFilterGroup: 0 });
  world.addBody(hand);

  const ray = new Raycaster();
  const plane = new Plane();
  const point = new Vector3();
  const names = [];
  let active = null;
  let hold = null;
  let scale = 1;
  let stage = 7.4;

  // The board under the active name. Past its front edge the letters fall off.
  const layBoard = () => {
    if (!active) return;
    const near = (front - active.group.position.z) / scale;
    const far = (back - active.group.position.z) / scale;
    board.shapes.length = 0;
    board.shapeOffsets.length = 0;
    board.shapeOrientations.length = 0;
    board.addShape(
      new Box(new Vec3(40, 1, (near - far) / 2)),
      new Vec3(0, -1, (near + far) / 2),
    );
    // The object standing behind the name is solid too.
    const { reach, height, z } = active.object;
    const depth = (z - active.group.position.z) / scale;
    board.addShape(
      new Box(new Vec3((reach * 0.85) / scale, height / scale / 2, 1.3 / scale)),
      new Vec3(0, height / scale / 2, depth),
    );
    // Unseen walls at the sides and the back keep a thrown letter in view.
    const wall = stage / scale;
    for (const side of [-1, 1]) {
      board.addShape(new Box(new Vec3(1, 20, 20)), new Vec3(side * (wall + 1), 19, 0));
    }
    board.addShape(new Box(new Vec3(40, 20, 1)), new Vec3(0, 19, depth - 2.8 / scale));
    board.updateBoundingRadius();
    board.aabbNeedsUpdate = true;
  };

  const settle = ({ body, mesh, home }) => {
    body.position.copy(home);
    body.quaternion.set(0, 0, 0, 1);
    body.velocity.setZero();
    body.angularVelocity.setZero();
    body.sleep();
    mesh.position.copy(home);
    mesh.quaternion.set(0, 0, 0, 1);
  };

  const release = () => {
    if (!hold) return;
    world.removeConstraint(hold.joint);
    const { velocity } = hold.letter.body;
    const speed = velocity.length();
    if (speed > 14) velocity.scale(14 / speed, velocity);
    hold = null;
  };

  // Only the name at the current stop is solid. The rest wait, tidy.
  const focus = (name) => {
    if (name === active) return;
    release();
    active?.letters.forEach((letter) => {
      world.removeBody(letter.body);
      settle(letter);
    });
    active = name;
    layBoard();
    active?.letters.forEach(({ body }) => world.addBody(body));
  };

  const toLocal = (v) => v.sub(active.group.position).divideScalar(scale);

  // The letter under a ray. On a touch screen a near miss counts, as the letters are small.
  const pick = (origin, slop = 0) => {
    if (!active) return null;
    ray.setFromCamera(origin, camera);
    const [hit] = ray.intersectObjects(active.meshes, false);
    if (hit) return { letter: hit.object.userData.letter, at: hit.point };
    let best = null;
    let nearest = slop;
    for (const letter of active.letters) {
      letter.mesh.getWorldPosition(point).project(camera);
      const away = Math.hypot(
        ((point.x - origin.x) * window.innerWidth) / 2,
        ((point.y - origin.y) * window.innerHeight) / 2,
      );
      if (away < nearest) {
        nearest = away;
        best = letter;
      }
    }
    return best && { letter: best, at: best.mesh.getWorldPosition(new Vector3()) };
  };

  return {
    // words: the regular words first, the bold one last.
    add(words, { x, z, object }) {
      const { placed, width } = setOut(words);
      const em = Math.min(CAP / CAP_RATIO, WIDTH / width);
      const uLevel = { value: 0 };
      const material = letterMaterial(tint, uLevel);
      const group = new Group();
      group.position.set(x, 0, z);
      const letters = placed.map(({ shapes, x: start }) => {
        const geometry = new ExtrudeGeometry(shapes, {
          depth: Math.max(0.26, em * CAP_RATIO * DEPTH),
          bevelEnabled: false,
          curveSegments: 6,
        });
        geometry.scale(em, em, 1);
        geometry.computeBoundingBox();
        const centre = geometry.boundingBox.getCenter(new Vector3());
        const half = geometry.boundingBox.getSize(new Vector3()).multiplyScalar(0.5);
        geometry.translate(-centre.x, -centre.y, -centre.z);
        const mesh = new Mesh(geometry, material);
        const home = new Vec3((start - width / 2) * em + centre.x, half.y, 0);
        const body = new Body({
          mass: Math.max(0.2, half.x * half.y * half.z * 8),
          shape: new Box(new Vec3(half.x, half.y, half.z)),
          linearDamping: 0.12,
          angularDamping: 0.3,
          allowSleep: true,
          sleepSpeedLimit: 0.25,
          sleepTimeLimit: 0.4,
        });
        const letter = { mesh, body, home };
        mesh.userData.letter = letter;
        settle(letter);
        group.add(mesh);
        return letter;
      });
      const name = {
        group,
        letters,
        object,
        meshes: letters.map(({ mesh }) => mesh),
        height: CAP + 0.5,
        // 0 hides the name, 1 shows all of it.
        show(amount) {
          group.visible = amount > 0;
          uLevel.value = amount >= 1 ? 99 : amount * name.height * scale;
        },
      };
      names.push(name);
      return name;
    },

    focus,

    // scale: how large the names are drawn. width: how far to each side a letter may go.
    setScale(next, width) {
      scale = next;
      stage = width;
      names.forEach(({ group }) => group.scale.setScalar(scale));
      layBoard();
    },

    over: (origin) => Boolean(pick(origin)),
    holding: () => Boolean(hold),
    touching: (origin, slop) => Boolean(pick(origin, slop)),

    grab(origin, slop) {
      const found = pick(origin, slop);
      if (!found) return false;
      const { letter, at } = found;
      // The letter then follows the pointer across a sheet that faces the camera.
      plane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(point), at);
      const spot = toLocal(at.clone());
      hand.position.set(spot.x, spot.y, spot.z);
      letter.body.wakeUp();
      const pivot = letter.body.pointToLocalFrame(hand.position);
      const joint = new PointToPointConstraint(letter.body, pivot, hand, new Vec3(), 400 * letter.body.mass);
      world.addConstraint(joint);
      hold = { letter, joint };
      return true;
    },

    drag(origin) {
      if (!hold) return;
      ray.setFromCamera(origin, camera);
      if (!ray.ray.intersectPlane(plane, point)) return;
      const spot = toLocal(point);
      hand.position.set(spot.x, Math.min(8, Math.max(0.15, spot.y)), spot.z);
      hold.letter.body.wakeUp();
    },

    release,

    step(delta) {
      if (!active) return;
      const moving = hold || active.letters.some(({ body }) => body.sleepState !== Body.SLEEPING);
      if (!moving) return;
      world.step(1 / 60, delta, 3);
      for (const letter of active.letters) {
        const { body, mesh, home } = letter;
        // A letter that fell off the board drops back in above its place.
        if (body.position.y < -9) {
          if (hold?.letter === letter) release();
          settle(letter);
          body.position.y = home.y + 4;
          body.wakeUp();
        }
        mesh.position.copy(body.position);
        mesh.quaternion.copy(body.quaternion);
      }
    },
  };
}
