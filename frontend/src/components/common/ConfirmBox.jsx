import { Button } from './Button';
import { Card } from './Card';

export function ConfirmBox({
  title,
  message,
  cancelLabel = 'Cancel',
  confirmLabel = 'Confirm',
  confirmVariant = 'primary',
  onCancel,
  onConfirm,
}) {
  return (
    <Card tinted>
      <h3>{title}</h3>
      <p>{message}</p>
      <div className="row" style={{ justifyContent: 'flex-start' }}>
        <Button variant="secondary" onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button variant={confirmVariant} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Card>
  );
}
