export type ShapeType = 'box' | 'cylinder' | 'torus';

export type GridMode = 'rectangular' | 'angular' | 'equal_length';

export type CrossSectionType = 'circular' | 'rectangular';

export interface BoxDims {
  width: number;
  height: number;
  depth: number;
}

export interface CylinderDims {
  semiMajorAxis: number;
  semiMinorAxis: number;
  height: number;
}

export interface TorusDims {
  ringRadiusX: number;
  ringRadiusZ: number;
  crossSection: CrossSectionType;
  tubeRadiusX: number;
  tubeRadiusY: number;
  crossWidth: number;
  crossHeight: number;
}

export type ShapeDims = BoxDims | CylinderDims | TorusDims;

export interface Shape {
  id: string;
  type: ShapeType;
  dims: ShapeDims;
  position: [number, number, number];
  rotation: [number, number, number];
  color: string;
  name: string;
}

export interface GridConfig {
  mode: GridMode;
  densityX: number;
  densityY: number;
  densityZ: number;
}

export interface Point3D {
  x: number;
  y: number;
  z: number;
}

/* ---------- 2D sampling ---------- */

export type AppMode = '3d' | '2d';

export type Shape2DType = 'rectangle' | 'square' | 'quadrilateral';

export type Hole2DType = 'none' | 'ellipse' | 'crack';

export interface Point2D {
  x: number;
  y: number;
}

export interface Shape2DConfig {
  type: Shape2DType;
  center: Point2D;
  rect: { width: number; height: number };
  square: { side: number };
  quad: { vertices: [Point2D, Point2D, Point2D, Point2D] };
  /** divisions of the top/bottom edges (rectangle) */
  divisionsX: number;
  /** divisions of the left/right edges (rectangle) */
  divisionsY: number;
  /** divisions per edge (square / quadrilateral) */
  divisionsEdge: number;
}

export interface Hole2DConfig {
  type: Hole2DType;
  center: Point2D;
  /** ellipse semi-major axis */
  a: number;
  /** ellipse semi-minor axis (a crack is the degenerate case where this is 0) */
  b: number;
  /** crack half length */
  halfLength: number;
  rotationDeg: number;
  /** whether collocation points are placed on the hole/crack boundary */
  placePoints: boolean;
  count: number;
}

/** linear: 2 nodes per element; quadratic: 3 nodes per element */
export type ElementOrder2D = 'linear' | 'quadratic';

export interface Config2D {
  shape: Shape2DConfig;
  hole: Hole2DConfig;
  /** inward perturbation of the duplicated corner points along each edge; 0 = no perturbation */
  cornerEpsilon: number;
  elementOrder: ElementOrder2D;
}
