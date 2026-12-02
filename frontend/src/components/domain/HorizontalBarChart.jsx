import { Card } from '../common/Card';

export function HorizontalBarChart({ title, items = [] }) {
  return (
    <Card>
      <h3>{title}</h3>
      {items.map((item) => (
        <div key={item.label} className="hb">
          <span>{item.label}</span>
          <i style={{ width: `${Math.max(4, Math.min(100, item.percentage))}%` }} />
          <b>{item.count}</b>
        </div>
      ))}
    </Card>
  );
}
