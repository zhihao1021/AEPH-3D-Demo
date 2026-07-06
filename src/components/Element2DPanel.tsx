import type { Config2D, ElementOrder2D } from '../types';
import type { Elements2DResult } from '../utils/grid2d';

interface Element2DPanelProps {
  config: Config2D;
  elements: Elements2DResult;
  onChange: (config: Config2D) => void;
}

const ORDER_LABELS: Record<ElementOrder2D, string> = {
  linear: '線性（2 nodes）',
  quadratic: '二次（3 nodes）',
};

export default function Element2DPanel({ config, elements, onChange }: Element2DPanelProps) {
  return (
    <div className="panel grid-panel">
      <h3>元素設定（input_node）</h3>

      <div className="type-selector">
        {(['linear', 'quadratic'] as ElementOrder2D[]).map((o) => (
          <button
            key={o}
            className={`type-btn ${config.elementOrder === o ? 'active' : ''}`}
            onClick={() => onChange({ ...config, elementOrder: o })}
          >
            {ORDER_LABELS[o]}
          </button>
        ))}
      </div>

      <p className="field-hint">
        每邊 elements 頭尾相接，跨角點不相連；孔洞 elements 接續邊界編號並閉合回孔洞第一點。
      </p>

      {elements.warnings.map((w, i) => (
        <p className="field-warning" key={i}>⚠ {w}</p>
      ))}

      <div className="grid-info">
        <p className="point-count point-count-2d">
          <span>邊界元素：<strong>{elements.boundaryElementCount}</strong></span>
          {elements.holeElementCount > 0 && (
            <span>孔洞元素：<strong>{elements.holeElementCount}</strong></span>
          )}
          <span>合計：<strong>{elements.elements.length}</strong></span>
        </p>
      </div>
    </div>
  );
}
