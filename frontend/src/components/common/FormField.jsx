export function FormField({
  label,
  htmlFor,
  error,
  maxLength,
  currentLength,
  children,
}) {
  return (
    <div>
      {label && <label htmlFor={htmlFor}>{label}</label>}
      {children}
      {typeof maxLength === 'number' && typeof currentLength === 'number' && (
        <p style={{ textAlign: 'right', fontSize: 13, marginTop: 4 }}>
          {currentLength} / {maxLength}
        </p>
      )}
      {error && (
        <span className="err" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
