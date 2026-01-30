
import React, { useState, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  useFloating,
  offset,
  flip,
  shift,
  autoUpdate,
  useDismiss,
  useRole,
  useInteractions,
  FloatingPortal,
  FloatingFocusManager,
} from '@floating-ui/react';
import { NAV_ITEMS, ICONS } from '../constants';
import { Button, AppIcon, Card } from './UI';
import { GlobalSearch } from './GlobalSearch';
import { AppNotification } from '../types';

interface AppShellProps {
  children: React.ReactNode;
  onLogout: () => void;
}

const MOCK_NOTIFICATIONS: AppNotification[] = [
  { id: '1', title: 'New Agreement', description: 'Agreement BK-1005 was signed by John Doe.', timestamp: '2h ago', isRead: false, type: 'success', link: '/bookings/BK-1005' },
  { id: '2', title: 'Vehicle Maintenance', description: 'Tesla Model 3 (TNB-001) is due for service.', timestamp: '5h ago', isRead: false, type: 'warning', link: '/vehicles/VEH-001' },
  { id: '3', title: 'Overdue Invoice', description: 'Invoice INV-2005 for Jane Smith is 3 days overdue.', timestamp: '1d ago', isRead: true, type: 'error', link: '/invoices/INV-2005' },
];

export const AppShell: React.FC<AppShellProps> = ({ children, onLogout }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>(MOCK_NOTIFICATIONS);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  
  const location = useLocation();
  const navigate = useNavigate();

  const unreadCount = useMemo(() => notifications.filter(n => !n.isRead).length, [notifications]);

  const { refs, floatingStyles, context } = useFloating({
    open: isNotifOpen,
    onOpenChange: setIsNotifOpen,
    middleware: [offset(12), flip(), shift({ padding: 16 })],
    whileElementsMounted: autoUpdate,
  });

  const dismiss = useDismiss(context);
  const role = useRole(context);
  const { getReferenceProps, getFloatingProps } = useInteractions([dismiss, role]);

  const handleLogoutClick = () => {
    if (confirm('Are you sure you want to log out?')) {
      onLogout();
      navigate('/login');
    }
  };

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const handleNotifClick = (notif: AppNotification) => {
    setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, isRead: true } : n));
    setIsNotifOpen(false);
    if (notif.link) navigate(notif.link);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-900 text-slate-100">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-[2px] lg:hidden transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`
          fixed inset-y-0 left-0 z-50 w-72 bg-slate-950/90 border-r border-slate-800/60 transform transition-transform duration-200 ease-in-out lg:static lg:translate-x-0
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="h-20 flex items-center px-8 border-b border-slate-800/60 gap-4">
            <div className="w-10 h-10 bg-blue-600/90 border border-blue-500/30 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
              <AppIcon icon={ICONS.Car} size={22} className="text-white" strokeWidth={2.5} />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-100">DriveAdmin</span>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-8 space-y-1 overflow-y-auto custom-scrollbar">
            {NAV_ITEMS.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`
                    flex items-center gap-4 px-4 py-3 rounded-xl transition-all font-medium text-[15px]
                    ${isActive 
                      ? 'bg-blue-600/90 text-white shadow-md shadow-blue-500/30 border border-blue-500/30' 
                      : 'text-slate-400 hover:bg-slate-900/70 hover:text-slate-100 border border-transparent'}
                  `}
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <span className={isActive ? 'text-white' : 'text-slate-500'}>
                    {React.cloneElement(item.icon as React.ReactElement, { size: 20, strokeWidth: isActive ? 2.5 : 2 })}
                  </span>
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Profile Area */}
          <div className="p-6 border-t border-slate-800/60">
            <div className="flex items-center gap-4 px-3 py-3 rounded-2xl bg-slate-900/80 border border-slate-800/70">
              <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center overflow-hidden border border-slate-700">
                <img src="https://ui-avatars.com/api/?name=Admin+User&background=3b82f6&color=fff" alt="Avatar" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-100 truncate">Admin User</p>
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">OPS Manager</p>
              </div>
              <button 
                onClick={handleLogoutClick}
                className="p-2 text-slate-300 hover:text-red-400 transition-colors focus-visible:ring-2 focus-visible:ring-blue-500/40 focus-visible:outline-none rounded-lg"
              >
                <AppIcon icon={ICONS.ExternalLink} size={16} />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-slate-900/90 backdrop-blur-md border-b border-slate-800/70 flex items-center justify-between px-6 lg:px-8 z-30 no-print sticky top-0">
          <div className="flex items-center gap-4 flex-1">
            <button 
              className="p-1.5 -ml-1 text-slate-300 lg:hidden hover:bg-slate-900 rounded-md transition-colors focus-visible:ring-2 focus-visible:ring-blue-500/40 focus-visible:outline-none"
              onClick={() => setIsSidebarOpen(true)}
            >
              <AppIcon icon={ICONS.Menu} size={24} />
            </button>
            <div className="hidden md:block w-full max-w-md">
              <GlobalSearch />
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Notification Bell */}
            <div className="relative">
              <button
                ref={refs.setReference}
                {...getReferenceProps()}
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${isNotifOpen ? 'bg-slate-900/80 text-blue-400' : 'text-slate-400 hover:bg-slate-900/70'}`}
              >
                <AppIcon icon={ICONS.Bell} size={20} strokeWidth={2.5} />
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-black text-white ring-2 ring-slate-900">
                    {unreadCount}
                  </span>
                )}
              </button>

              {isNotifOpen && (
                <FloatingPortal>
                  <FloatingFocusManager context={context} modal={false}>
                    <div
                      ref={refs.setFloating}
                      style={floatingStyles}
                      {...getFloatingProps()}
                      className="z-[100] w-80 sm:w-96 animate-in fade-in slide-in-from-top-2 duration-200"
                    >
                      <Card className="shadow-2xl border-slate-800 overflow-hidden flex flex-col max-h-[500px]">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-10">
                          <h3 className="text-base font-black text-slate-100 tracking-tight uppercase">Notifications</h3>
                          <button 
                            onClick={markAllRead}
                            className="text-[11px] font-black text-blue-300 uppercase tracking-widest hover:text-blue-200 transition-colors"
                          >
                            Mark all read
                          </button>
                        </div>
                        <div className="flex-1 overflow-y-auto custom-scrollbar bg-slate-900/60">
                          {notifications.length > 0 ? (
                            <div className="divide-y divide-slate-800">
                              {notifications.map((notif) => (
                                <button
                                  key={notif.id}
                                  onClick={() => handleNotifClick(notif)}
                                  className={`w-full flex gap-4 p-5 text-left transition-colors hover:bg-slate-900 relative group ${!notif.isRead ? 'bg-blue-500/10' : ''}`}
                                >
                                  {!notif.isRead && (
                                    <div className="absolute left-1.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-blue-600 rounded-full" />
                                  )}
                                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${
                                    notif.type === 'success' ? 'bg-emerald-500/15 text-emerald-200 border border-emerald-500/20' :
                                    notif.type === 'warning' ? 'bg-amber-500/15 text-amber-200 border border-amber-500/20' :
                                    notif.type === 'error' ? 'bg-red-500/15 text-red-200 border border-red-500/20' :
                                    'bg-blue-500/15 text-blue-200 border border-blue-500/20'
                                  }`}>
                                    <AppIcon icon={
                                      notif.type === 'success' ? ICONS.CheckCircle2 :
                                      notif.type === 'warning' ? ICONS.AlertCircle :
                                      notif.type === 'error' ? ICONS.XCircle :
                                      ICONS.Bell
                                    } size={20} strokeWidth={2.5} />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-bold text-slate-100 leading-tight mb-0.5">{notif.title}</p>
                                    <p className="text-xs text-slate-500 leading-relaxed font-medium mb-1.5 line-clamp-2">{notif.description}</p>
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{notif.timestamp}</p>
                                  </div>
                                </button>
                              ))}
                            </div>
                          ) : (
                            <div className="py-12 text-center">
                              <AppIcon icon={ICONS.Bell} size={32} className="mx-auto text-gray-200 mb-2" />
                              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">No new notifications</p>
                            </div>
                          )}
                        </div>
                        <Link 
                          to="/notifications" 
                          onClick={() => setIsNotifOpen(false)}
                          className="p-4 text-center border-t border-slate-800 bg-slate-900 hover:bg-slate-900 transition-colors text-xs font-black text-slate-500 uppercase tracking-[0.2em]"
                        >
                          View all history
                        </Link>
                      </Card>
                    </div>
                  </FloatingFocusManager>
                </FloatingPortal>
              )}
            </div>

            <div className="h-6 w-px bg-slate-800 mx-1 hidden sm:block"></div>
            <Button size="sm" onClick={() => navigate('/bookings/new')} className="font-bold">
              <AppIcon icon={ICONS.Plus} size={16} strokeWidth={3} />
              <span className="hidden lg:inline ml-0.5">Booking</span>
            </Button>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto custom-scrollbar">
          <div className="animate-in fade-in duration-300">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
