import { useState, useEffect } from 'react';
import { rideAPI, billingAPI } from '../api';
import { Wallet, TrendingUp, Car, DollarSign, Calendar } from 'lucide-react';

export default function DriverEarningsPage() {
    const [rides, setRides] = useState([]);
    const [loading, setLoading] = useState(true);
    const driverId = localStorage.getItem('driverId');

    useEffect(() => { loadEarnings(); }, []);

    const loadEarnings = async () => {
        setLoading(true);
        try {
            if (driverId) {
                const res = await rideAPI.getByDriverId(driverId);
                setRides(res.data.filter(r => r.status === 'COMPLETED'));
            }
        } catch (e) { setRides([]); }
        setLoading(false);
    };

    const totalEarnings = rides.reduce((s, r) => s + (r.fare || 0), 0);
    const totalDistance = rides.reduce((s, r) => s + (r.distance || 0), 0);
    const avgPerRide = rides.length > 0 ? Math.round(totalEarnings / rides.length) : 0;

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
            <div className="mb-8 animate-fade-in">
                <h1 className="text-3xl font-bold text-white">Earnings</h1>
                <p className="text-dark-400 mt-1">Your earnings from completed rides</p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8">
                {[
                    { label: 'Total Earnings', value: `₹${totalEarnings}`, icon: Wallet, color: 'from-emerald-500 to-teal-500' },
                    { label: 'Total Rides', value: rides.length, icon: Car, color: 'from-primary-500 to-blue-500' },
                    { label: 'Avg per Ride', value: `₹${avgPerRide}`, icon: TrendingUp, color: 'from-accent-500 to-amber-500' },
                    { label: 'Total Distance', value: `${totalDistance.toFixed(1)} km`, icon: Calendar, color: 'from-purple-500 to-pink-500' },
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

            {/* Ride-by-ride list */}
            <h2 className="text-lg font-semibold text-white mb-3">Ride-by-Ride Breakdown</h2>
            {loading ? (
                <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div></div>
            ) : rides.length === 0 ? (
                <div className="glass-card p-12 text-center animate-fade-in">
                    <DollarSign className="w-16 h-16 text-dark-600 mx-auto mb-4" />
                    <p className="text-xl font-medium text-dark-300">No earnings yet</p>
                    <p className="text-dark-500 mt-1">Complete rides to start earning</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {rides.map((ride, i) => (
                        <div key={ride.id} className="glass-card-hover p-5 animate-slide-up" style={{ animationDelay: `${i * 40}ms` }}>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                                        <DollarSign className="w-5 h-5 text-emerald-400" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-white">{ride.pickupLocation} → {ride.dropLocation}</p>
                                        <p className="text-sm text-dark-400">{ride.distance || '—'} km · Ride #{ride.id}</p>
                                    </div>
                                </div>
                                <p className="text-xl font-bold text-emerald-400">₹{ride.fare || 0}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
