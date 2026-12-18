import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  EdgesGeometry,
  Euler,
  Group,
  LineSegments,
  Matrix4,
  Mesh,
  PlaneGeometry,
  Points,
  Quaternion,
  ShaderMaterial,
  SRGBColorSpace,
  Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Every object is printed from the board up: solid faces, a drawn outline and a
// stipple of dots that does the shading. uLevel is the height printed so far.

export const TONES = { mask: 0, ink: 1, copper: 2, dark: 3 };

const LIGHT = new Vector3(-0.45, 0.8, 0.55).normalize();

const palette = /* glsl */ `
  uniform vec3 uMask, uInk, uCopper, uDark;
  vec3 toneColor(float tone) {
    if (tone < 0.5) return uMask;
    if (tone < 1.5) return uInk;
    if (tone < 2.5) return uCopper;
    return uDark;
  }`;

const solidMaterial = (uniforms) =>
  new ShaderMaterial({
    uniforms,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
    vertexShader: /* glsl */ `
      attribute float aTone;
      varying float vTone, vY, vLight;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vec3 n = normalize(mat3(modelMatrix) * normal);
        vLight = dot(n, vec3(${LIGHT.toArray().map((v) => v.toFixed(3)).join(",")}));
        vTone = aTone;
        vY = world.y;
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: /* glsl */ `
      ${palette}
      uniform float uLevel;
      varying float vTone, vY, vLight;
      void main() {
        if (vY > uLevel) discard;
        vec3 color = toneColor(floor(vTone + 0.5));
        color *= 0.7 + 0.3 * smoothstep(-0.6, 0.9, vLight);
        // A bright line where the next layer is going down.
        color = mix(color, uCopper, smoothstep(0.16, 0.0, uLevel - vY));
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }`,
  });

const lineMaterial = (uniforms) =>
  new ShaderMaterial({
    uniforms,
    transparent: true,
    vertexShader: /* glsl */ `
      varying float vY;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vY = world.y;
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uInk;
      uniform float uLevel;
      varying float vY;
      void main() {
        if (vY > uLevel) discard;
        gl_FragColor = vec4(uInk, 0.75);
        #include <colorspace_fragment>
      }`,
  });

const dotMaterial = (uniforms) =>
  new ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      ${palette}
      attribute vec4 aStart;
      attribute float aTone;
      uniform float uLevel, uSize, uPush;
      uniform vec3 uPointer;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vec4 goal = modelMatrix * vec4(position, 1.0);
        vec3 n = normalize(mat3(modelMatrix) * normal);
        float k = clamp((uLevel - goal.y + 1.6 - aStart.w) / 1.6, 0.0, 1.0);
        k = k * k * (3.0 - 2.0 * k);
        vec3 origin = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        vec3 begin = vec3(origin.x + aStart.x, 0.03, origin.z + aStart.z);
        vec3 world = mix(begin, goal.xyz, k);
        world.y += sin(k * 3.14159) * aStart.y;
        float near = smoothstep(1.5, 0.0, distance(world.xy, uPointer.xy)) * uPush;
        world += (n * 0.5 + vec3(0.0, 0.18, 0.0)) * near * (0.3 + aStart.w);
        vec4 view = viewMatrix * vec4(world, 1.0);
        gl_Position = projectionMatrix * view;
        gl_PointSize = uSize * (0.75 + aStart.w * 0.5) / -view.z;
        float tone = floor(aTone + 0.5);
        vColor = tone == 1.0 ? uMask : uInk;
        vAlpha = smoothstep(0.0, 0.25, k);
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        if (vAlpha < 0.02) discard;
        gl_FragColor = vec4(vColor, vAlpha);
        #include <colorspace_fragment>
      }`,
  });

export const decalMaterial = (uniforms, texture, tone = "ink") =>
  new ShaderMaterial({
    uniforms: {
      ...uniforms,
      uMap: { value: texture },
      uTone: { value: TONES[tone] },
    },
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying float vY;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vUv = uv;
        vY = world.y;
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: /* glsl */ `
      ${palette}
      uniform sampler2D uMap;
      uniform float uLevel, uTone;
      varying vec2 vUv;
      varying float vY;
      void main() {
        if (vY > uLevel) discard;
        gl_FragColor = vec4(toneColor(uTone), texture2D(uMap, vUv).a);
        #include <colorspace_fragment>
      }`,
  });

export function drawTexture(width, height, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d"), width, height);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

// One family in three weights: signs, and the two halves of a stop's name.
export const SANS = '800 100px "Archivo Variable", sans-serif';
const REGULAR = '400 100px "Archivo Variable", sans-serif';
const BOLD = '700 100px "Archivo Variable", sans-serif';
const sized = (font, size) => font.replace("100px", `${size}px`);

// One line of text, as large as fits.
export const textTexture = (text, { width = 512, height = 128, font = SANS } = {}) =>
  drawTexture(width, height, (ctx) => {
    let size = height * 0.78;
    ctx.font = sized(font, size);
    size *= Math.min(1, (width * 0.94) / ctx.measureText(text).width);
    ctx.font = sized(font, size);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fff";
    ctx.fillText(text, width / 2, height * 0.54);
  });

// The name of a stop: a regular word and a bold one on the same line.
export const printTexture = ([regular, bold]) =>
  drawTexture(2048, 420, (ctx, width, height) => {
    const measure = (size) => {
      ctx.letterSpacing = `${size * -0.025}px`;
      ctx.font = sized(REGULAR, size);
      const a = ctx.measureText(regular).width;
      ctx.font = sized(BOLD, size);
      return [a, ctx.measureText(bold).width, size * 0.22];
    };
    const unit = measure(100).reduce((sum, v) => sum + v, 0);
    const size = Math.min(height * 0.72, (width * 0.9 * 100) / unit);
    const [a, b, gap] = measure(size);
    const x = (width - a - b - gap) / 2;
    const y = height * 0.74;
    ctx.fillStyle = "#fff";
    ctx.letterSpacing = `${size * -0.025}px`;
    ctx.font = sized(REGULAR, size);
    ctx.fillText(regular, x, y);
    ctx.font = sized(BOLD, size);
    ctx.fillText(bold, x + a + gap, y);
  });

// Signs and dark parts stay clean so what is written on them can be read.
const DOTS_ON = [1, 0, 0.3, 0.16];

function stipple(geometry, count, random, darkInk) {
  const position = geometry.attributes.position.array;
  const normal = geometry.attributes.normal.array;
  const tone = geometry.attributes.aTone.array;
  const triangles = position.length / 9;
  const totals = new Float32Array(triangles);
  const a = new Vector3();
  const b = new Vector3();
  const c = new Vector3();
  const n = new Vector3();
  let sum = 0;
  for (let i = 0; i < triangles; i += 1) {
    a.fromArray(position, i * 9);
    b.fromArray(position, i * 9 + 3).sub(a);
    c.fromArray(position, i * 9 + 6).sub(a);
    n.fromArray(normal, i * 9);
    const light = n.dot(LIGHT) * 0.5 + 0.5;
    const shade = darkInk ? (1 - light) ** 1.3 : light ** 2.2;
    sum += b.cross(c).length() * (0.05 + shade) * DOTS_ON[tone[i * 3]];
    totals[i] = sum;
  }

  const points = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const starts = new Float32Array(count * 4);
  const tones = new Float32Array(count);
  for (let i = 0; i < count; i += 1) {
    const pick = random() * sum;
    let low = 0;
    let high = triangles - 1;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (totals[mid] < pick) low = mid + 1;
      else high = mid;
    }
    let u = random();
    let v = random();
    if (u + v > 1) {
      u = 1 - u;
      v = 1 - v;
    }
    a.fromArray(position, low * 9);
    b.fromArray(position, low * 9 + 3).sub(a).multiplyScalar(u);
    c.fromArray(position, low * 9 + 6).sub(a).multiplyScalar(v);
    n.fromArray(normal, low * 9);
    a.add(b).add(c).addScaledVector(n, 0.012).toArray(points, i * 3);
    n.toArray(normals, i * 3);
    starts.set(
      [(random() - 0.5) * 9, random() * 1.4, (random() - 0.5) * 6, random()],
      i * 4,
    );
    tones[i] = tone[low * 3];
  }
  const dots = new BufferGeometry();
  dots.setAttribute("position", new BufferAttribute(points, 3));
  dots.setAttribute("normal", new BufferAttribute(normals, 3));
  dots.setAttribute("aStart", new BufferAttribute(starts, 4));
  dots.setAttribute("aTone", new BufferAttribute(tones, 1));
  return dots;
}

const matrixOf = ({ at = [0, 0, 0], turn = [0, 0, 0] }) =>
  new Matrix4().compose(
    new Vector3(...at),
    new Quaternion().setFromEuler(new Euler(...turn)),
    new Vector3(1, 1, 1),
  );

// A rig is one object made of named, separately moving pieces.
export function createRig({ stop, shared, random, height, dots }) {
  const uniforms = {
    uMask: { value: new Color(stop.mask) },
    uInk: { value: new Color(stop.ink) },
    uCopper: { value: new Color(stop.copper) },
    uDark: { value: new Color("#0e1116") },
    uLevel: { value: 0 },
    uPush: { value: 0 },
    ...shared,
  };
  const root = new Group();
  const pieces = new Map();
  const solid = solidMaterial(uniforms);
  const line = lineMaterial(uniforms);
  const dot = dotMaterial(uniforms);

  // The tools a builder uses. prefix and parent let a whole object sit inside another one.
  const tools = (prefix, parent) => {
    const piece = (name, at = [0, 0, 0], turn = [0, 0, 0]) => {
      const key = prefix + name;
      if (!pieces.has(key)) {
        const group = new Group();
        group.position.set(...at);
        group.rotation.set(...turn);
        parent.add(group);
        pieces.set(key, { group, solids: [], edges: [] });
      }
      return pieces.get(key);
    };
    return {
      piece: (...args) => piece(...args).group,
      inside(name, at, scale) {
        const group = new Group();
        group.position.set(...at);
        group.scale.setScalar(scale);
        parent.add(group);
        return { ...tools(`${prefix}${name}/`, group), group };
      },
      add(name, geometry, { tone = "mask", outline = true, ...place } = {}) {
        const matrix = matrixOf(place);
        const flat = (geometry.index ? geometry.toNonIndexed() : geometry.clone())
          .applyMatrix4(matrix);
        flat.deleteAttribute("uv");
        const count = flat.attributes.position.count;
        flat.setAttribute(
          "aTone",
          new BufferAttribute(new Float32Array(count).fill(TONES[tone]), 1),
        );
        piece(name).solids.push(flat);
        if (outline) {
          piece(name).edges.push(
            new EdgesGeometry(geometry, 28).applyMatrix4(matrix),
          );
        }
      },
      decal(name, texture, width, height_, { tone, ...place } = {}) {
        const mesh = new Mesh(
          new PlaneGeometry(width, height_),
          decalMaterial(uniforms, texture, tone),
        );
        mesh.applyMatrix4(matrixOf(place));
        mesh.renderOrder = 2;
        piece(name).group.add(mesh);
        return mesh;
      },
    };
  };

  return {
    root,
    uniforms,
    height,
    ...tools("", root),
    build() {
      const parts = [...pieces.values()].filter(({ solids }) => solids.length);
      const merged = parts.map(({ solids }) => mergeGeometries(solids));
      const weight = merged.map((g) => {
        g.computeBoundingBox();
        const { x, y, z } = g.boundingBox.getSize(new Vector3());
        return x * y + y * z + x * z;
      });
      const total = weight.reduce((sum, v) => sum + v, 0);
      const darkInk = stop.ink !== "#ffffff";
      parts.forEach(({ group, edges }, i) => {
        const count = Math.round((dots * weight[i]) / total);
        const cloud = new Points(
          stipple(merged[i], count, random, darkInk),
          dot,
        );
        cloud.renderOrder = 1;
        group.add(new Mesh(merged[i], solid), cloud);
        if (edges.length) {
          group.add(new LineSegments(mergeGeometries(edges), line));
        }
      });
      root.traverse((child) => {
        child.frustumCulled = false;
      });
      return root;
    },
  };
}
