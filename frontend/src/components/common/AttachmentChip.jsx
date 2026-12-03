export function AttachmentChip({ name, size, onRemove }) {
  const label = size ? `${name} · ${size}` : name;

  if (onRemove) {
    return (
      <button
        type="button"
        className="chip"
        onClick={(e) => {
          e.stopPropagation();
          onRemove(name);
        }}
        title={`Remove ${name}`}
      >
        {label} · Remove
      </button>
    );
  }

  return <span className="chip">{label}</span>;
}
