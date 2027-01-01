import * as THREE from "three";
import { ROOM_A_BENCH } from "../galleryLayout";

// Coordinates in metres relative to the Blender backing. Each change of
// slope is a separate face so that the mitres and polished lips stay crisp.
const profile = [
  [.004, -.025], [.004, .060], [.003, .065], [0, .069],
  [-.019, .069], [-.024, .066], [-.027, .060], [-.027, .041],
  [-.037, .041], [-.037, .038],
];

export function silverFrame(backing: THREE.BufferGeometry) {
  backing.computeBoundingBox();
  const { x, y } = backing.boundingBox!.max;
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const vertices: number[] = [], uv: number[] = [], indices: number[] = [];
  for (let side = 0; side < 4; side++) {
    const start = corners[side], end = corners[(side + 1) % 4];
    for (let k = 1; k < profile.length; k++) {
      const i = vertices.length / 3;
      for (const [margin, depth] of [profile[k - 1], profile[k]]) {
        for (const [dx, dy] of [start, end]) {
          vertices.push(dx * (x + margin), dy * (y + margin), depth);
          uv.push(side % 2 === 0 ? dx * (x + margin) : dy * (y + margin), k);
        }
      }
      indices.push(i, i + 1, i + 2, i + 2, i + 1, i + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

// Rounded horizontal sections form the seat roll, tucked seam and crown.
// The dimensions remain within the footprint used by the player controller.
export function upholsteredSeat() {
  const { width, depth } = ROOM_A_BENCH;
  const rows = [
    [-.145, .067], [-.143, .036], [-.133, .017], [-.117, .006],
    [-.095, .002], [-.045, 0], [.023, .001], [.032, .002],
    [.036, .0045], [.039, .005], [.043, .002], [.052, 0],
    [.079, .001], [.104, .006], [.121, .016], [.134, .032],
    [.141, .057], [.146, .097], [.151, .17], [.157, .29], [.16, .39],
  ];
  const vertices: number[] = [], indices: number[] = [];
  const steps = 10, stride = 4 * (steps + 1);
  for (const [height, inset] of rows) {
    const w = width / 2 - inset, d = depth / 2 - inset;
    const radius = Math.max(.018, .071 - inset * .68);
    for (let corner = 0; corner < 4; corner++) {
      const cx = (corner === 0 || corner === 3 ? 1 : -1) * (w - radius);
      const cz = (corner < 2 ? 1 : -1) * (d - radius);
      for (let step = 0; step <= steps; step++) {
        const a = (corner + step / steps) * Math.PI / 2;
        vertices.push(cx + radius * Math.cos(a), height, cz + radius * Math.sin(a));
      }
    }
  }
  const last = stride * (rows.length - 1);
  for (let row = 0; row < last; row += stride) {
    for (let j = 0; j < stride; j++) {
      const a = row + j, b = row + (j + 1) % stride;
      indices.push(a, a + stride, b, b, a + stride, b + stride);
    }
  }
  for (let j = 1; j < stride - 1; j++) {
    indices.push(0, j, j + 1, last, last + j + 1, last + j);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

