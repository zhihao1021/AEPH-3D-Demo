import type { Config2D, Shape2DType, Point2D } from '../types';

interface Shape2DPanelProps {
  config: Config2D;
  onChange: (config: Config2D) => void;
}

const TYPE_LABELS: Record<Shape2DType, string> = {
  rectangle: '長方形',
  square: '正方形',
  quadrilateral: '四邊形',
};

export default function Shape2DPanel({ config, onChange }: Shape2DPanelProps) {
  const { shape } = config;

  const updateShape = (patch: Partial<Config2D['shape']>) => {
    onChange({ ...config, shape: { ...shape, ...patch } });
  };

  const updateCenter = (key: keyof Point2D, value: number) => {
    updateShape({ center: { ...shape.center, [key]: value } });
  };

  const updateQuadVertex = (index: number, key: keyof Point2D, value: number) => {
    const vertices = shape.quad.vertices.map((v, i) =>
      i === index ? { ...v, [key]: value } : v,
    ) as Config2D['shape']['quad']['vertices'];
    updateShape({ quad: { vertices } });
  };

  return (
    <div className="panel shape-panel">
      <h3>2D 形狀</h3>

      <div className="type-selector">
        {(['rectangle', 'square', 'quadrilateral'] as Shape2DType[]).map((t) => (
          <button
            key={t}
            className={`type-btn ${shape.type === t ? 'active' : ''}`}
            onClick={() => updateShape({ type: t })}
          >
            {TYPE_LABELS[t]}
          </button>
        ))}
      </div>

      {shape.type === 'rectangle' && (
        <div className="dim-inputs dim-inputs-2col">
          <label>寬 (X)
            <input type="number" value={shape.rect.width} min={0.01} step={0.05}
              onChange={(e) => updateShape({ rect: { ...shape.rect, width: +e.target.value } })} />
          </label>
          <label>高 (Y)
            <input type="number" value={shape.rect.height} min={0.01} step={0.05}
              onChange={(e) => updateShape({ rect: { ...shape.rect, height: +e.target.value } })} />
          </label>
        </div>
      )}

      {shape.type === 'square' && (
        <div className="dim-inputs">
          <label>邊長
            <input type="number" value={shape.square.side} min={0.01} step={0.05}
              onChange={(e) => updateShape({ square: { side: +e.target.value } })} />
          </label>
        </div>
      )}

      {shape.type !== 'quadrilateral' && (
        <div className="dim-inputs dim-inputs-2col">
          <label>中心 X
            <input type="number" value={shape.center.x} step={0.05}
              onChange={(e) => updateCenter('x', +e.target.value)} />
          </label>
          <label>中心 Y
            <input type="number" value={shape.center.y} step={0.05}
              onChange={(e) => updateCenter('y', +e.target.value)} />
          </label>
        </div>
      )}

      {shape.type === 'quadrilateral' && (
        <>
          <p className="field-hint">頂點依邊界走訪順序輸入（相鄰頂點相連）</p>
          {shape.quad.vertices.map((v, i) => (
            <div className="dim-inputs dim-inputs-2col" key={i}>
              <label>V{i + 1} X
                <input type="number" value={v.x} step={0.05}
                  onChange={(e) => updateQuadVertex(i, 'x', +e.target.value)} />
              </label>
              <label>V{i + 1} Y
                <input type="number" value={v.y} step={0.05}
                  onChange={(e) => updateQuadVertex(i, 'y', +e.target.value)} />
              </label>
            </div>
          ))}
        </>
      )}

      {shape.type === 'rectangle' ? (
        <div className="dim-inputs dim-inputs-2col">
          <label>X 邊分割
            <input type="number" value={shape.divisionsX} min={1} step={1}
              onChange={(e) => updateShape({ divisionsX: +e.target.value })} />
          </label>
          <label>Y 邊分割
            <input type="number" value={shape.divisionsY} min={1} step={1}
              onChange={(e) => updateShape({ divisionsY: +e.target.value })} />
          </label>
        </div>
      ) : (
        <div className="dim-inputs">
          <label>每邊分割數
            <input type="number" value={shape.divisionsEdge} min={1} step={1}
              onChange={(e) => updateShape({ divisionsEdge: +e.target.value })} />
          </label>
        </div>
      )}

      <div className="dim-inputs">
        <label>角點擾動 ε
          <input type="number" value={config.cornerEpsilon} min={0} step={0.000001}
            onChange={(e) => onChange({ ...config, cornerEpsilon: +e.target.value })} />
        </label>
      </div>
      <p className="field-hint">
        每個角點由相鄰兩邊各布一點（不布在接點上）；ε = 0 時兩點重合於角點，設為
        0.000001 可沿各自邊內縮退化。
      </p>
    </div>
  );
}
