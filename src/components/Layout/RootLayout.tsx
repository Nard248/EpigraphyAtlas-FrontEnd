import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';

interface RootLayoutProps {
  children?: React.ReactNode;
}

export function RootLayout({ children }: RootLayoutProps) {
  return (
    <div className="root-layout">
      <Navbar />
      <main className="main-content">
        {children || <Outlet />}
      </main>
      {/* Footer removed for now (redundant) */}
    </div>
  );
}

export default RootLayout;
