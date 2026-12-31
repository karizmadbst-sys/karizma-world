import { useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, FolderOpen, Search, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  CATEGORY_ARTWORK,
  PROJECT_CATEGORIES,
  type Project,
  type ProjectCategory,
} from '../types/project';
import { ProjectCard } from '../components/ProjectCard';

interface CategoryPageProps {
  projects: Project[];
  loading: boolean;
  error: string | null;
}

export function CategoryPage({ projects, loading, error }: CategoryPageProps) {
  const { slug } = useParams<{ slug: string }>();
  const { dir, t, getCategoryLabel } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');

  const isValidSlug = PROJECT_CATEGORIES.includes(slug as ProjectCategory);
  const validCategory: ProjectCategory = isValidSlug
    ? (slug as ProjectCategory)
    : 'websites';

  const bannerImage =
    validCategory === 'other' ? undefined : CATEGORY_ARTWORK[validCategory];

  const categoryDescMap: Record<ProjectCategory, string> = {
    websites: t('catWebsitesDesc'),
    games: t('catGamesDesc'),
    applications: t('catApplicationsDesc'),
    tools: t('catToolsDesc'),
    other: t('catOtherDesc'),
  };

  const categoryProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      if (p.category !== validCategory) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        (p.titleAr ?? '').toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.descriptionAr ?? '').toLowerCase().includes(q)
      );
    });
  }, [projects, validCategory, searchQuery]);

  if (!isValidSlug) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10">
      {/* Category Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-purple-950/10 dark:border-purple-400/20 bg-[#0D0718] min-h-[220px] flex items-end p-6 sm:p-10 mb-10">
        {bannerImage && (
          <img
            src={bannerImage}
            alt={getCategoryLabel(validCategory)}
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover opacity-80"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#06040A]/95 via-[#06040A]/60 to-[#06040A]/30" />
        <div className="relative z-10 w-full flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-300 hover:text-white mb-4 transition-colors"
            >
              <ArrowLeft className={`h-3.5 w-3.5 ${dir === 'rtl' ? 'rotate-180' : ''}`} />
              <span>{t('backHome')}</span>
            </Link>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
              {getCategoryLabel(validCategory)}
            </h1>
            <p className="mt-2.5 max-w-xl text-sm sm:text-base text-zinc-200">
              {categoryDescMap[validCategory]}
            </p>
          </div>
          <p className="text-sm font-semibold text-purple-200 tabular-nums shrink-0">
            {loading ? '—' : categoryProjects.length}{' '}
            {categoryProjects.length === 1 ? t('projectCountSingle') : t('projectCountPlural')}
          </p>
        </div>
      </div>

      {/* Quick switch & search */}
      <div className="mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {PROJECT_CATEGORIES.map((cat) => (
            <Link
              key={cat}
              to={`/category/${cat}`}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                cat === validCategory
                  ? 'bg-[#7C3AED] dark:bg-[#8B5CF6] text-white'
                  : 'bg-white dark:bg-[#110B1D] border border-purple-950/10 dark:border-purple-400/16 text-zinc-700 dark:text-zinc-300 hover:border-purple-500/40'
              }`}
            >
              {getCategoryLabel(cat)}
            </Link>
          ))}
        </div>

        <div className="relative w-full lg:w-72 shrink-0">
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
              className={`absolute top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-white cursor-pointer ${
                dir === 'rtl' ? 'left-2.5' : 'right-2.5'
              }`}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="overflow-hidden rounded-2xl border border-purple-950/10 dark:border-purple-400/14 bg-white dark:bg-[#110B1D] animate-pulse"
            >
              <div className="aspect-[16/10] bg-purple-100 dark:bg-[#1B122E]" />
              <div className="p-6 space-y-3">
                <div className="h-3 w-24 rounded bg-purple-100 dark:bg-[#1F1536]" />
                <div className="h-5 w-3/4 rounded bg-purple-100 dark:bg-[#1F1536]" />
                <div className="h-10 w-full rounded-xl bg-purple-100 dark:bg-[#1F1536]" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-300 dark:border-red-500/30 bg-red-50/70 dark:bg-red-500/8 p-8 text-center">
          <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
        </div>
      ) : categoryProjects.length === 0 ? (
        <div className="rounded-2xl border border-purple-950/10 dark:border-purple-400/18 bg-white dark:bg-[#110B1D] px-6 py-16 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-100 dark:bg-purple-500/15 text-[#7C3AED] dark:text-[#C084FC]">
            <FolderOpen className="h-6 w-6" />
          </div>
          <h2 className="font-display text-xl font-bold text-[#110A1E] dark:text-white">
            {searchQuery ? t('emptySearchTitle') : t('emptyCategoryTitle')}
          </h2>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            {searchQuery ? t('emptySearchSubtitle') : t('emptyCategorySubtitle')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categoryProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
