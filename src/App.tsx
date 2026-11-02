import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { RootLayout, Navbar } from './components/Layout';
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
  TeamPage,
} from './pages';
import {
  IndicesPage, PlacesIndexPage, TypesIndexPage, ChronologyIndexPage, NamesIndexPage,
} from './pages/indices';

// Lazy-loaded admin module (not in main bundle)
const AdminAuthGate = lazy(() => import('./admin/auth/AdminAuthGate'));
const AdminLayout = lazy(() => import('./admin/layout/AdminLayout'));
const AdminDashboard = lazy(() => import('./admin/pages/AdminDashboard'));
const AdminEntityPage = lazy(() => import('./admin/pages/AdminEntityPage'));
const AdminEditorPage = lazy(() => import('./admin/pages/AdminEditorPage'));
const AdminAiEditingPage = lazy(() => import('./admin/pages/AdminAiEditingPage'));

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
          <Route path="ai-editing" element={<Suspense fallback={null}><AdminAiEditingPage /></Suspense>} />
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
          <Route path="/about/team" element={<TeamPage />} />
          <Route path="/about/methodology" element={<AboutPage />} />
          <Route path="/about/data" element={<AboutDataPage />} />
          <Route path="/about/data-model" element={<AboutDataModelPage />} />
          <Route path="/indices" element={<IndicesPage />} />
          <Route path="/indices/places" element={<PlacesIndexPage />} />
          <Route path="/indices/types" element={<TypesIndexPage />} />
          <Route path="/indices/dates" element={<ChronologyIndexPage />} />
          <Route path="/indices/names" element={<NamesIndexPage />} />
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

export default App;
