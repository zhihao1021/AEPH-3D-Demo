import { useMemo } from 'react';
import * as THREE from 'three';
import type { Shape, BoxDims, CylinderDims, TorusDims } from '../types';
import { createBoxTorusGeometry, createEllipticalTorusGeometry } from '../utils/geometry';

interface ShapeItemProps {
  shape: Shape;
}

export default function ShapeItem({ shape }: ShapeItemProps) {
  const { geometry, scale } = useMemo(() => {
    let geo: THREE.BufferGeometry;
    let s: readonly [number, number, number] = [1, 1, 1];

    switch (shape.type) {
      case 'box': {
        const { width, height, depth } = shape.dims as BoxDims;
        geo = new THREE.BoxGeometry(width, height, depth);
        break;
      }
      case 'cylinder': {
        const { semiMajorAxis, semiMinorAxis, height } = shape.dims as CylinderDims;
        geo = new THREE.CylinderGeometry(1, 1, height, 64);
        s = [semiMajorAxis, 1, semiMinorAxis];
        break;
      }
      case 'torus': {
        const dims = shape.dims as TorusDims;
        if (dims.crossSection === 'rectangular') {
          geo = createBoxTorusGeometry(dims.ringRadiusX, dims.ringRadiusZ, dims.crossWidth, dims.crossHeight, 64);
        } else {
          geo = createEllipticalTorusGeometry(dims.ringRadiusX, dims.ringRadiusZ, dims.tubeRadiusX, dims.tubeRadiusY, 48, 64);
        }
        break;
      }
    }

    return { geometry: geo!, scale: s };
  }, [shape]);

  return (
    <group position={shape.position} rotation={shape.rotation}>
      <mesh scale={scale} castShadow>
        <primitive object={geometry} attach="geometry" />
        <meshStandardMaterial
          color={shape.color}
          transparent
          opacity={0.55}
          side={THREE.DoubleSide}
        />
      </mesh>
      <lineSegments scale={scale}>
        <edgesGeometry args={[geometry, 15]} />
        <lineBasicMaterial color="#ffcc00" />
      </lineSegments>
    </group>
  );
}
