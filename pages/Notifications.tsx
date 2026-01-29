
import React, { useState } from 'react';
import { PageContainer, PageHeader, Card, AppIcon, Button, Badge } from '../components/UI';
import { ICONS } from '../constants';
import { AppNotification } from '../types';
import { useNavigate } from 'react-router-dom';

const MOCK_NOTIFICATIONS: AppNotification[] = [
  { id: '1', title: 'New Agreement', description: 'Agreement BK-1005 was signed by John Doe.', timestamp: '2h ago', isRead: false, type: 'success', link: '/bookings/BK-1005' },
  { id: '2', title: 'Vehicle Maintenance', description: 'Tesla Model 3 (TNB-001) is due for service.', timestamp: '5h ago', isRead: false, type: 'warning', link: '/vehicles/VEH-001' },
  { id: '3', title: 'Overdue Invoice', description: 'Invoice INV-2005 for Jane Smith is 3 days overdue.', timestamp: '1d ago', isRead: true, type: 'error', link: '/invoices/INV-2005' },
  { id: '4', title: 'System Update', description: 'DriveAdmin has been updated to version 2.5.0.', timestamp: '2d ago', isRead: true, type: 'info' },
  { id: '5', title: 'New Message', description: 'You received a new message from Robert Wilson.', timestamp: '3d ago', isRead: true, type: 'info', link: '/messages' },
];

const Notifications: React.FC = () => {
  const [notifications, setNotifications] = useState<AppNotification[]>(MOCK_NOTIFICATIONS);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const navigate = useNavigate();

  const filteredNotifs = notifications.filter(n => filter === 'all' || !n.isRead);

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const toggleRead = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: !n.isRead } : n));
  };

  return (
    <PageContainer variant="list">
      <PageHeader 
        title="Activity History" 
        description="Stay updated with system events, alerts, and operational changes."
        actions={
          <Button variant="secondary" size="md" onClick={markAllRead}>Mark All as Read</Button>
        }
      />

      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-xl w-fit">
           <button 
             onClick={() => setFilter('all')}
             className={`px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${filter === 'all' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
           >
             All Activity
           </button>
           <button 
             onClick={() => setFilter('unread')}
             className={`px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${filter === 'unread' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
           >
             Unread
           </button>
        </div>

        <Card className="overflow-hidden border-gray-200">
          {filteredNotifs.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {filteredNotifs.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => notif.link && navigate(notif.link)}
                  className={`flex items-start gap-6 p-6 transition-colors hover:bg-gray-50 cursor-pointer group ${!notif.isRead ? 'bg-blue-50/20' : ''}`}
                >
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${
                    notif.type === 'success' ? 'bg-emerald-50 text-emerald-600' :
                    notif.type === 'warning' ? 'bg-amber-50 text-amber-600' :
                    notif.type === 'error' ? 'bg-red-50 text-red-600' :
                    'bg-blue-50 text-blue-600'
                  }`}>
                    <AppIcon icon={
                      notif.type === 'success' ? ICONS.CheckCircle2 :
                      notif.type === 'warning' ? ICONS.AlertCircle :
                      notif.type === 'error' ? ICONS.XCircle :
                      ICONS.Bell
                    } size={24} strokeWidth={2.5} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-4 mb-1">
                      <h4 className="text-base font-bold text-gray-900 tracking-tight leading-none">{notif.title}</h4>
                      <div className="flex items-center gap-3">
                        <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest">{notif.timestamp}</span>
                        {!notif.isRead && <div className="w-2 h-2 bg-blue-600 rounded-full" />}
                      </div>
                    </div>
                    <p className="text-sm text-gray-500 leading-relaxed font-medium mb-4 max-w-2xl">{notif.description}</p>
                    
                    <div className="flex items-center gap-4">
                       {notif.link && (
                         <Button variant="ghost" size="sm" className="h-8 px-0 text-blue-600 hover:bg-transparent font-black uppercase tracking-widest text-[10px]">
                            View Details <AppIcon icon={ICONS.ChevronRight} size={14} className="ml-1" />
                         </Button>
                       )}
                       <button 
                         onClick={(e) => toggleRead(notif.id, e)}
                         className="text-[10px] font-black text-gray-400 uppercase tracking-widest hover:text-gray-900 transition-colors"
                       >
                         Mark as {notif.isRead ? 'unread' : 'read'}
                       </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-24 text-center">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <AppIcon icon={ICONS.Bell} size={32} className="text-gray-200" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 tracking-tight">Everything is up to date</h3>
              <p className="text-sm text-gray-500 mt-1">No activity found matching your filters.</p>
              {filter === 'unread' && (
                <Button variant="ghost" className="mt-6 text-blue-600 font-bold" onClick={() => setFilter('all')}>View All History</Button>
              )}
            </div>
          )}
        </Card>
      </div>
    </PageContainer>
  );
};

export default Notifications;
