import React, { createContext, useContext, useEffect, useState } from 'react';
import type { ProjectCategory, ProjectStatus } from '../types/project';

export type Language = 'en' | 'ar';

const STORAGE_KEY = 'karizma_lang';

const translations = {
  en: {
    brand: 'KARIZMA WORLD',
    navHome: 'Home',
    navWebsites: 'Websites',
    navGames: 'Games',
    navApplications: 'Apps',
    navTools: 'Tools',
    navAdmin: 'Admin',
    navAllProjects: 'All Projects',
    navFeatured: 'Featured',
    heroKicker: 'Personal Digital Universe',
    heroTitle: 'One universe for every digital creation',
    heroSubtitle:
      'Explore original websites, browser games, mobile applications, and online tools built and curated inside KARIZMA WORLD.',
    heroExplore: 'Explore Projects',
    heroFeaturedCta: 'View Featured',
    statTotal: 'Published Projects',
    statFeatured: 'Featured Works',
    statActive: 'Active Now',
    statCategories: 'Core Universes',
    categoriesTitle: 'Explore by Universe',
    categoriesSubtitle: 'Browse curated worlds across web platforms, games, mobile software, and practical tools.',
    catWebsitesDesc: 'Full-stack platforms, portfolios, and interactive web destinations.',
    catGamesDesc: 'Fast browser experiences, arcade challenges, and interactive worlds.',
    catApplicationsDesc: 'Purpose-built mobile and cross-platform software applications.',
    catToolsDesc: 'Focused online utilities designed to speed up creative and daily workflows.',
    catOtherDesc: 'Experimental releases, prototypes, and independent digital creations.',
    featuredTitle: 'Featured Projects',
    featuredSubtitle: 'Highlighted creations selected from the directory.',
    allProjectsTitle: 'All Projects',
    allProjectsSubtitle: 'Search by name or filter by category to jump directly into any project.',
    searchPlaceholder: 'Search projects by name...',
    filterAll: 'All',
    statusActive: 'Active',
    statusComingSoon: 'Coming Soon',
    featuredBadge: 'Featured',
    ctaWebsites: 'VISIT WEBSITE',
    ctaGames: 'PLAY NOW',
    ctaApplications: 'VIEW APP',
    ctaTools: 'OPEN TOOL',
    ctaOther: 'OPEN PROJECT',
    ctaComingSoon: 'COMING SOON',
    loadingProjects: 'Loading projects from database...',
    emptyTitle: 'No projects published yet',
    emptySubtitle:
      'This directory loads live from Cloud Firestore. Sign in to the Admin Dashboard to publish your first website, game, application, or tool.',
    emptySearchTitle: 'No matching projects found',
    emptySearchSubtitle: 'Try clearing your search or choosing a different category.',
    emptyCategoryTitle: 'Nothing in this category yet',
    emptyCategorySubtitle: 'Check back soon or browse another category in KARIZMA WORLD.',
    clearFilters: 'Clear Filters',
    openAdmin: 'Open Admin Dashboard',
    errorLoadTitle: 'Unable to load projects',
    retry: 'Try Again',
    footerRights: 'All rights reserved.',
    footerConnect: 'Connect',
    footerExplore: 'Explore',
    footerAdminLink: 'Admin Console',
    lightMode: 'Light mode',
    darkMode: 'Dark mode',
    switchLang: 'العربية',
    menu: 'Menu',
    close: 'Close',
    backHome: 'Back to Home',
    projectCountSingle: 'project',
    projectCountPlural: 'projects',
    // Categories
    cat_websites: 'Websites',
    cat_games: 'Games',
    cat_applications: 'Applications',
    cat_tools: 'Tools',
    cat_other: 'Other',
    // Admin
    adminTitle: 'Admin Dashboard',
    adminSubtitle: 'Manage your KARIZMA WORLD projects, featured highlights, and social links securely from any device.',
    adminSignInTitle: 'Administrator Access',
    adminSignInSubtitle:
      'Sign in with your authorized Google account. Write permissions are enforced directly by Firebase Security Rules and your administrator UID.',
    adminSignInButton: 'Sign in with Google',
    adminSigningIn: 'Signing in...',
    adminSignOut: 'Sign Out',
    adminUnauthorizedTitle: 'Access Restricted',
    adminUnauthorizedSubtitle:
      'You are signed in, but this Google account is not authorized to modify KARIZMA WORLD.',
    adminUidLabel: 'Your Firebase Auth UID',
    adminCopyUid: 'Copy UID',
    adminCopied: 'Copied',
    adminSetupStepsTitle: 'How to authorize your UID',
    adminSetupStep1: 'Copy the Firebase Auth UID displayed above.',
    adminSetupStep2: 'Open Firebase Console → Firestore Database → create collection "admins".',
    adminSetupStep3: 'Add a document whose Document ID is your exact UID, with field enabled (boolean) = true.',
    adminSetupStep4: 'Click "Re-check Access" below to unlock the dashboard.',
    adminRecheck: 'Re-check Access',
    adminAddProject: 'Add Project',
    adminEditProject: 'Edit Project',
    adminNewProject: 'New Project',
    adminDeleteProject: 'Delete',
    adminDeleteConfirmTitle: 'Delete this project?',
    adminDeleteConfirmBody: 'This action permanently removes the project from Cloud Firestore and cannot be undone.',
    adminCancel: 'Cancel',
    adminConfirmDelete: 'Delete Project',
    adminSaveProject: 'Save Project',
    adminSaving: 'Saving...',
    adminProjectsTab: 'Projects',
    adminSettingsTab: 'Settings & Social',
    adminSecurityTab: 'Setup & UID',
    adminFieldTitle: 'Project Name (English)',
    adminFieldTitleAr: 'Project Name (Arabic, optional)',
    adminFieldDesc: 'Short Description (English)',
    adminFieldDescAr: 'Short Description (Arabic, optional)',
    adminFieldUrl: 'Project URL (https://...)',
    adminFieldImageUrl: 'Cover Image URL',
    adminUploadImage: 'Upload Cover Image',
    adminUploading: 'Optimizing...',
    adminImageHint: 'Paste an HTTPS image link, or choose a photo directly from your phone gallery/camera (auto-optimized for free-tier Firestore).',
    adminImageReady: 'Photo uploaded and optimized',
    adminRemoveImage: 'Remove cover',
    adminHeroImageTitle: 'Homepage Hero Image',
    adminHeroImageHint: 'Upload a photo from your phone or paste an HTTPS link to replace the main artwork on the homepage.',
    adminResetHeroImage: 'Reset Default',
    adminCategoryImagesTitle: 'Category Card Images',
    adminCategoryImagesHint: 'Upload a photo from your phone or paste an HTTPS link for each card (Websites, Games, Applications, Tools).',
    adminHeroTextTitle: 'Homepage Text',
    adminHeroKickerEn: 'Small Top Label (English)',
    adminHeroKickerAr: 'Small Top Label (Arabic)',
    adminHeroTitleEn: 'Main Headline (English)',
    adminHeroTitleAr: 'Main Headline (Arabic)',
    adminSocialSectionTitle: 'Social Media Links',
    adminFieldCategory: 'Category',
    adminFieldStatus: 'Status',
    adminFieldFeatured: 'Featured project',
    adminFieldFeaturedHint: 'Display prominently in the Featured Projects section on the home page.',
    adminSettingsTitle: 'Brand, Homepage & Social Links',
    adminSettingsSubtitle: 'Customize your homepage text, hero image, and social media links stored in settings/general.',
    adminSiteName: 'Site Name',
    adminTaglineEn: 'Subtitle / Tagline (English)',
    adminTaglineAr: 'Subtitle / Tagline (Arabic)',
    adminInstagram: 'Instagram URL',
    adminTiktok: 'TikTok URL',
    adminFacebook: 'Facebook URL',
    adminGithub: 'GitHub URL',
    adminX: 'X / Twitter URL',
    adminDiscord: 'Discord URL',
    adminYoutube: 'YouTube URL',
    adminSaveSettings: 'Save Settings',
    adminSavedSettings: 'Settings saved to Firestore.',
    adminProjectCreated: 'Project published to KARIZMA WORLD.',
    adminProjectUpdated: 'Project updated successfully.',
    adminProjectDeleted: 'Project deleted.',
    adminTotalCount: 'Total Projects',
    adminFeaturedCount: 'Featured',
    adminActiveCount: 'Active',
    adminComingSoonCount: 'Coming Soon',
    adminNoProjectsYet: 'No projects yet. Tap "Add Project" to publish your first creation.',
    adminConfigMissingTitle: 'Firebase Configuration Required',
    adminConfigMissingSubtitle:
      'Add your Firebase project credentials as environment variables (VITE_FIREBASE_*) in .env or Cloudflare Pages settings to activate live database sync and Google Sign-In.',
    errTitleRequired: 'Please enter a project name.',
    errTitleTooLong: 'Project name must be 120 characters or fewer.',
    errDescriptionRequired: 'Please enter a short description.',
    errDescriptionTooLong: 'Description must be 800 characters or fewer.',
    errInvalidProjectUrl: 'Enter a valid external URL starting with https:// or http://.',
    errInvalidImageUrl: 'Enter a valid HTTPS image URL or upload an image file.',
    errImageTooLarge: 'Cover image is too large. Choose a smaller photo or paste an image URL.',
    errInvalidCategory: 'Choose a valid category.',
    errInvalidStatus: 'Choose a valid status.',
    errInvalidSiteName: 'Site name is required (max 100 characters).',
    errInvalidTagline: 'Tagline must be 240 characters or fewer.',
    errInvalidHeroText: 'Homepage kicker max is 80 chars and headline max is 140 chars.',
    errInvalidSocialUrl: 'Social links must be empty or start with https:// or http://.',
    errPermissionDenied:
      'Firestore rejected this action due to security rules. Verify your account is an authorized administrator.',
    errQuotaExceeded: 'Firestore free-tier daily quota exceeded. Quota resets at midnight Pacific.',
    errOffline: 'Unable to reach Firebase right now. Check your internet connection and try again.',
    errAuthGeneric: 'Google Sign-In could not be completed. Please try again.',
    errAuthPopupClosed: 'Sign-in window was closed before completing login.',
    errAuthPopupBlocked: 'Sign-in popup was blocked by your browser. Please allow popups and try again.',
    errAuthDomain: 'This domain is not authorized in Firebase Authentication → Settings → Authorized domains.',
    securityDocTitle: 'Administrator UID & Deployment Notes',
    securityDocBody:
      'Administrator permissions are strictly enforced in firestore.rules. No normal authenticated user can create, update, or delete projects.',
    cloudflareHintTitle: 'Cloudflare Pages Compatibility',
    cloudflareHintBody:
      'Set VITE_FIREBASE_* environment variables in Cloudflare Pages, use npm run build as the build command, and dist as the output directory.',
  },
  ar: {
    brand: 'KARIZMA WORLD',
    navHome: 'الرئيسية',
    navWebsites: 'مواقع',
    navGames: 'ألعاب',
    navApplications: 'تطبيقات',
    navTools: 'أدوات',
    navAdmin: 'الإدارة',
    navAllProjects: 'كل المشاريع',
    navFeatured: 'المميزة',
    heroKicker: 'عالمك الرقمي الشخصي',
    heroTitle: 'عالم واحد يجمع كل إبداعاتك الرقمية',
    heroSubtitle:
      'استكشف المواقع الإلكترونية، وألعاب المتصفح، وتطبيقات الهواتف، والأدوات الرقمية المطوّرة والمنظّمة داخل KARIZMA WORLD.',
    heroExplore: 'استكشف المشاريع',
    heroFeaturedCta: 'المشاريع المميزة',
    statTotal: 'إجمالي المشاريع',
    statFeatured: 'الأعمال المميزة',
    statActive: 'متاح الآن',
    statCategories: 'الأقسام الرئيسية',
    categoriesTitle: 'تصفّح حسب القسم',
    categoriesSubtitle: 'انتقل بين منصات الويب والألعاب والتطبيقات والأدوات الرقمية.',
    catWebsitesDesc: 'منصات ويب متكاملة، ومواقع شخصية، وتجارب تفاعلية حديثة.',
    catGamesDesc: 'ألعاب متصفح سريعة وتحديات ممتعة وتجارب تفاعلية مبتكرة.',
    catApplicationsDesc: 'تطبيقات هواتف وبرامج متعددة المنصات بتجربة استخدام عالية.',
    catToolsDesc: 'أدوات رقمية عملية تساعدك على تسريع العمل والإنتاجية اليومية.',
    catOtherDesc: 'إصدارات تجريبية وأفكار مستقلة ومشاريع رقمية متنوعة.',
    featuredTitle: 'المشاريع المميزة',
    featuredSubtitle: 'أبرز المشاريع المختارة من الدليل.',
    allProjectsTitle: 'جميع المشاريع',
    allProjectsSubtitle: 'ابحث بالاسم أو صفِّ حسب القسم للوصول المباشر لأي مشروع.',
    searchPlaceholder: 'ابحث عن مشروع بالاسم...',
    filterAll: 'الكل',
    statusActive: 'متاح',
    statusComingSoon: 'قريباً',
    featuredBadge: 'مميز',
    ctaWebsites: 'زيارة الموقع',
    ctaGames: 'العب الآن',
    ctaApplications: 'عرض التطبيق',
    ctaTools: 'فتح الأداة',
    ctaOther: 'فتح المشروع',
    ctaComingSoon: 'قريباً',
    loadingProjects: 'جارٍ تحميل المشاريع من قاعدة البيانات...',
    emptyTitle: 'لا توجد مشاريع منشورة بعد',
    emptySubtitle:
      'يتم تحميل هذا الدليل مباشرة من Cloud Firestore. سجّل الدخول إلى لوحة التحكم لنشر أول موقع أو لعبة أو تطبيق أو أداة.',
    emptySearchTitle: 'لا توجد نتائج مطابقة',
    emptySearchSubtitle: 'جرّب مسح نص البحث أو اختيار قسم آخر.',
    emptyCategoryTitle: 'لا توجد مشاريع في هذا القسم حالياً',
    emptyCategorySubtitle: 'عد لاحقاً أو تصفّح قسماً آخر داخل KARIZMA WORLD.',
    clearFilters: 'مسح التصفية',
    openAdmin: 'فتح لوحة التحكم',
    errorLoadTitle: 'تعذّر تحميل المشاريع',
    retry: 'إعادة المحاولة',
    footerRights: 'جميع الحقوق محفوظة.',
    footerConnect: 'تواصل',
    footerExplore: 'الأقسام',
    footerAdminLink: 'لوحة التحكم',
    lightMode: 'الوضع الفاتح',
    darkMode: 'الوضع الداكن',
    switchLang: 'EN',
    menu: 'القائمة',
    close: 'إغلاق',
    backHome: 'العودة للرئيسية',
    projectCountSingle: 'مشروع',
    projectCountPlural: 'مشاريع',
    cat_websites: 'مواقع',
    cat_games: 'ألعاب',
    cat_applications: 'تطبيقات',
    cat_tools: 'أدوات',
    cat_other: 'أخرى',
    adminTitle: 'لوحة التحكم',
    adminSubtitle: 'أدر مشاريع KARIZMA WORLD والمشاريع المميزة وروابط التواصل بأمان من أي جهاز.',
    adminSignInTitle: 'دخول المشرف',
    adminSignInSubtitle:
      'سجّل الدخول بحساب Google المصرّح له. يتم تطبيق الصلاحيات فعلياً عبر قواعد أمان Firebase ومعرّف المستخدم (UID).',
    adminSignInButton: 'تسجيل الدخول بحساب Google',
    adminSigningIn: 'جارٍ تسجيل الدخول...',
    adminSignOut: 'تسجيل الخروج',
    adminUnauthorizedTitle: 'الوصول مقيّد',
    adminUnauthorizedSubtitle:
      'لقد سجّلت الدخول، لكن هذا الحساب غير مصرّح له بتعديل بيانات KARIZMA WORLD.',
    adminUidLabel: 'معرّف Firebase Auth UID الخاص بك',
    adminCopyUid: 'نسخ UID',
    adminCopied: 'تم النسخ',
    adminSetupStepsTitle: 'كيفية تفعيل صلاحيات المشرف لحسابك',
    adminSetupStep1: 'انسخ معرّف Firebase Auth UID الظاهر أعلاه.',
    adminSetupStep2: 'افتح Firebase Console ثم Firestore Database وأنشئ مجموعة باسم admins.',
    adminSetupStep3: 'أضف مستنداً يكون معرّفه (Document ID) هو الـ UID الخاص بك مع حقل enabled من النوع boolean بقيمة true.',
    adminSetupStep4: 'اضغط على "إعادة التحقق من الصلاحية" أدناه لفتح لوحة التحكم.',
    adminRecheck: 'إعادة التحقق من الصلاحية',
    adminAddProject: 'إضافة مشروع',
    adminEditProject: 'تعديل المشروع',
    adminNewProject: 'مشروع جديد',
    adminDeleteProject: 'حذف',
    adminDeleteConfirmTitle: 'هل تريد حذف هذا المشروع؟',
    adminDeleteConfirmBody: 'سيؤدي هذا الإجراء إلى حذف المشروع نهائياً من Cloud Firestore ولا يمكن التراجع عنه.',
    adminCancel: 'إلغاء',
    adminConfirmDelete: 'تأكيد الحذف',
    adminSaveProject: 'حفظ المشروع',
    adminSaving: 'جارٍ الحفظ...',
    adminProjectsTab: 'المشاريع',
    adminSettingsTab: 'الإعدادات والروابط',
    adminSecurityTab: 'الإعداد و UID',
    adminFieldTitle: 'اسم المشروع (بالإنجليزية)',
    adminFieldTitleAr: 'اسم المشروع (بالعربية، اختياري)',
    adminFieldDesc: 'وصف قصير (بالإنجليزية)',
    adminFieldDescAr: 'وصف قصير (بالعربية، اختياري)',
    adminFieldUrl: 'رابط المشروع (https://...)',
    adminFieldImageUrl: 'رابط صورة الغلاف',
    adminUploadImage: 'رفع صورة غلاف',
    adminUploading: 'جارٍ التحسين...',
    adminImageHint: 'ألصق رابط صورة HTTPS أو اختر صورة مباشرة من معرض الهاتف أو الكاميرا (يتم ضغطها تلقائياً لتناسب الخطة المجانية).',
    adminImageReady: 'تم رفع الصورة وضغطها بنجاح',
    adminRemoveImage: 'إزالة الغلاف',
    adminHeroImageTitle: 'صورة الواجهة الرئيسية',
    adminHeroImageHint: 'ارفع صورة من هاتفك أو ألصق رابط HTTPS لتغيير الصورة الرئيسية في الصفحة الأولى.',
    adminResetHeroImage: 'استرجاع الافتراضية',
    adminCategoryImagesTitle: 'صور خانات الأقسام',
    adminCategoryImagesHint: 'ارفع صورة من هاتفك أو ألصق رابط HTTPS لكل خانة (المواقع، الألعاب، التطبيقات، الأدوات).',
    adminHeroTextTitle: 'نصوص الواجهة الرئيسية',
    adminHeroKickerEn: 'العنوان الصغير فوق الرئيسي (بالإنجليزية)',
    adminHeroKickerAr: 'العنوان الصغير فوق الرئيسي (بالعربية)',
    adminHeroTitleEn: 'العنوان الرئيسي (بالإنجليزية)',
    adminHeroTitleAr: 'العنوان الرئيسي (بالعربية)',
    adminSocialSectionTitle: 'روابط مواقع التواصل الاجتماعي',
    adminFieldCategory: 'القسم',
    adminFieldStatus: 'الحالة',
    adminFieldFeatured: 'مشروع مميز',
    adminFieldFeaturedHint: 'إبراز المشروع في قسم المشاريع المميزة على الصفحة الرئيسية.',
    adminSettingsTitle: 'الهوية ونصوص الواجهة وروابط التواصل',
    adminSettingsSubtitle: 'خصّص نصوص وصورة الواجهة الرئيسية وروابط التواصل المحفوظة في settings/general.',
    adminSiteName: 'اسم المنصة',
    adminTaglineEn: 'الوصف المختصر (بالإنجليزية)',
    adminTaglineAr: 'الوصف المختصر (بالعربية)',
    adminInstagram: 'رابط Instagram',
    adminTiktok: 'رابط TikTok',
    adminFacebook: 'رابط Facebook',
    adminGithub: 'رابط GitHub',
    adminX: 'رابط X / Twitter',
    adminDiscord: 'رابط Discord',
    adminYoutube: 'رابط YouTube',
    adminSaveSettings: 'حفظ الإعدادات',
    adminSavedSettings: 'تم حفظ الإعدادات في Firestore.',
    adminProjectCreated: 'تم نشر المشروع في KARIZMA WORLD.',
    adminProjectUpdated: 'تم تحديث المشروع بنجاح.',
    adminProjectDeleted: 'تم حذف المشروع.',
    adminTotalCount: 'إجمالي المشاريع',
    adminFeaturedCount: 'المميزة',
    adminActiveCount: 'متاحة',
    adminComingSoonCount: 'قريباً',
    adminNoProjectsYet: 'لا توجد مشاريع بعد. اضغط على "إضافة مشروع" لنشر أول مشروع.',
    adminConfigMissingTitle: 'مطلوب إعداد Firebase',
    adminConfigMissingSubtitle:
      'أضف متغيرات بيئة Firebase (VITE_FIREBASE_*) في ملف .env أو إعدادات Cloudflare Pages لتفعيل قاعدة البيانات وتسجيل الدخول.',
    errTitleRequired: 'يرجى إدخال اسم المشروع.',
    errTitleTooLong: 'يجب ألا يتجاوز اسم المشروع 120 حرفاً.',
    errDescriptionRequired: 'يرجى إدخال وصف مختصر.',
    errDescriptionTooLong: 'يجب ألا يتجاوز الوصف 800 حرف.',
    errInvalidProjectUrl: 'أدخل رابطاً خارجياً صحيحاً يبدأ بـ https:// أو http://.',
    errInvalidImageUrl: 'أدخل رابط صورة HTTPS صحيحاً أو ارفع ملف صورة.',
    errImageTooLarge: 'حجم الصورة كبير جداً. اختر صورة أصغر أو استخدم رابطاً مباشراً.',
    errInvalidCategory: 'اختر قسماً صحيحاً.',
    errInvalidStatus: 'اختر حالة صحيحة.',
    errInvalidSiteName: 'اسم المنصة مطلوب (100 حرف كحد أقصى).',
    errInvalidTagline: 'يجب ألا يتجاوز الوصف المختصر 240 حرفاً.',
    errInvalidHeroText: 'الحد الأقصى للعنوان الصغير 80 حرفاً والعنوان الرئيسي 140 حرفاً.',
    errInvalidSocialUrl: 'يجب أن يكون الرابط فارغاً أو يبدأ بـ https:// أو http://.',
    errPermissionDenied: 'رفضت قواعد أمان Firestore هذه العملية. تأكد من أن حسابك مصرّح له كمشرف.',
    errQuotaExceeded: 'تم تجاوز الحد اليومي للخطة المجانية في Firestore. يتجدد الحد عند منتصف الليل بتوقيت المحيط الهادئ.',
    errOffline: 'تعذّر الاتصال بـ Firebase حالياً. تحقق من اتصالك بالإنترنت وحاول مجدداً.',
    errAuthGeneric: 'تعذّر إكمال تسجيل الدخول بحساب Google. حاول مرة أخرى.',
    errAuthPopupClosed: 'تم إغلاق نافذة تسجيل الدخول قبل إتمام العملية.',
    errAuthPopupBlocked: 'قام المتصفح بحظر نافذة تسجيل الدخول. اسمح بالنوافذ المنبثقة وحاول مجدداً.',
    errAuthDomain: 'هذا النطاق غير مضاف في النطاقات المصرّح بها داخل إعدادات Firebase Authentication.',
    securityDocTitle: 'معرّف المشرف وملاحظات النشر',
    securityDocBody:
      'تُفرض صلاحيات المشرف فعلياً داخل firestore.rules. لا يمكن لأي مستخدم عادي مسجّل الدخول إنشاء المشاريع أو تعديلها أو حذفها.',
    cloudflareHintTitle: 'التوافق مع Cloudflare Pages',
    cloudflareHintBody:
      'أضف متغيرات VITE_FIREBASE_* في Cloudflare Pages واستخدم npm run build كأمر بناء و dist كمجلد مخرجات.',
  },
} as const;

export type TranslationKey = keyof typeof translations.en;

interface LanguageContextValue {
  lang: Language;
  dir: 'ltr' | 'rtl';
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (key: TranslationKey) => string;
  getCategoryLabel: (category: ProjectCategory) => string;
  getStatusLabel: (status: ProjectStatus) => string;
  getCtaLabel: (category: ProjectCategory, status: ProjectStatus) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'ar') return saved;
    } catch {
      // ignore storage errors
    }
    return 'en';
  });

  const dir: 'ltr' | 'rtl' = 'ltr';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = 'ltr';
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const setLang = (next: Language) => setLangState(next);
  const toggleLang = () => setLangState((prev) => (prev === 'en' ? 'ar' : 'en'));
  const t = (key: TranslationKey) => translations[lang][key] ?? translations.en[key];

  const getCategoryLabel = (category: ProjectCategory) => {
    const map: Record<ProjectCategory, TranslationKey> = {
      websites: 'cat_websites',
      games: 'cat_games',
      applications: 'cat_applications',
      tools: 'cat_tools',
      other: 'cat_other',
    };
    return t(map[category]);
  };

  const getStatusLabel = (status: ProjectStatus) =>
    status === 'active' ? t('statusActive') : t('statusComingSoon');

  const getCtaLabel = (category: ProjectCategory, status: ProjectStatus) => {
    if (status === 'coming_soon') return t('ctaComingSoon');
    const map: Record<ProjectCategory, TranslationKey> = {
      websites: 'ctaWebsites',
      games: 'ctaGames',
      applications: 'ctaApplications',
      tools: 'ctaTools',
      other: 'ctaOther',
    };
    return t(map[category]);
  };

  return (
    <LanguageContext.Provider
      value={{
        lang,
        dir,
        setLang,
        toggleLang,
        t,
        getCategoryLabel,
        getStatusLabel,
        getCtaLabel,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}
