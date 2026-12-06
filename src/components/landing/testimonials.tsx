'use client';

import { useEffect, useState } from 'react';
import { useLang } from '@/components/language-provider';

interface AppReview {
  id: number;
  reviewer_name: string;
  rating: number;
  comment: string;
  countries_visited: number;
  created_at: string;
}

function Stars({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5 text-gold text-sm">
      {[1, 2, 3, 4, 5].map(i => (
        <span key={i} className={i <= count ? 'text-gold' : 'text-white/15'}>★</span>
      ))}
    </div>
  );
}

export function Testimonials() {
  const { t } = useLang();
  const [reviews, setReviews] = useState<AppReview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/app-reviews')
      .then(r => r.json())
      .then(data => { if (Array.isArray(data)) setReviews(data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading || reviews.length === 0) return null;

  const avgRating = (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1);

  return (
    <section className="relative overflow-hidden">
      <div className="gradient-divider" />
      <div className="orb orb-gold w-[400px] h-[400px] top-[10%] right-[-80px]" />
      <div className="orb orb-teal w-[300px] h-[300px] bottom-[20%] left-[-60px]" />
      <div className="max-w-5xl mx-auto px-6 py-20 md:py-32 relative">
        <div className="text-center mb-14">
          <div className="text-xs text-teal uppercase tracking-[3px] mb-3 font-medium">{t('landing_testimonials_sub')}</div>
          <h2 className="font-[family-name:var(--font-playfair)] text-3xl md:text-[2.5rem] leading-tight">
            {t('landing_testimonials_title')}
          </h2>
          <div className="flex items-center justify-center gap-2 mt-4">
            <Stars count={Math.round(Number(avgRating))} />
            <span className="text-sm text-text-muted">{avgRating} from {reviews.length} review{reviews.length !== 1 ? 's' : ''}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {reviews.slice(0, 6).map(review => (
            <div
              key={review.id}
              className="testimonial-card feature-card border border-white/[0.06] rounded-2xl p-6"
            >
              <Stars count={review.rating} />
              <p className="text-sm text-text/80 mt-4 leading-relaxed italic">&ldquo;{review.comment}&rdquo;</p>
              <div className="flex items-center gap-3 mt-5 pt-4 border-t border-white/[0.06]">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gold/40 to-teal/15 text-gold flex items-center justify-center text-sm font-semibold shrink-0 shadow-[0_0_12px_rgba(201,169,110,0.2)]">
                  {review.reviewer_name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="text-sm font-medium">{review.reviewer_name}</div>
                  {review.countries_visited > 0 && (
                    <div className="text-[11px] text-text-muted">
                      🌍 {review.countries_visited} {review.countries_visited === 1 ? t('landing_country_visited') : t('landing_countries_visited')}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
