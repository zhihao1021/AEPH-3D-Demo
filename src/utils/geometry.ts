import * as THREE from 'three';

export function createBoxTorusGeometry(
  ringRx: number,
  ringRz: number,
  crossWidth: number,
  crossHeight: number,
  segments: number = 64,
): THREE.BufferGeometry {
  const innerR = 1 - crossWidth / 2;
  const outerR = 1 + crossWidth / 2;
  const halfH = crossHeight / 2;

  const positions: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);

    // Inner face (normal faces toward center in XZ)
    positions.push(ringRx * innerR * cos, -halfH, ringRz * innerR * sin);
    positions.push(ringRx * innerR * cos, +halfH, ringRz * innerR * sin);
    normals.push(-cos, 0, -sin);
    normals.push(-cos, 0, -sin);

    // Outer face (normal faces away from center in XZ)
    positions.push(ringRx * outerR * cos, -halfH, ringRz * outerR * sin);
    positions.push(ringRx * outerR * cos, +halfH, ringRz * outerR * sin);
    normals.push(cos, 0, sin);
    normals.push(cos, 0, sin);

    // Top face (normal +Y)
    positions.push(ringRx * innerR * cos, +halfH, ringRz * innerR * sin);
    positions.push(ringRx * outerR * cos, +halfH, ringRz * outerR * sin);
    normals.push(0, 1, 0);
    normals.push(0, 1, 0);

    // Bottom face (normal -Y)
    positions.push(ringRx * innerR * cos, -halfH, ringRz * innerR * sin);
    positions.push(ringRx * outerR * cos, -halfH, ringRz * outerR * sin);
    normals.push(0, -1, 0);
    normals.push(0, -1, 0);
  }

  const vertsPerRow = 8;
  for (let i = 0; i < segments; i++) {
    const a = i * vertsPerRow;
    const b = a + vertsPerRow;
    indices.push(a + 0, a + 1, b + 0);
    indices.push(b + 0, a + 1, b + 1);
    indices.push(a + 2, b + 2, a + 3);
    indices.push(b + 2, b + 3, a + 3);
    indices.push(a + 4, b + 4, a + 5);
    indices.push(b + 4, b + 5, a + 5);
    indices.push(a + 6, a + 7, b + 6);
    indices.push(b + 6, a + 7, b + 7);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setIndex(indices);
  return geo;
}

export function createEllipticalTorusGeometry(
  ringRx: number,
  ringRz: number,
  tubeRx: number,
  tubeRy: number,
  radialSegments: number = 48,
  tubularSegments: number = 64,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];

  for (let j = 0; j <= radialSegments; j++) {
    const v = (j / radialSegments) * Math.PI * 2;
    const cosV = Math.cos(v);
    const sinV = Math.sin(v);

    for (let i = 0; i <= tubularSegments; i++) {
      const u = (i / tubularSegments) * Math.PI * 2;
      const cosU = Math.cos(u);
      const sinU = Math.sin(u);

      const rr = ringRx + tubeRx * cosV;
      const rz = ringRz + tubeRx * cosV;
      const px = rr * cosU;
      const py = tubeRy * sinV;
      const pz = rz * sinU;

      positions.push(px, py, pz);

      // Normal: derivative w.r.t. v × derivative w.r.t. u
      // d/dv: (-tubeRx*sinV*cosU, tubeRy*cosV, -tubeRx*sinV*sinU)
      // d/du: (-rr*sinU, 0, rz*cosU)
      const dvx = -tubeRx * sinV * cosU;
      const dvy = tubeRy * cosV;
      const dvz = -tubeRx * sinV * sinU;
      const dux = -rr * sinU;
      const duy = 0;
      const duz = rz * cosU;

      const nx = dvy * duz - dvz * duy;
      const ny = dvz * dux - dvx * duz;
      const nz = dvx * duy - dvy * dux;
      const nl = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      normals.push(nx / nl, ny / nl, nz / nl);
    }
  }

  for (let j = 0; j < radialSegments; j++) {
    for (let i = 0; i < tubularSegments; i++) {
      const a = j * (tubularSegments + 1) + i;
      const b = a + tubularSegments + 1;
      indices.push(a, b, a + 1);
      indices.push(b, b + 1, a + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setIndex(indices);
  return geo;
}
