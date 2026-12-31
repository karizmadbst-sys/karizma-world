import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  FolderOpen,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import {
  CATEGORY_ARTWORK,
  HERO_ARTWORK,
  type Project,
  type ProjectCategory,
  type SiteSettings,
} from '../types/project';
import { ProjectCard } from '../components/ProjectCard';
import { SocialLinksBar } from '../components/SocialLinksBar';

interface HomePageProps {
  projects: Project[];
  settings: SiteSettings;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function HomePage({ projects, settings, loading, error, onRetry }: HomePageProps) {
  const { lang, dir, t, getCategoryLabel } = useLanguage();
  const { isAdmin } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [catImgFailed, setCatImgFailed] = useState<Partial<Record<Exclude<ProjectCategory, 'other'>, boolean>>>({});

  useEffect(() => {
    setHeroImgFailed(false);
  }, [settings.heroImageUrl]);

  useEffect(() => {
    setCatImgFailed({});
  }, [
    settings.catWebsitesImageUrl,
    settings.catGamesImageUrl,
    settings.catApplicationsImageUrl,
    settings.catToolsImageUrl,
  ]);

  const activeHeroImage =
    settings.heroImageUrl && !heroImgFailed ? settings.heroImageUrl : HERO_ARTWORK;

  const featuredProjects = useMemo(
    () => projects.filter((p) => p.featured),
    [projects]
  );

  const countsByCategory = useMemo(() => {
    const counts: Record<ProjectCategory, number> = {
      websites: 0,
      games: 0,
      applications: 0,
      tools: 0,
      other: 0,
    };
    for (const p of projects) {
      counts[p.category] = (counts[p.category] || 0) + 1;
    }
    return counts;
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        (p.titleAr ?? '').toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.descriptionAr ?? '').toLowerCase().includes(q)
      );
    });
  }, [projects, searchQuery]);

  const categoryCards: Array<{
    key: Exclude<ProjectCategory, 'other'>;
    desc: string;
    image: string;
  }> = [
    {
      key: 'websites',
      desc: t('catWebsitesDesc'),
      image:
        settings.catWebsitesImageUrl && !catImgFailed.websites
          ? settings.catWebsitesImageUrl
          : CATEGORY_ARTWORK.websites,
    },
    {
      key: 'games',
      desc: t('catGamesDesc'),
      image:
        settings.catGamesImageUrl && !catImgFailed.games
          ? settings.catGamesImageUrl
          : CATEGORY_ARTWORK.games,
    },
    {
      key: 'applications',
      desc: t('catApplicationsDesc'),
      image:
        settings.catApplicationsImageUrl && !catImgFailed.applications
          ? settings.catApplicationsImageUrl
          : CATEGORY_ARTWORK.applications,
    },
    {
      key: 'tools',
      desc: t('catToolsDesc'),
      image:
        settings.catToolsImageUrl && !catImgFailed.tools
          ? settings.catToolsImageUrl
          : CATEGORY_ARTWORK.tools,
    },
  ];

  const heroTitle =
    lang === 'ar'
      ? settings.heroTitleAr || t('heroTitle')
      : settings.heroTitleEn || t('heroTitle');

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="relative">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-purple-950/10 dark:border-purple-400/12">
        <div className="pointer-events-none absolute inset-0 karizma-hero-aura" />
        <div className="pointer-events-none absolute inset-0 karizma-grid-bg opacity-60" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12 pb-12 lg:pt-20 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Copy Column */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 flex flex-col justify-center"
            >
              <h1 className="font-display text-[clamp(2rem,6vw,3.9rem)] font-extrabold leading-[1.08] tracking-tight text-[#110A1E] dark:text-white">
                {heroTitle}
              </h1>
              <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollToSection('all-projects')}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] dark:bg-[#8B5CF6] dark:hover:bg-[#7C3AED] px-6 text-sm font-semibold text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
                >
                  <span>{t('heroExplore')}</span>
                  <ArrowRight className={`h-4 w-4 ${dir === 'rtl' ? 'rotate-180' : ''}`} />
                </button>
                {featuredProjects.length > 0 && (
                  <button
                    type="button"
                    onClick={() => scrollToSection('featured-projects')}
                    className="inline-flex min-h-12 items-center justify-center rounded-xl border border-purple-950/15 dark:border-purple-400/25 bg-white/70 dark:bg-[#140C24]/70 hover:border-purple-500/50 px-6 text-sm font-semibold text-[#110A1E] dark:text-white transition-colors cursor-pointer"
                  >
                    {t('heroFeaturedCta')}
                  </button>
                )}
              </div>
              <SocialLinksBar settings={settings} className="mt-6" />
            </motion.div>

            {/* Right Visual Column */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <div className="relative h-full min-h-[260px] sm:min-h-[360px] lg:min-h-[420px] overflow-hidden rounded-2xl border border-purple-400/20 bg-[#090512] shadow-2xl shadow-purple-950/30">
                <img
                  src={activeHeroImage}
                  alt={t('brand')}
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06040A]/65 via-transparent to-transparent" />
              </div>
            </motion.div>
          </div>

        </div>
      </section>

      {/* SEARCH & CATEGORY UNIVERSES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10">
        <div className="mb-8 flex justify-end">
          {/* Search Bar */}
          <div className="relative w-full lg:w-96 shrink-0">
            <Search
              className={`pointer-events-none absolute top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 ${
                dir === 'rtl' ? 'right-3.5' : 'left-3.5'
              }`}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('searchPlaceholder')}
              aria-label={t('searchPlaceholder')}
              className={`w-full h-11 rounded-xl border border-purple-950/12 dark:border-purple-400/20 bg-white dark:bg-[#110B1D] text-sm text-[#110A1E] dark:text-white placeholder:text-zinc-400 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/25 ${
                dir === 'rtl' ? 'pr-10 pl-10' : 'pl-10 pr-10'
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={t('clearFilters')}
                className={`absolute top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-white cursor-pointer ${
                  dir === 'rtl' ? 'left-2.5' : 'right-2.5'
                }`}
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:gap-3.5 lg:gap-5">
          {categoryCards.map((cat) => {
            const count = countsByCategory[cat.key];
            return (
              <Link
                key={cat.key}
                to={`/category/${cat.key}`}
                className="group relative h-20 sm:h-24 md:h-36 lg:h-48 overflow-hidden rounded-xl sm:rounded-2xl border border-purple-950/10 dark:border-purple-400/18 bg-[#0C0716] karizma-glow-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
              >
                <img
                  src={cat.image}
                  alt={getCategoryLabel(cat.key)}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setCatImgFailed((prev) => ({ ...prev, [cat.key]: true }))
                  }
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/20" />
                <div className="absolute inset-x-0 bottom-0 p-2 sm:p-3.5 lg:p-5 flex flex-col justify-end min-w-0">
                  <p className="text-[10px] sm:text-xs font-medium text-purple-300 tabular-nums leading-none mb-0.5 sm:mb-1 truncate">
                    {loading ? '—' : count}
                    <span className="hidden sm:inline">
                      {' '}
                      {count === 1 ? t('projectCountSingle') : t('projectCountPlural')}
                    </span>
                  </p>
                  <div className="flex items-center justify-between gap-1 lg:gap-2 min-w-0">
                    <h3 className="font-display text-[11px] sm:text-sm md:text-base lg:text-xl font-bold text-white leading-tight truncate">
                      {getCategoryLabel(cat.key)}
                    </h3>
                    <ArrowRight
                      className={`hidden sm:block h-3.5 w-3.5 md:h-4 md:w-4 text-purple-300 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 ${
                        dir === 'rtl' ? 'rotate-180 group-hover:-translate-x-0.5' : ''
                      }`}
                    />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FEATURED PROJECTS */}
      {!loading && !error && featuredProjects.length > 0 && (
        <section
          id="featured-projects"
          className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20 scroll-mt-20"
        >
          <div className="mb-8">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#110A1E] dark:text-white">
              {t('featuredTitle')}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
              {t('featuredSubtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProjects.map((project) => (
              <ProjectCard key={project.id} project={project} featuredStyle />
            ))}
          </div>
        </section>
      )}

      {/* ALL PROJECTS */}
      {(loading || error || projects.length > 0 || isAdmin) && (
      <section
        id="all-projects"
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-14 scroll-mt-20"
      >
        {/* States: Loading / Error / Empty DB / Empty Search / Results */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-live="polite">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="overflow-hidden rounded-2xl border border-purple-950/10 dark:border-purple-400/14 bg-white dark:bg-[#110B1D] animate-pulse"
              >
                <div className="aspect-[16/10] bg-purple-100 dark:bg-[#1B122E]" />
                <div className="p-6 space-y-3">
                  <div className="h-3 w-24 rounded bg-purple-100 dark:bg-[#1F1536]" />
                  <div className="h-5 w-3/4 rounded bg-purple-100 dark:bg-[#1F1536]" />
                  <div className="h-3 w-full rounded bg-purple-100 dark:bg-[#1F1536]" />
                  <div className="h-10 w-full rounded-xl bg-purple-100 dark:bg-[#1F1536] mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-300 dark:border-red-500/30 bg-red-50/70 dark:bg-red-500/8 p-8 text-center">
            <h3 className="font-display text-xl font-bold text-red-700 dark:text-red-300">
              {t('errorLoadTitle')}
            </h3>
            <p className="mt-2 text-sm text-red-600/90 dark:text-red-200/80 max-w-lg mx-auto">
              {error}
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 text-sm font-semibold transition-colors cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" />
              {t('retry')}
            </button>
          </div>
        ) : projects.length === 0 ? (
          isAdmin ? (
            <div className="rounded-2xl border border-purple-950/10 dark:border-purple-400/18 bg-white dark:bg-[#110B1D] px-6 py-16 text-center">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-100 dark:bg-purple-500/15 text-[#7C3AED] dark:text-[#C084FC]">
                <FolderOpen className="h-7 w-7" />
              </div>
              <h3 className="font-display text-2xl font-bold text-[#110A1E] dark:text-white">
                {t('emptyTitle')}
              </h3>
              <p className="mt-2.5 max-w-lg mx-auto text-sm sm:text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                {t('emptySubtitle')}
              </p>
              <Link
                to="/admin"
                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] dark:bg-[#8B5CF6] dark:hover:bg-[#7C3AED] px-6 py-3 text-sm font-semibold text-white transition-colors"
              >
                <span>{t('openAdmin')}</span>
                <ArrowRight className={`h-4 w-4 ${dir === 'rtl' ? 'rotate-180' : ''}`} />
              </Link>
            </div>
          ) : null
        ) : filteredProjects.length === 0 ? (
          <div className="rounded-2xl border border-purple-950/10 dark:border-purple-400/18 bg-white dark:bg-[#110B1D] px-6 py-14 text-center">
            <h3 className="font-display text-xl font-bold text-[#110A1E] dark:text-white">
              {t('emptySearchTitle')}
            </h3>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              {t('emptySearchSubtitle')}
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="mt-5 inline-flex items-center gap-2 rounded-xl border border-purple-500/30 px-5 py-2.5 text-sm font-semibold text-[#6D28D9] dark:text-[#C084FC] hover:bg-purple-500/10 transition-colors cursor-pointer"
            >
              {t('clearFilters')}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </section>
      )}
    </div>
  );
}
