import { useState, useEffect } from 'react';
import { driverAPI } from '../api';
import { Users, Plus, X, Car, Phone, Mail, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';

export default function DriversPage() {
    const [drivers, setDrivers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ name: '', email: '', phone: '', licenseNumber: '', vehicleNumber: '', vehicleType: 'SEDAN' });

    useEffect(() => { loadDrivers(); }, []);

    const loadDrivers = async () => {
        setLoading(true);
        try {
            const res = await driverAPI.getAll();
            setDrivers(res.data);
        } catch (e) {
            setDrivers([]);
        } finally {
            setLoading(false);
        }
    };

    const update = (key, val) => setForm((p) => ({ ...p, [key]: val }));

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await driverAPI.create(form);
            toast.success('Driver added!');
            setShowForm(false);
            setForm({ name: '', email: '', phone: '', licenseNumber: '', vehicleNumber: '', vehicleType: 'SEDAN' });
            loadDrivers();
        } catch (e) {
            toast.error(e.response?.data?.message || 'Failed to add driver');
        }
    };

    const toggleAvailability = async (id, currentStatus) => {
        const newStatus = currentStatus === 'AVAILABLE' ? 'OFFLINE' : 'AVAILABLE';
        try {
            await driverAPI.updateStatus(id, newStatus);
            toast.success(`Driver set to ${newStatus}`);
            loadDrivers();
        } catch (e) {
            toast.error('Failed to update status');
        }
    };

    const statusColor = (status) => {
        if (status === 'AVAILABLE') return 'badge-success';
        if (status === 'ON_RIDE') return 'badge-warning';
        return 'badge-danger';
    };

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
            <div className="flex items-center justify-between mb-8 animate-fade-in">
                <div>
                    <h1 className="text-3xl font-bold text-white">Drivers</h1>
                    <p className="text-dark-400 mt-1">{drivers.length} registered drivers</p>
                </div>
                <button onClick={() => setShowForm(!showForm)} className={showForm ? 'btn-outline flex items-center gap-2' : 'btn-primary flex items-center gap-2'}>
                    {showForm ? <><X className="w-4 h-4" /> Cancel</> : <><Plus className="w-4 h-4" /> Add Driver</>}
                </button>
            </div>

            {/* Add Driver Form */}
            {showForm && (
                <form onSubmit={handleCreate} className="glass-card p-6 mb-8 animate-slide-up">
                    <h3 className="text-lg font-semibold text-white mb-4">Register New Driver</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-dark-300 mb-1">Name</label>
                            <input type="text" value={form.name} onChange={(e) => update('name', e.target.value)} className="input-field" placeholder="Driver name" required />
                        </div>
                        <div>
                            <label className="block text-sm text-dark-300 mb-1">Email</label>
                            <input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} className="input-field" placeholder="driver@email.com" required />
                        </div>
                        <div>
                            <label className="block text-sm text-dark-300 mb-1">Phone</label>
                            <input type="tel" value={form.phone} onChange={(e) => update('phone', e.target.value)} className="input-field" placeholder="+91 9876543210" required />
                        </div>
                        <div>
                            <label className="block text-sm text-dark-300 mb-1">License Number</label>
                            <input type="text" value={form.licenseNumber} onChange={(e) => update('licenseNumber', e.target.value)} className="input-field" placeholder="DL123456" required />
                        </div>
                        <div>
                            <label className="block text-sm text-dark-300 mb-1">Vehicle Number</label>
                            <input type="text" value={form.vehicleNumber} onChange={(e) => update('vehicleNumber', e.target.value)} className="input-field" placeholder="KA01AB1234" required />
                        </div>
                        <div>
                            <label className="block text-sm text-dark-300 mb-1">Vehicle Type</label>
                            <select value={form.vehicleType} onChange={(e) => update('vehicleType', e.target.value)} className="input-field">
                                <option value="SEDAN">Sedan</option>
                                <option value="SUV">SUV</option>
                                <option value="HATCHBACK">Hatchback</option>
                                <option value="AUTO">Auto</option>
                            </select>
                        </div>
                    </div>
                    <button type="submit" className="btn-primary mt-4">Register Driver</button>
                </form>
            )}

            {/* Driver Grid */}
            {loading ? (
                <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div></div>
            ) : drivers.length === 0 ? (
                <div className="glass-card p-12 text-center animate-fade-in">
                    <Users className="w-16 h-16 text-dark-600 mx-auto mb-4" />
                    <p className="text-xl font-medium text-dark-300 mb-2">No drivers registered</p>
                    <p className="text-dark-500">Add your first driver to get started</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {drivers.map((driver, i) => (
                        <div key={driver.id} className="glass-card-hover p-5 animate-slide-up" style={{ animationDelay: `${i * 50}ms` }}>
                            <div className="flex items-start justify-between mb-3">
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                                    <Car className="w-5 h-5 text-white" />
                                </div>
                                <span className={statusColor(driver.status)}>{driver.status}</span>
                            </div>
                            <h3 className="text-lg font-semibold text-white">{driver.name}</h3>
                            <div className="mt-2 space-y-1 text-sm text-dark-400">
                                <p className="flex items-center gap-2"><Mail className="w-3.5 h-3.5" />{driver.email}</p>
                                <p className="flex items-center gap-2"><Phone className="w-3.5 h-3.5" />{driver.phone}</p>
                                <p className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5" />{driver.vehicleNumber} · {driver.vehicleType}</p>
                            </div>
                            <button
                                onClick={() => toggleAvailability(driver.id, driver.status)}
                                className={`mt-4 w-full py-2 rounded-lg text-sm font-medium transition-all ${driver.status === 'AVAILABLE'
                                        ? 'bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20'
                                        : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20'
                                    }`}
                            >
                                {driver.status === 'AVAILABLE' ? 'Set Offline' : 'Set Available'}
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
