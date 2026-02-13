import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, X, User, LogOut, Car, Bell, Check } from 'lucide-react';
import { notificationAPI } from '../api';

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    // Notifications state
    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const notifRef = useRef(null);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);

        // Close notifications when clicking outside
        const handleClickOutside = (e) => {
            if (notifRef.current && !notifRef.current.contains(e.target)) {
                setShowNotifications(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            window.removeEventListener('scroll', handleScroll);
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    // Fetch notifications
    useEffect(() => {
        if (user) {
            const fetchNotifications = async () => {
                try {
                    const res = await notificationAPI.getAll(user.id);
                    // Sort by newest first
                    const sorted = res.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                    setNotifications(sorted);
                    setUnreadCount(sorted.filter(n => !n.read).length);
                } catch (e) {
                    console.error("Failed to fetch notifications", e);
                }
            };

            fetchNotifications();
            // Poll every 30 seconds
            const interval = setInterval(fetchNotifications, 30000);
            return () => clearInterval(interval);
        }
    }, [user]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const markAsRead = async (id) => {
        try {
            await notificationAPI.markRead(id);
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (e) {
            console.error("Failed to mark read", e);
        }
    };

    return (
        <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-dark-900/90 backdrop-blur-md border-b border-white/5 py-3' : 'bg-transparent py-5'}`}>
            <div className="container mx-auto px-6 flex items-center justify-between">
                <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-primary-400 to-accent-400 bg-clip-text text-transparent">
                    CabBook
                </Link>

                {/* Desktop Menu */}
                <div className="hidden md:flex items-center space-x-8">
                    {user ? (
                        <>
                            <Link to="/book-ride" className="text-gray-300 hover:text-white transition-colors">Book a Ride</Link>
                            <Link to="/rides" className="text-gray-300 hover:text-white transition-colors">My Rides</Link>
                            {user.role === 'DRIVER' && (
                                <Link to="/driver-dashboard" className="text-gray-300 hover:text-white transition-colors">Dashboard</Link>
                            )}

                            {/* Notifications Dropdown */}
                            <div className="relative" ref={notifRef}>
                                <button
                                    onClick={() => setShowNotifications(!showNotifications)}
                                    className="relative p-2 text-gray-300 hover:text-white transition-colors"
                                >
                                    <Bell className="w-5 h-5" />
                                    {unreadCount > 0 && (
                                        <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                                    )}
                                </button>

                                {showNotifications && (
                                    <div className="absolute right-0 mt-2 w-80 bg-dark-800 border border-dark-600 rounded-xl shadow-2xl overflow-hidden glass-card">
                                        <div className="p-3 border-b border-dark-600 flex justify-between items-center">
                                            <h3 className="text-sm font-semibold text-white">Notifications</h3>
                                            <span className="text-xs text-gray-400">{unreadCount} unread</span>
                                        </div>
                                        <div className="max-h-64 overflow-y-auto">
                                            {notifications.length === 0 ? (
                                                <div className="p-4 text-center text-gray-500 text-sm">No notifications</div>
                                            ) : (
                                                notifications.map(n => (
                                                    <div key={n.id} className={`p-3 border-b border-dark-700/50 hover:bg-dark-700/30 transition-colors ${!n.read ? 'bg-primary-500/5' : ''}`}>
                                                        <div className="flex justify-between items-start gap-2">
                                                            <p className="text-sm text-gray-200">{n.message}</p>
                                                            {!n.read && (
                                                                <button onClick={() => markAsRead(n.id)} className="text-primary-400 hover:text-primary-300" title="Mark as read">
                                                                    <Check className="w-3 h-3" />
                                                                </button>
                                                            )}
                                                        </div>
                                                        <span className="text-[10px] text-gray-500 mt-1 block">
                                                            {new Date(n.createdAt).toLocaleString()}
                                                        </span>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="flex items-center space-x-4 pl-4 border-l border-white/10">
                                <div className="flex items-center space-x-2">
                                    <div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-400">
                                        <User className="w-4 h-4" />
                                    </div>
                                    <span className="text-sm font-medium text-white">{user.fullName || user.username}</span>
                                </div>
                                <button onClick={handleLogout} className="p-2 text-gray-400 hover:text-white transition-colors">
                                    <LogOut className="w-5 h-5" />
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="flex items-center space-x-6">
                            <Link to="/login" className="text-gray-300 hover:text-white transition-colors">Login</Link>
                            <Link to="/register" className="px-5 py-2 rounded-full bg-primary-600 hover:bg-primary-500 text-white text-sm font-medium transition-colors shadow-lg shadow-primary-600/20">
                                Sign Up
                            </Link>
                        </div>
                    )}
                </div>

                {/* Mobile Menu Button */}
                <button
                    className="md:hidden p-2 text-gray-300"
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                >
                    {isMenuOpen ? <X /> : <Menu />}
                </button>
            </div>

            {/* Mobile Menu */}
            {isMenuOpen && (
                <div className="md:hidden bg-dark-900 border-t border-white/5 absolute w-full px-6 py-4 space-y-4 shadow-xl">
                    {user ? (
                        <>
                            <div className="flex items-center space-x-3 pb-4 border-b border-white/5">
                                <div className="w-10 h-10 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-400">
                                    <User className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-white font-medium">{user.fullName || user.username}</p>
                                    <p className="text-xs text-gray-400">{user.email}</p>
                                </div>
                            </div>
                            <Link to="/book-ride" className="block text-gray-300 hover:text-white py-2">Book a Ride</Link>
                            <Link to="/rides" className="block text-gray-300 hover:text-white py-2">My Rides</Link>
                            {user.role === 'DRIVER' && (
                                <Link to="/driver-dashboard" className="block text-gray-300 hover:text-white py-2">Dashboard</Link>
                            )}
                            <button onClick={() => setShowNotifications(!showNotifications)} className="w-full text-left text-gray-300 hover:text-white py-2 flex justify-between items-center">
                                <span>Notifications</span>
                                {unreadCount > 0 && <span className="bg-primary-600 text-white text-xs px-2 py-0.5 rounded-full">{unreadCount}</span>}
                            </button>
                            {showNotifications && (
                                <div className="pl-4 border-l-2 border-primary-500/20 space-y-2">
                                    {notifications.slice(0, 5).map(n => (
                                        <p key={n.id} className="text-sm text-gray-400 truncate">{n.message}</p>
                                    ))}
                                </div>
                            )}
                            <button onClick={handleLogout} className="w-full text-left text-red-400 hover:text-red-300 py-2 border-t border-white/5 mt-2">
                                Sign Out
                            </button>
                        </>
                    ) : (
                        <div className="space-y-3">
                            <Link to="/login" className="block text-gray-300 hover:text-white py-2">Login</Link>
                            <Link to="/register" className="block w-full text-center py-2 rounded-lg bg-primary-600 text-white">Sign Up</Link>
                        </div>
                    )}
                </div>
            )}
        </nav>
    );
}
