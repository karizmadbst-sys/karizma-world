import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { isFirebaseConfigured, parseFriendlyError } from './lib/firebase';
import { fetchProjects, fetchSiteSettings } from './lib/projectsApi';
import { DEFAULT_SITE_SETTINGS, type Project, type SiteSettings } from './types/project';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { CategoryPage } from './pages/CategoryPage';
import { AdminPage } from './pages/AdminPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function KarizmaAppShell() {
  const { t } = useLanguage();
  const [projects, setProjects] = useState<Project[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [loading, setLoading] = useState<boolean>(isFirebaseConfigured);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [loadedProjects, loadedSettings] = await Promise.all([
        fetchProjects(),
        fetchSiteSettings(),
      ]);
      setProjects(loadedProjects);
      setSettings(loadedSettings);
    } catch (err) {
      const parsed = parseFriendlyError(err);
      if (parsed.isQuotaExceeded) {
        setError(t('errQuotaExceeded'));
      } else if (parsed.isPermissionDenied) {
        setError(t('errPermissionDenied'));
      } else if (parsed.isOffline) {
        setError(t('errOffline'));
      } else {
        setError(parsed.raw);
      }
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#F7F5FC] text-[#110A1E] dark:bg-[#06040A] dark:text-[#F5F3FF] transition-colors duration-200">
      <ScrollToTop />
      <Navbar siteName={settings.siteName} />
      <main className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                projects={projects}
                settings={settings}
                loading={loading}
                error={error}
                onRetry={loadData}
              />
            }
          />
          <Route
            path="/category/:slug"
            element={
              <CategoryPage projects={projects} loading={loading} error={error} />
            }
          />
          <Route
            path="/admin"
            element={
              <AdminPage
                projects={projects}
                settings={settings}
                loadingProjects={loading}
                onRefresh={loadData}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer settings={settings} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <BrowserRouter>
              <KarizmaAppShell />
            </BrowserRouter>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
