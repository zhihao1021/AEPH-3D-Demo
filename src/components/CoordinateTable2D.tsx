import { useState } from 'react';
import type { Point2D } from '../types';
import { formatNum2D, toXnFormat, toNodeFormat } from '../utils/grid2d';
import type { Elements2DResult } from '../utils/grid2d';

interface CoordinateTable2DProps {
  boundaryPoints: Point2D[];
  holePoints: Point2D[];
  elements: Elements2DResult;
}

const MAX_ROWS = 500;

function download(filename: string, text: string) {
  const blob = new Blob([text + '\n'], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function CoordinateTable2D({ boundaryPoints, holePoints, elements }: CoordinateTable2DProps) {
  const [tab, setTab] = useState<'xn' | 'node'>('xn');

  const points = [...boundaryPoints, ...holePoints];

  if (points.length === 0) {
    return (
      <div className="panel coordinate-panel">
        <h3>2D 布點座標</h3>
        <p className="empty-hint">設定形狀與分割數以產生布點座標。</p>
      </div>
    );
  }

  const quadratic = elements.elements.some((el) => el.length === 3);
  const shownPts = points.slice(0, MAX_ROWS);
  const shownEls = elements.elements.slice(0, MAX_ROWS);

  return (
    <div className="panel coordinate-panel">
      <div className="coordinate-header">
        <div className="coordinate-tabs">
          <button className={`tab-btn ${tab === 'xn' ? 'active' : ''}`} onClick={() => setTab('xn')}>
            座標 input_xn（{points.length}）
          </button>
          <button className={`tab-btn ${tab === 'node' ? 'active' : ''}`} onClick={() => setTab('node')}>
            元素 input_node（{elements.elements.length}）
          </button>
        </div>
        <div className="coordinate-actions">
          {tab === 'xn' ? (
            <>
              <button className="action-btn" title="複製 input_xn 格式（tab 分隔）"
                onClick={() => navigator.clipboard.writeText(toXnFormat(points)).catch(() => {})}>
                複製 input_xn
              </button>
              <button className="action-btn" title="下載 input_xn.txt"
                onClick={() => download('input_xn.txt', toXnFormat(points))}>
                下載 input_xn.txt
              </button>
              <button className="action-btn" title="複製 CSV"
                onClick={() => navigator.clipboard.writeText(
                  'x,y\n' + points.map((p) => `${formatNum2D(p.x)},${formatNum2D(p.y)}`).join('\n'),
                ).catch(() => {})}>
                複製 CSV
              </button>
            </>
          ) : (
            <>
              <button className="action-btn" title="複製 input_node 格式（tab 分隔）"
                onClick={() => navigator.clipboard.writeText(toNodeFormat(elements.elements)).catch(() => {})}>
                複製 input_node
              </button>
              <button className="action-btn" title="下載 input_node.txt"
                onClick={() => download('input_node.txt', toNodeFormat(elements.elements))}>
                下載 input_node.txt
              </button>
            </>
          )}
        </div>
      </div>

      {tab === 'xn' ? (
        <div className="coordinate-table-wrap">
          <table className="coordinate-table">
            <thead>
              <tr>
                <th>#</th>
                <th>X</th>
                <th>Y</th>
                <th>類型</th>
              </tr>
            </thead>
            <tbody>
              {shownPts.map((p, i) => (
                <tr key={i}>
                  <td className="idx">{i + 1}</td>
                  <td>{formatNum2D(p.x)}</td>
                  <td>{formatNum2D(p.y)}</td>
                  <td className="pt-kind">{i < boundaryPoints.length ? '邊界' : '孔洞'}</td>
                </tr>
              ))}
              {points.length > MAX_ROWS && (
                <tr>
                  <td colSpan={4} className="more-hint">
                    ⋯ 其餘 {points.length - MAX_ROWS} 點未顯示（複製 / 下載仍包含全部點）
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="coordinate-table-wrap">
          <table className="coordinate-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Node 1</th>
                <th>Node 2</th>
                {quadratic && <th>Node 3</th>}
                <th>類型</th>
              </tr>
            </thead>
            <tbody>
              {shownEls.map((el, i) => (
                <tr key={i}>
                  <td className="idx">{i + 1}</td>
                  {el.map((n, j) => (
                    <td key={j}>{n}</td>
                  ))}
                  {quadratic && el.length < 3 && <td />}
                  <td className="pt-kind">{i < elements.boundaryElementCount ? '邊界' : '孔洞'}</td>
                </tr>
              ))}
              {elements.elements.length > MAX_ROWS && (
                <tr>
                  <td colSpan={quadratic ? 5 : 4} className="more-hint">
                    ⋯ 其餘 {elements.elements.length - MAX_ROWS} 個 elements 未顯示（複製 / 下載仍包含全部）
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
