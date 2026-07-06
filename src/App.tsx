import { useState, useMemo, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import type { Shape, GridConfig, GridMode, Point3D, AppMode, Config2D } from './types';
import { computeGridPoints } from './utils/grid';
import { compute2DPoints, computeElements2D, DEFAULT_CONFIG_2D } from './utils/grid2d';
import Scene3D from './components/Scene3D';
import ShapePanel from './components/ShapePanel';
import GridPanel from './components/GridPanel';
import CoordinateTable from './components/CoordinateTable';
import Shape2DPanel from './components/Shape2DPanel';
import Hole2DPanel from './components/Hole2DPanel';
import Element2DPanel from './components/Element2DPanel';
import Viewport2D from './components/Viewport2D';
import CoordinateTable2D from './components/CoordinateTable2D';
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
  const [mode, setMode] = useState<AppMode>('2d');
  const [shape, setShape] = useState<Shape>(DEFAULT_SHAPE);
  const [gridConfig, setGridConfig] = useState<GridConfig>({
    mode: 'rectangular',
    densityX: 8,
    densityY: 8,
    densityZ: 8,
  });
  const [config2D, setConfig2D] = useState<Config2D>(DEFAULT_CONFIG_2D);

  const gridPoints: Point3D[] = useMemo(
    () => (mode === '3d' ? computeGridPoints([shape], gridConfig) : []),
    [mode, shape, gridConfig],
  );

  const points2D = useMemo(
    () => (mode === '2d' ? compute2DPoints(config2D) : { boundary: [], hole: [] }),
    [mode, config2D],
  );

  const elements2D = useMemo(() => computeElements2D(config2D), [config2D]);

  const handleChangeShape = useCallback((updated: Shape) => {
    setShape(updated);
  }, []);

  const handleGridModeChange = useCallback((gridMode: GridMode) => {
    setGridConfig((prev) => ({ ...prev, mode: gridMode }));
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

  const handleChange2D = useCallback((config: Config2D) => {
    setConfig2D(config);
  }, []);

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="app-title">
          <h2>AEPH 3D</h2>
          <span className="subtitle">Sampling Coordinate Tool</span>
          <div className="type-selector mode-tabs">
            <button
              className={`type-btn ${mode === '2d' ? 'active' : ''}`}
              onClick={() => setMode('2d')}
            >
              2D 布點
            </button>
            <button
              className={`type-btn ${mode === '3d' ? 'active' : ''}`}
              onClick={() => setMode('3d')}
            >
              3D 布點
            </button>
          </div>
        </div>

        {mode === '3d' ? (
          <>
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
          </>
        ) : (
          <>
            <Shape2DPanel config={config2D} onChange={handleChange2D} />
            <Hole2DPanel
              config={config2D}
              boundaryCount={points2D.boundary.length}
              holeCount={points2D.hole.length}
              onChange={handleChange2D}
            />
            <Element2DPanel
              config={config2D}
              elements={elements2D}
              onChange={handleChange2D}
            />
          </>
        )}
      </aside>

      <main className="viewport">
        {mode === '3d' ? (
          <Canvas
            camera={{ position: [8, 6, 8], fov: 50, near: 0.1, far: 100 }}
            gl={{ antialias: true, alpha: false }}
            style={{ background: '#1a1a2e' }}
          >
            <Scene3D shape={shape} gridPoints={gridPoints} />
          </Canvas>
        ) : (
          <Viewport2D
            config={config2D}
            boundaryPoints={points2D.boundary}
            holePoints={points2D.hole}
          />
        )}
      </main>

      <div className="bottom-panel">
        {mode === '3d' ? (
          <CoordinateTable points={gridPoints} />
        ) : (
          <CoordinateTable2D
            boundaryPoints={points2D.boundary}
            holePoints={points2D.hole}
            elements={elements2D}
          />
        )}
      </div>
    </div>
  );
}

export default App;
