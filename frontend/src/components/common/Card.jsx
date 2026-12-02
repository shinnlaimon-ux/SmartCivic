import { Link } from '../../routes/router';

export function Card({ tinted = false, to, className = '', children, ...rest }) {
  const classes = ['c', tinted ? 'bg' : '', className].filter(Boolean).join(' ');

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  return (
    <div className={classes} {...rest}>
      {children}
    </div>
  );
}
