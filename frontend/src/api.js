import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
    baseURL: API_BASE,
    headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// ---- Auth API ----
export const authAPI = {
    register: (data) => api.post('/users/register', data),
    login: (data) => api.post('/users/login', data),
    getProfile: (id) => api.get(`/users/${id}`),
    getAllUsers: () => api.get('/users'),
};

// ---- Driver API ----
export const driverAPI = {
    getAll: () => api.get('/drivers'),
    getById: (id) => api.get(`/drivers/${id}`),
    register: (data) => api.post('/drivers/register', data),
    getAvailable: () => api.get('/drivers/available'),
    toggleAvailability: (id) => api.put(`/drivers/${id}/toggle-availability`),
    updateStatus: (id, status) => api.put(`/drivers/${id}/status?status=${status}`),
    updateLocation: (id, lat, lng) => api.put(`/drivers/${id}/location?latitude=${lat}&longitude=${lng}`),
};

// ---- Ride API ----
export const rideAPI = {
    create: (data) => api.post('/rides', data),
    getById: (id) => api.get(`/rides/${id}`),
    getByUserId: (userId) => api.get(`/rides/user/${userId}`),
    getByDriverId: (driverId) => api.get(`/rides/driver/${driverId}`),
    start: (id) => api.put(`/rides/${id}/start`),
    startWithOtp: (id, otp) => api.put(`/rides/${id}/start-with-otp?otp=${otp}`),
    complete: (id) => api.put(`/rides/${id}/complete`),
    cancel: (id) => api.put(`/rides/${id}/cancel`),
    searchLocation: (query) => api.get(`/rides/geocode/search?query=${encodeURIComponent(query)}`),
    reverseGeocode: (lat, lon) => api.get(`/rides/geocode/reverse?lat=${lat}&lon=${lon}`),
    getAll: () => api.get('/rides'),
};

export const notificationAPI = {
    getAll: (userId) => api.get(`/notifications/user/${userId}`),
    getUnread: (userId) => api.get(`/notifications/user/${userId}/unread`),
    markRead: (id) => api.put(`/notifications/${id}/read`),
};

// ---- Billing API ----
export const billingAPI = {
    getByRideId: (rideId) => api.get(`/billing/ride/${rideId}`),
    getByUserId: (userId) => api.get(`/billing/user/${userId}`),
    getAll: () => api.get('/billing'),
    pay: (billId) => api.put(`/billing/${billId}/pay`),
};



// ---- Routing API ----
export const routingAPI = {
    getByRideId: (rideId) => api.get(`/routing/ride/${rideId}`),
};

export default api;
