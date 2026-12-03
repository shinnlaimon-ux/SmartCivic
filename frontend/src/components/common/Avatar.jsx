export function Avatar({ initials = 'SC', name = 'User', size = 'md', className = '' }) {
  const style =
    size === 'lg'
      ? { width: 72, height: 72, fontSize: 24 }
      : undefined;

  return (
    <span
      className={`av ${className}`.trim()}
      style={style}
      role="img"
      aria-label={`Profile: ${name}`}
    >
      {initials}
    </span>
  );
}
