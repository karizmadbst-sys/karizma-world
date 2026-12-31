import { Link } from 'react-router-dom';
import { Lock, Moon, ShieldCheck, Sun } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import type { SiteSettings } from '../types/project';
import { SocialLinksBar } from './SocialLinksBar';
import { LanguageSwitcher } from './LanguageSwitcher';

interface FooterProps {
  settings: SiteSettings;
}

export function Footer({ settings }: FooterProps) {
  const { t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { isAdmin } = useAuth();

  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-purple-950/10 dark:border-purple-400/12 bg-white dark:bg-[#08050E] mt-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-14 pb-10 pb-safe">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <Link
              to="/"
              className="font-display text-xl font-extrabold tracking-tight text-[#110A1E] dark:text-white"
            >
              {settings.siteName || t('brand')}
            </Link>
            <div className="mt-6 flex items-center gap-3">
              <LanguageSwitcher size="sm" placement="top" align="left" />
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-purple-950/12 dark:border-purple-400/20 px-3 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:border-purple-500/40 transition-colors cursor-pointer"
              >
                {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                {theme === 'dark' ? t('lightMode') : t('darkMode')}
              </button>
            </div>
          </div>

          {/* Explore Column */}
          <div className="md:col-span-4">
            <h3 className="text-sm font-semibold text-[#110A1E] dark:text-white mb-4">
              {t('footerExplore')}
            </h3>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm text-zinc-600 dark:text-zinc-400">
              <li>
                <Link to="/" className="hover:text-[#6D28D9] dark:hover:text-[#C084FC] transition-colors">
                  {t('navHome')}
                </Link>
              </li>
              <li>
                <Link to="/category/websites" className="hover:text-[#6D28D9] dark:hover:text-[#C084FC] transition-colors">
                  {t('navWebsites')}
                </Link>
              </li>
              <li>
                <Link to="/category/games" className="hover:text-[#6D28D9] dark:hover:text-[#C084FC] transition-colors">
                  {t('navGames')}
                </Link>
              </li>
              <li>
                <Link to="/category/applications" className="hover:text-[#6D28D9] dark:hover:text-[#C084FC] transition-colors">
                  {t('navApplications')}
                </Link>
              </li>
              <li>
                <Link to="/category/tools" className="hover:text-[#6D28D9] dark:hover:text-[#C084FC] transition-colors">
                  {t('navTools')}
                </Link>
              </li>
              <li>
                <Link to="/category/other" className="hover:text-[#6D28D9] dark:hover:text-[#C084FC] transition-colors">
                  {t('cat_other')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Connect Column */}
          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-[#110A1E] dark:text-white mb-4">
              {t('footerConnect')}
            </h3>
            <div className="flex flex-wrap items-center gap-2.5 mb-4">
              <SocialLinksBar settings={settings} size="sm" />
              <Link
                to="/admin"
                aria-label={isAdmin ? t('footerAdminLink') : t('adminSignInButton')}
                title={isAdmin ? t('footerAdminLink') : t('adminSignInButton')}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-purple-950/15 dark:border-purple-400/22 bg-white/85 dark:bg-[#140C24]/85 text-zinc-500 dark:text-zinc-400 hover:bg-[#7C3AED] hover:border-[#7C3AED] hover:text-white dark:hover:bg-[#8B5CF6] dark:hover:border-[#8B5CF6] dark:hover:text-white transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
              >
                {isAdmin ? <ShieldCheck className="h-4.5 w-4.5" /> : <Lock className="h-4 w-4" />}
              </Link>
            </div>
            {isAdmin && (
              <ul className="space-y-2.5 text-sm text-zinc-600 dark:text-zinc-400">
                <li>
                  <Link
                    to="/admin"
                    className="hover:text-[#6D28D9] dark:hover:text-[#C084FC] transition-colors"
                  >
                    {t('footerAdminLink')}
                  </Link>
                </li>
              </ul>
            )}
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-purple-950/10 dark:border-purple-400/12 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500 dark:text-zinc-400">
          <p>
            © <span className="tabular-nums">{year}</span> {settings.siteName || t('brand')}. {t('footerRights')}
          </p>
          <p>Firebase · Cloud Firestore · React</p>
        </div>
      </div>
    </footer>
  );
}
