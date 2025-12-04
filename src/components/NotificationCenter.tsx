import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Info, CheckCircle, XCircle, X, Bell, Settings, Filter } from 'lucide-react';

interface Notification {
  id: string;
  type: 'info' | 'warning' | 'critical' | 'success';
  title: string;
  message: string;
  time: string;
  read: boolean;
  actionUrl?: string;
}

interface NotificationCenterProps {
  onClose: () => void;
  onClearUnread: () => void;
}

export function NotificationCenter({ onClose, onClearUnread }: NotificationCenterProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<'all' | 'critical' | 'warning' | 'info'>('all');

  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      type: 'critical',
      title: 'Temperature Alert',
      message: 'GPU temperature exceeded 85°C on gpu_h1n2_0',
      time: '5m ago',
      read: false,
      actionUrl: '/alerts',
    },
    {
      id: '2',
      type: 'warning',
      title: 'High Memory Usage',
      message: 'Memory usage above 90% on 3 GPUs',
      time: '15m ago',
      read: false,
      actionUrl: '/dashboard',
    },
    {
      id: '3',
      type: 'info',
      title: 'Driver Update',
      message: 'New driver version 547.12 available',
      time: '2h ago',
      read: true,
    },
    {
      id: '4',
      type: 'warning',
      title: 'ECC Errors Detected',
      message: '15 single-bit ECC errors on gpu_h1n2_3',
      time: '3h ago',
      read: false,
      actionUrl: '/errors',
    },
    {
      id: '5',
      type: 'success',
      title: 'Backup Completed',
      message: 'GPU metrics backup completed successfully',
      time: '5h ago',
      read: true,
    },
  ]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        // Check if the click is on the notification button itself
        const button = (event.target as HTMLElement).closest('button');
        if (!button || !button.querySelector('.w-6.h-6')) {
          onClose();
        }
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  const getIcon = (type: Notification['type']) => {
    switch (type) {
      case 'critical':
        return <XCircle className="w-5 h-5 text-red-400" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-orange-400" />;
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      default:
        return <Info className="w-5 h-5 text-blue-400" />;
    }
  };

  const handleMarkAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
  };

  const handleClearAll = () => {
    setNotifications([]);
    onClearUnread();
  };

  const filteredNotifications = notifications.filter(n => 
    filter === 'all' || n.type === filter
  );

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <>
      {/* Backdrop overlay */}
      <div 
        className="fixed inset-0 bg-black/20 z-[100]"
        onClick={onClose}
      />
      
      {/* Notification Panel - Changed to fixed positioning */}
      <div
        ref={panelRef}
        className="fixed right-8 top-20 w-[480px] bg-slate-900/98 backdrop-blur-xl border border-slate-800/50 rounded-2xl shadow-2xl z-[110]"
      >
        <div className="p-6 border-b border-slate-800/50">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-cyan-500/20 to-blue-600/20 rounded-xl flex items-center justify-center border border-cyan-500/30">
                <Bell className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <h3 className="text-slate-100">Notifications</h3>
                <p className="text-slate-400 text-sm">{unreadCount} unread</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="p-2 hover:bg-slate-800/50 rounded-lg transition-colors">
                <Settings className="w-5 h-5 text-slate-400" />
              </button>
              <button
                onClick={onClose}
                className="p-2 hover:bg-slate-800/50 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="flex gap-2">
            {(['all', 'critical', 'warning', 'info'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-sm transition-all capitalize ${
                  filter === f
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                    : 'text-slate-400 hover:bg-slate-800/50'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="max-h-[500px] overflow-y-auto">
          {filteredNotifications.length === 0 ? (
            <div className="p-12 text-center">
              <CheckCircle className="w-12 h-12 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400">No notifications</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-800/30">
              {filteredNotifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 hover:bg-slate-800/30 transition-colors cursor-pointer ${
                    !notification.read ? 'bg-slate-800/20' : ''
                  }`}
                  onClick={() => handleMarkAsRead(notification.id)}
                >
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 mt-1">
                      {getIcon(notification.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-1">
                        <p className="text-slate-100 text-sm">{notification.title}</p>
                        <span className="text-slate-500 text-xs whitespace-nowrap ml-2">
                          {notification.time}
                        </span>
                      </div>
                      <p className="text-slate-400 text-sm mb-2">{notification.message}</p>
                      {notification.actionUrl && (
                        <button className="text-cyan-400 text-xs hover:text-cyan-300 transition-colors">
                          View Details →
                        </button>
                      )}
                    </div>
                    {!notification.read && (
                      <div className="w-2 h-2 bg-cyan-500 rounded-full mt-2 flex-shrink-0"></div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-slate-800/50 flex gap-2">
          <button
            onClick={handleClearAll}
            className="flex-1 text-center text-slate-400 hover:text-slate-100 text-sm py-2 hover:bg-slate-800/50 rounded-lg transition-colors"
          >
            Clear All
          </button>
          <button className="flex-1 text-center text-cyan-400 hover:text-cyan-300 text-sm py-2 hover:bg-cyan-500/10 rounded-lg transition-colors">
            View All Alerts
          </button>
        </div>
      </div>
    </>
  );
}