import type { GridMode } from '../types';

const MODE_HINTS: Record<GridMode, string> = {
  rectangular: '3D lattice surface intersections',
  angular: 'Rays from center in XZ plane at equal angles, multiple Y slices',
  equal_length: 'Equal-arc-length sampling (cylinder/torus)',
};

interface GridPanelProps {
  mode: GridMode;
  densityX: number;
  densityY: number;
  densityZ: number;
  pointCount: number;
  onChangeMode: (mode: GridMode) => void;
  onChangeDensityX: (v: number) => void;
  onChangeDensityY: (v: number) => void;
  onChangeDensityZ: (v: number) => void;
}

export default function GridPanel({
  mode,
  densityX,
  densityY,
  densityZ,
  pointCount,
  onChangeMode,
  onChangeDensityX,
  onChangeDensityY,
  onChangeDensityZ,
}: GridPanelProps) {
  return (
    <div className="panel grid-panel">
      <h3>Sampling Grid</h3>

      <div className="grid-mode-select">
        <label>Grid Mode</label>
        <select value={mode} onChange={(e) => onChangeMode(e.target.value as GridMode)}>
          <option value="rectangular">Rectangular Grid</option>
          <option value="angular">Angular Division</option>
          <option value="equal_length">Equal-Length Division</option>
        </select>
      </div>

      <div className="axis-densities">
        {mode === 'angular' ? (
          <>
            <div className="grid-density">
              <label>
                Angular samples: <strong>{densityX}</strong>
              </label>
              <input
                type="range"
                min={4}
                max={72}
                value={densityX}
                onChange={(e) => onChangeDensityX(+e.target.value)}
              />
            </div>
            <div className="grid-density">
              <label>
                Y slices: <strong>{densityY}</strong>
              </label>
              <input
                type="range"
                min={1}
                max={30}
                value={densityY}
                onChange={(e) => onChangeDensityY(+e.target.value)}
              />
            </div>
          </>
        ) : (
          <>
            {(['x', 'y', 'z'] as const).map((axis) => {
              const value = axis === 'x' ? densityX : axis === 'y' ? densityY : densityZ;
              const onChange = axis === 'x' ? onChangeDensityX : axis === 'y' ? onChangeDensityY : onChangeDensityZ;
              return (
                <div className="grid-density" key={axis}>
                  <label>
                    {axis.toUpperCase()} divisions: <strong>{value}</strong>
                  </label>
                  <input
                    type="range"
                    min={2}
                    max={30}
                    value={value}
                    onChange={(e) => onChange(+e.target.value)}
                  />
                </div>
              );
            })}
          </>
        )}
      </div>

      <div className="grid-info">
        <p className="mode-hint">{MODE_HINTS[mode]}</p>
        <p className="point-count">
          Sampling points: <strong>{pointCount}</strong>
        </p>
      </div>
    </div>
  );
}
