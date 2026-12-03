export function FilterChip({ active = false, onClick, children, className = '' }) {
  return (
    <button
      type="button"
      className={`chip ${active ? 'on' : ''} ${className}`.trim()}
      onClick={onClick}
      aria-pressed={active}
    >
      {children}
    </button>
  );
}
