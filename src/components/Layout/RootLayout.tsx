import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { SiteNotice } from './SiteNotice';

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
      {/* The big footer stays removed; the licence line and data links do not */}
      <SiteNotice />
    </div>
  );
}

export default RootLayout;
