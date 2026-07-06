import type { Config2D, Hole2DType } from '../types';

interface Hole2DPanelProps {
  config: Config2D;
  boundaryCount: number;
  holeCount: number;
  onChange: (config: Config2D) => void;
}

const HOLE_LABELS: Record<Hole2DType, string> = {
  none: '無',
  ellipse: '橢圓孔',
  crack: '裂縫',
};

export default function Hole2DPanel({ config, boundaryCount, holeCount, onChange }: Hole2DPanelProps) {
  const { hole } = config;

  const updateHole = (patch: Partial<Config2D['hole']>) => {
    onChange({ ...config, hole: { ...hole, ...patch } });
  };

  return (
    <div className="panel grid-panel">
      <h3>孔洞 / 裂縫</h3>

      <div className="type-selector">
        {(['none', 'ellipse', 'crack'] as Hole2DType[]).map((t) => (
          <button
            key={t}
            className={`type-btn ${hole.type === t ? 'active' : ''}`}
            onClick={() => updateHole({ type: t })}
          >
            {HOLE_LABELS[t]}
          </button>
        ))}
      </div>

      {hole.type !== 'none' && (
        <>
          {hole.type === 'ellipse' ? (
            <div className="dim-inputs dim-inputs-2col">
              <label>長半軸 a
                <input type="number" value={hole.a} min={0.001} step={0.01}
                  onChange={(e) => updateHole({ a: +e.target.value })} />
              </label>
              <label>短半軸 b
                <input type="number" value={hole.b} min={0} step={0.01}
                  onChange={(e) => updateHole({ b: +e.target.value })} />
              </label>
            </div>
          ) : (
            <div className="dim-inputs">
              <label>裂縫半長
                <input type="number" value={hole.halfLength} min={0.001} step={0.01}
                  onChange={(e) => updateHole({ halfLength: +e.target.value })} />
              </label>
            </div>
          )}

          <div className="dim-inputs dim-inputs-2col">
            <label>中心 X
              <input type="number" value={hole.center.x} step={0.05}
                onChange={(e) => updateHole({ center: { ...hole.center, x: +e.target.value } })} />
            </label>
            <label>中心 Y
              <input type="number" value={hole.center.y} step={0.05}
                onChange={(e) => updateHole({ center: { ...hole.center, y: +e.target.value } })} />
            </label>
          </div>

          <div className="dim-inputs">
            <label>旋轉角°
              <input type="number" value={hole.rotationDeg} step={5}
                onChange={(e) => updateHole({ rotationDeg: +e.target.value })} />
            </label>
          </div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={hole.placePoints}
              onChange={(e) => updateHole({ placePoints: e.target.checked })}
            />
            在孔洞/裂縫上布點
          </label>
          <p className="field-hint">
            使用特殊基本解時孔洞邊界不需布點，可取消勾選。
          </p>

          {hole.placePoints && (
            <div className="dim-inputs">
              <label>布點數
                <input type="number" value={hole.count} min={1} step={1}
                  onChange={(e) => updateHole({ count: +e.target.value })} />
              </label>
            </div>
          )}
        </>
      )}

      <div className="grid-info">
        <p className="point-count point-count-2d">
          <span>邊界點：<strong>{boundaryCount}</strong></span>
          {hole.type !== 'none' && (
            <span>孔洞點：<strong>{holeCount}</strong></span>
          )}
          <span>合計：<strong>{boundaryCount + holeCount}</strong></span>
        </p>
      </div>
    </div>
  );
}
