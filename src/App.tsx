import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import { LanguageProvider, useLocalizedText } from './context/LanguageContext';
import { RootLayout, Navbar, Container, PageHeader } from './components/Layout';
import { useDocumentHead } from './hooks/useDocumentHead';
import { inscriptionPath } from './utils/permalink';
import {
  AboutDataModelPage,
  AboutDataPage,
  HomePage,
  InscriptionsPage,
  InscriptionDetailPage,
  MapPage,
  AboutPage,
  NotFoundPage,
  SearchPage,
} from './pages';

// Lazy-loaded admin module (not in main bundle)
const AdminAuthGate = lazy(() => import('./admin/auth/AdminAuthGate'));
const AdminLayout = lazy(() => import('./admin/layout/AdminLayout'));
const AdminDashboard = lazy(() => import('./admin/pages/AdminDashboard'));
const AdminEntityPage = lazy(() => import('./admin/pages/AdminEntityPage'));
const AdminEditorPage = lazy(() => import('./admin/pages/AdminEditorPage'));

function App() {
  return (
    <LanguageProvider>
      <Routes>
        {/* Admin panel - separate layout, lazy-loaded, auth-gated */}
        <Route path="/admin" element={
          <Suspense fallback={<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>Loading...</div>}>
            <AdminAuthGate><AdminLayout /></AdminAuthGate>
          </Suspense>
        }>
          <Route index element={<Suspense fallback={null}><AdminDashboard /></Suspense>} />
          <Route path=":entitySlug" element={<Suspense fallback={null}><AdminEntityPage /></Suspense>} />
          <Route path="inscriptions/:id/editor" element={<Suspense fallback={null}><AdminEditorPage /></Suspense>} />
        </Route>

        {/* Map page uses its own layout (full-width, no footer visible) */}
        <Route path="/map" element={<MapLayout />} />

        {/* All other pages use the standard RootLayout with Navbar and Footer */}
        <Route element={<RootLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/inscriptions" element={<InscriptionsPage />} />
          <Route path="/inscriptions/:id" element={<InscriptionDetailPage />} />
          {/* singular form some citations use; the hosting also answers it with a 301 */}
          <Route path="/inscription/:id" element={<SingularInscriptionRedirect />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/about/team" element={<AboutPage />} />
          <Route path="/about/methodology" element={<AboutPage />} />
          <Route path="/about/data" element={<AboutDataPage />} />
          <Route path="/about/data-model" element={<AboutDataModelPage />} />
          <Route path="/indices" element={<PlaceholderPage title="Indices" />} />
          <Route path="/indices/places" element={<PlaceholderPage title="Places Index" />} />
          <Route path="/indices/types" element={<PlaceholderPage title="Object Types Index" />} />
          <Route path="/indices/dates" element={<PlaceholderPage title="Chronology Index" />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </LanguageProvider>
  );
}

/**
 * Map layout - special layout for the map page that uses the full viewport
 */
function MapLayout() {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
    }}>
      <Navbar />
      <MapPage />
    </div>
  );
}

function SingularInscriptionRedirect() {
  const { id = '' } = useParams<{ id: string }>();
  return <Navigate replace to={inscriptionPath(id)} />;
}

/**
 * Placeholder page for routes not yet implemented
 */
function PlaceholderPage({ title }: { title: string }) {
  const getText = useLocalizedText();
  useDocumentHead({ title, noindex: true });

  return (
    <div>
      <PageHeader
        title={title}
        subtitle={getText({ en: 'This page is under construction', hy: 'This page is under construction' })}
        breadcrumbs={[
          { label: getText({ en: 'Home', hy: 'Home' }), to: '/' },
          { label: title },
        ]}
      />
      <Container>
        <div style={{
          textAlign: 'center',
          padding: 'var(--space-16)',
          color: 'var(--color-text-muted)',
        }}>
          <svg
            width="64"
            height="64"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            style={{ margin: '0 auto var(--space-4)' }}
          >
            <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
          </svg>
          <h2 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 'var(--text-xl)',
            fontWeight: 'var(--font-semibold)',
            marginBottom: 'var(--space-2)',
            color: 'var(--color-text)',
          }}>
            {getText({ en: 'Coming Soon', hy: 'Coming Soon' })}
          </h2>
          <p>
            {getText({
              en: 'This section is currently being developed. Check back soon!',
              hy: 'This section is currently being developed. Check back soon!',
            })}
          </p>
        </div>
      </Container>
    </div>
  );
}

export default App;
