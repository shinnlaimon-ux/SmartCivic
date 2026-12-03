import { Card } from '../common/Card';

export function TrendLineChart({ title, data = [] }) {
  const width = 200;
  const height = 90;
  const padX = 8;
  const padY = 12;

  const counts = data.map((d) => d.count);
  const minVal = counts.length ? Math.min(...counts) : 0;
  const maxVal = counts.length ? Math.max(...counts) : 100;
  const range = Math.max(1, maxVal - minVal);

  const coords = data.map((point, index) => {
    const x =
      data.length <= 1
        ? width / 2
        : padX + (index * (width - padX * 2)) / (data.length - 1);
    const y =
      height - padY - ((point.count - minVal) / range) * (height - padY * 2);
    return { ...point, x: Math.round(x), y: Math.round(y) };
  });

  const pointsAttr = coords.map((c) => `${c.x},${c.y}`).join(' ');

  return (
    <Card>
      <h3>{title}</h3>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={title}
        style={{ width: '100%', height: 'auto' }}
      >
        <polyline
          points={pointsAttr}
          fill="none"
          stroke="#8FB3C4"
          strokeWidth="3"
        />
        {coords.map((pt) => (
          <circle key={pt.month} cx={pt.x} cy={pt.y} r="3.5" fill="var(--ac)" />
        ))}
      </svg>
      <div className="row" style={{ fontSize: 12 }}>
        {coords.map((pt) => (
          <span key={pt.month} style={{ color: 'var(--mu)' }}>
            {pt.month}: <b>{pt.count}</b>
          </span>
        ))}
      </div>
    </Card>
  );
}
