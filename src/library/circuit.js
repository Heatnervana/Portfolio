// Circuit-board traces shared by the section backdrops, project art and portrait.

export function seededRandom(seed) {
  let state = seed * 2654435761;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Each trace walks in straight lines and 45 degree turns, the way boards are routed.
export function createTraces({ seed, width, height, count, step }) {
  const random = seededRandom(seed);
  const traces = [];

  for (let i = 0; i < count; i += 1) {
    let x = Math.round((random() * width) / step) * step;
    let y = Math.round((random() * height) / step) * step;
    let heading = Math.floor(random() * 4) * 2;
    const points = [[x, y]];
    const turns = 3 + Math.floor(random() * 4);

    for (let j = 0; j < turns; j += 1) {
      const diagonal = heading % 2 === 1;
      const length = step * (diagonal ? 1 : 2 + Math.floor(random() * 5));
      const angle = (heading * Math.PI) / 4;
      x += Math.round(Math.cos(angle)) * length;
      y += Math.round(Math.sin(angle)) * length;
      points.push([x, y]);
      heading = (heading + (random() > 0.5 ? 1 : 7)) % 8;
    }
    traces.push(points);
  }
  return traces;
}

export const toPath = (points) =>
  points.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("");
