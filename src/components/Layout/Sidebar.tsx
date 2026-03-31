import type { ReactNode } from 'react';
import './Sidebar.css';

interface SidebarProps {
  children: ReactNode;
}

export function Sidebar({ children }: SidebarProps) {
  return <aside className="sidebar">{children}</aside>;
}
