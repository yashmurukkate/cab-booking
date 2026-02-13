import { useEffect, useRef } from 'react';
import L from 'leaflet';

// Fix default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const greenIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
    iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
});

const redIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
    iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
});

export default function LeafletMapView({ pickupCoords, dropCoords, pickupText, dropText, activeField, onMapClick }) {
    const mapRef = useRef(null);
    const mapInstanceRef = useRef(null);
    const pickupMarkerRef = useRef(null);
    const dropMarkerRef = useRef(null);
    const lineRef = useRef(null);

    // Initialize map once
    useEffect(() => {
        if (mapRef.current && !mapInstanceRef.current) {
            const map = L.map(mapRef.current, {
                center: [12.9716, 77.5946],
                zoom: 12,
                zoomControl: true,
                scrollWheelZoom: true,
            });
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            }).addTo(map);
            mapInstanceRef.current = map;

            // Force a resize after a tick to fix grey tiles
            setTimeout(() => map.invalidateSize(), 100);
        }
        return () => {
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
            }
        };
    }, []);

    // Handle map clicks
    useEffect(() => {
        const map = mapInstanceRef.current;
        if (!map) return;
        const handler = (e) => {
            if (activeField && onMapClick) onMapClick(e.latlng, activeField);
        };
        map.on('click', handler);
        return () => map.off('click', handler);
    }, [activeField, onMapClick]);

    // Update markers and line
    useEffect(() => {
        const map = mapInstanceRef.current;
        if (!map) return;

        // Pickup marker
        if (pickupMarkerRef.current) { map.removeLayer(pickupMarkerRef.current); pickupMarkerRef.current = null; }
        if (pickupCoords) {
            pickupMarkerRef.current = L.marker(pickupCoords, { icon: greenIcon })
                .addTo(map)
                .bindPopup(`<strong>📍 Pickup</strong><br/>${pickupText || ''}`);
        }

        // Drop marker
        if (dropMarkerRef.current) { map.removeLayer(dropMarkerRef.current); dropMarkerRef.current = null; }
        if (dropCoords) {
            dropMarkerRef.current = L.marker(dropCoords, { icon: redIcon })
                .addTo(map)
                .bindPopup(`<strong>🏁 Drop-off</strong><br/>${dropText || ''}`);
        }

        // Line
        if (lineRef.current) { map.removeLayer(lineRef.current); lineRef.current = null; }
        if (pickupCoords && dropCoords) {
            lineRef.current = L.polyline([pickupCoords, dropCoords], {
                color: '#5c7cfa', weight: 3, dashArray: '10 6', opacity: 0.8,
            }).addTo(map);
        }

        // Fit bounds
        if (pickupCoords && dropCoords) {
            map.fitBounds([pickupCoords, dropCoords], { padding: [50, 50] });
        } else if (pickupCoords) {
            map.setView(pickupCoords, 14);
        } else if (dropCoords) {
            map.setView(dropCoords, 14);
        }
    }, [pickupCoords, dropCoords, pickupText, dropText]);

    return (
        <div
            ref={mapRef}
            className="rounded-2xl overflow-hidden border border-dark-700/50 shadow-lg relative"
            style={{ height: 350, width: '100%', background: '#1a1d2d', zIndex: 0 }}
        />
    );
}
