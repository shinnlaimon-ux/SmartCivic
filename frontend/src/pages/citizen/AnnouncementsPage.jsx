import { useState } from 'react';
import { Card } from '../../components/common/Card';
import { FilterChip } from '../../components/common/FilterChip';
import { AnnouncementCard } from '../../components/domain/AnnouncementCard';
import { AnnouncementDetail } from '../../components/domain/AnnouncementDetail';
import { HeroBanner } from '../../components/domain/HeroBanner';
import { useData } from '../../context/useAppContexts';
import { useTranslation } from '../../hooks/useTranslation';

export function AnnouncementsPage() {
  const { t } = useTranslation();
  const { announcements, config } = useData();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedId, setSelectedId] = useState(null);

  const categories = config?.announcementCategories || [
    'All',
    'Water',
    'Roads',
    'Health',
    'Events',
    'Services',
  ];

  const published = announcements.filter((a) => a.status === 'Published');
  const featured = published.find((a) => a.isFeatured) || published[0];

  const gridItems = published.filter((item) => {
    if (category !== 'All' && item.category !== category) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.department.toLowerCase().includes(q)
    );
  });

  const activeDetail =
    published.find((a) => a.id === selectedId) ||
    gridItems.find((a) => !a.isFeatured) ||
    gridItems[0] ||
    featured;

  return (
    <>
      <h1>{t('announcements.heading')}</h1>

      {featured && (
        <HeroBanner
          badge={`${t('announcements.featuredBadge')} · ${featured.category}`}
          title={featured.title}
          subtitle={`${featured.department} · ${featured.publishedDate}`}
          ctaLabel={t('common.readMore')}
          onCtaClick={() => setSelectedId(featured.id)}
        />
      )}

      <Card>
        <input
          className="f"
          placeholder={t('announcements.searchPlaceholder')}
          aria-label="Search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="row" style={{ justifyContent: 'flex-start' }}>
          {categories.map((cat) => (
            <FilterChip
              key={cat}
              active={category === cat}
              onClick={() => setCategory(cat)}
            >
              {cat === 'All' ? t('common.all') : cat}
            </FilterChip>
          ))}
        </div>
      </Card>

      <div className="g3">
        {gridItems.map((item) => (
          <AnnouncementCard
            key={item.id}
            announcement={item}
            onReadMore={(chosen) => setSelectedId(chosen.id)}
          />
        ))}
      </div>

      <AnnouncementDetail
        announcement={activeDetail}
        allAnnouncements={published}
        onSelectRelated={(rel) => setSelectedId(rel.id)}
      />
    </>
  );
}
