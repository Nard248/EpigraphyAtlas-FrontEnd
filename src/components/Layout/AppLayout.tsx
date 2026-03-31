import type { ReactNode } from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import './AppLayout.css';

interface AppLayoutProps {
  sidebar: ReactNode;
  main: ReactNode;
  panel?: ReactNode;
}

export function AppLayout({ sidebar, main, panel }: AppLayoutProps) {
  return (
    <div className="app-layout">
      <Header />
      <div className="app-content">
        <Sidebar>{sidebar}</Sidebar>
        <main className="main-area">
          {main}
        </main>
        {panel}
      </div>
    </div>
  );
}
