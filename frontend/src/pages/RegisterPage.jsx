import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Car, User, Mail, Lock, Phone } from 'lucide-react';
import toast from 'react-hot-toast';

export default function RegisterPage() {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', role: 'CUSTOMER' });
    const [loading, setLoading] = useState(false);

    const update = (key, val) => setForm((p) => ({ ...p, [key]: val }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await register(form);
            toast.success('Account created! Please sign in.');
            navigate('/login');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
            <div className="absolute inset-0">
                <div className="absolute top-1/3 right-1/3 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl animate-pulse-slow"></div>
                <div className="absolute bottom-1/3 left-1/3 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl animate-pulse-slow"></div>
            </div>

            <div className="w-full max-w-md relative animate-fade-in">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 mb-4 shadow-glow">
                        <Car className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-400 to-accent-400 bg-clip-text text-transparent">
                        Create Account
                    </h1>
                    <p className="text-dark-500 mt-1">Join CabRide today</p>
                </div>

                <form onSubmit={handleSubmit} className="glass-card p-8 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-dark-300 mb-1.5">Full Name</label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
                            <input id="register-name" type="text" value={form.name} onChange={(e) => update('name', e.target.value)} className="input-field pl-11" placeholder="John Doe" required />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-dark-300 mb-1.5">Email</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
                            <input id="register-email" type="email" value={form.email} onChange={(e) => update('email', e.target.value)} className="input-field pl-11" placeholder="you@example.com" required />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-dark-300 mb-1.5">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
                            <input id="register-password" type="password" value={form.password} onChange={(e) => update('password', e.target.value)} className="input-field pl-11" placeholder="••••••••" required minLength={6} />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-dark-300 mb-1.5">Phone</label>
                        <div className="relative">
                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
                            <input id="register-phone" type="tel" value={form.phone} onChange={(e) => update('phone', e.target.value)} className="input-field pl-11" placeholder="+91 9876543210" required />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-dark-300 mb-1.5">Role</label>
                        <select id="register-role" value={form.role} onChange={(e) => update('role', e.target.value)} className="input-field">
                            <option value="CUSTOMER">Customer</option>
                            <option value="DRIVER">Driver</option>
                        </select>
                    </div>

                    <button id="register-submit" type="submit" disabled={loading} className="btn-accent w-full">
                        {loading ? (
                            <span className="flex items-center justify-center gap-2">
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                Creating...
                            </span>
                        ) : 'Create Account'}
                    </button>

                    <p className="text-center text-dark-500 text-sm">
                        Already have an account?{' '}
                        <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
                            Sign in
                        </Link>
                    </p>
                </form>
            </div>
        </div>
    );
}
