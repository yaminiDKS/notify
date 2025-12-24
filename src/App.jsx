import { useState, useEffect, useRef } from 'react'
import { MapPin, Bell, Navigation, Trash2 } from 'lucide-react'
import MapComponent from './components/MapComponent'
import ReminderForm from './components/ReminderForm'
import './index.css'

function App() {
  const [reminders, setReminders] = useState([])
  const [location, setLocation] = useState(null)
  const [selectedLocation, setSelectedLocation] = useState(null)
  const [permission, setPermission] = useState(Notification.permission)

  // Load reminders from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('geo-reminders')
    if (saved) {
      setReminders(JSON.parse(saved))
    }
  }, [])

  // Save reminders
  useEffect(() => {
    localStorage.setItem('geo-reminders', JSON.stringify(reminders))
  }, [reminders])

  // Request Notification Permission
  useEffect(() => {
    if (Notification.permission !== 'granted') {
      Notification.requestPermission().then(setPermission)
    }
  }, [])

  // Geolocation Tracking
  useEffect(() => {
    if (!("geolocation" in navigator)) return;

    const id = navigator.geolocation.watchPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      (err) => console.error(err),
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 5000 }
    );

    return () => navigator.geolocation.clearWatch(id);
  }, []);

  // Proximity Check Logic
  useEffect(() => {
    if (!location) return;

    reminders.forEach(reminder => {
      if (reminder.notified) return; // Already notified

      const dist = calculateDistance(location.lat, location.lng, reminder.lat, reminder.lng);
      // Threshold: 100 meters
      if (dist < 0.1) {
        triggerNotification(reminder);
        markAsNotified(reminder.id);
      }
    });
  }, [location, reminders]);

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  const triggerNotification = (reminder) => {
    if (Notification.permission === 'granted') {
      new Notification(reminder.title, { body: reminder.message });
    } else {
      alert(`Reminder: ${reminder.title}\n${reminder.message}`);
    }
  }

  const markAsNotified = (id) => {
    setReminders(prev => prev.map(r => r.id === id ? { ...r, notified: true } : r));
  }

  const addReminder = (data) => {
    const newReminder = {
      id: Date.now(),
      ...data,
      notified: false
    };
    setReminders(prev => [...prev, newReminder]);
    setSelectedLocation(null);
  }

  const deleteReminder = (id) => {
    setReminders(prev => prev.filter(r => r.id !== id));
  }

  return (
    <>
      <header style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{
            background: 'var(--accent)',
            padding: '0.5rem',
            borderRadius: '12px',
            display: 'flex',
            boxShadow: '0 0 15px var(--accent-glow)'
          }}>
            <Navigation color="#000" size={24} />
          </div>
          <div>
            <h1>GeoNotify</h1>
            <p style={{ color: 'var(--text-muted)' }}>Location-based reminders</p>
          </div>
        </div>
        <div className="glass-panel" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: location ? 'var(--success)' : 'var(--danger)',
            boxShadow: location ? '0 0 10px var(--success)' : 'none'
          }} />
          <span style={{ fontSize: '0.875rem' }}>
            {location ? 'Tracking Active' : 'Locating...'}
          </span>
        </div>
      </header>

      <main style={{ flex: 1, display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 2fr', gap: '2rem', height: '0', paddingBottom: '1rem' }}>

        {/* Sidebar */}
        <section className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', overflowY: 'auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2>Reminders</h2>
            <span style={{
              background: 'rgba(255,255,255,0.1)',
              padding: '0.2rem 0.6rem',
              borderRadius: '20px',
              fontSize: '0.8rem'
            }}>{reminders.filter(r => !r.notified).length} Active</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {reminders.length === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: '2rem 0',
                color: 'var(--text-muted)',
                border: '1px dashed var(--glass-border)',
                borderRadius: '12px'
              }}>
                <Bell size={32} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                <p>No active reminders.</p>
                <p style={{ fontSize: '0.8rem' }}>Click on the map to add one.</p>
              </div>
            ) : (
              reminders.map(reminder => (
                <div key={reminder.id} style={{
                  background: 'rgba(255,255,255,0.03)',
                  padding: '1rem',
                  borderRadius: '12px',
                  borderLeft: `4px solid ${reminder.notified ? 'var(--text-muted)' : 'var(--accent)'}`,
                  opacity: reminder.notified ? 0.6 : 1
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <h4 style={{ textDecoration: reminder.notified ? 'line-through' : 'none' }}>{reminder.title}</h4>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{reminder.message}</p>
                    </div>
                    <button onClick={() => deleteReminder(reminder.id)} style={{ background: 'transparent', color: 'var(--danger)', padding: '0.2rem' }}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Map Area */}
        <section className="glass-panel" style={{ padding: 0, overflow: 'hidden', position: 'relative' }}>
          <MapComponent
            center={location ? [location.lat, location.lng] : null}
            reminders={reminders}
            onMapClick={setSelectedLocation}
          />

          {selectedLocation && (
            <ReminderForm
              coords={selectedLocation}
              onSave={addReminder}
              onCancel={() => setSelectedLocation(null)}
            />
          )}

          {!location && (
            <div style={{
              position: 'absolute',
              top: 0, left: 0, right: 0, bottom: 0,
              background: 'rgba(0,0,0,0.6)',
              zIndex: 2000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
              gap: '1rem'
            }}>
              <MapPin size={48} className="animate-bounce" color="var(--accent)" />
              <p>Waiting for location...</p>
            </div>
          )}
        </section>
      </main>
    </>
  )
}

export default App
