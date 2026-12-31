import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Copy,
  ExternalLink,
  ImagePlus,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { firebaseConfig, isFirebaseConfigured, parseFriendlyError } from '../lib/firebase';
import {
  compressImageToDataUrl,
  createProject,
  deleteProject,
  saveSiteSettings,
  updateProject,
} from '../lib/projectsApi';
import {
  BLUEPRINT_LIMITS,
  CATEGORY_ARTWORK,
  PROJECT_CATEGORIES,
  PROJECT_STATUSES,
  validateProjectInput,
  validateSiteSettings,
  type Project,
  type ProjectCategory,
  type ProjectInput,
  type ProjectStatus,
  type SiteSettings,
} from '../types/project';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface AdminPageProps {
  projects: Project[];
  settings: SiteSettings;
  loadingProjects: boolean;
  onRefresh: () => Promise<void>;
}

type AdminTab = 'projects' | 'settings' | 'security';
type EditableCategoryKey = Exclude<ProjectCategory, 'other'>;
type CategoryImageField =
  | 'catWebsitesImageUrl'
  | 'catGamesImageUrl'
  | 'catApplicationsImageUrl'
  | 'catToolsImageUrl';

const CATEGORY_IMAGE_FIELDS: Array<{
  key: EditableCategoryKey;
  field: CategoryImageField;
}> = [
  { key: 'websites', field: 'catWebsitesImageUrl' },
  { key: 'games', field: 'catGamesImageUrl' },
  { key: 'applications', field: 'catApplicationsImageUrl' },
  { key: 'tools', field: 'catToolsImageUrl' },
];

const EMPTY_FORM: ProjectInput = {
  title: '',
  titleAr: '',
  description: '',
  descriptionAr: '',
  imageUrl: '',
  projectUrl: '',
  category: 'websites',
  status: 'active',
  featured: false,
};

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export function AdminPage({ projects, settings, loadingProjects, onRefresh }: AdminPageProps) {
  const {
    user,
    authReady,
    isAdmin,
    adminChecking,
    authErrorCode,
    signInWithGoogle,
    signOutUser,
    verifyAdminAccess,
    clearAuthError,
  } = useAuth();
  const { lang, dir, t, getCategoryLabel, getStatusLabel } = useLanguage();

  const [tab, setTab] = useState<AdminTab>('projects');
  const [signingIn, setSigningIn] = useState(false);
  const [copiedUid, setCopiedUid] = useState(false);

  // Project modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProjectInput>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [savingProject, setSavingProject] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Settings state
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(settings);
  const [settingsDirty, setSettingsDirty] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);
  const [heroImgPreviewError, setHeroImgPreviewError] = useState(false);
  const [uploadingCategory, setUploadingCategory] = useState<EditableCategoryKey | null>(null);
  const [catImgPreviewErrors, setCatImgPreviewErrors] = useState<Partial<Record<EditableCategoryKey, boolean>>>({});
  const [settingsFeedback, setSettingsFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const heroFileInputRef = useRef<HTMLInputElement | null>(null);
  const catFileInputRefs = useRef<Partial<Record<EditableCategoryKey, HTMLInputElement | null>>>({});

  // Toast feedback
  const [banner, setBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Keep settings draft synced when Firestore finishes loading or refreshes
  useEffect(() => {
    if (!settingsDirty) {
      setSettingsDraft(settings);
    }
  }, [settings, settingsDirty]);

  useEffect(() => {
    setHeroImgPreviewError(false);
  }, [settingsDraft.heroImageUrl]);

  // Allow closing project modal with Escape key
  useEffect(() => {
    if (!formOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !savingProject) {
        setFormOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [formOpen, savingProject]);

  const stats = useMemo(() => {
    const featured = projects.filter((p) => p.featured).length;
    const active = projects.filter((p) => p.status === 'active').length;
    const comingSoon = projects.filter((p) => p.status === 'coming_soon').length;
    return { total: projects.length, featured, active, comingSoon };
  }, [projects]);

  const mapValidationError = (code: string): string => {
    const map: Record<string, string> = {
      titleRequired: t('errTitleRequired'),
      titleTooLong: t('errTitleTooLong'),
      descriptionRequired: t('errDescriptionRequired'),
      descriptionTooLong: t('errDescriptionTooLong'),
      invalidProjectUrl: t('errInvalidProjectUrl'),
      invalidImageUrl: t('errInvalidImageUrl'),
      imageTooLarge: t('errImageTooLarge'),
      invalidCategory: t('errInvalidCategory'),
      invalidStatus: t('errInvalidStatus'),
      invalidSiteName: t('errInvalidSiteName'),
      invalidTagline: t('errInvalidTagline'),
      invalidHeroText: t('errInvalidHeroText'),
      invalidSocialUrl: t('errInvalidSocialUrl'),
    };
    return map[code] || code;
  };

  const mapFirestoreError = (err: unknown): string => {
    const parsed = parseFriendlyError(err);
    if (parsed.isPermissionDenied) return t('errPermissionDenied');
    if (parsed.isQuotaExceeded) return t('errQuotaExceeded');
    if (parsed.isOffline) return t('errOffline');
    return parsed.raw;
  };

  const mapAuthError = (code: string | null): string | null => {
    if (!code) return null;
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      return t('errAuthPopupClosed');
    }
    if (code === 'auth/popup-blocked') return t('errAuthPopupBlocked');
    if (code === 'auth/unauthorized-domain') return t('errAuthDomain');
    return t('errAuthGeneric');
  };

  const showBanner = (type: 'ok' | 'err', text: string) => {
    setBanner({ type, text });
    window.setTimeout(() => setBanner((curr) => (curr?.text === text ? null : curr)), 4500);
  };

  const handleCopyUid = async () => {
    if (!user?.uid) return;
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopiedUid(true);
      window.setTimeout(() => setCopiedUid(false), 2000);
    } catch {
      // clipboard fallback ignored
    }
  };

  const handleSignIn = async () => {
    setSigningIn(true);
    clearAuthError();
    try {
      await signInWithGoogle();
    } finally {
      setSigningIn(false);
    }
  };

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setFormOpen(true);
  };

  const openEditModal = (project: Project) => {
    setEditingId(project.id);
    setForm({
      title: project.title,
      titleAr: project.titleAr ?? '',
      description: project.description,
      descriptionAr: project.descriptionAr ?? '',
      imageUrl: project.imageUrl,
      projectUrl: project.projectUrl,
      category: project.category,
      status: project.status,
      featured: project.featured,
    });
    setFormError(null);
    setFormOpen(true);
  };

  const handleImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setFormError(null);
    try {
      const optimized = await compressImageToDataUrl(file);
      setForm((prev) => ({ ...prev, imageUrl: optimized }));
    } catch (err) {
      setFormError(err instanceof Error ? err.message : t('errInvalidImageUrl'));
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmitProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const validationErr = validateProjectInput(form);
    if (validationErr) {
      setFormError(mapValidationError(validationErr));
      return;
    }

    setSavingProject(true);
    try {
      if (editingId) {
        await updateProject(editingId, form);
        showBanner('ok', t('adminProjectUpdated'));
      } else {
        await createProject(form);
        showBanner('ok', t('adminProjectCreated'));
      }
      setFormOpen(false);
      await onRefresh();
    } catch (err) {
      setFormError(mapFirestoreError(err));
    } finally {
      setSavingProject(false);
    }
  };

  const handleToggleFeatured = async (project: Project) => {
    try {
      await updateProject(project.id, {
        title: project.title,
        titleAr: project.titleAr ?? '',
        description: project.description,
        descriptionAr: project.descriptionAr ?? '',
        imageUrl: project.imageUrl,
        projectUrl: project.projectUrl,
        category: project.category,
        status: project.status,
        featured: !project.featured,
      });
      await onRefresh();
    } catch (err) {
      showBanner('err', mapFirestoreError(err));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteProject(deleteTarget.id);
      setDeleteTarget(null);
      showBanner('ok', t('adminProjectDeleted'));
      await onRefresh();
    } catch (err) {
      setDeleteTarget(null);
      showBanner('err', mapFirestoreError(err));
    } finally {
      setDeleting(false);
    }
  };

  const openSettingsTab = () => {
    setSettingsDraft(settings);
    setSettingsDirty(false);
    setSettingsFeedback(null);
    setTab('settings');
  };

  const handleHeroImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingHero(true);
    setSettingsFeedback(null);
    try {
      const optimized = await compressImageToDataUrl(file);
      setSettingsDraft((prev) => ({ ...prev, heroImageUrl: optimized }));
      setSettingsDirty(true);
      setHeroImgPreviewError(false);
    } catch (err) {
      setSettingsFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : t('errInvalidImageUrl'),
      });
    } finally {
      setUploadingHero(false);
      if (heroFileInputRef.current) heroFileInputRef.current.value = '';
    }
  };

  const handleCategoryImageFile = async (
    key: EditableCategoryKey,
    field: CategoryImageField,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCategory(key);
    setSettingsFeedback(null);
    try {
      const optimized = await compressImageToDataUrl(file, {
        maxChars: 100000,
        sizeSteps: [680, 560, 440, 340],
      });
      setSettingsDraft((prev) => ({ ...prev, [field]: optimized }));
      setSettingsDirty(true);
      setCatImgPreviewErrors((prev) => ({ ...prev, [key]: false }));
    } catch (err) {
      setSettingsFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : t('errInvalidImageUrl'),
      });
    } finally {
      setUploadingCategory(null);
      const inputEl = catFileInputRefs.current[key];
      if (inputEl) inputEl.value = '';
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsFeedback(null);
    const validationErr = validateSiteSettings(settingsDraft);
    if (validationErr) {
      setSettingsFeedback({ type: 'err', text: mapValidationError(validationErr) });
      return;
    }

    setSavingSettings(true);
    try {
      await saveSiteSettings(settingsDraft);
      setSettingsDirty(false);
      setSettingsFeedback({ type: 'ok', text: t('adminSavedSettings') });
      await onRefresh();
    } catch (err) {
      setSettingsFeedback({ type: 'err', text: mapFirestoreError(err) });
    } finally {
      setSavingSettings(false);
    }
  };

  // 1. Unconfigured Firebase Screen
  if (!isFirebaseConfigured) {
    return (
      <div className="mx-auto max-w-2xl px-4 sm:px-6 py-20">
        <div className="rounded-3xl border border-purple-950/12 dark:border-purple-400/22 bg-white dark:bg-[#110B1D] p-8 sm:p-10">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#110A1E] dark:text-white">
            {t('adminConfigMissingTitle')}
          </h1>
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-zinc-600 dark:text-zinc-300">
            {t('adminConfigMissingSubtitle')}
          </p>
          <pre className="mt-6 overflow-x-auto rounded-2xl bg-[#0B0714] p-4 text-xs font-mono text-purple-200 border border-purple-400/15" dir="ltr">
{`VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_FIREBASE_DATABASE_ID=(default)`}
          </pre>
        </div>
      </div>
    );
  }

  // 2. Auth Loading Gate
  if (!authReady || adminChecking) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-purple-500 border-t-transparent" />
        <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">{t('loadingProjects')}</p>
      </div>
    );
  }

  // 3. Sign-In Interface
  if (!user) {
    const authErrText = mapAuthError(authErrorCode);
    return (
      <div className="relative mx-auto max-w-lg px-4 sm:px-6 py-16 sm:py-24">
        <div className="rounded-3xl border border-purple-950/12 dark:border-purple-400/22 bg-white dark:bg-[#110B1D] p-8 sm:p-10 text-center shadow-xl shadow-purple-950/10">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-100 dark:bg-purple-500/15 text-[#7C3AED] dark:text-[#C084FC]">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#110A1E] dark:text-white">
            {t('adminSignInTitle')}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
            {t('adminSignInSubtitle')}
          </p>

          {authErrText && (
            <div className="mt-5 rounded-xl border border-red-300 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 p-3 text-xs sm:text-sm text-red-700 dark:text-red-300">
              {authErrText}
            </div>
          )}

          <button
            type="button"
            disabled={signingIn}
            onClick={handleSignIn}
            className="mt-8 inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-zinc-300 dark:border-purple-400/25 bg-white dark:bg-[#1A122C] hover:bg-zinc-50 dark:hover:bg-[#23183A] px-5 text-sm font-semibold text-[#110A1E] dark:text-white transition-colors cursor-pointer disabled:opacity-60"
          >
            <GoogleIcon />
            <span>{signingIn ? t('adminSigningIn') : t('adminSignInButton')}</span>
          </button>
        </div>
      </div>
    );
  }

  // 4. Unauthorized Signed-In Account Screen (Displays UID + Setup Steps)
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-2xl px-4 sm:px-6 py-16">
        <div className="rounded-3xl border border-purple-950/12 dark:border-purple-400/22 bg-white dark:bg-[#110B1D] p-6 sm:p-10">
          <div className="flex items-start justify-between gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <button
              type="button"
              onClick={signOutUser}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-zinc-300 dark:border-purple-400/20 px-3.5 text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-purple-500/10 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              {t('adminSignOut')}
            </button>
          </div>

          <h1 className="mt-5 font-display text-2xl sm:text-3xl font-bold text-[#110A1E] dark:text-white">
            {t('adminUnauthorizedTitle')}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
            {t('adminUnauthorizedSubtitle')}
          </p>

          <div className="mt-6 rounded-2xl border border-purple-950/10 dark:border-purple-400/18 bg-[#F7F5FC] dark:bg-[#0B0714] p-4">
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-2">
              {t('adminUidLabel')}
            </p>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <code
                className="flex-1 break-all rounded-lg bg-white dark:bg-[#140D24] px-3 py-2 text-xs sm:text-sm font-mono text-[#6D28D9] dark:text-[#C084FC] border border-purple-950/10 dark:border-purple-400/15"
                dir="ltr"
              >
                {user.uid}
              </code>
              <button
                type="button"
                onClick={handleCopyUid}
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] px-4 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedUid ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copiedUid ? t('adminCopied') : t('adminCopyUid')}
              </button>
            </div>
          </div>

          <div className="mt-6">
            <h2 className="text-sm font-bold text-[#110A1E] dark:text-white mb-3">
              {t('adminSetupStepsTitle')}
            </h2>
            <ol className="space-y-2 text-sm text-zinc-600 dark:text-zinc-300 list-decimal list-inside">
              <li>{t('adminSetupStep1')}</li>
              <li>{t('adminSetupStep2')}</li>
              <li>{t('adminSetupStep3')}</li>
              <li>{t('adminSetupStep4')}</li>
            </ol>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={verifyAdminAccess}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] px-5 text-sm font-semibold text-white cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" />
              {t('adminRecheck')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 5. Authorized Admin Dashboard
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-12">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-purple-950/10 dark:border-purple-400/12">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#110A1E] dark:text-white">
            {t('adminTitle')}
          </h1>
          <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl">
            {t('adminSubtitle')}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] dark:bg-[#8B5CF6] dark:hover:bg-[#7C3AED] px-5 text-sm font-semibold text-white transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>{t('adminAddProject')}</span>
          </button>
          <button
            type="button"
            onClick={signOutUser}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-purple-950/15 dark:border-purple-400/20 bg-white dark:bg-[#110B1D] hover:bg-purple-50 dark:hover:bg-purple-500/10 px-4 text-sm font-medium text-zinc-700 dark:text-zinc-200 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>{t('adminSignOut')}</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      <AnimatePresence>
        {banner && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={`mt-6 rounded-xl px-4 py-3 text-sm font-medium flex items-center justify-between gap-3 border ${
              banner.type === 'ok'
                ? 'border-emerald-300 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                : 'border-red-300 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-200'
            }`}
          >
            <span>{banner.text}</span>
            <button
              type="button"
              onClick={() => setBanner(null)}
              className="p-1 opacity-70 hover:opacity-100 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* KPI Strip */}
      <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: t('adminTotalCount'), value: stats.total },
          { label: t('adminFeaturedCount'), value: stats.featured },
          { label: t('adminActiveCount'), value: stats.active },
          { label: t('adminComingSoonCount'), value: stats.comingSoon },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-purple-950/10 dark:border-purple-400/16 bg-white dark:bg-[#110B1D] p-5"
          >
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{item.label}</p>
            <p className="mt-2 font-display text-3xl font-bold tabular-nums text-[#110A1E] dark:text-white">
              {loadingProjects ? '—' : item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="mt-8 flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-purple-950/10 dark:border-purple-400/12">
        <button
          type="button"
          onClick={() => setTab('projects')}
          className={`min-h-10 px-4 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            tab === 'projects'
              ? 'bg-[#7C3AED] dark:bg-[#8B5CF6] text-white'
              : 'text-zinc-600 dark:text-zinc-300 hover:bg-purple-500/10'
          }`}
        >
          {t('adminProjectsTab')}
        </button>
        <button
          type="button"
          onClick={openSettingsTab}
          className={`min-h-10 px-4 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            tab === 'settings'
              ? 'bg-[#7C3AED] dark:bg-[#8B5CF6] text-white'
              : 'text-zinc-600 dark:text-zinc-300 hover:bg-purple-500/10'
          }`}
        >
          {t('adminSettingsTab')}
        </button>
        <button
          type="button"
          onClick={() => setTab('security')}
          className={`min-h-10 px-4 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            tab === 'security'
              ? 'bg-[#7C3AED] dark:bg-[#8B5CF6] text-white'
              : 'text-zinc-600 dark:text-zinc-300 hover:bg-purple-500/10'
          }`}
        >
          {t('adminSecurityTab')}
        </button>
      </div>

      {/* Tab Content */}
      {tab === 'projects' && (
        <div className="mt-6">
          {loadingProjects ? (
            <div className="py-16 text-center text-sm text-zinc-500 dark:text-zinc-400">
              {t('loadingProjects')}
            </div>
          ) : projects.length === 0 ? (
            <div className="rounded-2xl border border-purple-950/10 dark:border-purple-400/16 bg-white dark:bg-[#110B1D] p-12 text-center">
              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 mb-5">
                {t('adminNoProjectsYet')}
              </p>
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] px-5 text-sm font-semibold text-white cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                {t('adminAddProject')}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {projects.map((project) => {
                const displayTitle =
                  lang === 'ar' && project.titleAr ? project.titleAr : project.title;
                return (
                  <div
                    key={project.id}
                    className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl border border-purple-950/10 dark:border-purple-400/16 bg-white dark:bg-[#110B1D] p-4"
                  >
                    <div className="h-20 w-full sm:w-32 shrink-0 overflow-hidden rounded-xl bg-[#160F26]">
                      {project.imageUrl ? (
                        <img
                          src={project.imageUrl}
                          alt={displayTitle}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-xs text-purple-300/70 px-2 text-center">
                          {getCategoryLabel(project.category)}
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                        <span className="font-medium text-[#6D28D9] dark:text-[#C084FC]">
                          {getCategoryLabel(project.category)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{getStatusLabel(project.status)}</span>
                        {project.featured && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-amber-600 dark:text-amber-300">
                              {t('featuredBadge')}
                            </span>
                          </>
                        )}
                      </div>
                      <h3 className="mt-1 font-display text-lg font-bold text-[#110A1E] dark:text-white truncate">
                        {displayTitle}
                      </h3>
                      <a
                        href={project.projectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 inline-flex items-center gap-1 text-xs font-mono text-zinc-500 dark:text-zinc-400 hover:text-[#7C3AED] dark:hover:text-[#C084FC] max-w-full truncate"
                        dir="ltr"
                      >
                        <span className="truncate">{project.projectUrl}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-purple-950/8 dark:border-purple-400/10">
                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(project)}
                        aria-label={t('adminFieldFeatured')}
                        title={t('adminFieldFeatured')}
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                          project.featured
                            ? 'border-amber-400/50 bg-amber-100 dark:bg-amber-500/15 text-amber-600 dark:text-amber-300'
                            : 'border-purple-950/12 dark:border-purple-400/20 text-zinc-400 hover:text-amber-500'
                        }`}
                      >
                        <Star className={`h-4 w-4 ${project.featured ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(project)}
                        className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-purple-950/12 dark:border-purple-400/20 px-3.5 text-xs font-semibold text-[#110A1E] dark:text-white hover:bg-purple-500/10 transition-colors cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>{t('adminEditProject')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(project)}
                        aria-label={t('adminDeleteProject')}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-red-200 dark:border-red-500/25 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="mt-6 max-w-3xl rounded-2xl border border-purple-950/10 dark:border-purple-400/16 bg-white dark:bg-[#110B1D] p-6 sm:p-8 space-y-5"
        >
          <div>
            <h2 className="font-display text-xl font-bold text-[#110A1E] dark:text-white">
              {t('adminSettingsTitle')}
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {t('adminSettingsSubtitle')}
            </p>
          </div>

          {settingsFeedback && (
            <div
              className={`rounded-xl px-4 py-3 text-sm border ${
                settingsFeedback.type === 'ok'
                  ? 'border-emerald-300 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                  : 'border-red-300 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-200'
              }`}
            >
              {settingsFeedback.text}
            </div>
          )}

          {/* Homepage Hero Image Picker */}
          <div className="rounded-2xl border border-purple-950/10 dark:border-purple-400/18 bg-[#F7F5FC] dark:bg-[#0B0714] p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-sm font-bold text-[#110A1E] dark:text-white">
                {t('adminHeroImageTitle')}
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={heroFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleHeroImageFile}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingHero}
                  onClick={() => heroFileInputRef.current?.click()}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] px-3 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  {uploadingHero ? t('adminUploading') : t('adminUploadImage')}
                </button>
                {settingsDraft.heroImageUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setSettingsDraft({ ...settingsDraft, heroImageUrl: '' });
                      setSettingsDirty(true);
                    }}
                    className="inline-flex min-h-9 items-center rounded-lg border border-purple-950/15 dark:border-purple-400/20 px-3 text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-purple-500/10 cursor-pointer"
                  >
                    {t('adminResetHeroImage')}
                  </button>
                )}
              </div>
            </div>

            <input
              type="text"
              placeholder="https://example.com/hero.jpg"
              value={settingsDraft.heroImageUrl.startsWith('data:') ? '' : settingsDraft.heroImageUrl}
              onChange={(e) => {
                setSettingsDraft({ ...settingsDraft, heroImageUrl: e.target.value });
                setSettingsDirty(true);
              }}
              className="w-full h-11 rounded-xl border border-purple-950/15 dark:border-purple-400/20 bg-white dark:bg-[#120B20] px-3.5 text-sm font-mono text-[#110A1E] dark:text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/25"
              dir="ltr"
            />
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {settingsDraft.heroImageUrl.startsWith('data:')
                ? `${t('adminImageReady')} (${Math.round(settingsDraft.heroImageUrl.length / 1024)} KB)`
                : t('adminHeroImageHint')}
            </p>

            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-purple-950/10 dark:border-purple-400/20 bg-[#120B20]">
              <img
                src={
                  settingsDraft.heroImageUrl && !heroImgPreviewError
                    ? settingsDraft.heroImageUrl
                    : '/src/assets/images/karizma_hero_portal_1798675922781.jpg'
                }
                alt={t('adminHeroImageTitle')}
                referrerPolicy="no-referrer"
                onError={() => setHeroImgPreviewError(true)}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          {/* Category Card Images Picker (Websites, Games, Applications, Tools) */}
          <div className="rounded-2xl border border-purple-950/10 dark:border-purple-400/18 bg-[#F7F5FC] dark:bg-[#0B0714] p-4 sm:p-5 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-[#110A1E] dark:text-white">
                {t('adminCategoryImagesTitle')}
              </h3>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                {t('adminCategoryImagesHint')}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {CATEGORY_IMAGE_FIELDS.map(({ key, field }) => {
                const value = settingsDraft[field] ?? '';
                const hasError = Boolean(catImgPreviewErrors[key]);
                const previewSrc = value && !hasError ? value : CATEGORY_ARTWORK[key];
                const isUploadingThis = uploadingCategory === key;
                return (
                  <div
                    key={key}
                    className="rounded-xl border border-purple-950/10 dark:border-purple-400/18 bg-white dark:bg-[#120B20] p-3 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#110A1E] dark:text-white truncate">
                        {getCategoryLabel(key)}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <input
                          ref={(el) => {
                            catFileInputRefs.current[key] = el;
                          }}
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleCategoryImageFile(key, field, e)}
                          className="hidden"
                        />
                        <button
                          type="button"
                          disabled={uploadingCategory !== null}
                          onClick={() => catFileInputRefs.current[key]?.click()}
                          className="inline-flex min-h-8 items-center gap-1 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] px-2.5 text-[11px] font-semibold text-white cursor-pointer disabled:opacity-50"
                        >
                          <ImagePlus className="h-3 w-3" />
                          {isUploadingThis ? t('adminUploading') : t('adminUploadImage')}
                        </button>
                        {value && (
                          <button
                            type="button"
                            onClick={() => {
                              setSettingsDraft((prev) => ({ ...prev, [field]: '' }));
                              setCatImgPreviewErrors((prev) => ({ ...prev, [key]: false }));
                              setSettingsDirty(true);
                            }}
                            title={t('adminResetHeroImage')}
                            aria-label={t('adminResetHeroImage')}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-purple-950/15 dark:border-purple-400/20 text-zinc-600 dark:text-zinc-300 hover:bg-purple-500/10 cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="relative h-24 w-full overflow-hidden rounded-lg border border-purple-950/10 dark:border-purple-400/15 bg-[#0C0716]">
                      <img
                        src={previewSrc}
                        alt={getCategoryLabel(key)}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setCatImgPreviewErrors((prev) => ({ ...prev, [key]: true }))
                        }
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <input
                      type="text"
                      placeholder="https://example.com/image.jpg"
                      value={value.startsWith('data:') ? '' : value}
                      onChange={(e) => {
                        setSettingsDraft((prev) => ({ ...prev, [field]: e.target.value }));
                        setCatImgPreviewErrors((prev) => ({ ...prev, [key]: false }));
                        setSettingsDirty(true);
                      }}
                      className="w-full h-9 rounded-lg border border-purple-950/15 dark:border-purple-400/20 bg-[#F7F5FC] dark:bg-[#0B0714] px-2.5 text-xs font-mono text-[#110A1E] dark:text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/25"
                      dir="ltr"
                    />
                    {value.startsWith('data:') && (
                      <p className="text-[11px] text-emerald-600 dark:text-emerald-300">
                        {t('adminImageReady')} ({Math.round(value.length / 1024)} KB)
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-300 mb-1.5">
              {t('adminSiteName')}
            </label>
            <input
              type="text"
              maxLength={BLUEPRINT_LIMITS.SITE_NAME_MAX}
              value={settingsDraft.siteName}
              onChange={(e) => {
                setSettingsDraft({ ...settingsDraft, siteName: e.target.value });
                setSettingsDirty(true);
              }}
              className="w-full h-11 rounded-xl border border-purple-950/15 dark:border-purple-400/20 bg-[#F7F5FC] dark:bg-[#0B0714] px-3.5 text-sm text-[#110A1E] dark:text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/25"
            />
          </div>

          {/* Homepage Text Controls */}
          <div className="rounded-2xl border border-purple-950/10 dark:border-purple-400/18 bg-[#F7F5FC] dark:bg-[#0B0714] p-4 sm:p-5 space-y-4">
            <h3 className="text-sm font-bold text-[#110A1E] dark:text-white">
              {t('adminHeroTextTitle')}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-300 mb-1.5">
                  {t('adminHeroKickerEn')}
                </label>
                <input
                  type="text"
                  maxLength={BLUEPRINT_LIMITS.HERO_KICKER_MAX}
                  value={settingsDraft.heroKickerEn}
                  onChange={(e) => {
                    setSettingsDraft({ ...settingsDraft, heroKickerEn: e.target.value });
                    setSettingsDirty(true);
                  }}
                  className="w-full h-11 rounded-xl border border-purple-950/15 dark:border-purple-400/20 bg-white dark:bg-[#120B20] px-3.5 text-sm text-[#110A1E] dark:text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/25"
                  dir="ltr"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-300 mb-1.5">
                  {t('adminHeroKickerAr')}
                </label>
                <input
                  type="text"
                  maxLength={BLUEPRINT_LIMITS.HERO_KICKER_MAX}
                  value={settingsDraft.heroKickerAr}
                  onChange={(e) => {
                    setSettingsDraft({ ...settingsDraft, heroKickerAr: e.target.value });
                    setSettingsDirty(true);
                  }}
                  className="w-full h-11 rounded-xl border border-purple-950/15 dark:border-purple-400/20 bg-white dark:bg-[#120B20] px-3.5 text-sm text-[#110A1E] dark:text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/25"
                  dir="rtl"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-300 mb-1.5">
                  {t('adminHeroTitleEn')}
                </label>
                <input
                  type="text"
                  maxLength={BLUEPRINT_LIMITS.HERO_TITLE_MAX}
                  value={settingsDraft.heroTitleEn}
                  onChange={(e) => {
                    setSettingsDraft({ ...settingsDraft, heroTitleEn: e.target.value });
                    setSettingsDirty(true);
                  }}
                  className="w-full h-11 rounded-xl border border-purple-950/15 dark:border-purple-400/20 bg-white dark:bg-[#120B20] px-3.5 text-sm text-[#110A1E] dark:text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/25"
                  dir="ltr"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-300 mb-1.5">
                  {t('adminHeroTitleAr')}
                </label>
                <input
                  type="text"
                  maxLength={BLUEPRINT_LIMITS.HERO_TITLE_MAX}
                  value={settingsDraft.heroTitleAr}
                  onChange={(e) => {
                    setSettingsDraft({ ...settingsDraft, heroTitleAr: e.target.value });
                    setSettingsDirty(true);
                  }}
                  className="w-full h-11 rounded-xl border border-purple-950/15 dark:border-purple-400/20 bg-white dark:bg-[#120B20] px-3.5 text-sm text-[#110A1E] dark:text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/25"
                  dir="rtl"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-300 mb-1.5">
                  {t('adminTaglineEn')}
                </label>
                <textarea
                  rows={3}
                  maxLength={BLUEPRINT_LIMITS.TAGLINE_MAX}
                  value={settingsDraft.taglineEn}
                  onChange={(e) => {
                    setSettingsDraft({ ...settingsDraft, taglineEn: e.target.value });
                    setSettingsDirty(true);
                  }}
                  className="w-full rounded-xl border border-purple-950/15 dark:border-purple-400/20 bg-white dark:bg-[#120B20] p-3 text-sm text-[#110A1E] dark:text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/25"
                  dir="ltr"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-300 mb-1.5">
                  {t('adminTaglineAr')}
                </label>
                <textarea
                  rows={3}
                  maxLength={BLUEPRINT_LIMITS.TAGLINE_MAX}
                  value={settingsDraft.taglineAr}
                  onChange={(e) => {
                    setSettingsDraft({ ...settingsDraft, taglineAr: e.target.value });
                    setSettingsDirty(true);
                  }}
                  className="w-full rounded-xl border border-purple-950/15 dark:border-purple-400/20 bg-white dark:bg-[#120B20] p-3 text-sm text-[#110A1E] dark:text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/25"
                  dir="rtl"
                />
              </div>
            </div>
          </div>

          {/* Social Links (Instagram, TikTok, Facebook first) */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-[#110A1E] dark:text-white">
              {t('adminSocialSectionTitle')}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { key: 'instagramUrl' as const, label: t('adminInstagram'), placeholder: 'https://instagram.com/...' },
                { key: 'tiktokUrl' as const, label: t('adminTiktok'), placeholder: 'https://tiktok.com/@...' },
                { key: 'facebookUrl' as const, label: t('adminFacebook'), placeholder: 'https://facebook.com/...' },
                { key: 'youtubeUrl' as const, label: t('adminYoutube'), placeholder: 'https://youtube.com/@...' },
                { key: 'xUrl' as const, label: t('adminX'), placeholder: 'https://x.com/...' },
                { key: 'discordUrl' as const, label: t('adminDiscord'), placeholder: 'https://discord.gg/...' },
                { key: 'githubUrl' as const, label: t('adminGithub'), placeholder: 'https://github.com/...' },
              ].map((field) => (
                <div key={field.key}>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-300 mb-1.5">
                    {field.label}
                  </label>
                  <input
                    type="url"
                    placeholder={field.placeholder}
                    value={settingsDraft[field.key]}
                    onChange={(e) => {
                      setSettingsDraft({ ...settingsDraft, [field.key]: e.target.value });
                      setSettingsDirty(true);
                    }}
                    className="w-full h-11 rounded-xl border border-purple-950/15 dark:border-purple-400/20 bg-[#F7F5FC] dark:bg-[#0B0714] px-3.5 text-sm font-mono text-[#110A1E] dark:text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/25"
                    dir="ltr"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={savingSettings || uploadingHero}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] px-6 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
            >
              {savingSettings ? t('adminSaving') : t('adminSaveSettings')}
            </button>
          </div>
        </form>
      )}

      {tab === 'security' && (
        <div className="mt-6 max-w-3xl space-y-5">
          <div className="rounded-2xl border border-purple-950/10 dark:border-purple-400/16 bg-white dark:bg-[#110B1D] p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#110A1E] dark:text-white">
              {t('securityDocTitle')}
            </h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {t('securityDocBody')}
            </p>

            <div className="mt-5 rounded-xl bg-[#F7F5FC] dark:bg-[#0B0714] p-4 border border-purple-950/10 dark:border-purple-400/15">
              <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-2">
                {t('adminUidLabel')}
              </p>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <code className="flex-1 break-all text-xs sm:text-sm font-mono text-[#6D28D9] dark:text-[#C084FC]" dir="ltr">
                  {user.uid}
                </code>
                <button
                  type="button"
                  onClick={handleCopyUid}
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] px-3.5 text-xs font-semibold text-white cursor-pointer shrink-0"
                >
                  {copiedUid ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedUid ? t('adminCopied') : t('adminCopyUid')}
                </button>
              </div>
              {firebaseConfig?.projectId && (
                <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400 font-mono" dir="ltr">
                  Project: {firebaseConfig.projectId} · DB: {firebaseConfig.firestoreDatabaseId || '(default)'}
                </p>
              )}
            </div>

            <ol className="mt-6 space-y-2 text-sm text-zinc-600 dark:text-zinc-300 list-decimal list-inside">
              <li>{t('adminSetupStep1')}</li>
              <li>{t('adminSetupStep2')}</li>
              <li>{t('adminSetupStep3')}</li>
              <li>{t('adminSetupStep4')}</li>
            </ol>
          </div>

          <div className="rounded-2xl border border-purple-950/10 dark:border-purple-400/16 bg-white dark:bg-[#110B1D] p-6 sm:p-8">
            <h3 className="font-display text-lg font-bold text-[#110A1E] dark:text-white">
              {t('cloudflareHintTitle')}
            </h3>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {t('cloudflareHintBody')}
            </p>
          </div>
        </div>
      )}

      {/* Create / Edit Project Modal */}
      <AnimatePresence>
        {formOpen && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-form-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={savingProject ? undefined : () => setFormOpen(false)}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-2xl max-h-[92dvh] overflow-y-auto overscroll-contain rounded-t-3xl sm:rounded-3xl border border-purple-200 dark:border-purple-400/22 bg-white dark:bg-[#120B20] p-5 sm:p-8 pb-safe shadow-2xl"
            >
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-purple-950/10 dark:border-purple-400/12">
                <h2
                  id="project-form-title"
                  className="font-display text-xl sm:text-2xl font-bold text-[#110A1E] dark:text-white"
                >
                  {editingId ? t('adminEditProject') : t('adminNewProject')}
                </h2>
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  aria-label={t('close')}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-zinc-500 hover:bg-purple-500/10 hover:text-[#110A1E] dark:hover:text-white cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSubmitProject} className="mt-5 space-y-4">
                {formError && (
                  <div className="rounded-xl border border-red-300 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-200">
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-300 mb-1.5">
                      {t('adminFieldTitle')} *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={BLUEPRINT_LIMITS.TITLE_MAX}
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      className="w-full h-11 rounded-xl border border-purple-950/15 dark:border-purple-400/20 bg-[#F7F5FC] dark:bg-[#0B0714] px-3.5 text-sm text-[#110A1E] dark:text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/25"
                      dir="ltr"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-300 mb-1.5">
                      {t('adminFieldTitleAr')}
                    </label>
                    <input
                      type="text"
                      maxLength={BLUEPRINT_LIMITS.TITLE_MAX}
                      value={form.titleAr}
                      onChange={(e) => setForm({ ...form, titleAr: e.target.value })}
                      className="w-full h-11 rounded-xl border border-purple-950/15 dark:border-purple-400/20 bg-[#F7F5FC] dark:bg-[#0B0714] px-3.5 text-sm text-[#110A1E] dark:text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/25"
                      dir="rtl"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-300 mb-1.5">
                    {t('adminFieldDesc')} *
                  </label>
                  <textarea
                    required
                    rows={3}
                    maxLength={BLUEPRINT_LIMITS.DESCRIPTION_MAX}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full rounded-xl border border-purple-950/15 dark:border-purple-400/20 bg-[#F7F5FC] dark:bg-[#0B0714] p-3 text-sm text-[#110A1E] dark:text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/25"
                    dir="ltr"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-300 mb-1.5">
                    {t('adminFieldDescAr')}
                  </label>
                  <textarea
                    rows={2}
                    maxLength={BLUEPRINT_LIMITS.DESCRIPTION_MAX}
                    value={form.descriptionAr}
                    onChange={(e) => setForm({ ...form, descriptionAr: e.target.value })}
                    className="w-full rounded-xl border border-purple-950/15 dark:border-purple-400/20 bg-[#F7F5FC] dark:bg-[#0B0714] p-3 text-sm text-[#110A1E] dark:text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/25"
                    dir="rtl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-300 mb-1.5">
                    {t('adminFieldUrl')} *
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="https://your-project.com"
                    value={form.projectUrl}
                    onChange={(e) => setForm({ ...form, projectUrl: e.target.value })}
                    className="w-full h-11 rounded-xl border border-purple-950/15 dark:border-purple-400/20 bg-[#F7F5FC] dark:bg-[#0B0714] px-3.5 text-sm font-mono text-[#110A1E] dark:text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/25"
                    dir="ltr"
                  />
                </div>

                {/* Cover image URL or file upload */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                      {t('adminFieldImageUrl')}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleImageFile}
                        className="hidden"
                      />
                      <button
                        type="button"
                        disabled={uploadingImage}
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-purple-500/35 px-3 text-xs font-semibold text-[#6D28D9] dark:text-[#C084FC] hover:bg-purple-500/10 cursor-pointer disabled:opacity-50"
                      >
                        <ImagePlus className="h-3.5 w-3.5" />
                        {uploadingImage ? t('adminUploading') : t('adminUploadImage')}
                      </button>
                      {form.imageUrl && (
                        <button
                          type="button"
                          onClick={() => setForm({ ...form, imageUrl: '' })}
                          className="text-xs text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                        >
                          {t('adminRemoveImage')}
                        </button>
                      )}
                    </div>
                  </div>
                  <input
                    type="text"
                    placeholder="https://example.com/cover.jpg"
                    value={form.imageUrl.startsWith('data:') ? '' : form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    className="w-full h-11 rounded-xl border border-purple-950/15 dark:border-purple-400/20 bg-[#F7F5FC] dark:bg-[#0B0714] px-3.5 text-sm font-mono text-[#110A1E] dark:text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/25"
                    dir="ltr"
                  />
                  <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                    {form.imageUrl.startsWith('data:')
                      ? `${t('adminImageReady')} (${Math.round(form.imageUrl.length / 1024)} KB)`
                      : t('adminImageHint')}
                  </p>
                  {form.imageUrl && (
                    <div className="mt-3 h-36 w-full overflow-hidden rounded-xl border border-purple-950/10 dark:border-purple-400/20 bg-[#120B20]">
                      <img
                        src={form.imageUrl}
                        alt="Cover preview"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-300 mb-1.5">
                      {t('adminFieldCategory')}
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) =>
                        setForm({ ...form, category: e.target.value as ProjectCategory })
                      }
                      className="w-full h-11 rounded-xl border border-purple-950/15 dark:border-purple-400/20 bg-[#F7F5FC] dark:bg-[#0B0714] px-3.5 text-sm text-[#110A1E] dark:text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/25"
                    >
                      {PROJECT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {getCategoryLabel(c)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-300 mb-1.5">
                      {t('adminFieldStatus')}
                    </label>
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm({ ...form, status: e.target.value as ProjectStatus })
                      }
                      className="w-full h-11 rounded-xl border border-purple-950/15 dark:border-purple-400/20 bg-[#F7F5FC] dark:bg-[#0B0714] px-3.5 text-sm text-[#110A1E] dark:text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/25"
                    >
                      {PROJECT_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {getStatusLabel(s)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <label className="flex items-start gap-3 rounded-xl border border-purple-950/10 dark:border-purple-400/18 bg-[#F7F5FC] dark:bg-[#0B0714] p-4 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="mt-0.5 h-5 w-5 accent-[#7C3AED] rounded"
                  />
                  <div>
                    <span className="block text-sm font-semibold text-[#110A1E] dark:text-white">
                      {t('adminFieldFeatured')}
                    </span>
                    <span className="block text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {t('adminFieldFeaturedHint')}
                    </span>
                  </div>
                </label>

                <div className="pt-4 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 border-t border-purple-950/10 dark:border-purple-400/12">
                  <button
                    type="button"
                    disabled={savingProject}
                    onClick={() => setFormOpen(false)}
                    className="min-h-11 px-5 rounded-xl border border-zinc-300 dark:border-purple-400/20 text-sm font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-purple-500/10 cursor-pointer"
                  >
                    {t('adminCancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={savingProject || uploadingImage}
                    className="min-h-11 px-6 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
                  >
                    {savingProject ? t('adminSaving') : t('adminSaveProject')}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteTarget !== null}
        title={t('adminDeleteConfirmTitle')}
        body={
          deleteTarget
            ? `${deleteTarget.title} — ${t('adminDeleteConfirmBody')}`
            : t('adminDeleteConfirmBody')
        }
        confirmLabel={t('adminConfirmDelete')}
        cancelLabel={t('adminCancel')}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
