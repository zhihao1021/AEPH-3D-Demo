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
