'use client';

import Link from 'next/link';
import { GlobeSection } from '@/components/landing/globe-section';
import { RecentTrips } from '@/components/landing/recent-trips';
import { Testimonials } from '@/components/landing/testimonials';
import { StampLogo } from '@/components/stamp-logo';
import { LandingNav } from '@/components/landing/landing-nav';
import { useLang } from '@/components/language-provider';

const FEATURES = [
  { icon: '🗺️', key: 'map' },
  { icon: '✈️', key: 'trips' },
  { icon: '👥', key: 'group' },
  { icon: '📔', key: 'journal' },
  { icon: '🤖', key: 'ai' },
  { icon: '📊', key: 'stats' },
  { icon: '🗺️', key: 'routes' },
  { icon: '🌐', key: 'lang' },
  { icon: '⏳', key: 'countdown' },
  { icon: '💱', key: 'currency' },
  { icon: '🕐', key: 'clock' },
  { icon: '🧳', key: 'packing' },
  { icon: '🌍', key: 'profile' },
  { icon: '🎨', key: 'themes' },
  { icon: '🔍', key: 'search' },
  { icon: '💬', key: 'chat' },
  { icon: '💰', key: 'budget' },
  { icon: '⭐', key: 'reviews' },
  { icon: '📱', key: 'offline' },
  { icon: '🔔', key: 'notifs' },
];

const STEPS = [
  { step: '1', key: 'step1' },
  { step: '2', key: 'step2' },
  { step: '3', key: 'step3' },
];

export function LandingContent({ isLoggedIn }: { isLoggedIn: boolean }) {
  const { t } = useLang();

  return (
    <>
      <LandingNav isLoggedIn={isLoggedIn} />

      {/* Hero with Globe */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 mesh-gradient" />
        <div className="absolute inset-0 bg-gradient-to-b from-gold/[0.08] via-teal/[0.04] to-transparent" />
        <div className="orb orb-gold w-[600px] h-[600px] top-[-100px] left-[-200px]" />
        <div className="orb orb-teal w-[500px] h-[500px] top-[100px] right-[-150px]" />
        <div className="orb orb-red w-[400px] h-[400px] bottom-[-100px] left-[30%]" />
        <div className="max-w-6xl mx-auto px-6 pt-20 pb-8 md:pt-28 md:pb-12 relative">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-4 items-center">
            <div className="text-center lg:text-left">
              <div className="relative inline-flex items-center gap-2 bg-gold/10 border border-gold/25 rounded-full px-4 py-1.5 text-xs text-gold mb-8 overflow-hidden">
                <div className="absolute inset-0 shimmer-border opacity-20 rounded-full" />
                <span className="relative">&#10024;</span> <span className="relative">{t('landing_badge')}</span>
              </div>
              <h1 className="font-[family-name:var(--font-playfair)] text-4xl md:text-5xl lg:text-[3.5rem] xl:text-[4rem] leading-[1.1] mb-6 tracking-[-0.02em]">
                {t('landing_hero_1')}
                <br />
                <span className="text-gradient-gold">{t('landing_hero_2')}</span>
              </h1>
              <p className="text-text-muted text-lg md:text-xl max-w-lg mb-10 leading-relaxed mx-auto lg:mx-0">
                {t('landing_hero_desc')}
              </p>
              <div className="flex flex-col sm:flex-row items-center lg:items-start justify-center lg:justify-start gap-4">
                <Link
                  href={isLoggedIn ? '/dashboard' : '/auth'}
                  className="px-8 py-3.5 bg-gold text-bg rounded-xl text-base font-semibold glow-gold hover:-translate-y-0.5 transition-all duration-300"
                >
                  {isLoggedIn ? t('landing_go_dashboard') : t('landing_start_free')}
                </Link>
                <a
                  href="#features"
                  className="px-8 py-3.5 border border-white/[0.12] rounded-xl text-base text-text-muted hover:text-text hover:border-gold/30 hover:bg-gold/[0.04] transition-all duration-300"
                >
                  {t('landing_see_features')}
                </a>
              </div>
            </div>
            <GlobeSection />
          </div>
        </div>
        <div className="text-center pb-8 md:pb-12">
          <span className="text-[11px] text-text-muted/60">{t('landing_drag_hint')}</span>
        </div>
      </section>

      {/* Recent published trips */}
      <section className="relative">
        <div className="gradient-divider" />
        <RecentTrips />
      </section>

      {/* Features */}
      <section id="features" className="relative overflow-hidden">
        <div className="absolute inset-0 mesh-gradient opacity-50" />
        <div className="orb orb-teal w-[500px] h-[500px] top-[20%] left-[-100px]" />
        <div className="orb orb-gold w-[400px] h-[400px] bottom-[10%] right-[-80px]" />
        <div className="max-w-5xl mx-auto px-6 py-20 md:py-32 relative">
          <div className="text-center mb-16">
            <div className="text-xs text-teal uppercase tracking-[3px] mb-3 font-medium">{t('landing_features_sub')}</div>
            <h2 className="font-[family-name:var(--font-playfair)] text-3xl md:text-[2.5rem] leading-tight">
              {t('landing_features_title_1')} <span className="text-gradient-gold">{t('landing_features_title_2')}</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
            {FEATURES.map((f, i) => (
              <div key={f.key} className="feature-card border border-white/[0.08] rounded-2xl p-6 group">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gold/20 to-teal/10 border border-gold/20 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 group-hover:from-gold/30 group-hover:to-teal/20 group-hover:shadow-[0_0_20px_rgba(201,169,110,0.2)] transition-all duration-400">
                  {f.icon}
                </div>
                <h3 className="font-medium text-[15px] mb-2">{t(`landing_feat_${f.key}`)}</h3>
                <p className="text-sm text-text-muted leading-relaxed">{t(`landing_feat_${f.key}_desc`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="relative overflow-hidden">
        <div className="gradient-divider" />
        <div className="absolute inset-0 bg-gradient-to-br from-gold/[0.06] via-bg/50 to-teal/[0.04]" />
        <div className="orb orb-gold w-[500px] h-[500px] top-[-50px] right-[-100px]" />
        <div className="max-w-4xl mx-auto px-6 py-20 md:py-32 relative">
          <div className="text-center mb-16">
            <div className="text-xs text-teal uppercase tracking-[3px] mb-3 font-medium">{t('landing_steps_sub')}</div>
            <h2 className="font-[family-name:var(--font-playfair)] text-3xl md:text-[2.5rem] leading-tight">
              {t('landing_steps_title_1')} <span className="text-gradient-gold">{t('landing_steps_title_2')}</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-6 left-[calc(16.67%+24px)] right-[calc(16.67%+24px)] h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
            {STEPS.map(s => (
              <div key={s.step} className="text-center step-card">
                <div className="w-14 h-14 bg-gradient-to-br from-gold/25 to-gold/10 border border-gold/30 rounded-full flex items-center justify-center text-gold font-[family-name:var(--font-playfair)] text-xl mx-auto mb-5 relative step-pulse">
                  {s.step}
                </div>
                <h3 className="font-medium text-base mb-2">{t(`landing_${s.key}`)}</h3>
                <p className="text-sm text-text-muted leading-relaxed max-w-[260px] mx-auto">{t(`landing_${s.key}_desc`)}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="gradient-divider" />
      </section>

      {/* Testimonials */}
      <Testimonials />

      {/* CTA */}
      <section className="relative py-20 md:py-32 overflow-hidden">
        <div className="absolute inset-0 mesh-gradient" />
        <div className="absolute inset-0 bg-gradient-to-t from-gold/[0.08] via-teal/[0.03] to-transparent" />
        <div className="orb orb-gold w-[600px] h-[600px] top-[-200px] left-[20%]" />
        <div className="orb orb-teal w-[400px] h-[400px] bottom-[-100px] right-[10%]" />
        <div className="max-w-3xl mx-auto px-6 text-center relative">
          <h2 className="font-[family-name:var(--font-playfair)] text-3xl md:text-5xl mb-5 tracking-[-0.02em]">
            {t('landing_cta_title_1')} <span className="text-gradient-gold">{t('landing_cta_title_2')}</span>?
          </h2>
          <p className="text-text-muted text-lg mb-10 max-w-xl mx-auto leading-relaxed">
            {t('landing_cta_desc')}
          </p>
          {isLoggedIn ? (
            <Link
              href="/dashboard"
              className="inline-block px-10 py-4 bg-gold text-bg rounded-xl text-base font-semibold glow-gold hover:-translate-y-0.5 transition-all duration-300"
            >
              {t('landing_back_dashboard')}
            </Link>
          ) : (
            <Link
              href="/auth"
              className="inline-block px-10 py-4 bg-gold text-bg rounded-xl text-base font-semibold glow-gold hover:-translate-y-0.5 transition-all duration-300"
            >
              {t('landing_cta_btn')}
            </Link>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative py-12 md:py-16 px-6">
        <div className="gradient-divider" />
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 mb-10">
            <div>
              <div className="mb-4">
                <StampLogo size="sm" />
              </div>
              <p className="text-xs text-text-muted leading-relaxed">
                {t('landing_footer_desc')}
              </p>
            </div>
            <div>
              <div className="text-xs text-text-muted uppercase tracking-wider mb-3">{t('landing_footer_product')}</div>
              <div className="flex flex-col gap-2">
                <Link href="/explore" className="text-sm text-text-muted hover:text-gold transition-colors">{t('landing_explore')}</Link>
                <Link href="/help" className="text-sm text-text-muted hover:text-gold transition-colors">{t('landing_footer_help')}</Link>
                <Link href="/auth" className="text-sm text-text-muted hover:text-gold transition-colors">{t('landing_footer_signup')}</Link>
              </div>
            </div>
            <div>
              <div className="text-xs text-text-muted uppercase tracking-wider mb-3">{t('landing_footer_features')}</div>
              <div className="flex flex-col gap-2">
                <span className="text-sm text-text-muted">{t('landing_footer_tracker')}</span>
                <span className="text-sm text-text-muted">{t('landing_footer_journal')}</span>
                <span className="text-sm text-text-muted">{t('landing_footer_routes')}</span>
                <span className="text-sm text-text-muted">{t('landing_footer_group')}</span>
              </div>
            </div>
            <div>
              <div className="text-xs text-text-muted uppercase tracking-wider mb-3">{t('landing_footer_support')}</div>
              <div className="flex flex-col gap-2">
                <Link href="/help" className="text-sm text-text-muted hover:text-gold transition-colors">{t('landing_footer_faq')}</Link>
                <Link href="/feedback" className="text-sm text-text-muted hover:text-gold transition-colors">{t('landing_footer_feedback')}</Link>
              </div>
            </div>
          </div>
          <div className="border-t border-white/[0.06] pt-6 text-center text-xs text-text-muted">
            &copy; {new Date().getFullYear()} Stampomad. {t('landing_footer_copyright')}
          </div>
        </div>
      </footer>
    </>
  );
}
