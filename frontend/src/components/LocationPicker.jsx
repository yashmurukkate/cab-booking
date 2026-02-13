import { useState, useEffect, useRef, useCallback } from 'react';
import { MapPin, X, Loader2 } from 'lucide-react';
import LeafletMapView from './LeafletMapView';
import { rideAPI } from '../api';

// Debounce utility
function useDebounce(value, delay) {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
        const timer = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(timer);
    }, [value, delay]);
    return debounced;
}

// Haversine distance
function calcDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function LocationInput({ label, value, onChange, onSelect, suggestions, loading, color, isActive, onFocus }) {
    const [showDropdown, setShowDropdown] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const handleClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setShowDropdown(false); };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    return (
        <div ref={ref} style={{ position: 'relative', zIndex: isActive ? 50 : 10 }}>
            <label className="block text-xs font-medium text-dark-400 mb-1 uppercase tracking-wide">{label}</label>
            <div style={{ position: 'relative' }}>
                <MapPin className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${color}`} />
                <input
                    type="text"
                    value={value}
                    onChange={(e) => { onChange(e.target.value); setShowDropdown(true); }}
                    onFocus={() => { onFocus(); setShowDropdown(true); }}
                    className={`input-field pl-10 pr-10 text-sm ${isActive ? 'ring-2 ring-primary-500/50 border-primary-500/50' : ''}`}
                    placeholder={`Search ${label.toLowerCase()}...`}
                />
                {loading && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500 animate-spin" />}
                {value && !loading && (
                    <button type="button" onClick={() => { onChange(''); onSelect(null); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-500 hover:text-dark-300">
                        <X className="w-4 h-4" />
                    </button>
                )}
            </div>
            {showDropdown && suggestions && suggestions.length > 0 && (
                <div style={{
                    position: 'absolute', left: 0, right: 0, zIndex: 9999, marginTop: 4,
                    background: '#0f1119', border: '1px solid #2d3748', borderRadius: 12,
                    boxShadow: '0 20px 40px rgba(0,0,0,0.5)', maxHeight: 200, overflowY: 'auto',
                }}>
                    {suggestions.map((s, i) => (
                        <button
                            key={i}
                            type="button"
                            onClick={() => { onSelect(s); setShowDropdown(false); }}
                            style={{
                                width: '100%', textAlign: 'left', padding: '10px 16px',
                                fontSize: 13, color: '#c4c9d4', background: 'transparent',
                                border: 'none', borderBottom: i < suggestions.length - 1 ? '1px solid #1a1f2e' : 'none',
                                cursor: 'pointer', display: 'flex', alignItems: 'flex-start', gap: 8,
                            }}
                            onMouseEnter={(e) => { e.target.style.background = 'rgba(99,102,241,0.1)'; e.target.style.color = '#a5b4fc'; }}
                            onMouseLeave={(e) => { e.target.style.background = 'transparent'; e.target.style.color = '#c4c9d4'; }}
                        >
                            <span style={{ flexShrink: 0, marginTop: 2 }}>📍</span>
                            <span style={{ overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                                {s.display_name}
                            </span>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function LocationPicker({ onLocationChange }) {
    const [pickupText, setPickupText] = useState('');
    const [dropText, setDropText] = useState('');
    const [pickupCoords, setPickupCoords] = useState(null);
    const [dropCoords, setDropCoords] = useState(null);
    const [pickupSuggestions, setPickupSuggestions] = useState([]);
    const [dropSuggestions, setDropSuggestions] = useState([]);
    const [pickupLoading, setPickupLoading] = useState(false);
    const [dropLoading, setDropLoading] = useState(false);
    const [activeField, setActiveField] = useState('pickup');

    const debouncedPickup = useDebounce(pickupText, 400);
    const debouncedDrop = useDebounce(dropText, 400);

    const searchLocation = useCallback(async (query, setSuggestions, setLoading) => {
        if (!query || query.length < 3) { setSuggestions([]); return; }
        setLoading(true);
        try {
            const res = await rideAPI.searchLocation(query);
            setSuggestions(res.data);
        } catch (e) {
            console.error('Search error:', e);
            setSuggestions([]);
        }
        finally { setLoading(false); }
    }, []);

    useEffect(() => { searchLocation(debouncedPickup, setPickupSuggestions, setPickupLoading); }, [debouncedPickup, searchLocation]);
    useEffect(() => { searchLocation(debouncedDrop, setDropSuggestions, setDropLoading); }, [debouncedDrop, searchLocation]);

    const emitChange = useCallback((pCoords, dCoords, pText, dText) => {
        if (onLocationChange) {
            const distance = pCoords && dCoords ? Math.round(calcDistance(pCoords[0], pCoords[1], dCoords[0], dCoords[1]) * 10) / 10 : null;
            onLocationChange({ pickup: { text: pText, coords: pCoords }, drop: { text: dText, coords: dCoords }, distance });
        }
    }, [onLocationChange]);

    const reverseGeocode = async (lat, lng) => {
        try {
            const res = await rideAPI.reverseGeocode(lat, lng);
            return res.data;
        } catch { return null; }
    };

    const handleMapClick = async (latlng, field) => {
        const coords = [latlng.lat, latlng.lng];
        const geo = await reverseGeocode(latlng.lat, latlng.lng);
        const name = geo?.display_name || `${latlng.lat.toFixed(4)}, ${latlng.lng.toFixed(4)}`;
        if (field === 'pickup') {
            setPickupCoords(coords); setPickupText(name); setPickupSuggestions([]);
            emitChange(coords, dropCoords, name, dropText);
        } else {
            setDropCoords(coords); setDropText(name); setDropSuggestions([]);
            emitChange(pickupCoords, coords, pickupText, name);
        }
    };

    const handlePickupSelect = (s) => {
        if (!s) { setPickupCoords(null); emitChange(null, dropCoords, '', dropText); return; }
        const coords = [parseFloat(s.lat), parseFloat(s.lon)];
        setPickupCoords(coords); setPickupText(s.display_name); setPickupSuggestions([]);
        emitChange(coords, dropCoords, s.display_name, dropText);
    };

    const handleDropSelect = (s) => {
        if (!s) { setDropCoords(null); emitChange(pickupCoords, null, pickupText, ''); return; }
        const coords = [parseFloat(s.lat), parseFloat(s.lon)];
        setDropCoords(coords); setDropText(s.display_name); setDropSuggestions([]);
        emitChange(pickupCoords, coords, pickupText, s.display_name);
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Location inputs */}
            <div className="glass-card p-4" style={{ overflow: 'visible' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                        <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#34d399', boxShadow: '0 0 6px rgba(52,211,153,0.5)' }} />
                        <div style={{ width: 2, height: 24, background: '#374151' }} />
                        <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#f87171', boxShadow: '0 0 6px rgba(248,113,113,0.5)' }} />
                    </div>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <LocationInput
                            label="Pickup Location"
                            value={pickupText}
                            onChange={setPickupText}
                            onSelect={handlePickupSelect}
                            suggestions={pickupSuggestions}
                            loading={pickupLoading}
                            color="text-emerald-400"
                            isActive={activeField === 'pickup'}
                            onFocus={() => setActiveField('pickup')}
                        />
                        <LocationInput
                            label="Drop-off Location"
                            value={dropText}
                            onChange={setDropText}
                            onSelect={handleDropSelect}
                            suggestions={dropSuggestions}
                            loading={dropLoading}
                            color="text-red-400"
                            isActive={activeField === 'drop'}
                            onFocus={() => setActiveField('drop')}
                        />
                    </div>
                </div>
                <p style={{ textAlign: 'center', fontSize: 12, color: '#6b7280', marginTop: 12 }}>
                    💡 Type to search or click on the map to set {activeField} location
                </p>
            </div>

            {/* Map — pure Leaflet, no react-leaflet */}
            <LeafletMapView
                pickupCoords={pickupCoords}
                dropCoords={dropCoords}
                pickupText={pickupText}
                dropText={dropText}
                activeField={activeField}
                onMapClick={handleMapClick}
            />
        </div>
    );
}
