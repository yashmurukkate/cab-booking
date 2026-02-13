import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { rideAPI, billingAPI } from '../api';
import { Car, MapPin, Clock, CheckCircle, XCircle, RefreshCw, Key, User, DollarSign, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';

export default function RidesPage() {
    const { user } = useAuth();
    const [rides, setRides] = useState([]);
    const [bills, setBills] = useState({}); // { rideId: bill }
    const [loading, setLoading] = useState(true);
    const [paying, setPaying] = useState(null);
    const userId = user?.userId || user?.id;

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            if (userId) {
                const [ridesRes, billsRes] = await Promise.allSettled([
                    rideAPI.getByUserId(userId),
                    billingAPI.getByUserId(userId)
                ]);

                if (ridesRes.status === 'fulfilled') setRides(ridesRes.value.data);

                if (billsRes.status === 'fulfilled') {
                    const billMap = {};
                    billsRes.value.data.forEach(b => billMap[b.rideId] = b);
                    setBills(billMap);
                }
            }
        } catch (e) { setRides([]); }
        setLoading(false);
    };

    const cancelRide = async (id) => {
        try {
            await rideAPI.cancel(id);
            toast.success('Ride cancelled');
            loadData();
        } catch (e) {
            toast.error('Failed to cancel ride');
        }
    };

    const handlePayment = async (rideId) => {
        const bill = bills[rideId];
        if (!bill) return;

        setPaying(rideId);
        try {
            await billingAPI.pay(bill.id);
            toast.success('Payment successful! 💸');

            // Update local state
            setBills(prev => ({
                ...prev,
                [rideId]: { ...prev[rideId], status: 'PAID' }
            }));
        } catch (e) {
            toast.error('Payment failed');
        }
        setPaying(null);
    };

    const statusConfig = (s) => ({
        REQUESTED: { cls: 'badge-info', text: 'Requested', icon: Clock, color: 'text-blue-400' },
        DRIVER_ASSIGNED: { cls: 'badge-warning', text: 'Driver Assigned', icon: User, color: 'text-amber-400' },
        IN_PROGRESS: { cls: 'badge-warning', text: 'In Progress', icon: Car, color: 'text-emerald-400' },
        COMPLETED: { cls: 'badge-success', text: 'Completed', icon: CheckCircle, color: 'text-emerald-400' },
        CANCELLED: { cls: 'badge-danger', text: 'Cancelled', icon: XCircle, color: 'text-red-400' },
    }[s] || { cls: 'badge-info', text: s, icon: Clock, color: 'text-blue-400' });

    const isActive = (s) => ['REQUESTED', 'DRIVER_ASSIGNED', 'IN_PROGRESS'].includes(s);

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
            <div className="flex items-center justify-between mb-6 animate-fade-in">
                <div>
                    <h1 className="text-3xl font-bold text-white">My Rides</h1>
                    <p className="text-dark-400 mt-1">Your ride history</p>
                </div>
                <button onClick={loadData} className="btn-outline flex items-center gap-2 text-sm">
                    <RefreshCw className="w-4 h-4" /> Refresh
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div></div>
            ) : rides.length === 0 ? (
                <div className="glass-card p-12 text-center animate-fade-in">
                    <Car className="w-16 h-16 text-dark-600 mx-auto mb-4" />
                    <p className="text-xl font-medium text-dark-300">No rides yet</p>
                    <p className="text-dark-500 mt-1">Book your first ride to see it here</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {rides.map((ride, i) => {
                        const badge = statusConfig(ride.status);
                        const BadgeIcon = badge.icon;
                        const active = isActive(ride.status);
                        const bill = bills[ride.id];
                        const isPaid = bill?.status === 'PAID';

                        return (
                            <div key={ride.id} className={`glass-card p-5 animate-slide-up ${active ? 'border-l-4 border-l-primary-500' : ''}`}
                                style={{ animationDelay: `${i * 40}ms` }}>
                                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                                    <div className="flex items-start gap-4 flex-1">
                                        <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center mt-1">
                                            <BadgeIcon className={`w-5 h-5 ${badge.color}`} />
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-semibold text-white">{ride.pickupLocation}</p>
                                            <p className="text-dark-400 text-sm">→ {ride.dropLocation}</p>
                                            <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-dark-400">
                                                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {ride.distance || '—'} km</span>
                                                <span>Ride #{ride.id}</span>
                                                {ride.fare && <span className="text-accent-400 font-medium flex items-center gap-1"><DollarSign className="w-3 h-3" />₹{ride.fare}</span>}
                                            </div>
                                            {/* Driver info */}
                                            {ride.driverName && (
                                                <p className="text-sm text-dark-300 mt-1 flex items-center gap-1">
                                                    <User className="w-3.5 h-3.5 text-primary-400" /> {ride.driverName}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex flex-col items-end gap-2">
                                        <span className={badge.cls}>{badge.text}</span>

                                        {/* OTP for active rides */}
                                        {active && ride.otp && (
                                            <div className="flex items-center gap-2 bg-dark-900/80 border border-primary-500/30 rounded-xl px-3 py-2">
                                                <Key className="w-4 h-4 text-primary-400" />
                                                <span className="text-xs text-dark-400">OTP</span>
                                                <span className="font-bold font-mono text-lg tracking-widest text-primary-400">{ride.otp}</span>
                                            </div>
                                        )}

                                        {/* Payment Button */}
                                        {ride.status === 'COMPLETED' && bill && !isPaid && (
                                            <button
                                                onClick={() => handlePayment(ride.id)}
                                                disabled={paying === ride.id}
                                                className="btn-primary flex items-center gap-2 text-sm px-4 py-2 mt-1 animate-pulse"
                                            >
                                                {paying === ride.id ? (
                                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                                ) : (
                                                    <CreditCard className="w-4 h-4" />
                                                )}
                                                Pay ₹{bill.totalFare}
                                            </button>
                                        )}

                                        {/* Paid Status */}
                                        {ride.status === 'COMPLETED' && isPaid && (
                                            <span className="text-emerald-400 flex items-center gap-1 text-sm font-medium border border-emerald-500/20 px-2 py-1 rounded-lg bg-emerald-500/10">
                                                <CheckCircle className="w-3.5 h-3.5" /> Paid
                                            </span>
                                        )}

                                        {/* Cancel button */}
                                        {(ride.status === 'REQUESTED' || ride.status === 'DRIVER_ASSIGNED') && (
                                            <button onClick={() => cancelRide(ride.id)} className="text-sm px-3 py-1.5 rounded-lg text-red-400 border border-red-500/30 hover:bg-red-500/10 transition-all">
                                                Cancel Ride
                                            </button>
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
