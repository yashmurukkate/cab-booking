import { useState, useEffect } from 'react';
import { rideAPI } from '../api';
import { Car, MapPin, Clock, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

export default function DriverRidesPage() {
    const [rides, setRides] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState('all');

    const driverId = localStorage.getItem('driverId');

    useEffect(() => { loadRides(); }, []);

    const loadRides = async () => {
        setLoading(true);
        try {
            if (driverId) {
                const res = await rideAPI.getByDriverId(driverId);
                setRides(res.data);
            }
        } catch (e) { setRides([]); }
        setLoading(false);
    };

    const startRide = async (id) => {
        try { await rideAPI.start(id); toast.success('Ride started!'); loadRides(); }
        catch (e) { toast.error('Failed to start'); }
    };

    const completeRide = async (id) => {
        try { await rideAPI.complete(id); toast.success('Ride completed!'); loadRides(); }
        catch (e) { toast.error('Failed to complete'); }
    };

    const tabs = [
        { key: 'all', label: 'All', count: rides.length },
        { key: 'REQUESTED', label: 'Pending', count: rides.filter(r => r.status === 'REQUESTED').length },
        { key: 'IN_PROGRESS', label: 'Active', count: rides.filter(r => r.status === 'IN_PROGRESS').length },
        { key: 'COMPLETED', label: 'Completed', count: rides.filter(r => r.status === 'COMPLETED').length },
        { key: 'CANCELLED', label: 'Cancelled', count: rides.filter(r => r.status === 'CANCELLED').length },
    ];

    const filtered = tab === 'all' ? rides : rides.filter(r => r.status === tab);

    const statusBadge = (s) => ({ REQUESTED: 'badge-info', IN_PROGRESS: 'badge-warning', COMPLETED: 'badge-success', CANCELLED: 'badge-danger' }[s] || 'badge-info');
    const statusIcon = (s) => ({ REQUESTED: Clock, IN_PROGRESS: Car, COMPLETED: CheckCircle, CANCELLED: XCircle }[s] || Clock);

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
            <div className="flex items-center justify-between mb-6 animate-fade-in">
                <div>
                    <h1 className="text-3xl font-bold text-white">My Rides</h1>
                    <p className="text-dark-400 mt-1">Your ride history and active rides</p>
                </div>
                <button onClick={loadRides} className="btn-outline flex items-center gap-2 text-sm">
                    <RefreshCw className="w-4 h-4" /> Refresh
                </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                {tabs.map(t => (
                    <button key={t.key} onClick={() => setTab(t.key)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${tab === t.key ? 'bg-primary-500/20 text-primary-400 border border-primary-500/30' : 'text-dark-400 hover:text-dark-200 hover:bg-dark-800'
                            }`}>
                        {t.label} <span className="ml-1 text-xs opacity-60">({t.count})</span>
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div></div>
            ) : filtered.length === 0 ? (
                <div className="glass-card p-12 text-center animate-fade-in">
                    <Car className="w-16 h-16 text-dark-600 mx-auto mb-4" />
                    <p className="text-xl font-medium text-dark-300">No rides found</p>
                    <p className="text-dark-500 mt-1">Rides will appear here when assigned to you</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {filtered.map((ride, i) => {
                        const StatusIcon = statusIcon(ride.status);
                        return (
                            <div key={ride.id} className="glass-card-hover p-5 animate-slide-up" style={{ animationDelay: `${i * 40}ms` }}>
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div className="flex items-start gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center mt-1">
                                            <StatusIcon className="w-5 h-5 text-primary-400" />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-white">{ride.pickupLocation} → {ride.dropLocation}</p>
                                            <div className="flex flex-wrap items-center gap-3 mt-1.5 text-sm text-dark-400">
                                                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {ride.distance || '—'} km</span>
                                                <span>Ride #{ride.id}</span>
                                                {ride.fare && <span className="text-accent-400 font-medium">₹{ride.fare}</span>}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className={statusBadge(ride.status)}>{ride.status}</span>
                                        {ride.status === 'REQUESTED' && (
                                            <button onClick={() => startRide(ride.id)} className="btn-accent px-4 py-2 text-sm">Start</button>
                                        )}
                                        {ride.status === 'IN_PROGRESS' && (
                                            <button onClick={() => completeRide(ride.id)} className="btn-primary px-4 py-2 text-sm">Complete</button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
