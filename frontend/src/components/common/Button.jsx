import { Link } from '../../routes/router';

export function Button({
  variant = 'primary',
  to,
  type = 'button',
  className = '',
  children,
  ...rest
}) {
  const variantClass =
    variant === 'secondary' || variant === 'outline'
      ? 's'
      : variant === 'danger' || variant === 'red'
        ? 'd'
        : variant === 'hero'
          ? 'hero-cta'
          : '';

  const classes = ['b', variantClass, className].filter(Boolean).join(' ');

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  );
}
