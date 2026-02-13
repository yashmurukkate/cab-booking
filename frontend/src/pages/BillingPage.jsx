import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { billingAPI } from '../api';
import { Receipt, DollarSign, Car, TrendingUp } from 'lucide-react';

export default function BillingPage() {
    const { user } = useAuth();
    const [bills, setBills] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { loadBills(); }, []);

    const loadBills = async () => {
        setLoading(true);
        try {
            const res = await billingAPI.getByUserId(user?.id || 1);
            setBills(res.data);
        } catch (e) {
            setBills([]);
        } finally {
            setLoading(false);
        }
    };

    const totalRevenue = bills.reduce((sum, b) => sum + (b.totalFare || 0), 0);

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
            <div className="mb-8 animate-fade-in">
                <h1 className="text-3xl font-bold text-white">Billing</h1>
                <p className="text-dark-400 mt-1">Your fare history and invoices</p>
            </div>

            {/* Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                <div className="glass-card p-5 animate-slide-up">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                            <DollarSign className="w-5 h-5 text-emerald-400" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-white">₹{totalRevenue.toFixed(0)}</p>
                            <p className="text-sm text-dark-400">Total Spent</p>
                        </div>
                    </div>
                </div>
                <div className="glass-card p-5 animate-slide-up" style={{ animationDelay: '100ms' }}>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center">
                            <Receipt className="w-5 h-5 text-primary-400" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-white">{bills.length}</p>
                            <p className="text-sm text-dark-400">Total Bills</p>
                        </div>
                    </div>
                </div>
                <div className="glass-card p-5 animate-slide-up" style={{ animationDelay: '200ms' }}>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-accent-500/10 flex items-center justify-center">
                            <TrendingUp className="w-5 h-5 text-accent-400" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-white">₹{bills.length > 0 ? (totalRevenue / bills.length).toFixed(0) : '0'}</p>
                            <p className="text-sm text-dark-400">Avg per Ride</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bills list */}
            {loading ? (
                <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div></div>
            ) : bills.length === 0 ? (
                <div className="glass-card p-12 text-center animate-fade-in">
                    <Receipt className="w-16 h-16 text-dark-600 mx-auto mb-4" />
                    <p className="text-xl font-medium text-dark-300 mb-2">No bills yet</p>
                    <p className="text-dark-500">Bills will appear after completed rides</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {bills.map((bill, i) => (
                        <div key={bill.id} className="glass-card-hover p-5 animate-slide-up" style={{ animationDelay: `${i * 50}ms` }}>
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-accent-500/10 flex items-center justify-center">
                                        <Receipt className="w-5 h-5 text-accent-400" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-white">Ride #{bill.rideId}</p>
                                        <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-dark-400">
                                            <span className="flex items-center gap-1"><Car className="w-3.5 h-3.5" />{bill.distance || '—'} km</span>
                                            <span>Base: ₹{bill.baseFare}</span>
                                            <span>Dist: ₹{bill.distanceFare}</span>
                                            <span>Time: ₹{bill.timeFare}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-xl font-bold text-accent-400">₹{bill.totalFare}</p>
                                    <span className="badge-success">{bill.status}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
