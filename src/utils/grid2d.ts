import type { Config2D, Shape2DConfig, Hole2DConfig, Point2D } from '../types';

const round9 = (v: number) => Number(v.toFixed(9));

/**
 * Vertices in the boundary traversal order used by input_xn:
 * bottom-left → top-left → top-right → bottom-right
 * (left edge upward, top edge rightward, right edge downward, bottom edge leftward).
 * For quadrilaterals the user-given vertex order is used directly.
 */
export function getShape2DVertices(shape: Shape2DConfig): Point2D[] {
  switch (shape.type) {
    case 'rectangle': {
      const { x: cx, y: cy } = shape.center;
      const hw = shape.rect.width / 2;
      const hh = shape.rect.height / 2;
      return [
        { x: cx - hw, y: cy - hh },
        { x: cx - hw, y: cy + hh },
        { x: cx + hw, y: cy + hh },
        { x: cx + hw, y: cy - hh },
      ];
    }
    case 'square': {
      const { x: cx, y: cy } = shape.center;
      const h = shape.square.side / 2;
      return [
        { x: cx - h, y: cy - h },
        { x: cx - h, y: cy + h },
        { x: cx + h, y: cy + h },
        { x: cx + h, y: cy - h },
      ];
    }
    case 'quadrilateral':
      return shape.quad.vertices.map((v) => ({ ...v }));
  }
}

function edgeDivisions(shape: Shape2DConfig): [number, number, number, number] {
  // edge order: v0→v1 (left), v1→v2 (top), v2→v3 (right), v3→v0 (bottom)
  if (shape.type === 'rectangle') {
    const nx = Math.max(1, Math.floor(shape.divisionsX));
    const ny = Math.max(1, Math.floor(shape.divisionsY));
    return [ny, nx, ny, nx];
  }
  const n = Math.max(1, Math.floor(shape.divisionsEdge));
  return [n, n, n, n];
}

/**
 * Boundary points, edge by edge. Every edge contributes both of its end
 * points, so each corner (edge junction) receives two coincident points —
 * one belonging to each adjacent edge. When epsilon > 0 those two points
 * are pulled inward along their own edge so nothing sits exactly on the
 * junction (corner-force avoidance).
 */
export function computeBoundary2DPoints(shape: Shape2DConfig, epsilon: number): Point2D[] {
  const verts = getShape2DVertices(shape);
  const divs = edgeDivisions(shape);
  const pts: Point2D[] = [];
  for (let e = 0; e < 4; e++) {
    const a = verts[e];
    const b = verts[(e + 1) % 4];
    const n = divs[e];
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const ux = (b.x - a.x) / len;
    const uy = (b.y - a.y) / len;
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      let px = a.x + (b.x - a.x) * t;
      let py = a.y + (b.y - a.y) * t;
      if (epsilon > 0) {
        if (k === 0) {
          px += ux * epsilon;
          py += uy * epsilon;
        } else if (k === n) {
          px -= ux * epsilon;
          py -= uy * epsilon;
        }
      }
      pts.push({ x: round9(px), y: round9(py) });
    }
  }
  return pts;
}

function ellipsePoints(hole: Hole2DConfig, n: number): Point2D[] {
  // a crack is the degenerate ellipse whose minor semi-axis is 0
  const a = hole.type === 'crack' ? hole.halfLength : hole.a;
  const b = hole.type === 'crack' ? 0 : hole.b;
  const phi = (hole.rotationDeg * Math.PI) / 180;
  const cosP = Math.cos(phi);
  const sinP = Math.sin(phi);
  const pts: Point2D[] = [];
  for (let k = 0; k < n; k++) {
    const th = (2 * Math.PI * k) / n;
    const lx = a * Math.cos(th);
    const ly = b * Math.sin(th);
    pts.push({
      x: round9(hole.center.x + lx * cosP - ly * sinP),
      y: round9(hole.center.y + lx * sinP + ly * cosP),
    });
  }
  return pts;
}

/**
 * Collocation points on the hole/crack, at uniform parametric angle.
 * Empty when there is no hole or the user chose not to place points on it
 * (special fundamental solutions need no points on the hole boundary).
 * For a crack the parametrization traces the segment twice, giving a pair
 * of coincident points for the two crack faces.
 */
export function computeHole2DPoints(hole: Hole2DConfig): Point2D[] {
  if (hole.type === 'none' || !hole.placePoints) return [];
  return ellipsePoints(hole, Math.max(1, Math.floor(hole.count)));
}

/** Dense outline of the hole/crack for visualization only. */
export function holeOutline2D(hole: Hole2DConfig, samples = 128): Point2D[] {
  if (hole.type === 'none') return [];
  if (hole.type === 'crack') {
    const phi = (hole.rotationDeg * Math.PI) / 180;
    const dx = hole.halfLength * Math.cos(phi);
    const dy = hole.halfLength * Math.sin(phi);
    return [
      { x: hole.center.x - dx, y: hole.center.y - dy },
      { x: hole.center.x + dx, y: hole.center.y + dy },
    ];
  }
  return ellipsePoints(hole, samples);
}

export function compute2DPoints(config: Config2D): { boundary: Point2D[]; hole: Point2D[] } {
  return {
    boundary: computeBoundary2DPoints(config.shape, config.cornerEpsilon),
    hole: computeHole2DPoints(config.hole),
  };
}

export interface Elements2DResult {
  /** 1-based node indices per element, boundary elements first */
  elements: number[][];
  boundaryElementCount: number;
  holeElementCount: number;
  warnings: string[];
}

/**
 * Element connectivity (input_node). Node 1 is the bottom-left node of the
 * geometry (the first boundary point). Within each edge the elements chain
 * head-to-tail; edges are NOT connected across corners because each corner
 * carries two separate nodes. Hole nodes continue the numbering after the
 * last boundary node, run counterclockwise from the point on the +x side,
 * and the last hole element closes the loop back onto the first hole node.
 * Linear elements use 2 nodes, quadratic elements 3 nodes (mid-side node).
 */
export function computeElements2D(config: Config2D): Elements2DResult {
  const divs = edgeDivisions(config.shape);
  const quadratic = config.elementOrder === 'quadratic';
  const step = quadratic ? 2 : 1;
  const warnings: string[] = [];
  const elements: number[][] = [];

  let node = 1;
  for (let e = 0; e < 4; e++) {
    const n = divs[e];
    if (quadratic && n % 2 !== 0) {
      warnings.push(`第 ${e + 1} 邊分割數為 ${n}（${n + 1} 個 nodes）：二次元素每邊需要奇數個 nodes（偶數分割），最後一個 node 未納入任何 element。`);
    }
    const last = node + n;
    for (let s = node; s + step <= last; s += step) {
      elements.push(quadratic ? [s, s + 1, s + 2] : [s, s + 1]);
    }
    node = last + 1;
  }
  const boundaryElementCount = elements.length;

  const m = computeHole2DPoints(config.hole).length;
  if (m >= 2) {
    if (quadratic && m % 2 !== 0) {
      warnings.push(`孔洞布點數為 ${m}：二次元素的封閉孔洞需要偶數個 nodes，最後一個 element 無法正確閉合。`);
    }
    const start = node;
    const idx = (k: number) => start + (k % m);
    const count = quadratic ? Math.floor(m / 2) : m;
    for (let i = 0; i < count; i++) {
      const s = i * step;
      elements.push(
        quadratic ? [idx(s), idx(s + 1), idx(s + 2)] : [idx(s), idx(s + 1)],
      );
    }
  }

  return {
    elements,
    boundaryElementCount,
    holeElementCount: elements.length - boundaryElementCount,
    warnings,
  };
}

/** input_node output format: one element per line, tab-separated node indices. */
export function toNodeFormat(elements: number[][]): string {
  return elements.map((el) => el.join('\t')).join('\n');
}

/** Plain decimal string (no exponent notation), matching the input_xn style. */
export function formatNum2D(v: number): string {
  const r = round9(v);
  if (r === 0) return '0';
  const s = String(r);
  if (!s.includes('e') && !s.includes('E')) return s;
  return r.toFixed(9).replace(/0+$/, '').replace(/\.$/, '');
}

/** input_xn output format: one point per line, tab-separated x and y. */
export function toXnFormat(points: Point2D[]): string {
  return points.map((p) => `${formatNum2D(p.x)}\t${formatNum2D(p.y)}`).join('\n');
}

export const DEFAULT_CONFIG_2D: Config2D = {
  shape: {
    type: 'rectangle',
    center: { x: 0, y: 0 },
    rect: { width: 0.5, height: 0.5 },
    square: { side: 0.5 },
    quad: {
      vertices: [
        { x: -0.25, y: -0.25 },
        { x: -0.25, y: 0.25 },
        { x: 0.25, y: 0.25 },
        { x: 0.25, y: -0.25 },
      ],
    },
    divisionsX: 40,
    divisionsY: 40,
    divisionsEdge: 40,
  },
  hole: {
    type: 'none',
    center: { x: 0, y: 0 },
    a: 0.075,
    b: 0.05,
    halfLength: 0.1,
    rotationDeg: 0,
    placePoints: true,
    count: 120,
  },
  cornerEpsilon: 0,
  elementOrder: 'quadratic',
};
