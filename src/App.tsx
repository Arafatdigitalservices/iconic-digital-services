import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { Footer } from './components/Footer.tsx';
import { Navbar, type AppRoute } from './components/Navbar.tsx';
import { ProjectModal } from './components/ProjectModal.tsx';
import {
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
} from './data/defaults.ts';
import { auth } from './lib/firebase.ts';
import { AboutPage } from './pages/AboutPage.tsx';
import { AdminLoginPage } from './pages/AdminLoginPage.tsx';
import { AdminPage } from './pages/AdminPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { IndustriesPage } from './pages/IndustriesPage.tsx';
import { LegalPage } from './pages/LegalPage.tsx';
import { ProjectsPage } from './pages/ProjectsPage.tsx';
import { ServicesPage } from './pages/ServicesPage.tsx';
import type { ProjectItem, PublicSiteData } from './types/agency.ts';

const VALID_ROUTES = new Set<AppRoute>([
  '/',
  '/about',
  '/services',
  '/projects',
  '/industries',
  '/process',
  '/contact',
  '/admin',
  '/admin/login',
  '/privacy',
  '/terms',
]);

function normalizePath(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return VALID_ROUTES.has(clean as AppRoute) ? (clean as AppRoute) : '/';
}

const INITIAL_FALLBACK_DATA: PublicSiteData = {
  services: DEFAULT_SERVICES.map((s, idx) => ({ id: idx + 1, ...s })),
  projects: DEFAULT_PROJECTS.map((p, idx) => ({ id: idx + 1, ...p })),
  testimonials: [],
  settings: DEFAULT_SITE_SETTINGS,
};

export default function App() {
  const [currentPath, setCurrentPath] = useState<AppRoute>(() =>
    normalizePath(window.location.pathname)
  );
  const [siteData, setSiteData] = useState<PublicSiteData>(INITIAL_FALLBACK_DATA);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [prefillService, setPrefillService] = useState<string | undefined>(undefined);

  // In-memory Admin Auth State (Email/Password token + Firebase User)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string>('');
  const [fbUser, setFbUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const fetchSiteData = useCallback(async () => {
    try {
      const res = await fetch('/api/site-data');
      if (res.ok) {
        const json: PublicSiteData = await res.json();
        setSiteData(json);
      }
    } catch {
      // Fall back gracefully to defaults
    }
  }, []);

  useEffect(() => {
    fetchSiteData();
  }, [fetchSiteData]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFbUser(user);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((path: AppRoute, serviceToPrefill?: string) => {
    if (serviceToPrefill) {
      setPrefillService(serviceToPrefill);
    }
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const isAuthenticated = Boolean(adminToken || fbUser);

  // Protected route enforcement for /admin and /admin/login
  useEffect(() => {
    if (!authReady) return;
    if (currentPath === '/admin' && !isAuthenticated) {
      navigate('/admin/login');
    } else if (currentPath === '/admin/login' && isAuthenticated) {
      navigate('/admin');
    }
  }, [authReady, currentPath, isAuthenticated, navigate]);

  // Sync dynamic SEO title & meta tags
  useEffect(() => {
    const seo = siteData.settings.seo_metadata;
    const pagePrefix: Record<AppRoute, string> = {
      '/': '',
      '/about': 'About Us · ',
      '/services': 'Services · ',
      '/projects': 'Portfolio Projects · ',
      '/industries': 'Target Industries · ',
      '/process': 'Work Process · ',
      '/contact': 'Contact · ',
      '/admin': 'Admin Dashboard · ',
      '/admin/login': 'Admin Login · ',
      '/privacy': 'Privacy Policy · ',
      '/terms': 'Terms of Service · ',
    };

    document.title = `${pagePrefix[currentPath]}${seo.title}`;
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) descMeta.setAttribute('content', seo.description);

    const kwMeta = document.querySelector('meta[name="keywords"]');
    if (kwMeta) kwMeta.setAttribute('content', seo.keywords);

    const ogTitleMeta = document.querySelector('meta[property="og:title"]');
    if (ogTitleMeta) ogTitleMeta.setAttribute('content', seo.ogTitle);

    const ogDescMeta = document.querySelector('meta[property="og:description"]');
    if (ogDescMeta) ogDescMeta.setAttribute('content', seo.ogDescription);
  }, [currentPath, siteData.settings.seo_metadata]);

  const getAuthToken = useCallback(async () => {
    if (adminToken) return adminToken;
    if (auth.currentUser) return auth.currentUser.getIdToken();
    throw new Error('Not authenticated.');
  }, [adminToken]);

  const handleLogout = useCallback(async () => {
    setAdminToken(null);
    setAdminEmail('');
    if (auth.currentUser) {
      await signOut(auth);
    }
    navigate('/admin/login');
  }, [navigate]);

  const handleRequestSimilarProject = (project: ProjectItem) => {
    setSelectedProject(null);
    const mappedService = project.category.toLowerCase().includes('e-commerce')
      ? 'E-commerce Development'
      : 'Website Design & Development';
    navigate('/contact', mappedService);
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0B1220]">
      <Navbar
        currentPath={currentPath}
        businessName={siteData.settings.business_info.businessName}
        onNavigate={(path) => navigate(path)}
      />

      <main className="flex-1">
        {currentPath === '/' && (
          <HomePage
            data={siteData}
            onNavigate={navigate}
            onSelectProject={setSelectedProject}
          />
        )}
        {currentPath === '/about' && (
          <AboutPage data={siteData} onNavigate={(path) => navigate(path)} />
        )}
        {currentPath === '/services' && (
          <ServicesPage services={siteData.services} onNavigate={navigate} />
        )}
        {currentPath === '/projects' && (
          <ProjectsPage
            projects={siteData.projects}
            onSelectProject={setSelectedProject}
          />
        )}
        {currentPath === '/industries' && (
          <IndustriesPage focusSection="industries" onNavigate={navigate} />
        )}
        {currentPath === '/process' && (
          <IndustriesPage focusSection="process" onNavigate={navigate} />
        )}
        {currentPath === '/contact' && (
          <ContactPage
            contactInfo={siteData.settings.contact_info}
            services={siteData.services}
            prefillService={prefillService}
          />
        )}
        {currentPath === '/admin/login' && (
          <AdminLoginPage
            onEmailLoginSuccess={(token, email) => {
              setAdminToken(token);
              setAdminEmail(email);
              navigate('/admin');
            }}
            onGoogleLoginSuccess={() => {
              navigate('/admin');
            }}
          />
        )}
        {currentPath === '/admin' && isAuthenticated && (
          <AdminPage
            adminEmail={adminEmail || fbUser?.email || 'Administrator'}
            getAuthToken={getAuthToken}
            onLogout={handleLogout}
            onSiteDataUpdated={fetchSiteData}
          />
        )}
        {currentPath === '/privacy' && (
          <LegalPage
            mode="privacy"
            businessInfo={siteData.settings.business_info}
            contactInfo={siteData.settings.contact_info}
          />
        )}
        {currentPath === '/terms' && (
          <LegalPage
            mode="terms"
            businessInfo={siteData.settings.business_info}
            contactInfo={siteData.settings.contact_info}
          />
        )}
      </main>

      <Footer
        businessInfo={siteData.settings.business_info}
        contactInfo={siteData.settings.contact_info}
        footerContent={siteData.settings.footer_content}
        socialLinks={siteData.settings.social_links}
        services={siteData.services}
        onNavigate={(path) => navigate(path)}
      />

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onRequestSimilar={handleRequestSimilarProject}
      />
    </div>
  );
}
