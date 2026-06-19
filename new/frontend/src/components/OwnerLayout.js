import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function OwnerLayout() {
  const { user, logout } = useAuth();

  const linkStyle = ({ isActive }) => ({
    ...styles.link,
    ...(isActive ? styles.linkActive : {}),
  });

  return (
    <div style={styles.wrap}>
      <aside style={styles.sidebar}>
        <div style={styles.brand}>
          <div style={styles.logo}>IT</div>
          <div>
            <div style={styles.storeName}>{user?.storeName || 'My Boutique'}</div>
            <div style={styles.role}>Owner Portal</div>
          </div>
        </div>

        <nav style={styles.nav}>
          <NavLink to="/owner" end style={linkStyle}>
            📊 Dashboard
          </NavLink>
          <NavLink to="/owner/inventory" style={linkStyle}>
            📦 Inventory
          </NavLink>
          <NavLink to="/owner/workers" style={linkStyle}>
            👥 Workers
          </NavLink>
          <NavLink to="/owner/settings" style={linkStyle}>
            ⚙️ Settings
          </NavLink>
        </nav>

        <button className="btn btn-secondary btn-block" onClick={logout}>
          Log out
        </button>
      </aside>

      <main style={styles.content}>
        <Outlet />
      </main>
    </div>
  );
}

const styles = {
  wrap: { display: 'flex', minHeight: '100vh' },
  sidebar: {
    width: 230,
    flexShrink: 0,
    background: 'var(--bg-elevated)',
    borderRight: '1px solid var(--border)',
    padding: 20,
    display: 'flex',
    flexDirection: 'column',
    position: 'sticky',
    top: 0,
    height: '100vh',
  },
  brand: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28 },
  logo: {
    width: 38,
    height: 38,
    borderRadius: 10,
    background: 'var(--accent)',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 800,
    fontSize: 14,
    flexShrink: 0,
  },
  storeName: { fontWeight: 700, fontSize: '0.92rem', lineHeight: 1.2 },
  role: { fontSize: '0.74rem', color: 'var(--text-muted)' },
  nav: { display: 'flex', flexDirection: 'column', gap: 4, flex: 1 },
  link: {
    padding: '10px 12px',
    borderRadius: 10,
    color: 'var(--text-muted)',
    fontWeight: 600,
    fontSize: '0.9rem',
  },
  linkActive: { background: 'var(--bg-soft)', color: 'var(--accent-dark)' },
  content: { flex: 1, padding: '28px 32px', maxWidth: 1100 },
};
