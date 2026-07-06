import { useRef, useLayoutEffect } from 'react';
import * as THREE from 'three';
import type { Point3D } from '../types';

interface GridVisualizationProps {
  points: Point3D[];
}

export default function GridVisualization({ points }: GridVisualizationProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    if (meshRef.current && points.length > 500) {
      const matrix = new THREE.Matrix4();
      points.forEach((p, i) => {
        matrix.setPosition(p.x, p.y, p.z);
        meshRef.current!.setMatrixAt(i, matrix);
      });
      meshRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [points]);

  if (points.length === 0) return null;

  if (points.length <= 500) {
    return (
      <group>
        {points.map((p, i) => (
          <mesh key={i} position={[p.x, p.y, p.z]}>
            <sphereGeometry args={[0.04, 8, 8]} />
            <meshBasicMaterial color="#ff3333" />
          </mesh>
        ))}
      </group>
    );
  }

  const sphereGeo = new THREE.SphereGeometry(0.04, 6, 6);

  return (
    <instancedMesh
      ref={meshRef}
      args={[sphereGeo, undefined, points.length]}
      frustumCulled={false}
    >
      <meshBasicMaterial color="#ff3333" />
    </instancedMesh>
  );
}
