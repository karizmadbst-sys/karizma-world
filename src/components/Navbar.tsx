import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { LanguageSwitcher } from './LanguageSwitcher';

interface NavbarProps {
  siteName: string;
}

export function Navbar({ siteName }: NavbarProps) {
  const { t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { isAdmin } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/', label: t('navHome') },
    { to: '/category/websites', label: t('navWebsites') },
    { to: '/category/games', label: t('navGames') },
    { to: '/category/applications', label: t('navApplications') },
    { to: '/category/tools', label: t('navTools') },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-purple-950/10 dark:border-purple-400/12 bg-[#F7F5FC]/85 dark:bg-[#06040A]/85 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 md:gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="font-display text-base sm:text-lg font-extrabold tracking-tight text-[#110A1E] dark:text-white whitespace-nowrap truncate min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 rounded-md"
        >
          {siteName || t('brand')}
        </Link>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-6" aria-label="Primary">
          {navItems.map((item) => {
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 rounded ${
                  active
                    ? 'text-[#6D28D9] dark:text-[#C084FC]'
                    : 'text-zinc-600 dark:text-zinc-300 hover:text-[#110A1E] dark:hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="nav-active-line"
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#7C3AED] dark:bg-[#A855F7]"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Single primary CTA + minimal utility controls */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          <LanguageSwitcher size="md" placement="bottom" align="right" />
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? t('lightMode') : t('darkMode')}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-zinc-700 dark:text-zinc-200 hover:bg-purple-500/10 transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          {isAdmin && (
            <Link
              to="/admin"
              className="ms-1 inline-flex h-9 items-center px-4 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] dark:bg-[#8B5CF6] dark:hover:bg-[#7C3AED] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
            >
              {t('navAdmin')}
            </Link>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="flex md:hidden items-center gap-1.5 shrink-0">
          <LanguageSwitcher size="sm" placement="bottom" align="right" />
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? t('lightMode') : t('darkMode')}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-zinc-700 dark:text-zinc-200 hover:bg-purple-500/10 transition-colors cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? t('close') : t('menu')}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-purple-950/15 dark:border-purple-400/20 text-[#110A1E] dark:text-white cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden overflow-hidden border-t border-purple-950/10 dark:border-purple-400/12 bg-[#F7F5FC] dark:bg-[#0B0714]"
            aria-label="Mobile"
          >
            <div className="px-4 py-4 flex flex-col gap-1">
              {navItems.map((item) => {
                const active = isActive(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center min-h-11 px-4 rounded-xl text-sm font-medium transition-colors ${
                      active
                        ? 'bg-purple-500/15 text-[#6D28D9] dark:text-[#C084FC]'
                        : 'text-zinc-700 dark:text-zinc-200 hover:bg-purple-500/10'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              {isAdmin && (
                <div className="pt-3 mt-2 border-t border-purple-950/10 dark:border-purple-400/12">
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center min-h-11 px-4 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-semibold transition-colors"
                  >
                    {t('openAdmin')}
                  </Link>
                </div>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
