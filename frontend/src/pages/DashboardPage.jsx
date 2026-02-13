import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { rideAPI, billingAPI, notificationAPI } from '../api';
import { MapPin, Car, Receipt, Bell, ArrowRight, CheckCircle, Clock, XCircle } from 'lucide-react';

export default function DashboardPage() {
    const { user } = useAuth();
    const [rides, setRides] = useState([]);
    const [stats, setStats] = useState({ total: 0, completed: 0, spending: 0 });
    const [loading, setLoading] = useState(true);
    const userId = user?.userId || user?.id;

    useEffect(() => {
        loadDashboard();
    }, []);

    const loadDashboard = async () => {
        setLoading(true);
        try {
            if (userId) {
                const ridesRes = await rideAPI.getByUserId(userId);
                const allRides = ridesRes.data;
                setRides(allRides.slice(0, 5));

                const completed = allRides.filter(r => r.status === 'COMPLETED');
                const spending = completed.reduce((s, r) => s + (r.fare || 0), 0);
                setStats({ total: allRides.length, completed: completed.length, spending });
            }
        } catch (e) { /* silent */ }
        setLoading(false);
    };

    const statusBadge = (s) => ({
        REQUESTED: { cls: 'badge-info', icon: Clock, text: 'Requested' },
        IN_PROGRESS: { cls: 'badge-warning', icon: Car, text: 'In Progress' },
        COMPLETED: { cls: 'badge-success', icon: CheckCircle, text: 'Completed' },
        CANCELLED: { cls: 'badge-danger', icon: XCircle, text: 'Cancelled' },
    }[s] || { cls: 'badge-info', icon: Clock, text: s });

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
            {/* Welcome Header */}
            <div className="mb-8 animate-fade-in">
                <h1 className="text-3xl font-bold text-white">
                    Welcome back, <span className="bg-gradient-to-r from-primary-400 to-accent-400 bg-clip-text text-transparent">{user?.name || 'Rider'}</span>
                </h1>
                <p className="text-dark-400 mt-1">Where would you like to go today?</p>
            </div>

            {/* Quick Book Card */}
            <Link to="/book" className="block mb-8 animate-slide-up">
                <div className="glass-card-hover p-6 border-l-4 border-l-primary-500 group">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-glow">
                                <MapPin className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h2 className="text-xl font-semibold text-white">Book a Ride</h2>
                                <p className="text-dark-400 text-sm">Search locations on the map and book instantly</p>
                            </div>
                        </div>
                        <ArrowRight className="w-5 h-5 text-dark-500 group-hover:text-primary-400 transition-all group-hover:translate-x-1" />
                    </div>
                </div>
            </Link>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                {[
                    { label: 'Total Rides', value: stats.total, icon: Car, color: 'from-primary-500 to-blue-500' },
                    { label: 'Completed', value: stats.completed, icon: CheckCircle, color: 'from-emerald-500 to-teal-500' },
                    { label: 'Total Spent', value: `₹${stats.spending}`, icon: Receipt, color: 'from-accent-500 to-amber-500' },
                ].map((card, i) => (
                    <div key={i} className="glass-card p-5 animate-slide-up" style={{ animationDelay: `${i * 80}ms` }}>
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center mb-3`}>
                            <card.icon className="w-5 h-5 text-white" />
                        </div>
                        <p className="text-2xl font-bold text-white">{card.value}</p>
                        <p className="text-sm text-dark-400">{card.label}</p>
                    </div>
                ))}
            </div>

            {/* Recent Rides */}
            <div className="animate-slide-up" style={{ animationDelay: '200ms' }}>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-white">Recent Rides</h2>
                    <Link to="/rides" className="text-sm text-primary-400 hover:text-primary-300 flex items-center gap-1">
                        View all <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                </div>
                {loading ? (
                    <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div></div>
                ) : rides.length === 0 ? (
                    <div className="glass-card p-10 text-center">
                        <Car className="w-12 h-12 text-dark-600 mx-auto mb-3" />
                        <p className="text-dark-400">No rides yet. Book your first ride!</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {rides.map((ride) => {
                            const badge = statusBadge(ride.status);
                            return (
                                <div key={ride.id} className="glass-card-hover p-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-lg bg-primary-500/10 flex items-center justify-center">
                                                <Car className="w-4 h-4 text-primary-400" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-white text-sm">{ride.pickupLocation} → {ride.dropLocation}</p>
                                                <p className="text-xs text-dark-500">{ride.distance || '—'} km · #{ride.id}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            {ride.fare && <span className="text-sm font-semibold text-accent-400">₹{ride.fare}</span>}
                                            <span className={badge.cls}>{badge.text}</span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
