import { useState } from 'react';
import { AccordionItem } from '../../components/common/AccordionItem';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { FilterChip } from '../../components/common/FilterChip';
import { FormField } from '../../components/common/FormField';
import { useAuth, useData } from '../../context/useAppContexts';
import { useTranslation } from '../../hooks/useTranslation';

export function FaqPage() {
  const { t, language } = useTranslation();
  const { isAuthenticated } = useAuth();
  const { faqs, config, faqFeedback, submitFaqFeedback } = useData();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = config?.faqCategories || [
    'All',
    'Complaint Registration',
    'Complaint Tracking',
    'Account and Profile',
    'Government Services',
    'General Information',
  ];

  const filteredFaqs = faqs.filter((item) => {
    if (selectedCategory !== 'All' && item.category !== selectedCategory) {
      return false;
    }
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const tr = item.translations?.[language] || item.translations?.en;
    return (
      tr?.question?.toLowerCase().includes(q) ||
      tr?.answer?.toLowerCase().includes(q) ||
      item.intent_name?.toLowerCase().includes(q)
    );
  });

  return (
    <>
      <h1>{t('faq.heading')}</h1>

      <Card>
        <FormField label={t('faq.askLabel')} htmlFor="faq-search">
          <input
            id="faq-search"
            className="f"
            placeholder={t('faq.askPlaceholder')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </FormField>

        <div className="row" style={{ justifyContent: 'flex-start' }}>
          {categories.map((cat) => (
            <FilterChip
              key={cat}
              active={selectedCategory === cat}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat === 'All' ? t('common.all') : cat}
            </FilterChip>
          ))}
        </div>
      </Card>

      {filteredFaqs.map((faq) => {
        const localized = faq.translations?.[language] || faq.translations?.en;
        return (
          <AccordionItem
            key={faq.id}
            question={localized?.question}
            answer={localized?.answer}
            defaultOpen={faq.default_open}
            feedback={faqFeedback[faq.id]}
            onFeedback={(helpful) => submitFaqFeedback(faq.id, helpful)}
          />
        );
      })}

      <Card tinted>
        <h3>{t('faq.noAnswerTitle')}</h3>
        <p>{t('faq.noAnswerBody')}</p>
        <div className="row" style={{ justifyContent: 'flex-start' }}>
          <Button to={isAuthenticated ? '/register' : '/login'}>
            {t('home.registerCta')}
          </Button>
          <Button variant="secondary" to={isAuthenticated ? '/profile' : '/signup'}>
            {isAuthenticated ? t('faq.contactSupport') : 'Create an Account'}
          </Button>
        </div>
      </Card>
    </>
  );
}
