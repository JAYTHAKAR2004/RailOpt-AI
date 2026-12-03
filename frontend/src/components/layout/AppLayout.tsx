import { useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { NAV_ITEMS, Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { useApiHealth } from '../../hooks/useApiHealth';

export function AppLayout({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const { health, refresh } = useApiHealth();

  const currentNav =
    NAV_ITEMS.find((item) =>
      item.to === '/' ? pathname === '/' : pathname.startsWith(item.to)
    ) || NAV_ITEMS[0];

  return (
    <div className="flex min-h-screen bg-[#070b14] text-slate-100">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          pageTitle={currentNav.label}
          onOpenMobileMenu={() => setMobileOpen(true)}
          apiHealth={health}
          onRefreshHealth={() => void refresh()}
        />
        <main className="flex-1 p-4 lg:p-6">
          <div className="mx-auto max-w-[1440px] space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
}

