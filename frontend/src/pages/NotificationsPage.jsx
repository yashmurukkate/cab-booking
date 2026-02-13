import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { notificationAPI } from '../api';
import { Bell, Check, Clock, Car, Receipt, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function NotificationsPage() {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => { loadNotifications(); }, []);

    const loadNotifications = async () => {
        setLoading(true);
        try {
            const res = await notificationAPI.getByUserId(user?.id || 1);
            setNotifications(res.data);
        } catch (e) {
            setNotifications([]);
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (id) => {
        try {
            await notificationAPI.markAsRead(id);
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
            toast.success('Marked as read');
        } catch (e) {
            toast.error('Failed to mark as read');
        }
    };

    const typeIcon = (type) => {
        if (type?.includes('RIDE')) return <Car className="w-5 h-5 text-primary-400" />;
        if (type?.includes('BILL')) return <Receipt className="w-5 h-5 text-accent-400" />;
        if (type?.includes('DRIVER')) return <Car className="w-5 h-5 text-emerald-400" />;
        return <AlertCircle className="w-5 h-5 text-dark-400" />;
    };

    const filtered = filter === 'unread' ? notifications.filter(n => !n.read) : notifications;
    const unreadCount = notifications.filter(n => !n.read).length;

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
            <div className="flex items-center justify-between mb-8 animate-fade-in">
                <div>
                    <h1 className="text-3xl font-bold text-white">Notifications</h1>
                    <p className="text-dark-400 mt-1">{unreadCount} unread</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={() => setFilter('all')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === 'all' ? 'bg-primary-500/20 text-primary-400 border border-primary-500/30' : 'text-dark-400 hover:text-dark-200'}`}>
                        All
                    </button>
                    <button onClick={() => setFilter('unread')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === 'unread' ? 'bg-primary-500/20 text-primary-400 border border-primary-500/30' : 'text-dark-400 hover:text-dark-200'}`}>
                        Unread
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div></div>
            ) : filtered.length === 0 ? (
                <div className="glass-card p-12 text-center animate-fade-in">
                    <Bell className="w-16 h-16 text-dark-600 mx-auto mb-4" />
                    <p className="text-xl font-medium text-dark-300 mb-2">No notifications</p>
                    <p className="text-dark-500">{filter === 'unread' ? 'All caught up!' : 'Notifications will appear here'}</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {filtered.map((notif, i) => (
                        <div
                            key={notif.id}
                            className={`glass-card p-5 animate-slide-up transition-all duration-300 ${!notif.read ? 'border-l-2 border-l-primary-500' : 'opacity-70'}`}
                            style={{ animationDelay: `${i * 50}ms` }}
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex items-start gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-dark-800 flex items-center justify-center mt-0.5">
                                        {typeIcon(notif.type)}
                                    </div>
                                    <div>
                                        <p className={`text-sm ${!notif.read ? 'font-semibold text-white' : 'text-dark-300'}`}>{notif.message}</p>
                                        <div className="flex items-center gap-2 mt-1.5">
                                            <span className="text-xs text-dark-500 flex items-center gap-1">
                                                <Clock className="w-3 h-3" />
                                                {notif.createdAt ? new Date(notif.createdAt).toLocaleString() : '—'}
                                            </span>
                                            <span className="badge-info">{notif.type}</span>
                                        </div>
                                    </div>
                                </div>
                                {!notif.read && (
                                    <button onClick={() => markAsRead(notif.id)} className="p-2 rounded-lg text-dark-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-all" title="Mark as read">
                                        <Check className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
