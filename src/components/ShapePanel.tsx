import type { Shape, ShapeType, BoxDims, CylinderDims, TorusDims, CrossSectionType } from '../types';

interface ShapePanelProps {
  shape: Shape;
  onChangeShape: (shape: Shape) => void;
}

export default function ShapePanel({ shape, onChangeShape }: ShapePanelProps) {
  const updateType = (type: ShapeType) => {
    if (type === shape.type) return;
    if (type === 'box') {
      onChangeShape({ ...shape, type, dims: { width: 3, height: 2, depth: 2 }, rotation: [0, 0, 0], name: 'Box' });
    } else if (type === 'cylinder') {
      onChangeShape({ ...shape, type, dims: { semiMajorAxis: 1.5, semiMinorAxis: 1, height: 3 }, rotation: [0, 0, 0], name: 'Cylinder' });
    } else {
      onChangeShape({
        ...shape, type,
        dims: { ringRadiusX: 2, ringRadiusZ: 1.5, crossSection: 'circular', tubeRadiusX: 0.4, tubeRadiusY: 0.3, crossWidth: 0.6, crossHeight: 0.4 },
        rotation: [0, 0, 0],
        name: 'Torus',
      });
    }
  };

  const updateBoxDim = (key: keyof BoxDims, value: number) => {
    const dims = shape.dims as BoxDims;
    onChangeShape({ ...shape, dims: { ...dims, [key]: value } });
  };

  const updateCylDim = (key: keyof CylinderDims, value: number) => {
    const dims = shape.dims as CylinderDims;
    onChangeShape({ ...shape, dims: { ...dims, [key]: value } });
  };

  const updateTorusDim = (key: keyof TorusDims, value: number) => {
    const dims = shape.dims as TorusDims;
    onChangeShape({ ...shape, dims: { ...dims, [key]: value } });
  };

  const updateTorusCrossSection = (cs: CrossSectionType) => {
    const dims = shape.dims as TorusDims;
    onChangeShape({ ...shape, dims: { ...dims, crossSection: cs } });
  };

  return (
    <div className="panel shape-panel">
      <h3>Shape</h3>

      <div className="type-selector">
        {(['box', 'cylinder', 'torus'] as ShapeType[]).map((t) => (
          <button
            key={t}
            className={`type-btn ${shape.type === t ? 'active' : ''}`}
            onClick={() => updateType(t)}
          >
            {t === 'box' ? 'Box' : t === 'cylinder' ? 'Cylinder' : 'Torus'}
          </button>
        ))}
      </div>

      {shape.type === 'box' && (
        <div className="dim-inputs">
          <label>W <input type="number" value={(shape.dims as BoxDims).width} min={0.1} step={0.1}
            onChange={(e) => updateBoxDim('width', +e.target.value)} /></label>
          <label>H <input type="number" value={(shape.dims as BoxDims).height} min={0.1} step={0.1}
            onChange={(e) => updateBoxDim('height', +e.target.value)} /></label>
          <label>D <input type="number" value={(shape.dims as BoxDims).depth} min={0.1} step={0.1}
            onChange={(e) => updateBoxDim('depth', +e.target.value)} /></label>
        </div>
      )}

      {shape.type === 'cylinder' && (
        <>
          <div className="dim-inputs dim-inputs-2col">
            <label>半長軸 (Rx)
              <input type="number" value={(shape.dims as CylinderDims).semiMajorAxis} min={0.1} step={0.1}
                onChange={(e) => updateCylDim('semiMajorAxis', +e.target.value)} />
            </label>
            <label>半短軸 (Rz)
              <input type="number" value={(shape.dims as CylinderDims).semiMinorAxis} min={0.1} step={0.1}
                onChange={(e) => updateCylDim('semiMinorAxis', +e.target.value)} />
            </label>
          </div>
          <div className="dim-inputs">
            <label>高度
              <input type="number" value={(shape.dims as CylinderDims).height} min={0.1} step={0.1}
                onChange={(e) => updateCylDim('height', +e.target.value)} />
            </label>
          </div>
        </>
      )}

      {shape.type === 'torus' && (
        <>
          <div className="dim-inputs dim-inputs-2col">
            <label>環半長軸 (Rx)
              <input type="number" value={(shape.dims as TorusDims).ringRadiusX} min={0.2} step={0.1}
                onChange={(e) => updateTorusDim('ringRadiusX', +e.target.value)} />
            </label>
            <label>環半短軸 (Rz)
              <input type="number" value={(shape.dims as TorusDims).ringRadiusZ} min={0.2} step={0.1}
                onChange={(e) => updateTorusDim('ringRadiusZ', +e.target.value)} />
            </label>
          </div>

          <div className="cross-section-selector">
            <label>切面</label>
            <div className="type-selector">
              {(['circular', 'rectangular'] as CrossSectionType[]).map((cs) => (
                <button
                  key={cs}
                  className={`type-btn ${(shape.dims as TorusDims).crossSection === cs ? 'active' : ''}`}
                  onClick={() => updateTorusCrossSection(cs)}
                >
                  {cs === 'circular' ? '圓形' : '方形'}
                </button>
              ))}
            </div>
          </div>

          {(shape.dims as TorusDims).crossSection === 'circular' ? (
            <div className="dim-inputs dim-inputs-2col">
              <label>管半長軸 (Rr)
                <input type="number" value={(shape.dims as TorusDims).tubeRadiusX} min={0.05} step={0.05}
                  onChange={(e) => updateTorusDim('tubeRadiusX', +e.target.value)} />
              </label>
              <label>管半短軸 (Ry)
                <input type="number" value={(shape.dims as TorusDims).tubeRadiusY} min={0.05} step={0.05}
                  onChange={(e) => updateTorusDim('tubeRadiusY', +e.target.value)} />
              </label>
            </div>
          ) : (
            <div className="dim-inputs dim-inputs-2col">
              <label>切面寬
                <input type="number" value={(shape.dims as TorusDims).crossWidth} min={0.1} step={0.05}
                  onChange={(e) => updateTorusDim('crossWidth', +e.target.value)} />
              </label>
              <label>切面高
                <input type="number" value={(shape.dims as TorusDims).crossHeight} min={0.1} step={0.05}
                  onChange={(e) => updateTorusDim('crossHeight', +e.target.value)} />
              </label>
            </div>
          )}
        </>
      )}
    </div>
  );
}
