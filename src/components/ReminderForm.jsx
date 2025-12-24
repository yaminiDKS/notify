import { useState, useEffect } from 'react'

function ReminderForm({ coords, onSave, onCancel }) {
    const [title, setTitle] = useState('')
    const [message, setMessage] = useState('')

    if (!coords) return null;

    const handleSubmit = (e) => {
        e.preventDefault()
        onSave({ title, message, lat: coords.lat, lng: coords.lng })
    }

    return (
        <div className="glass-panel" style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 1000,
            width: '300px',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem'
        }}>
            <h3>New Reminder</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Lat: {coords.lat.toFixed(4)}, Lng: {coords.lng.toFixed(4)}
            </p>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <input
                    type="text"
                    placeholder="Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    style={{
                        padding: '0.5rem',
                        borderRadius: '8px',
                        border: '1px solid var(--glass-border)',
                        background: 'rgba(255,255,255,0.05)',
                        color: 'var(--text-main)'
                    }}
                />
                <textarea
                    placeholder="Message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    style={{
                        padding: '0.5rem',
                        borderRadius: '8px',
                        border: '1px solid var(--glass-border)',
                        background: 'rgba(255,255,255,0.05)',
                        color: 'var(--text-main)',
                        minHeight: '80px',
                        resize: 'vertical'
                    }}
                />

                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                    <button type="submit" className="btn-primary" style={{ flex: 1 }}>Save</button>
                    <button type="button" onClick={onCancel} style={{
                        flex: 1,
                        background: 'transparent',
                        border: '1px solid var(--glass-border)',
                        color: 'var(--text-muted)',
                        borderRadius: '12px'
                    }}>Cancel</button>
                </div>
            </form>
        </div>
    )
}

export default ReminderForm
