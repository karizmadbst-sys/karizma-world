import { useEffect, useState } from 'react';
import { ArrowUpRight, Clock, Code2, Gamepad2, Globe, Smartphone, Wrench } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { isSafeHttpUrl, type Project, type ProjectCategory } from '../types/project';

interface ProjectCardProps {
  project: Project;
  featuredStyle?: boolean;
}

function CategoryGlyph({ category }: { category: ProjectCategory }) {
  const cls = 'h-7 w-7 text-purple-300/80';
  switch (category) {
    case 'websites':
      return <Globe className={cls} />;
    case 'games':
      return <Gamepad2 className={cls} />;
    case 'applications':
      return <Smartphone className={cls} />;
    case 'tools':
      return <Wrench className={cls} />;
    default:
      return <Code2 className={cls} />;
  }
}

export function ProjectCard({ project, featuredStyle = false }: ProjectCardProps) {
  const { lang, getCategoryLabel, getStatusLabel, getCtaLabel, t } = useLanguage();
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [project.imageUrl]);

  const title = lang === 'ar' && project.titleAr ? project.titleAr : project.title;
  const description =
    lang === 'ar' && project.descriptionAr ? project.descriptionAr : project.description;
  const isComingSoon = project.status === 'coming_soon';
  const validUrl = isSafeHttpUrl(project.projectUrl);
  const showImage = Boolean(project.imageUrl) && !imgFailed;

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl border border-purple-950/10 dark:border-purple-400/14 bg-white dark:bg-[#110B1D] karizma-glow-hover ${
        featuredStyle ? 'dark:border-purple-400/24' : ''
      }`}
    >
      {/* Cover media container with zero-broken-image fallback */}
      <div className={`relative w-full overflow-hidden bg-[#170F28] ${featuredStyle ? 'aspect-[16/9]' : 'aspect-[16/10]'}`}>
        {showImage ? (
          <img
            src={project.imageUrl}
            alt={title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="h-full w-full flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#120A24] via-[#1C1036] to-[#0B0616] px-6 text-center">
            <CategoryGlyph category={project.category} />
            <span className="font-display text-sm font-semibold text-purple-100/80 line-clamp-1">
              {title}
            </span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col p-6">
        {/* Clean unboxed typographic metadata (zero-pill discipline) */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-2.5">
          <span className="text-[#6D28D9] dark:text-[#C084FC]">
            {getCategoryLabel(project.category)}
          </span>
          <span aria-hidden="true">·</span>
          <span
            className={
              isComingSoon
                ? 'text-amber-700 dark:text-amber-300'
                : 'text-emerald-700 dark:text-emerald-400'
            }
          >
            {getStatusLabel(project.status)}
          </span>
          {project.featured && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#7C3AED] dark:text-[#D8B4FE]">
                {t('featuredBadge')}
              </span>
            </>
          )}
        </div>

        <h3 className="font-display text-xl font-bold tracking-tight text-[#110A1E] dark:text-white leading-snug line-clamp-1">
          {title}
        </h3>

        <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300 line-clamp-3 flex-1">
          {description}
        </p>

        <div className="mt-6 pt-4 border-t border-purple-950/8 dark:border-purple-400/10">
          {!isComingSoon && validUrl ? (
            <a
              href={project.projectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] dark:bg-[#8B5CF6] dark:hover:bg-[#7C3AED] text-white px-4 py-2.5 text-xs font-bold tracking-wide whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
            >
              <span>{getCtaLabel(project.category, project.status)}</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" />
            </a>
          ) : (
            <span className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-purple-950/12 dark:border-purple-400/16 bg-purple-50 dark:bg-purple-500/8 text-zinc-500 dark:text-zinc-400 px-4 py-2.5 text-xs font-bold tracking-wide whitespace-nowrap cursor-not-allowed">
              <Clock className="h-3.5 w-3.5 shrink-0" />
              <span>{getCtaLabel(project.category, 'coming_soon')}</span>
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
