import { useState, useMemo, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import type { Shape, GridConfig, GridMode, Point3D } from './types';
import { computeGridPoints } from './utils/grid';
import Scene3D from './components/Scene3D';
import ShapePanel from './components/ShapePanel';
import GridPanel from './components/GridPanel';
import CoordinateTable from './components/CoordinateTable';
import './App.css';

const DEFAULT_SHAPE: Shape = {
  id: 'main',
  type: 'box',
  dims: { width: 3, height: 2, depth: 2 },
  position: [0, 0, 0],
  rotation: [0, 0, 0],
  color: '#4fc3f7',
  name: 'Box',
};

function App() {
  const [shape, setShape] = useState<Shape>(DEFAULT_SHAPE);
  const [gridConfig, setGridConfig] = useState<GridConfig>({
    mode: 'rectangular',
    densityX: 8,
    densityY: 8,
    densityZ: 8,
  });

  const gridPoints: Point3D[] = useMemo(
    () => computeGridPoints([shape], gridConfig),
    [shape, gridConfig],
  );

  const handleChangeShape = useCallback((updated: Shape) => {
    setShape(updated);
  }, []);

  const handleGridModeChange = useCallback((mode: GridMode) => {
    setGridConfig((prev) => ({ ...prev, mode }));
  }, []);

  const handleDensityX = useCallback((v: number) => {
    setGridConfig((prev) => ({ ...prev, densityX: v }));
  }, []);
  const handleDensityY = useCallback((v: number) => {
    setGridConfig((prev) => ({ ...prev, densityY: v }));
  }, []);
  const handleDensityZ = useCallback((v: number) => {
    setGridConfig((prev) => ({ ...prev, densityZ: v }));
  }, []);

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="app-title">
          <h2>AEPH 3D</h2>
          <span className="subtitle">Sampling Coordinate Tool</span>
        </div>
        <ShapePanel shape={shape} onChangeShape={handleChangeShape} />
        <GridPanel
          mode={gridConfig.mode}
          densityX={gridConfig.densityX}
          densityY={gridConfig.densityY}
          densityZ={gridConfig.densityZ}
          pointCount={gridPoints.length}
          onChangeMode={handleGridModeChange}
          onChangeDensityX={handleDensityX}
          onChangeDensityY={handleDensityY}
          onChangeDensityZ={handleDensityZ}
        />
      </aside>

      <main className="viewport">
        <Canvas
          camera={{ position: [8, 6, 8], fov: 50, near: 0.1, far: 100 }}
          gl={{ antialias: true, alpha: false }}
          style={{ background: '#1a1a2e' }}
        >
          <Scene3D shape={shape} gridPoints={gridPoints} />
        </Canvas>
      </main>

      <div className="bottom-panel">
        <CoordinateTable points={gridPoints} />
      </div>
    </div>
  );
}

export default App;
