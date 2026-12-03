import { useTranslation } from '../../hooks/useTranslation';
import { Button } from './Button';

export function AccordionItem({
  question,
  answer,
  defaultOpen = false,
  feedback,
  onFeedback,
}) {
  const { t } = useTranslation();

  return (
    <details open={defaultOpen}>
      <summary>{question}</summary>
      <p style={{ margin: '8px 0' }}>{answer}</p>
      <div className="row" style={{ justifyContent: 'flex-start', marginTop: 8 }}>
        <span>{t('faq.wasHelpful')}</span>
        <Button
          variant={feedback === 'helpful' ? 'primary' : 'secondary'}
          onClick={() => onFeedback?.(true)}
        >
          {t('faq.helpful')}
        </Button>
        <Button
          variant={feedback === 'not_helpful' ? 'primary' : 'secondary'}
          onClick={() => onFeedback?.(false)}
        >
          {t('faq.notHelpful')}
        </Button>
        {feedback && (
          <span style={{ fontSize: 13, fontWeight: 600 }}>
            {t('faq.thanksFeedback')}
          </span>
        )}
      </div>
    </details>
  );
}
