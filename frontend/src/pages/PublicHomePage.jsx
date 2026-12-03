import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { useData } from '../context/useAppContexts';
import { useTranslation } from '../hooks/useTranslation';
import { Link } from '../routes/router';

export function PublicHomePage() {
  const { t, language } = useTranslation();
  const { faqs, announcements } = useData();

  const shortcutFaqs = faqs.filter((f) => f.is_shortcut).slice(0, 3);
  const publishedNews = announcements
    .filter((a) => a.status === 'Published')
    .slice(0, 3);

  return (
    <>
      <div className="hero">
        <span className="bd sub">SmartCivic · Ward Portal</span>
        <h1>SmartCivic Municipal Grievance &amp; Ward Portal</h1>
        <p>
          Report civic problems, track complaint resolution progress with
          departmental SLAs, and stay informed on ward announcements in English,
          हिन्दी, or ਪੰਜਾਬੀ.
        </p>
        <div className="row" style={{ justifyContent: 'flex-start' }}>
          <Button variant="hero" to="/login">
            {t('nav.login')}
          </Button>
          <Button
            variant="secondary"
            to="/signup"
            style={{ color: '#fff', borderColor: '#c8d9e6' }}
          >
            Create an Account
          </Button>
        </div>
      </div>

      <div className="g3">
        <Card>
          <h3>1. Register &amp; Report</h3>
          <p>
            Create a citizen account and submit structured complaints across
            Water Supply, Streetlights, Sanitation, Roads, and Property Tax.
          </p>
        </Card>
        <Card>
          <h3>2. Track Resolution SLA</h3>
          <p>
            Follow every status update, assigned department officer, and staff
            response on your complaint timeline using your unique Tracking ID.
          </p>
        </Card>
        <Card>
          <h3>3. Ward Updates &amp; FAQs</h3>
          <p>
            Browse verified municipal procedures in English, हिन्दी, or ਪੰਜਾਬੀ
            and read official ward notices without waiting in line.
          </p>
        </Card>
      </div>

      <div className="cols">
        <Card>
          <h2>{t('home.latestNews')}</h2>
          {publishedNews.length === 0 ? (
            <p>{t('common.noResults')}</p>
          ) : (
            publishedNews.map((item) => (
              <div key={item.id} className="row">
                <div>
                  <b>{item.title}</b>
                  <p style={{ fontSize: 13 }}>
                    {item.department} · {item.published_date}
                  </p>
                </div>
                <Button variant="secondary" to="/announcements">
                  {t('common.readMore')}
                </Button>
              </div>
            ))
          )}
        </Card>

        <Card tinted>
          <h2>{t('home.faqShortcuts')}</h2>
          {shortcutFaqs.map((faq) => {
            const localized =
              faq.translations?.[language] || faq.translations?.en;
            return (
              <Link key={faq.id} to="/faq" style={{ color: 'var(--tx)' }}>
                {localized?.question}
              </Link>
            );
          })}
          <Button variant="secondary" to="/faq">
            {t('home.viewFaqs')}
          </Button>
        </Card>
      </div>
    </>
  );
}
