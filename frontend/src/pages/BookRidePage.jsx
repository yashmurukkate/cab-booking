import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { rideAPI, driverAPI } from '../api';
import { Car, MapPin, DollarSign, Shield, ArrowRight, AlertCircle, User, Key } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import LocationPicker from '../components/LocationPicker';

export default function BookRidePage() {
    const { user } = useAuth();
    const [location, setLocation] = useState(null);
    const [booking, setBooking] = useState(false);
    const [bookedRide, setBookedRide] = useState(null);
    const [activeRide, setActiveRide] = useState(null);
    const [checkingActive, setCheckingActive] = useState(true);

    const userId = user?.userId || user?.id;

    // Check for existing active rides
    useEffect(() => {
        const checkActiveRides = async () => {
            try {
                if (!userId) return;
                const res = await rideAPI.getByUserId(userId);
                const active = res.data.find(r =>
                    ['REQUESTED', 'DRIVER_ASSIGNED', 'IN_PROGRESS'].includes(r.status)
                );
                if (active) setActiveRide(active);
            } catch (e) {
                console.error('Failed to check active rides:', e);
            } finally {
                setCheckingActive(false);
            }
        };
        checkActiveRides();
    }, [userId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!location?.pickup?.text || !location?.drop?.text) {
            toast.error('Select both pickup and drop locations');
            return;
        }
        setBooking(true);
        try {
            const res = await rideAPI.create({
                userId,
                pickupLocation: location.pickup.text,
                dropLocation: location.drop.text,
                distance: location.distance || 5,
            });
            setBookedRide(res.data);
            toast.success('🎉 Ride booked successfully!');
        } catch (e) {
            const msg = e.response?.data?.message || e.response?.data || 'Failed to book ride';
            toast.error(typeof msg === 'string' ? msg : 'Failed to book ride');
        }
        setBooking(false);
    };

    if (checkingActive) {
        return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div></div>;
    }

    // If user already has an active ride, show it
    if (activeRide) {
        return (
            <div className="max-w-lg mx-auto px-4 py-12 animate-fade-in">
                <div className="glass-card p-6 border-l-4 border-l-amber-500">
                    <div className="flex items-center gap-3 mb-4">
                        <AlertCircle className="w-6 h-6 text-amber-400" />
                        <h2 className="text-xl font-bold text-white">Active Ride in Progress</h2>
                    </div>
                    <div className="space-y-3 text-sm">
                        <div className="flex justify-between"><span className="text-dark-400">From</span><span className="text-white">{activeRide.pickupLocation}</span></div>
                        <div className="flex justify-between"><span className="text-dark-400">To</span><span className="text-white">{activeRide.dropLocation}</span></div>
                        <div className="flex justify-between"><span className="text-dark-400">Status</span>
                            <span className={activeRide.status === 'IN_PROGRESS' ? 'text-emerald-400' : 'text-amber-400'}>{activeRide.status.replace('_', ' ')}</span>
                        </div>
                        {activeRide.fare && <div className="flex justify-between"><span className="text-dark-400">Fare</span><span className="text-accent-400 font-semibold">₹{activeRide.fare}</span></div>}
                        {activeRide.driverName && <div className="flex justify-between"><span className="text-dark-400">Driver</span><span className="text-white">{activeRide.driverName}</span></div>}
                        {activeRide.otp && (
                            <div className="flex justify-between items-center pt-3 border-t border-dark-700">
                                <span className="text-dark-400 flex items-center gap-1"><Key className="w-3.5 h-3.5" /> Ride OTP</span>
                                <span className="text-2xl font-bold tracking-widest text-primary-400 font-mono">{activeRide.otp}</span>
                            </div>
                        )}
                    </div>
                    <Link to="/rides" className="btn-primary w-full mt-5 flex items-center justify-center gap-2 text-sm">
                        View All Rides <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            </div>
        );
    }

    // Show booking confirmation with OTP
    if (bookedRide) {
        return (
            <div className="max-w-lg mx-auto px-4 py-12 animate-fade-in">
                <div className="glass-card p-8 text-center">
                    <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-4">
                        <Car className="w-8 h-8 text-emerald-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-1">Ride Booked! 🎉</h2>
                    <p className="text-dark-400 mb-6">Your ride has been confirmed</p>

                    {/* Ride details */}
                    <div className="text-left space-y-3 mb-6">
                        <div className="flex justify-between text-sm"><span className="text-dark-400">From</span><span className="text-white text-right max-w-[60%] truncate">{bookedRide.pickupLocation}</span></div>
                        <div className="flex justify-between text-sm"><span className="text-dark-400">To</span><span className="text-white text-right max-w-[60%] truncate">{bookedRide.dropLocation}</span></div>
                        <div className="flex justify-between text-sm"><span className="text-dark-400">Distance</span><span className="text-white">{bookedRide.distance} km</span></div>
                        <div className="flex justify-between text-sm"><span className="text-dark-400">Fare</span><span className="text-accent-400 font-bold text-lg">₹{bookedRide.fare}</span></div>
                        {bookedRide.driverName && (
                            <div className="flex justify-between text-sm pt-2 border-t border-dark-700">
                                <span className="text-dark-400 flex items-center gap-1"><User className="w-3.5 h-3.5" /> Driver</span>
                                <span className="text-white">{bookedRide.driverName}</span>
                            </div>
                        )}
                    </div>

                    {/* OTP Display */}
                    {bookedRide.otp && (
                        <div className="bg-dark-900/80 border-2 border-primary-500/30 rounded-2xl p-6 mb-6">
                            <div className="flex items-center justify-center gap-2 mb-2">
                                <Shield className="w-5 h-5 text-primary-400" />
                                <span className="text-sm font-medium text-primary-400 uppercase tracking-wide">Your Ride OTP</span>
                            </div>
                            <p className="text-4xl font-bold tracking-[0.5em] text-white font-mono text-center">
                                {bookedRide.otp}
                            </p>
                            <p className="text-xs text-dark-500 mt-2">Share this code with your driver to start the ride</p>
                        </div>
                    )}

                    <div className="flex gap-3">
                        <Link to="/rides" className="btn-primary flex-1 flex items-center justify-center gap-2">
                            View My Rides <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    // Booking form
    const estimatedFare = location?.distance ? Math.round((50 + location.distance * 12 + 15) * 100) / 100 : null;

    return (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
            <div className="mb-6 animate-fade-in">
                <h1 className="text-3xl font-bold text-white">Book a Ride</h1>
                <p className="text-dark-400 mt-1">Select pickup and drop-off locations</p>
            </div>

            <form onSubmit={handleSubmit}>
                <div className="animate-slide-up">
                    <LocationPicker onLocationChange={setLocation} />
                </div>

                {/* Fare estimate */}
                {estimatedFare && (
                    <div className="glass-card p-4 mt-4 flex items-center justify-between animate-fade-in">
                        <div className="flex items-center gap-3">
                            <DollarSign className="w-5 h-5 text-accent-400" />
                            <div>
                                <p className="text-sm text-dark-400">Estimated Fare</p>
                                <p className="text-xl font-bold text-white">₹{estimatedFare}</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-dark-400">Distance</p>
                            <p className="text-lg font-semibold text-primary-400">{location.distance} km</p>
                        </div>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={booking || !location?.pickup?.text || !location?.drop?.text}
                    className="btn-primary w-full mt-6 flex items-center justify-center gap-2 text-lg py-4"
                >
                    {booking ? (
                        <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Booking...</>
                    ) : (
                        <>Book Ride <ArrowRight className="w-5 h-5" /></>
                    )}
                </button>
            </form>
        </div>
    );
}
