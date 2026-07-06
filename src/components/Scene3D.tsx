import { OrbitControls, Grid } from '@react-three/drei';
import type { Shape, Point3D } from '../types';
import ShapeItem from './ShapeItem';
import GridVisualization from './GridVisualization';

interface Scene3DProps {
  shape: Shape | null;
  gridPoints: Point3D[];
}

export default function Scene3D({ shape, gridPoints }: Scene3DProps) {
  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[10, 15, 10]} intensity={0.8} castShadow />

      <Grid
        position={[0, -5, 0]}
        args={[30, 30]}
        cellSize={1}
        cellThickness={0.5}
        cellColor="#444466"
        sectionSize={5}
        sectionThickness={1}
        sectionColor="#6666aa"
        fadeDistance={40}
        infiniteGrid
      />

      <OrbitControls makeDefault />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -5.01, 0]} receiveShadow>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color="#1a1a2e" transparent opacity={0.3} />
      </mesh>

      {shape && <ShapeItem shape={shape} />}

      <GridVisualization points={gridPoints} />
    </>
  );
}
