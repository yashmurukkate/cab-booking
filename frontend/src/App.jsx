import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import RidesPage from './pages/RidesPage';
import BillingPage from './pages/BillingPage';
import NotificationsPage from './pages/NotificationsPage';
import DriverDashboard from './pages/DriverDashboard';
import DriverRidesPage from './pages/DriverRidesPage';
import DriverEarningsPage from './pages/DriverEarningsPage';
import BookRidePage from './pages/BookRidePage';

// Error boundary to catch and display crashes instead of blank screen
class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }
    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }
    componentDidCatch(error, errorInfo) {
        this.setState({ errorInfo });
        console.error('ErrorBoundary caught:', error, errorInfo);
    }
    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen flex items-center justify-center p-8">
                    <div className="glass-card p-8 max-w-lg w-full text-center">
                        <h2 className="text-xl font-bold text-red-400 mb-4">Something went wrong</h2>
                        <p className="text-dark-300 mb-4 text-sm">{this.state.error?.message || 'Unknown error'}</p>
                        <pre className="text-xs text-dark-500 bg-dark-900 p-3 rounded-lg overflow-auto max-h-40 text-left mb-4">
                            {this.state.error?.stack}
                        </pre>
                        <button onClick={() => { this.setState({ hasError: false }); window.location.href = '/'; }} className="btn-primary">
                            Go Home
                        </button>
                    </div>
                </div>
            );
        }
        return this.props.children;
    }
}

function ProtectedRoute({ children }) {
    const { isAuthenticated, loading } = useAuth();
    if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div></div>;
    return isAuthenticated ? children : <Navigate to="/login" />;
}

function AppRoutes() {
    const { user, isAuthenticated } = useAuth();
    const isDriver = user?.role === 'ROLE_DRIVER';

    return (
        <>
            {isAuthenticated && <Navbar />}
            <div className={isAuthenticated ? 'pt-16' : ''}>
                <ErrorBoundary>
                    <Routes>
                        {/* Public */}
                        <Route path="/login" element={isAuthenticated ? <Navigate to="/" /> : <LoginPage />} />
                        <Route path="/register" element={isAuthenticated ? <Navigate to="/" /> : <RegisterPage />} />

                        {/* Protected — Role-based Dashboard */}
                        <Route path="/" element={
                            <ProtectedRoute>
                                {isDriver ? <DriverDashboard /> : <DashboardPage />}
                            </ProtectedRoute>
                        } />

                        {/* Customer-only routes */}
                        <Route path="/book" element={
                            <ProtectedRoute>
                                {isDriver ? <Navigate to="/" /> : <BookRidePage />}
                            </ProtectedRoute>
                        } />
                        <Route path="/rides" element={
                            <ProtectedRoute>
                                {isDriver ? <Navigate to="/driver/rides" /> : <RidesPage />}
                            </ProtectedRoute>
                        } />
                        <Route path="/billing" element={
                            <ProtectedRoute>
                                {isDriver ? <Navigate to="/driver/earnings" /> : <BillingPage />}
                            </ProtectedRoute>
                        } />

                        {/* Driver-only routes */}
                        <Route path="/driver/rides" element={
                            <ProtectedRoute>
                                {!isDriver ? <Navigate to="/rides" /> : <DriverRidesPage />}
                            </ProtectedRoute>
                        } />
                        <Route path="/driver/earnings" element={
                            <ProtectedRoute>
                                {!isDriver ? <Navigate to="/billing" /> : <DriverEarningsPage />}
                            </ProtectedRoute>
                        } />

                        {/* Shared */}
                        <Route path="/notifications" element={
                            <ProtectedRoute><NotificationsPage /></ProtectedRoute>
                        } />

                        {/* Fallback */}
                        <Route path="*" element={<Navigate to="/" />} />
                    </Routes>
                </ErrorBoundary>
            </div>
        </>
    );
}

export default function App() {
    return (
        <Router>
            <AuthProvider>
                <div className="min-h-screen bg-dark-950 text-white">
                    <AppRoutes />
                    <Toaster
                        position="top-right"
                        toastOptions={{
                            style: {
                                background: 'rgba(15, 17, 25, 0.9)',
                                color: '#e2e8f0',
                                border: '1px solid rgba(99, 102, 241, 0.2)',
                                backdropFilter: 'blur(12px)',
                            },
                        }}
                    />
                </div>
            </AuthProvider>
        </Router>
    );
}
