import { useState, useCallback, useRef } from 'react';
import BarcodeScannerComponent from 'react-qr-barcode-scanner';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

export default function WorkerPortal() {
  const { user, logout } = useAuth();
  const [scanning, setScanning] = useState(true);
  const [status, setStatus] = useState(null); // { type: 'success'|'error', message }
  const [recent, setRecent] = useState([]);
  const lastScannedRef = useRef({ code: null, time: 0 });

  const handleScan = useCallback(
    async (err, result) => {
      if (!result) return;
      const code = typeof result.text === 'string' ? result.text : typeof result.getText === 'function' ? result.getText() : null;
      if (!code) return;
      const now = Date.now();

      // Debounce: ignore the same barcode if scanned again within 4 seconds
      // (the camera fires many times per second while the code is in frame)
      if (lastScannedRef.current.code === code && now - lastScannedRef.current.time < 4000) {
        return;
      }
      lastScannedRef.current = { code, time: now };

      setScanning(false);
      setStatus({ type: 'pending', message: `Checking out "${code}"...` });

      try {
        const { data } = await api.post('/scan', { barcode: code });
        setStatus({
          type: 'success',
          message: `✅ ${data.item.name} checked out. ${data.emailSent ? 'Owner notified.' : 'Owner notification email failed to send, but the checkout was recorded.'}`,
        });
        setRecent((r) => [{ name: data.item.name, time: new Date(), stock: data.item.stock }, ...r].slice(0, 8));
      } catch (e) {
        setStatus({ type: 'error', message: e.response?.data?.message || 'Scan failed. Please try again.' });
      } finally {
        setTimeout(() => setScanning(true), 1500);
      }
    },
    []
  );

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <h2 style={{ margin: 0 }}>Worker Portal</h2>
          <p style={styles.greeting}>Hi {user?.name || 'there'}, ready to scan.</p>
        </div>
        <button className="btn btn-secondary" onClick={logout}>
          Log out
        </button>
      </header>

      <div className="card" style={styles.scannerCard}>
        <p style={styles.instructions}>Point the camera at an item's barcode or QR code to check it out instantly.</p>

        <div style={styles.scannerFrame}>
          {scanning ? (
            <BarcodeScannerComponent
              width="100%"
              height={320}
              onUpdate={handleScan}
            />
          ) : (
            <div style={styles.pausedOverlay}>Processing scan…</div>
          )}
        </div>

        {status && (
          <div
            className={status.type === 'error' ? 'error-banner' : 'success-banner'}
            style={{ marginTop: 16 }}
          >
            {status.message}
          </div>
        )}
      </div>

      {recent.length > 0 && (
        <div className="card" style={{ marginTop: 16 }}>
          <h3 style={styles.recentTitle}>Recently scanned</h3>
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Time</th>
                <th>Stock left</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((r, i) => (
                <tr key={i}>
                  <td>{r.name}</td>
                  <td>{r.time.toLocaleTimeString()}</td>
                  <td>{r.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: { maxWidth: 640, margin: '0 auto', padding: '24px 16px 60px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  greeting: { margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' },
  scannerCard: { textAlign: 'center' },
  instructions: { color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: 0 },
  scannerFrame: {
    borderRadius: 12,
    overflow: 'hidden',
    border: '2px solid var(--border)',
    minHeight: 320,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#000',
  },
  pausedOverlay: { color: '#fff', padding: 40 },
  recentTitle: { marginTop: 0, fontSize: '1rem' },
};
