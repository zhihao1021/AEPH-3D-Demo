import type { Shape, GridConfig, Point3D, BoxDims, CylinderDims, TorusDims } from '../types';

function getBoundingBox(shape: Shape): { min: [number, number, number]; max: [number, number, number] } {
  const [px, py, pz] = shape.position;
  switch (shape.type) {
    case 'box': {
      const { width, height, depth } = shape.dims as BoxDims;
      return {
        min: [px - width / 2, py - height / 2, pz - depth / 2],
        max: [px + width / 2, py + height / 2, pz + depth / 2],
      };
    }
    case 'cylinder': {
      const { semiMajorAxis, semiMinorAxis, height } = shape.dims as CylinderDims;
      const r = Math.max(semiMajorAxis, semiMinorAxis);
      return { min: [px - r, py - height / 2, pz - r], max: [px + r, py + height / 2, pz + r] };
    }
    case 'torus': {
      const dims = shape.dims as TorusDims;
      const rx = dims.ringRadiusX;
      const rz = dims.ringRadiusZ;
      const tubeExt = dims.crossSection === 'circular'
        ? Math.max(dims.tubeRadiusX, dims.tubeRadiusY)
        : Math.max(dims.crossWidth / 2, dims.crossHeight / 2);
      const halfY = dims.crossSection === 'circular' ? dims.tubeRadiusY : dims.crossHeight / 2;
      return {
        min: [px - rx - tubeExt, py - halfY, pz - rz - tubeExt],
        max: [px + rx + tubeExt, py + halfY, pz + rz + tubeExt],
      };
    }
  }
}

function isPointOnShapeSurface(px: number, py: number, pz: number, shape: Shape, tol: number): boolean {
  const [cx, cy, cz] = shape.position;
  const lx = px - cx;
  const ly = py - cy;
  const lz = pz - cz;

  switch (shape.type) {
    case 'box': {
      const { width, height, depth } = shape.dims as BoxDims;
      const hw = width / 2, hh = height / 2, hd = depth / 2;
      const onX = Math.abs(Math.abs(lx) - hw) < tol && Math.abs(ly) <= hh + tol && Math.abs(lz) <= hd + tol;
      const onY = Math.abs(Math.abs(ly) - hh) < tol && Math.abs(lx) <= hw + tol && Math.abs(lz) <= hd + tol;
      const onZ = Math.abs(Math.abs(lz) - hd) < tol && Math.abs(lx) <= hw + tol && Math.abs(ly) <= hh + tol;
      return onX || onY || onZ;
    }
    case 'cylinder': {
      const { semiMajorAxis: a, semiMinorAxis: b, height } = shape.dims as CylinderDims;
      const hh = height / 2;
      const dx = lx / a, dz = lz / b;
      const dn = Math.sqrt(dx * dx + dz * dz);
      const onCurved = Math.abs(dn - 1) < tol / Math.max(a, b) && Math.abs(ly) <= hh + tol;
      const onCap = dn <= 1 + tol / Math.max(a, b) && Math.abs(Math.abs(ly) - hh) < tol;
      return onCurved || onCap;
    }
    case 'torus': {
      const dims = shape.dims as TorusDims;
      const sx = lx / dims.ringRadiusX;
      const sz = lz / dims.ringRadiusZ;
      const distS = Math.sqrt(sx * sx + sz * sz);
      if (dims.crossSection === 'circular') {
        const absY = Math.abs(ly);
        if (absY > dims.tubeRadiusY + tol) return false;
        const c1 = Math.sqrt(Math.max(0, 1 - (ly * ly) / (dims.tubeRadiusY * dims.tubeRadiusY)));
        for (const c of [c1, -c1]) {
          const denomX = 1 + (dims.tubeRadiusX * c) / dims.ringRadiusX;
          const denomZ = 1 + (dims.tubeRadiusX * c) / dims.ringRadiusZ;
          if (denomX <= 0 || denomZ <= 0) continue;
          const v = (lx / (dims.ringRadiusX * denomX)) ** 2 + (lz / (dims.ringRadiusZ * denomZ)) ** 2;
          if (Math.abs(v - 1) < tol) return true;
        }
        return false;
      } else {
        const ir = 1 - dims.crossWidth / 2;
        const or = 1 + dims.crossWidth / 2;
        const hh = dims.crossHeight / 2;
        const onInner = Math.abs(distS - ir) < tol && Math.abs(ly) <= hh + tol;
        const onOuter = Math.abs(distS - or) < tol && Math.abs(ly) <= hh + tol;
        const onTop = Math.abs(ly - hh) < tol && ir - tol <= distS && distS <= or + tol;
        const onBottom = Math.abs(ly + hh) < tol && ir - tol <= distS && distS <= or + tol;
        return onInner || onOuter || onTop || onBottom;
      }
    }
  }
}

function computeRectangularGrid(shape: Shape, config: GridConfig): Point3D[] {
  const { densityX: dx, densityY: dy, densityZ: dz } = config;
  const { min, max } = getBoundingBox(shape);
  const sX = (max[0] - min[0]) / Math.max(1, dx);
  const sY = (max[1] - min[1]) / Math.max(1, dy);
  const sZ = (max[2] - min[2]) / Math.max(1, dz);
  const tol = Math.max(sX, sY, sZ, 0.001) * 0.15;
  const pts: Point3D[] = [];
  for (let i = 0; i <= dx; i++) {
    const px = min[0] + i * sX;
    for (let j = 0; j <= dy; j++) {
      const py = min[1] + j * sY;
      for (let k = 0; k <= dz; k++) {
        const pz = min[2] + k * sZ;
        if (isPointOnShapeSurface(px, py, pz, shape, tol)) {
          pts.push({ x: Number(px.toFixed(4)), y: Number(py.toFixed(4)), z: Number(pz.toFixed(4)) });
        }
      }
    }
  }
  return pts;
}

function computeAngularGrid(shape: Shape, config: GridConfig): Point3D[] {
  const nAngles = Math.max(4, config.densityX);
  const nYSlices = Math.max(1, config.densityY);
  const [cx, cy, cz] = shape.position;
  const pts: Point3D[] = [];

  let yMin: number, yMax: number;
  switch (shape.type) {
    case 'box':
      yMin = cy - (shape.dims as BoxDims).height / 2;
      yMax = cy + (shape.dims as BoxDims).height / 2;
      break;
    case 'cylinder':
      yMin = cy - (shape.dims as CylinderDims).height / 2;
      yMax = cy + (shape.dims as CylinderDims).height / 2;
      break;
    case 'torus': {
      const d = shape.dims as TorusDims;
      yMin = cy - (d.crossSection === 'circular' ? d.tubeRadiusY : d.crossHeight / 2);
      yMax = cy + (d.crossSection === 'circular' ? d.tubeRadiusY : d.crossHeight / 2);
      break;
    }
  }

  for (let si = 0; si <= nYSlices; si++) {
    const y = nYSlices === 0 ? cy : yMin + ((yMax - yMin) * si) / nYSlices;
    for (let ai = 0; ai < nAngles; ai++) {
      const phi = (2 * Math.PI * ai) / nAngles;
      const cosP = Math.cos(phi);
      const sinP = Math.sin(phi);
      const absCos = Math.abs(cosP) < 1e-10 ? 1e-10 : Math.abs(cosP);
      const absSin = Math.abs(sinP) < 1e-10 ? 1e-10 : Math.abs(sinP);

      switch (shape.type) {
        case 'box': {
          const d = shape.dims as BoxDims;
          const tX = (d.width / 2) / absCos;
          const tZ = (d.depth / 2) / absSin;
          const t = Math.min(tX, tZ);
          pts.push({ x: Number((cx + t * cosP).toFixed(4)), y: Number(y.toFixed(4)), z: Number((cz + t * sinP).toFixed(4)) });
          break;
        }
        case 'cylinder': {
          const d = shape.dims as CylinderDims;
          const a = d.semiMajorAxis, b = d.semiMinorAxis;
          const denom = Math.sqrt(b * b * cosP * cosP + a * a * sinP * sinP);
          const t = (a * b) / denom;
          pts.push({ x: Number((cx + t * cosP).toFixed(4)), y: Number(y.toFixed(4)), z: Number((cz + t * sinP).toFixed(4)) });
          break;
        }
        case 'torus': {
          const d = shape.dims as TorusDims;
          const dy = y - cy;
          const u = Math.atan2(d.ringRadiusZ * sinP, d.ringRadiusX * cosP);
          const cosU = Math.cos(u);
          const sinU = Math.sin(u);

          if (d.crossSection === 'circular') {
            const absDy = Math.abs(dy);
            if (absDy <= d.tubeRadiusY) {
              const cVals = [Math.sqrt(Math.max(0, 1 - (dy * dy) / (d.tubeRadiusY * d.tubeRadiusY)))];
              for (const c of cVals) {
                // Outer boundary (positive c) always
                const rx1 = d.ringRadiusX + d.tubeRadiusX * c;
                const rz1 = d.ringRadiusZ + d.tubeRadiusX * c;
                const tOuter = Math.sqrt(rx1 * rx1 * cosU * cosU + rz1 * rz1 * sinU * sinU);
                pts.push({ x: Number((cx + tOuter * cosP).toFixed(4)), y: Number(y.toFixed(4)), z: Number((cz + tOuter * sinP).toFixed(4)) });

                // Inner boundary (negative c) if valid
                const cInner = -c;
                const rx0 = d.ringRadiusX + d.tubeRadiusX * cInner;
                const rz0 = d.ringRadiusZ + d.tubeRadiusX * cInner;
                if (rx0 > 0 && rz0 > 0) {
                  const tInner = Math.sqrt(rx0 * rx0 * cosU * cosU + rz0 * rz0 * sinU * sinU);
                  pts.push({ x: Number((cx + tInner * cosP).toFixed(4)), y: Number(y.toFixed(4)), z: Number((cz + tInner * sinP).toFixed(4)) });
                }
              }
            }
          } else {
            const hh = d.crossHeight / 2;
            if (Math.abs(dy) <= hh) {
              const ir = 1 - d.crossWidth / 2;
              const or = 1 + d.crossWidth / 2;
              const rBase = Math.sqrt(d.ringRadiusX * d.ringRadiusX * cosU * cosU + d.ringRadiusZ * d.ringRadiusZ * sinU * sinU);
              const tOuter = or * rBase;
              const tInner = ir * rBase;
              if (tInner > 0) {
                pts.push({ x: Number((cx + tInner * cosP).toFixed(4)), y: Number(y.toFixed(4)), z: Number((cz + tInner * sinP).toFixed(4)) });
              }
              pts.push({ x: Number((cx + tOuter * cosP).toFixed(4)), y: Number(y.toFixed(4)), z: Number((cz + tOuter * sinP).toFixed(4)) });
            }
          }
          break;
        }
      }
    }
  }
  return pts;
}

function computeEqualLengthGrid(shape: Shape, config: GridConfig): Point3D[] {
  const { densityX: dx, densityY: dy, densityZ: dz } = config;
  if (shape.type === 'box') return computeRectangularGrid(shape, config);

  const [cx, cy, cz] = shape.position;
  const pts: Point3D[] = [];

  if (shape.type === 'cylinder') {
    const { semiMajorAxis: a, semiMinorAxis: b, height } = shape.dims as CylinderDims;
    const hh = height / 2;
    const hSteps = Math.max(2, dy);
    const aSteps = Math.max(4, dx, dz);
    for (let hi = 0; hi <= hSteps; hi++) {
      const y = cy - hh + (height * hi) / hSteps;
      for (let ai = 0; ai < aSteps; ai++) {
        const angle = (2 * Math.PI * ai) / aSteps;
        pts.push({ x: Number((cx + a * Math.cos(angle)).toFixed(4)), y: Number(y.toFixed(4)), z: Number((cz + b * Math.sin(angle)).toFixed(4)) });
      }
    }
  }

  if (shape.type === 'torus') {
    const d = shape.dims as TorusDims;
    const cs = Math.max(8, dx, dy);
    const rx = d.ringRadiusX, rz = d.ringRadiusZ;

    if (d.crossSection === 'circular') {
      const ts = Math.max(4, Math.floor(dz / 2));
      for (let ci = 0; ci < cs; ci++) {
        const u = (2 * Math.PI * ci) / cs;
        const cosU = Math.cos(u), sinU = Math.sin(u);
        for (let ti = 0; ti < ts; ti++) {
          const v = (2 * Math.PI * ti) / ts;
          const cosV = Math.cos(v), sinV = Math.sin(v);
          const rr = rx + d.tubeRadiusX * cosV;
          const rz2 = rz + d.tubeRadiusX * cosV;
          pts.push({
            x: Number((cx + rr * cosU).toFixed(4)),
            y: Number((cy + d.tubeRadiusY * sinV).toFixed(4)),
            z: Number((cz + rz2 * sinU).toFixed(4)),
          });
        }
      }
    } else {
      const ir = 1 - d.crossWidth / 2;
      const or = 1 + d.crossWidth / 2;
      const hh = d.crossHeight / 2;
      for (let ci = 0; ci < cs; ci++) {
        const u = (2 * Math.PI * ci) / cs;
        const cosU = Math.cos(u), sinU = Math.sin(u);
        pts.push({ x: Number((cx + rx * ir * cosU).toFixed(4)), y: Number((cy - hh).toFixed(4)), z: Number((cz + rz * ir * sinU).toFixed(4)) });
        pts.push({ x: Number((cx + rx * ir * cosU).toFixed(4)), y: Number((cy + hh).toFixed(4)), z: Number((cz + rz * ir * sinU).toFixed(4)) });
        pts.push({ x: Number((cx + rx * or * cosU).toFixed(4)), y: Number((cy - hh).toFixed(4)), z: Number((cz + rz * or * sinU).toFixed(4)) });
        pts.push({ x: Number((cx + rx * or * cosU).toFixed(4)), y: Number((cy + hh).toFixed(4)), z: Number((cz + rz * or * sinU).toFixed(4)) });
      }
    }
  }
  return pts;
}

export function computeGridPoints(shapes: Shape[], config: GridConfig): Point3D[] {
  if (config.densityX < 1 || config.densityY < 1 || config.densityZ < 1) return [];

  const all: Point3D[] = [];
  for (const shape of shapes) {
    switch (config.mode) {
      case 'rectangular': all.push(...computeRectangularGrid(shape, config)); break;
      case 'angular': all.push(...computeAngularGrid(shape, config)); break;
      case 'equal_length': all.push(...computeEqualLengthGrid(shape, config)); break;
    }
  }

  const deduped: Point3D[] = [];
  for (const p of all) {
    if (!deduped.some((d) => Math.abs(d.x - p.x) < 0.001 && Math.abs(d.y - p.y) < 0.001 && Math.abs(d.z - p.z) < 0.001)) {
      deduped.push(p);
    }
  }
  return deduped;
}
