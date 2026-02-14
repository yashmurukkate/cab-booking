import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { rideAPI, driverAPI } from '../api';
import { Power, PowerOff, Car, MapPin, Clock, DollarSign, Activity, TrendingUp, Key, CheckCircle, User } from 'lucide-react';
import toast from 'react-hot-toast';

export default function DriverDashboard() {
    const { user } = useAuth();
    const [driver, setDriver] = useState(null);
    const [rides, setRides] = useState([]);
    const [earnings, setEarnings] = useState(0);
    const [loading, setLoading] = useState(true);
    const [toggling, setToggling] = useState(false);
    const [otpInputs, setOtpInputs] = useState({}); // { rideId: 'otp value' }
    const [startingRide, setStartingRide] = useState(null);

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const driverId = user?.driverId || localStorage.getItem('driverId');
            if (driverId) {
                const [driverRes, ridesRes] = await Promise.allSettled([
                    driverAPI.getById(driverId),
                    rideAPI.getByDriverId(driverId),
                ]);
                if (driverRes.status === 'fulfilled') setDriver(driverRes.value.data);
                if (ridesRes.status === 'fulfilled') {
                    const allRides = ridesRes.value.data;
                    setRides(allRides);
                    const total = allRides.filter(r => r.status === 'COMPLETED').reduce((s, r) => s + (r.fare || 0), 0);
                    setEarnings(total);
                }
            }
        } catch (e) { /* silent */ }
        setLoading(false);
    };

    const toggleAvailability = async () => {
        if (!driver) return;
        setToggling(true);
        try {
            const res = await driverAPI.toggleAvailability(driver.id);
            setDriver(res.data);
            toast.success(res.data.available ? '🟢 You are now Online!' : '🔴 You are now Offline');
        } catch (e) {
            toast.error('Failed to toggle status');
        }
        setToggling(false);
    };

    const isOnline = driver?.available === true;
    const activeRides = rides.filter(r => r.status === 'IN_PROGRESS');
    const pendingRides = rides.filter(r => r.status === 'DRIVER_ASSIGNED' || r.status === 'REQUESTED');
    const completedRides = rides.filter(r => r.status === 'COMPLETED');

    const startRideWithOtp = async (rideId) => {
        const otp = otpInputs[rideId];
        if (!otp || otp.length !== 4) {
            toast.error('Enter the 4-digit OTP from the customer');
            return;
        }
        setStartingRide(rideId);
        try {
            await rideAPI.startWithOtp(rideId, otp);
            toast.success('🚗 Ride started!');
            setOtpInputs(prev => { const copy = { ...prev }; delete copy[rideId]; return copy; });
            loadData();
        } catch (e) {
            const msg = e.response?.data?.message || 'Invalid OTP or failed to start ride';
            toast.error(typeof msg === 'string' ? msg : 'Failed to start ride');
        }
        setStartingRide(null);
    };

    const completeRide = async (id) => {
        try {
            await rideAPI.complete(id);
            await rideAPI.complete(id);
            toast.success('✅ Ride completed! Waiting for payment.');
            loadData();
        } catch (e) { toast.error('Failed to complete ride'); }
    };

    if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div></div>;

    if (!driver) return <DriverSetup onComplete={loadData} />;

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
            {/* Header with toggle */}
            <div className="flex items-center justify-between mb-8 animate-fade-in">
                <div>
                    <h1 className="text-3xl font-bold text-white">Driver Dashboard</h1>
                    <p className="text-dark-400 mt-1">Welcome, {driver.name}</p>
                </div>
                <button
                    onClick={toggleAvailability}
                    disabled={toggling}
                    className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-semibold text-sm transition-all duration-300 ${isOnline
                        ? 'bg-emerald-500/20 text-emerald-400 border-2 border-emerald-500/50 hover:bg-emerald-500/30 shadow-lg shadow-emerald-500/20'
                        : 'bg-dark-800 text-dark-400 border-2 border-dark-700 hover:border-primary-500/50 hover:text-primary-400'
                        }`}
                >
                    {toggling ? (
                        <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    ) : isOnline ? (
                        <Power className="w-5 h-5" />
                    ) : (
                        <PowerOff className="w-5 h-5" />
                    )}
                    {isOnline ? 'Online' : 'Offline'}
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8">
                {[
                    { label: 'Status', value: isOnline ? 'Online' : 'Offline', icon: Activity, color: isOnline ? 'from-emerald-500 to-teal-500' : 'from-dark-600 to-dark-700' },
                    { label: 'Completed', value: completedRides.length, icon: Car, color: 'from-primary-500 to-blue-500' },
                    { label: 'Pending', value: pendingRides.length, icon: Clock, color: 'from-amber-500 to-orange-500' },
                    { label: 'Earnings', value: `₹${earnings}`, icon: TrendingUp, color: 'from-accent-500 to-amber-500' },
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

            {/* Active Ride (IN_PROGRESS) */}
            {activeRides.length > 0 && (
                <div className="mb-8 animate-slide-up">
                    <h2 className="text-lg font-semibold text-white mb-3">🔴 Active Ride</h2>
                    {activeRides.map(ride => (
                        <div key={ride.id} className="glass-card p-5 border-l-4 border-l-emerald-500">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-semibold text-white text-lg">{ride.pickupLocation} → {ride.dropLocation}</p>
                                    <p className="text-sm text-dark-400 mt-1">{ride.distance || '—'} km · Ride #{ride.id} {ride.fare ? <span className="text-accent-400 font-semibold">· ₹{ride.fare}</span> : ''}</p>
                                </div>
                                <button onClick={() => completeRide(ride.id)} className="btn-primary flex items-center gap-2">
                                    <CheckCircle className="w-4 h-4" /> Complete Ride
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Payment Pending Rides */}
            {rides.filter(r => r.status === 'PAYMENT_PENDING').length > 0 && (
                <div className="mb-8 animate-slide-up">
                    <h2 className="text-lg font-semibold text-white mb-3">⏳ Waiting for Payment</h2>
                    {rides.filter(r => r.status === 'PAYMENT_PENDING').map(ride => (
                        <div key={ride.id} className="glass-card p-5 border-l-4 border-l-amber-500">
                            <div className="flex items-center gap-3">
                                <Clock className="w-6 h-6 text-amber-400 animate-pulse" />
                                <div>
                                    <p className="font-semibold text-white text-lg">Payment Pending</p>
                                    <p className="text-sm text-dark-400">Waiting for user to pay ₹{ride.fare}...</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Pending Ride Requests (DRIVER_ASSIGNED) */}
            <div className="animate-slide-up" style={{ animationDelay: '200ms' }}>
                <h2 className="text-lg font-semibold text-white mb-3">📋 Assigned Rides ({pendingRides.length})</h2>
                {pendingRides.length === 0 ? (
                    <div className="glass-card p-8 text-center">
                        <Clock className="w-12 h-12 text-dark-600 mx-auto mb-3" />
                        <p className="text-dark-400">{isOnline ? 'No assigned rides — standby for requests' : 'Go online to receive ride requests'}</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {pendingRides.map(ride => (
                            <div key={ride.id} className="glass-card p-5 border-l-4 border-l-amber-500">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
                                            <MapPin className="w-5 h-5 text-amber-400" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-white">{ride.pickupLocation}</p>
                                            <p className="text-sm text-dark-400">→ {ride.dropLocation}</p>
                                            <p className="text-sm text-dark-400 mt-1">
                                                {ride.distance || '—'} km · Ride #{ride.id}
                                                {ride.fare && <span className="text-accent-400 font-semibold"> · ₹{ride.fare}</span>}
                                            </p>
                                        </div>
                                    </div>

                                    {/* OTP Entry to start the ride */}
                                    <div className="flex items-center gap-2">
                                        <div className="flex items-center gap-2 bg-dark-900/80 border border-dark-700 rounded-xl px-3 py-2">
                                            <Key className="w-4 h-4 text-primary-400" />
                                            <input
                                                type="text"
                                                maxLength="4"
                                                placeholder="OTP"
                                                value={otpInputs[ride.id] || ''}
                                                onChange={(e) => setOtpInputs(prev => ({ ...prev, [ride.id]: e.target.value.replace(/\D/g, '') }))}
                                                className="w-16 bg-transparent text-white text-center font-mono font-bold text-lg tracking-widest border-none outline-none placeholder-dark-600"
                                            />
                                        </div>
                                        <button
                                            onClick={() => startRideWithOtp(ride.id)}
                                            disabled={startingRide === ride.id}
                                            className="btn-accent px-4 py-2 text-sm flex items-center gap-2"
                                        >
                                            {startingRide === ride.id ? (
                                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                            ) : (
                                                <Car className="w-4 h-4" />
                                            )}
                                            Start Ride
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Completed Rides */}
            {completedRides.length > 0 && (
                <div className="mt-8 animate-slide-up" style={{ animationDelay: '300ms' }}>
                    <h2 className="text-lg font-semibold text-white mb-3">✅ Completed ({completedRides.length})</h2>
                    <div className="space-y-2">
                        {completedRides.slice(0, 5).map(ride => (
                            <div key={ride.id} className="glass-card p-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <CheckCircle className="w-5 h-5 text-emerald-400" />
                                        <div>
                                            <p className="text-sm text-white">{ride.pickupLocation} → {ride.dropLocation}</p>
                                            <p className="text-xs text-dark-500">{ride.distance || '—'} km · #{ride.id}</p>
                                        </div>
                                    </div>
                                    {ride.fare && <span className="text-sm font-semibold text-accent-400">₹{ride.fare}</span>}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

// Driver setup component for first-time linking
function DriverSetup({ onComplete }) {
    const [form, setForm] = useState({ name: '', email: '', phone: '', licenseNumber: '', vehicleNumber: '', vehicleType: 'SEDAN' });
    const [driverId, setDriverId] = useState('');
    const [mode, setMode] = useState('choose');
    const [loading, setLoading] = useState(false);
    const update = (k, v) => setForm(p => ({ ...p, [k]: v }));

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await driverAPI.register(form);
            localStorage.setItem('driverId', res.data.id);
            toast.success('Driver profile created!');
            onComplete();
        } catch (e) {
            toast.error(e.response?.data?.message || 'Registration failed');
        }
        setLoading(false);
    };

    const handleLink = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await driverAPI.getById(driverId);
            localStorage.setItem('driverId', res.data.id);
            toast.success('Driver profile linked!');
            onComplete();
        } catch (e) {
            toast.error('Driver not found with that ID');
        }
        setLoading(false);
    };

    if (mode === 'choose') {
        return (
            <div className="max-w-md mx-auto px-4 py-16 animate-fade-in">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center mx-auto mb-4">
                        <Car className="w-8 h-8 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-white">Set Up Driver Profile</h2>
                    <p className="text-dark-400 mt-2">Register your vehicle or link an existing driver ID</p>
                </div>
                <div className="space-y-3">
                    <button onClick={() => setMode('register')} className="btn-primary w-full">Register as New Driver</button>
                    <button onClick={() => setMode('link')} className="btn-outline w-full">Link Existing Driver ID</button>
                </div>
            </div>
        );
    }

    if (mode === 'link') {
        return (
            <div className="max-w-md mx-auto px-4 py-16 animate-fade-in">
                <h2 className="text-2xl font-bold text-white mb-4">Link Driver ID</h2>
                <form onSubmit={handleLink} className="glass-card p-6 space-y-4">
                    <input type="number" value={driverId} onChange={e => setDriverId(e.target.value)} className="input-field" placeholder="Enter your Driver ID" required />
                    <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? 'Linking...' : 'Link Profile'}</button>
                    <button type="button" onClick={() => setMode('choose')} className="btn-outline w-full">Back</button>
                </form>
            </div>
        );
    }

    return (
        <div className="max-w-lg mx-auto px-4 py-12 animate-fade-in">
            <h2 className="text-2xl font-bold text-white mb-4">Register Driver Profile</h2>
            <form onSubmit={handleRegister} className="glass-card p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><label className="block text-sm text-dark-300 mb-1">Name</label><input type="text" value={form.name} onChange={e => update('name', e.target.value)} className="input-field" required /></div>
                    <div><label className="block text-sm text-dark-300 mb-1">Email</label><input type="email" value={form.email} onChange={e => update('email', e.target.value)} className="input-field" required /></div>
                    <div><label className="block text-sm text-dark-300 mb-1">Phone</label><input type="tel" value={form.phone} onChange={e => update('phone', e.target.value)} className="input-field" required /></div>
                    <div><label className="block text-sm text-dark-300 mb-1">License Number</label><input type="text" value={form.licenseNumber} onChange={e => update('licenseNumber', e.target.value)} className="input-field" required /></div>
                    <div><label className="block text-sm text-dark-300 mb-1">Vehicle Number</label><input type="text" value={form.vehicleNumber} onChange={e => update('vehicleNumber', e.target.value)} className="input-field" required /></div>
                    <div>
                        <label className="block text-sm text-dark-300 mb-1">Vehicle Type</label>
                        <select value={form.vehicleType} onChange={e => update('vehicleType', e.target.value)} className="input-field">
                            <option value="SEDAN">Sedan</option><option value="SUV">SUV</option><option value="HATCHBACK">Hatchback</option><option value="AUTO">Auto</option>
                        </select>
                    </div>
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? 'Registering...' : 'Register Driver'}</button>
                <button type="button" onClick={() => setMode('choose')} className="btn-outline w-full">Back</button>
            </form>
        </div>
    );
}
