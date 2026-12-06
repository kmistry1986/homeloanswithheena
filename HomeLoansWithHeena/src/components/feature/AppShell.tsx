import { useState, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';

export type AppPage =
  | 'crm' | 'on-hold' | 'closed' | 'dead-deals'
  | 'intake' | 'templates' | 'history' | 'admin';

export interface ShellNotification {
  title: ReactNode;
  meta: string;
  tone?: 'danger' | 'warning';
}

interface AppShellProps {
  currentPage: AppPage;
  children: ReactNode;
  /** Shown as the sidebar wordmark; defaults to "Keystone". */
  brand?: string;
  userFullName?: string;
  nmls?: string;
  /** Count badge on Active Clients. */
  activeCount?: number;
  /** Count badge on Message Intake. */
  intakeCount?: number;
  /** Items listed in the bell dropdown. */
  notifications?: ShellNotification[];
}

interface NavItemDef {
  page: AppPage;
  href: string;
  label: string;
  icon: string;      // remixicon class
  badge?: number;
}

const PIPELINE: NavItemDef[] = [
  { page: 'crm', href: '/crm', label: 'Active Clients', icon: 'ri-group-line' },
  { page: 'on-hold', href: '/on-hold', label: 'On Hold', icon: 'ri-pause-circle-line' },
  { page: 'closed', href: '/closed', label: 'Closed', icon: 'ri-checkbox-circle-line' },
  { page: 'dead-deals', href: '/dead-deals', label: 'Dead Deals', icon: 'ri-close-circle-line' },
];

const TOOLS: NavItemDef[] = [
  { page: 'intake', href: '/intake', label: 'Message Intake', icon: 'ri-inbox-line' },
  { page: 'templates', href: '/templates', label: 'Templates', icon: 'ri-file-text-line' },
  { page: 'history', href: '/history', label: 'History', icon: 'ri-history-line' },
];

export default function AppShell({
  currentPage,
  children,
  brand = 'Keystone',
  userFullName = 'Heena Patel',
  nmls,
  activeCount,
  intakeCount,
  notifications = [],
}: AppShellProps) {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    const saved = localStorage.getItem('ks_sidebar_collapsed');
    return saved ? JSON.parse(saved) : false;
  });
  const [bellOpen, setBellOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('ks_sidebar_collapsed', JSON.stringify(collapsed));
  }, [collapsed]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const navBadge = (item: NavItemDef) =>
    item.page === 'crm' ? activeCount : item.page === 'intake' ? intakeCount : undefined;

  const renderItem = (item: NavItemDef) => {
    const active = currentPage === item.page;
    const badge = navBadge(item);
    return (
      <a
        key={item.page}
        href={item.href}
        title={collapsed ? item.label : undefined}
        className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] mb-0.5 transition-colors
          ${collapsed ? 'justify-center' : ''}
          ${active
            ? 'bg-keystone-soft text-keystone font-semibold'
            : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'}`}
      >
        <i className={`${item.icon} text-[17px] shrink-0`}></i>
        {!collapsed && <span className="flex-1">{item.label}</span>}
        {!collapsed && badge != null && (
          <span className={`text-[11px] font-semibold px-1.5 rounded-full
            ${active ? 'bg-keystone text-white' : 'bg-zinc-200 text-zinc-600'}`}>
            {badge}
          </span>
        )}
      </a>
    );
  };

  return (
    <div className="flex min-h-screen bg-[#FAFAFB] text-zinc-900 font-sans">
      <aside
        className="shrink-0 bg-white border-r border-zinc-200 flex flex-col p-3.5 box-border transition-[width] duration-150"
        style={{ width: collapsed ? 72 : 234 }}
      >
        {/* Brand */}
        <div className={`flex items-center gap-2.5 px-1 pb-4 ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-8 h-8 rounded-[9px] bg-keystone flex items-center justify-center shrink-0">
            <i className="ri-home-4-line text-white text-lg"></i>
          </div>
          {!collapsed && <span className="font-display font-bold text-[15px] tracking-tight">{brand}</span>}
        </div>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed((c) => !c)}
          aria-label="Toggle sidebar"
          className="flex items-center justify-center gap-2 border border-zinc-200 rounded-lg py-1.5 mb-3.5 text-zinc-500 text-xs hover:bg-zinc-100 transition-colors"
        >
          <i className={`${collapsed ? 'ri-sidebar-unfold-line' : 'ri-sidebar-fold-line'} text-base`}></i>
          {!collapsed && <span>Collapse</span>}
        </button>

        {!collapsed && <div className="px-2 pb-1.5 text-[10px] font-bold tracking-wider text-zinc-400">PIPELINE</div>}
        {PIPELINE.map(renderItem)}

        {!collapsed && <div className="px-2 pt-3.5 pb-1.5 text-[10px] font-bold tracking-wider text-zinc-400">TOOLS</div>}
        {!collapsed && <div className="pt-3.5" />}
        {TOOLS.map(renderItem)}

        {/* Footer */}
        <div className="mt-auto pt-3 border-t border-zinc-100">
          {renderItem({ page: 'admin', href: '/admin', label: 'Admin Settings', icon: 'ri-settings-3-line' })}
          <div className={`flex items-center gap-2.5 p-2.5 mt-1 bg-zinc-100 rounded-[10px] ${collapsed ? 'justify-center' : ''}`}>
            <div className="w-7 h-7 rounded-full bg-keystone text-white flex items-center justify-center font-semibold text-xs shrink-0">
              {userFullName.split(/\s+/).map((p) => p[0]).slice(0, 2).join('')}
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <div className="text-[12.5px] font-semibold truncate">{userFullName}</div>
                {nmls && <div className="text-[10.5px] text-zinc-400">NMLS #{nmls}</div>}
              </div>
            )}
            {!collapsed && (
              <button onClick={handleLogout} title="Log out" aria-label="Log out"
                className="text-zinc-400 hover:text-red-600 transition-colors">
                <i className="ri-logout-box-r-line"></i>
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar with notifications */}
        <div className="flex justify-end items-center gap-3 px-8 pt-5">
          <div className="relative">
            <button
              onClick={() => setBellOpen((o) => !o)}
              aria-label="Notifications"
              className="relative w-10 h-10 bg-white border border-zinc-200 rounded-[10px] flex items-center justify-center text-zinc-600 hover:bg-zinc-100 transition-colors"
            >
              <i className="ri-notification-3-line text-lg"></i>
              {notifications.length > 0 && (
                <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-600 border-2 border-white rounded-full"></span>
              )}
            </button>
            {bellOpen && (
              <div className="absolute right-0 top-12 w-[300px] bg-white border border-zinc-200 rounded-[14px] shadow-xl z-40 overflow-hidden">
                <div className="flex justify-between items-center px-4 py-3 border-b border-zinc-100 font-semibold text-[13px]">
                  Notifications
                  {notifications.length > 0 && (
                    <span className="bg-red-100 text-red-700 text-[10.5px] font-semibold px-2 py-0.5 rounded-full">
                      {notifications.length}
                    </span>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <div className="px-4 py-6 text-[12.5px] text-zinc-400 text-center">You're all caught up.</div>
                ) : notifications.map((n, i) => (
                  <div key={i} className="flex gap-2.5 px-4 py-3 border-b border-zinc-50 last:border-0">
                    <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${n.tone === 'warning' ? 'bg-amber-500' : 'bg-red-600'}`}></span>
                    <div>
                      <div className="text-[12.5px]">{n.title}</div>
                      <div className="text-[11px] text-zinc-400 mt-0.5">{n.meta}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <main className="flex-1 min-w-0 px-8 pb-8 pt-4">{children}</main>
      </div>
    </div>
  );
}
