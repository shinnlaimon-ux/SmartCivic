import { Card } from '../../components/common/Card';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { HeroBanner } from '../../components/domain/HeroBanner';
import { useAuth, useData } from '../../context/useAppContexts';
import { useTranslation } from '../../hooks/useTranslation';
import { Link } from '../../routes/router';

export function CitizenHomePage() {
  const { t, language } = useTranslation();
  const { citizenProfile } = useAuth();
  const { complaints, faqs, announcements } = useData();

  const total = complaints.length;
  const pending = complaints.filter(
    (c) => c.status === 'Submitted' || c.status === 'Under Review'
  ).length;
  const inProgress = complaints.filter((c) => c.status === 'In Progress').length;
  const resolved = complaints.filter((c) => c.status === 'Resolved').length;

  const recentComplaints = complaints.slice(0, 3);
  const shortcutFaqs = faqs.filter((f) => f.is_shortcut).slice(0, 3);
  const latestPublished = announcements.find((a) => a.status === 'Published');

  return (
    <>
      <HeroBanner
        title={t('home.welcome', {
          name: citizenProfile?.first_name || 'Citizen',
        })}
        subtitle={t('home.heroSubtitle')}
        ctaLabel={t('home.registerCta')}
        ctaTo="/register"
      />

      <div className="g4">
        <Card to="/register">
          <h3>{t('home.registerCta')}</h3>
          <p>{t('home.startNewReport')}</p>
        </Card>
        <Card to="/complaints">
          <h3>{t('home.trackCta')}</h3>
          <p>{t('home.seeLatestStatus')}</p>
        </Card>
        <Card to="/faq">
          <h3>{t('home.viewFaqs')}</h3>
          <p>{t('home.quickAnswers')}</p>
        </Card>
        <Card to="/announcements">
          <h3>{t('home.viewAnnouncements')}</h3>
          <p>{t('home.wardNews')}</p>
        </Card>
      </div>

      <div className="g4">
        <StatCard tinted label={t('home.totalComplaints')} value={total} />
        <StatCard tinted label={t('home.pending')} value={pending} />
        <StatCard tinted label={t('home.inProgress')} value={inProgress} />
        <StatCard tinted label={t('home.resolved')} value={resolved} />
      </div>

      <div className="cols">
        <Card>
          <h2>{t('home.recentComplaints')}</h2>
          {recentComplaints.length === 0 ? (
            <p>{t('common.noResults')}</p>
          ) : (
            recentComplaints.map((item) => (
              <div key={item.id} className="row">
                <Link
                  to={`/complaints/${item.id}`}
                  style={{ color: 'var(--tx)', textDecoration: 'none' }}
                >
                  <b>{item.id}</b> {item.title}
                </Link>
                <StatusBadge status={item.status} />
              </div>
            ))
          )}
        </Card>

        <Card>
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
          <h2 style={{ marginTop: 8 }}>{t('home.latestNews')}</h2>
          {latestPublished && (
            <Link
              to="/announcements"
              style={{ color: 'var(--mu)', textDecoration: 'none' }}
            >
              {latestPublished.title} · {latestPublished.department}
            </Link>
          )}
        </Card>
      </div>
    </>
  );
}
