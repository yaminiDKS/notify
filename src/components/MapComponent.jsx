import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents, Circle } from 'react-leaflet'
import L from 'leaflet'

// Fix for default marker icons
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

function LocationMarker() {
    const map = useMapEvents({
        click() {
            map.locate()
        },
        locationfound(e) {
            map.flyTo(e.latlng, map.getZoom())
        },
    })

    return null
}

function MapComponent({ center, reminders, onMapClick }) {

    const MapEvents = () => {
        useMapEvents({
            click(e) {
                onMapClick(e.latlng);
            },
        });
        return null;
    };

    function ChangeView({ center, zoom }) {
        const map = useMap();
        useEffect(() => {
            if (center) map.setView(center, zoom);
        }, [center, zoom, map]);
        return null;
    }

    return (
        <MapContainer center={center || [51.505, -0.09]} zoom={13} scrollWheelZoom={true} style={{ height: "100%", width: "100%", background: 'transparent' }}>
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                className="map-tiles"
            />
            <ChangeView center={center} zoom={13} />
            <MapEvents />

            {/* Current Location Marker (if available) */}
            {center && (
                <Circle center={center} radius={500} pathOptions={{ color: 'var(--accent)', fillColor: 'var(--accent)', fillOpacity: 0.2 }} />
            )}

            {reminders.map((reminder) => (
                <Marker key={reminder.id} position={[reminder.lat, reminder.lng]}>
                    <Popup>
                        <strong>{reminder.title}</strong>
                        <br />
                        {reminder.message}
                    </Popup>
                </Marker>
            ))}
        </MapContainer>
    )
}

export default MapComponent
