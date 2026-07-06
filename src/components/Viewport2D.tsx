import { useMemo } from 'react';
import type { Config2D, Point2D } from '../types';
import { getShape2DVertices, holeOutline2D, formatNum2D } from '../utils/grid2d';

interface Viewport2DProps {
  config: Config2D;
  boundaryPoints: Point2D[];
  holePoints: Point2D[];
}

export default function Viewport2D({ config, boundaryPoints, holePoints }: Viewport2DProps) {
  const vertices = useMemo(() => getShape2DVertices(config.shape), [config.shape]);
  const outline = useMemo(() => holeOutline2D(config.hole), [config.hole]);

  const view = useMemo(() => {
    const all = [...vertices, ...outline, ...boundaryPoints, ...holePoints];
    if (all.length === 0) return { minX: -1, minY: -1, size: 2 };
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const p of all) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }
    const size = Math.max(maxX - minX, maxY - minY, 0.01);
    const pad = size * 0.12;
    return {
      minX: (minX + maxX) / 2 - size / 2 - pad,
      minY: (minY + maxY) / 2 - size / 2 - pad,
      size: size + pad * 2,
    };
  }, [vertices, outline, boundaryPoints, holePoints]);

  // SVG y axis points down; flip by mapping (x, y) → (x, -y)
  const fy = (y: number) => -y;
  const r = view.size / 140;
  const strokeW = view.size / 400;

  const polygonPts = vertices.map((v) => `${v.x},${fy(v.y)}`).join(' ');
  const outlinePts = outline.map((p) => `${p.x},${fy(p.y)}`).join(' ');

  return (
    <div className="viewport2d">
      <svg
        viewBox={`${view.minX} ${-(view.minY + view.size)} ${view.size} ${view.size}`}
        preserveAspectRatio="xMidYMid meet"
      >
        {/* axes */}
        <line x1={view.minX} y1={0} x2={view.minX + view.size} y2={0}
          stroke="#33335a" strokeWidth={strokeW} />
        <line x1={0} y1={-(view.minY + view.size)} x2={0} y2={-view.minY}
          stroke="#33335a" strokeWidth={strokeW} />

        {/* plate outline */}
        <polygon points={polygonPts} fill="rgba(79,195,247,0.12)"
          stroke="#4fc3f7" strokeWidth={strokeW * 1.5} />

        {/* hole / crack outline */}
        {outline.length > 0 && (config.hole.type === 'crack' ? (
          <polyline points={outlinePts} fill="none" stroke="#b39ddb"
            strokeWidth={strokeW * 2} strokeDasharray={`${strokeW * 6} ${strokeW * 4}`} />
        ) : (
          <polygon points={outlinePts} fill="rgba(26,26,46,0.9)" stroke="#b39ddb"
            strokeWidth={strokeW * 1.5} strokeDasharray={`${strokeW * 6} ${strokeW * 4}`} />
        ))}

        {/* boundary points */}
        {boundaryPoints.map((p, i) => (
          <circle key={`b${i}`} cx={p.x} cy={fy(p.y)} r={r} fill="#ff5252">
            <title>{`#${i + 1}  (${formatNum2D(p.x)}, ${formatNum2D(p.y)})`}</title>
          </circle>
        ))}

        {/* hole points */}
        {holePoints.map((p, i) => (
          <circle key={`h${i}`} cx={p.x} cy={fy(p.y)} r={r} fill="#ffb74d">
            <title>{`#${boundaryPoints.length + i + 1}  (${formatNum2D(p.x)}, ${formatNum2D(p.y)})`}</title>
          </circle>
        ))}
      </svg>

      <div className="viewport2d-legend">
        <span><i className="dot" style={{ background: '#ff5252' }} />邊界點</span>
        {holePoints.length > 0 && (
          <span><i className="dot" style={{ background: '#ffb74d' }} />孔洞/裂縫點</span>
        )}
      </div>
    </div>
  );
}
