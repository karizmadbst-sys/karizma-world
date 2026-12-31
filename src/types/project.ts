import type { Timestamp } from 'firebase/firestore';

export type ProjectCategory = 'websites' | 'games' | 'applications' | 'tools' | 'other';
export type ProjectStatus = 'active' | 'coming_soon';

export interface Project {
  id: string;
  title: string;
  titleAr?: string;
  description: string;
  descriptionAr?: string;
  imageUrl: string;
  projectUrl: string;
  category: ProjectCategory;
  status: ProjectStatus;
  featured: boolean;
  ownerId: string;
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
}

export interface ProjectInput {
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  imageUrl: string;
  projectUrl: string;
  category: ProjectCategory;
  status: ProjectStatus;
  featured: boolean;
}

export interface SiteSettings {
  siteName: string;
  taglineEn: string;
  taglineAr: string;
  heroImageUrl: string;
  catWebsitesImageUrl: string;
  catGamesImageUrl: string;
  catApplicationsImageUrl: string;
  catToolsImageUrl: string;
  heroKickerEn: string;
  heroKickerAr: string;
  heroTitleEn: string;
  heroTitleAr: string;
  githubUrl: string;
  xUrl: string;
  discordUrl: string;
  youtubeUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
  facebookUrl: string;
  updatedBy?: string;
  updatedAt?: Timestamp | Date | null;
}

// Validation constants synchronized verbatim with firebase-blueprint.json & firestore.rules
export const BLUEPRINT_LIMITS = {
  TITLE_MAX: 120,
  DESCRIPTION_MAX: 800,
  IMAGE_URL_MAX: 200000,
  CATEGORY_IMAGE_URL_MAX: 120000,
  PROJECT_URL_MAX: 2048,
  SITE_NAME_MAX: 100,
  TAGLINE_MAX: 240,
  HERO_KICKER_MAX: 80,
  HERO_TITLE_MAX: 140,
  SOCIAL_URL_MAX: 500,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  PROJECT_URL_PATTERN: /^https?:\/\/.+/,
  OPTIONAL_HTTP_URL_PATTERN: /^(|https?:\/\/.+)$/,
  IMAGE_URL_PATTERN: /^(|https?:\/\/.+|\/src\/assets\/.+|data:image\/(png|jpeg|jpg|webp|gif);base64,.+)$/,
} as const;

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'websites',
  'games',
  'applications',
  'tools',
  'other',
];

export const PROJECT_STATUSES: ProjectStatus[] = ['active', 'coming_soon'];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteName: 'KARIZMA WORLD',
  taglineEn: 'A personal digital universe uniting original websites, browser games, mobile applications, and online tools.',
  taglineAr: 'عالم رقمي شخصي يجمع المواقع الإلكترونية، وألعاب المتصفح، وتطبيقات الهواتف، والأدوات عبر الإنترنت في مكان واحد.',
  heroImageUrl: '',
  catWebsitesImageUrl: '',
  catGamesImageUrl: '',
  catApplicationsImageUrl: '',
  catToolsImageUrl: '',
  heroKickerEn: 'Personal Digital Universe',
  heroKickerAr: 'عالمك الرقمي الشخصي',
  heroTitleEn: 'One universe for every digital creation',
  heroTitleAr: 'عالم واحد يجمع كل إبداعاتك الرقمية',
  githubUrl: '',
  xUrl: '',
  discordUrl: '',
  youtubeUrl: '',
  instagramUrl: '',
  tiktokUrl: '',
  facebookUrl: '',
};

export const CATEGORY_ARTWORK: Record<Exclude<ProjectCategory, 'other'>, string> = {
  websites: '/src/assets/images/cat_websites_art_1798675923145.jpg',
  games: '/src/assets/images/cat_games_art_1798675923391.jpg',
  applications: '/src/assets/images/cat_apps_art_1798675923781.jpg',
  tools: '/src/assets/images/cat_tools_art_1798675925035.jpg',
};

export const HERO_ARTWORK = '/src/assets/images/karizma_hero_portal_1798675922781.jpg';

export function isSafeHttpUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateProjectInput(input: ProjectInput): string | null {
  const title = input.title.trim();
  const description = input.description.trim();
  const projectUrl = input.projectUrl.trim();
  const imageUrl = input.imageUrl.trim();

  if (!title) return 'titleRequired';
  if (title.length > BLUEPRINT_LIMITS.TITLE_MAX) return 'titleTooLong';
  if (input.titleAr.trim().length > BLUEPRINT_LIMITS.TITLE_MAX) return 'titleTooLong';
  if (!description) return 'descriptionRequired';
  if (description.length > BLUEPRINT_LIMITS.DESCRIPTION_MAX) return 'descriptionTooLong';
  if (input.descriptionAr.trim().length > BLUEPRINT_LIMITS.DESCRIPTION_MAX) return 'descriptionTooLong';
  if (!projectUrl || !BLUEPRINT_LIMITS.PROJECT_URL_PATTERN.test(projectUrl) || !isSafeHttpUrl(projectUrl)) {
    return 'invalidProjectUrl';
  }
  if (projectUrl.length > BLUEPRINT_LIMITS.PROJECT_URL_MAX) return 'invalidProjectUrl';
  if (imageUrl.length > BLUEPRINT_LIMITS.IMAGE_URL_MAX) return 'imageTooLarge';
  if (!BLUEPRINT_LIMITS.IMAGE_URL_PATTERN.test(imageUrl)) return 'invalidImageUrl';
  if (!PROJECT_CATEGORIES.includes(input.category)) return 'invalidCategory';
  if (!PROJECT_STATUSES.includes(input.status)) return 'invalidStatus';
  return null;
}

export function validateSiteSettings(input: SiteSettings): string | null {
  if (!input.siteName.trim() || input.siteName.trim().length > BLUEPRINT_LIMITS.SITE_NAME_MAX) {
    return 'invalidSiteName';
  }
  if (input.taglineEn.trim().length > BLUEPRINT_LIMITS.TAGLINE_MAX) return 'invalidTagline';
  if (input.taglineAr.trim().length > BLUEPRINT_LIMITS.TAGLINE_MAX) return 'invalidTagline';
  if ((input.heroKickerEn ?? '').trim().length > BLUEPRINT_LIMITS.HERO_KICKER_MAX) return 'invalidHeroText';
  if ((input.heroKickerAr ?? '').trim().length > BLUEPRINT_LIMITS.HERO_KICKER_MAX) return 'invalidHeroText';
  if ((input.heroTitleEn ?? '').trim().length > BLUEPRINT_LIMITS.HERO_TITLE_MAX) return 'invalidHeroText';
  if ((input.heroTitleAr ?? '').trim().length > BLUEPRINT_LIMITS.HERO_TITLE_MAX) return 'invalidHeroText';
  const heroImg = (input.heroImageUrl ?? '').trim();
  if (heroImg.length > BLUEPRINT_LIMITS.IMAGE_URL_MAX) return 'imageTooLarge';
  if (!BLUEPRINT_LIMITS.IMAGE_URL_PATTERN.test(heroImg)) return 'invalidImageUrl';
  const catImages = [
    input.catWebsitesImageUrl,
    input.catGamesImageUrl,
    input.catApplicationsImageUrl,
    input.catToolsImageUrl,
  ];
  for (const rawImg of catImages) {
    const img = (rawImg ?? '').trim();
    if (img.length > BLUEPRINT_LIMITS.CATEGORY_IMAGE_URL_MAX) return 'imageTooLarge';
    if (!BLUEPRINT_LIMITS.IMAGE_URL_PATTERN.test(img)) return 'invalidImageUrl';
  }
  const urls = [
    input.instagramUrl,
    input.tiktokUrl,
    input.facebookUrl,
    input.githubUrl,
    input.xUrl,
    input.discordUrl,
    input.youtubeUrl,
  ];
  for (const raw of urls) {
    const u = raw.trim();
    if (u.length > BLUEPRINT_LIMITS.SOCIAL_URL_MAX) return 'invalidSocialUrl';
    if (!BLUEPRINT_LIMITS.OPTIONAL_HTTP_URL_PATTERN.test(u)) return 'invalidSocialUrl';
    if (u && !isSafeHttpUrl(u)) return 'invalidSocialUrl';
  }
  return null;
}
