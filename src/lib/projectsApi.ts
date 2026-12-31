import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  BLUEPRINT_LIMITS,
  DEFAULT_SITE_SETTINGS,
  type Project,
  type ProjectInput,
  type SiteSettings,
} from '../types/project';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

function requireDb() {
  if (!db) {
    throw new Error('Firebase is not configured.');
  }
  return db;
}

function generateSlugId(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 42);
  const suffix = Math.random().toString(36).slice(2, 8);
  const candidate = base ? `${base}-${suffix}` : `project-${suffix}`;
  return candidate.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
}

function sortProjects(items: Project[]): Project[] {
  return [...items].sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    const aTime =
      a.createdAt && typeof a.createdAt === 'object' && 'toMillis' in a.createdAt
        ? a.createdAt.toMillis()
        : 0;
    const bTime =
      b.createdAt && typeof b.createdAt === 'object' && 'toMillis' in b.createdAt
        ? b.createdAt.toMillis()
        : 0;
    return bTime - aTime;
  });
}

/**
 * Loads public projects from Firestore.
 * Uses `where('status', 'in', ['active', 'coming_soon'])` so Firestore's
 * query analyzer proves compliance with `allow list: if resource.data.status in [...]`.
 */
export async function fetchProjects(): Promise<Project[]> {
  const firestore = requireDb();
  const path = 'projects';
  try {
    const q = query(
      collection(firestore, path),
      where('status', 'in', ['active', 'coming_soon']),
      limit(100)
    );
    const snapshot = await getDocs(q);
    const items: Project[] = snapshot.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title ?? ''),
        titleAr: typeof data.titleAr === 'string' ? data.titleAr : '',
        description: String(data.description ?? ''),
        descriptionAr: typeof data.descriptionAr === 'string' ? data.descriptionAr : '',
        imageUrl: typeof data.imageUrl === 'string' ? data.imageUrl : '',
        projectUrl: String(data.projectUrl ?? ''),
        category: data.category,
        status: data.status,
        featured: Boolean(data.featured),
        ownerId: String(data.ownerId ?? ''),
        createdAt: data.createdAt ?? null,
        updatedAt: data.updatedAt ?? null,
      };
    });
    return sortProjects(items);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createProject(input: ProjectInput): Promise<string> {
  const firestore = requireDb();
  const uid = auth?.currentUser?.uid;
  if (!uid) {
    throw new Error('Authentication required.');
  }

  const projectId = generateSlugId(input.title);
  const path = `projects/${projectId}`;

  try {
    await setDoc(doc(firestore, 'projects', projectId), {
      title: input.title.trim().slice(0, BLUEPRINT_LIMITS.TITLE_MAX),
      titleAr: input.titleAr.trim().slice(0, BLUEPRINT_LIMITS.TITLE_MAX),
      description: input.description.trim().slice(0, BLUEPRINT_LIMITS.DESCRIPTION_MAX),
      descriptionAr: input.descriptionAr.trim().slice(0, BLUEPRINT_LIMITS.DESCRIPTION_MAX),
      imageUrl: input.imageUrl.trim().slice(0, BLUEPRINT_LIMITS.IMAGE_URL_MAX),
      projectUrl: input.projectUrl.trim().slice(0, BLUEPRINT_LIMITS.PROJECT_URL_MAX),
      category: input.category,
      status: input.status,
      featured: Boolean(input.featured),
      ownerId: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return projectId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProject(projectId: string, input: ProjectInput): Promise<void> {
  const firestore = requireDb();
  const path = `projects/${projectId}`;
  try {
    await updateDoc(doc(firestore, 'projects', projectId), {
      title: input.title.trim().slice(0, BLUEPRINT_LIMITS.TITLE_MAX),
      titleAr: input.titleAr.trim().slice(0, BLUEPRINT_LIMITS.TITLE_MAX),
      description: input.description.trim().slice(0, BLUEPRINT_LIMITS.DESCRIPTION_MAX),
      descriptionAr: input.descriptionAr.trim().slice(0, BLUEPRINT_LIMITS.DESCRIPTION_MAX),
      imageUrl: input.imageUrl.trim().slice(0, BLUEPRINT_LIMITS.IMAGE_URL_MAX),
      projectUrl: input.projectUrl.trim().slice(0, BLUEPRINT_LIMITS.PROJECT_URL_MAX),
      category: input.category,
      status: input.status,
      featured: Boolean(input.featured),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProject(projectId: string): Promise<void> {
  const firestore = requireDb();
  const path = `projects/${projectId}`;
  try {
    await deleteDoc(doc(firestore, 'projects', projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  if (!db) return DEFAULT_SITE_SETTINGS;
  const path = 'settings/general';
  try {
    const snap = await getDoc(doc(db, 'settings', 'general'));
    if (!snap.exists()) return DEFAULT_SITE_SETTINGS;
    const data = snap.data();
    return {
      siteName: typeof data.siteName === 'string' && data.siteName ? data.siteName : DEFAULT_SITE_SETTINGS.siteName,
      taglineEn: typeof data.taglineEn === 'string' ? data.taglineEn : DEFAULT_SITE_SETTINGS.taglineEn,
      taglineAr: typeof data.taglineAr === 'string' ? data.taglineAr : DEFAULT_SITE_SETTINGS.taglineAr,
      heroImageUrl: typeof data.heroImageUrl === 'string' ? data.heroImageUrl : '',
      catWebsitesImageUrl: typeof data.catWebsitesImageUrl === 'string' ? data.catWebsitesImageUrl : '',
      catGamesImageUrl: typeof data.catGamesImageUrl === 'string' ? data.catGamesImageUrl : '',
      catApplicationsImageUrl: typeof data.catApplicationsImageUrl === 'string' ? data.catApplicationsImageUrl : '',
      catToolsImageUrl: typeof data.catToolsImageUrl === 'string' ? data.catToolsImageUrl : '',
      heroKickerEn: typeof data.heroKickerEn === 'string' ? data.heroKickerEn : DEFAULT_SITE_SETTINGS.heroKickerEn,
      heroKickerAr: typeof data.heroKickerAr === 'string' ? data.heroKickerAr : DEFAULT_SITE_SETTINGS.heroKickerAr,
      heroTitleEn: typeof data.heroTitleEn === 'string' ? data.heroTitleEn : DEFAULT_SITE_SETTINGS.heroTitleEn,
      heroTitleAr: typeof data.heroTitleAr === 'string' ? data.heroTitleAr : DEFAULT_SITE_SETTINGS.heroTitleAr,
      githubUrl: typeof data.githubUrl === 'string' ? data.githubUrl : '',
      xUrl: typeof data.xUrl === 'string' ? data.xUrl : '',
      discordUrl: typeof data.discordUrl === 'string' ? data.discordUrl : '',
      youtubeUrl: typeof data.youtubeUrl === 'string' ? data.youtubeUrl : '',
      instagramUrl: typeof data.instagramUrl === 'string' ? data.instagramUrl : '',
      tiktokUrl: typeof data.tiktokUrl === 'string' ? data.tiktokUrl : '',
      facebookUrl: typeof data.facebookUrl === 'string' ? data.facebookUrl : '',
      updatedBy: typeof data.updatedBy === 'string' ? data.updatedBy : undefined,
      updatedAt: data.updatedAt ?? null,
    };
  } catch (error) {
    // Public fallback keeps layout clean if rules or network briefly block settings
    console.warn('Could not load settings/general:', error);
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  const firestore = requireDb();
  const uid = auth?.currentUser?.uid;
  if (!uid) {
    throw new Error('Authentication required.');
  }
  const path = 'settings/general';
  try {
    await setDoc(doc(firestore, 'settings', 'general'), {
      siteName: settings.siteName.trim().slice(0, BLUEPRINT_LIMITS.SITE_NAME_MAX),
      taglineEn: settings.taglineEn.trim().slice(0, BLUEPRINT_LIMITS.TAGLINE_MAX),
      taglineAr: settings.taglineAr.trim().slice(0, BLUEPRINT_LIMITS.TAGLINE_MAX),
      heroImageUrl: (settings.heroImageUrl ?? '').trim().slice(0, BLUEPRINT_LIMITS.IMAGE_URL_MAX),
      catWebsitesImageUrl: (settings.catWebsitesImageUrl ?? '').trim().slice(0, BLUEPRINT_LIMITS.CATEGORY_IMAGE_URL_MAX),
      catGamesImageUrl: (settings.catGamesImageUrl ?? '').trim().slice(0, BLUEPRINT_LIMITS.CATEGORY_IMAGE_URL_MAX),
      catApplicationsImageUrl: (settings.catApplicationsImageUrl ?? '').trim().slice(0, BLUEPRINT_LIMITS.CATEGORY_IMAGE_URL_MAX),
      catToolsImageUrl: (settings.catToolsImageUrl ?? '').trim().slice(0, BLUEPRINT_LIMITS.CATEGORY_IMAGE_URL_MAX),
      heroKickerEn: (settings.heroKickerEn ?? '').trim().slice(0, BLUEPRINT_LIMITS.HERO_KICKER_MAX),
      heroKickerAr: (settings.heroKickerAr ?? '').trim().slice(0, BLUEPRINT_LIMITS.HERO_KICKER_MAX),
      heroTitleEn: (settings.heroTitleEn ?? '').trim().slice(0, BLUEPRINT_LIMITS.HERO_TITLE_MAX),
      heroTitleAr: (settings.heroTitleAr ?? '').trim().slice(0, BLUEPRINT_LIMITS.HERO_TITLE_MAX),
      githubUrl: settings.githubUrl.trim().slice(0, BLUEPRINT_LIMITS.SOCIAL_URL_MAX),
      xUrl: settings.xUrl.trim().slice(0, BLUEPRINT_LIMITS.SOCIAL_URL_MAX),
      discordUrl: settings.discordUrl.trim().slice(0, BLUEPRINT_LIMITS.SOCIAL_URL_MAX),
      youtubeUrl: settings.youtubeUrl.trim().slice(0, BLUEPRINT_LIMITS.SOCIAL_URL_MAX),
      instagramUrl: settings.instagramUrl.trim().slice(0, BLUEPRINT_LIMITS.SOCIAL_URL_MAX),
      tiktokUrl: (settings.tiktokUrl ?? '').trim().slice(0, BLUEPRINT_LIMITS.SOCIAL_URL_MAX),
      facebookUrl: (settings.facebookUrl ?? '').trim().slice(0, BLUEPRINT_LIMITS.SOCIAL_URL_MAX),
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Checks whether the currently signed-in user has an explicit `/admins/{uid}`
 * marker doc with `enabled == true`. Final write authorization is ALWAYS
 * enforced server-side by firestore.rules.
 */
export async function checkAdminDocument(uid: string): Promise<boolean> {
  if (!db) return false;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists() && snap.data()?.enabled === true;
  } catch {
    return false;
  }
}

/**
 * Free-tier friendly client-side image optimizer built for phone cameras & galleries.
 * Uses object URLs to keep mobile RAM usage low and progressively steps down
 * resolution + compression until the output safely fits Firestore's 200,000-character limit.
 */
export async function compressImageToDataUrl(
  file: File,
  options?: { maxChars?: number; sizeSteps?: number[] }
): Promise<string> {
  const isImageMime = file.type ? file.type.startsWith('image/') : /\.(png|jpe?g|webp|gif|bmp|avif)$/i.test(file.name);
  if (!isImageMime) {
    throw new Error('Please choose a valid image file from your gallery or camera.');
  }

  const maxChars = options?.maxChars ?? 185000;
  const sizeSteps = options?.sizeSteps ?? [1080, 900, 760, 620, 480];
  const qualitySteps = [0.82, 0.72, 0.62, 0.5, 0.4];

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.decoding = 'async';
      image.onload = () => resolve(image);
      image.onerror = () =>
        reject(new Error('This image format could not be read. Try JPEG, PNG, or WebP.'));
      image.src = objectUrl;
    });

    const naturalW = img.naturalWidth || 1280;
    const naturalH = img.naturalHeight || 720;

    for (const maxWidth of sizeSteps) {
      const scale = Math.min(1, maxWidth / Math.max(naturalW, naturalH));
      const width = Math.max(1, Math.round(naturalW * scale));
      const height = Math.max(1, Math.round(naturalH * scale));

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Image processing is unavailable on this browser.');

      // Fill subtle dark backdrop so transparent PNGs stay clean
      ctx.fillStyle = '#090512';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      for (const quality of qualitySteps) {
        let output = canvas.toDataURL('image/webp', quality);
        if (!output.startsWith('data:image/webp')) {
          output = canvas.toDataURL('image/jpeg', quality);
        }
        if (output.length <= maxChars) {
          return output;
        }
        const jpegOutput = canvas.toDataURL('image/jpeg', quality);
        if (jpegOutput.length <= maxChars) {
          return jpegOutput;
        }
      }
    }

    throw new Error('Image is still too large after compression. Please choose a smaller photo or paste an image URL.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
