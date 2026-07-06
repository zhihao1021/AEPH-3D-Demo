import type { Point3D } from '../types';

interface CoordinateTableProps {
  points: Point3D[];
}

export default function CoordinateTable({ points }: CoordinateTableProps) {
  const handleCopy = () => {
    const csv = 'x,y,z\n' + points.map((p) => `${p.x},${p.y},${p.z}`).join('\n');
    navigator.clipboard.writeText(csv).catch(() => {});
  };

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(points, null, 2)).catch(() => {});
  };

  if (points.length === 0) {
    return (
      <div className="panel coordinate-panel">
        <h3>Sampling Coordinates</h3>
        <p className="empty-hint">
          Add shapes and configure a grid to generate coordinates.
        </p>
      </div>
    );
  }

  return (
    <div className="panel coordinate-panel">
      <div className="coordinate-header">
        <h3>Sampling Coordinates ({points.length} pts)</h3>
        <div className="coordinate-actions">
          <button className="action-btn" onClick={handleCopy} title="Copy as CSV">
            Copy CSV
          </button>
          <button className="action-btn" onClick={handleCopyJson} title="Copy as JSON">
            Copy JSON
          </button>
        </div>
      </div>

      <div className="coordinate-table-wrap">
        <table className="coordinate-table">
          <thead>
            <tr>
              <th>#</th>
              <th>X</th>
              <th>Y</th>
              <th>Z</th>
            </tr>
          </thead>
          <tbody>
            {points.map((p, i) => (
              <tr key={i}>
                <td className="idx">{i + 1}</td>
                <td>{p.x}</td>
                <td>{p.y}</td>
                <td>{p.z}</td>
              </tr>
            ))}
            {points.length > 100 && (
              <tr>
                <td colSpan={4} className="more-hint">
                  ... and {points.length - 100} more points
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
