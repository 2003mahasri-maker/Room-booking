import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BedDouble,
  CalendarCheck,
  Users,
  Sparkles,
  Tag,
  Image as ImageIcon,
  Star,
  MessageSquare,
  Settings,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import Logo from '../../components/Logo';
import { useAuth } from '../../context/AuthContext';

const menu = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/rooms', label: 'Rooms', icon: BedDouble },
  { to: '/admin/bookings', label: 'Bookings', icon: CalendarCheck },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/services', label: 'Services', icon: Sparkles },
  { to: '/admin/packages', label: 'Packages', icon: Tag },
  { to: '/admin/gallery', label: 'Gallery', icon: ImageIcon },
  { to: '/admin/reviews', label: 'Reviews', icon: Star },
  { to: '/admin/enquiries', label: 'Enquiries', icon: MessageSquare },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div style={{ padding: '6px 4px 20px', borderBottom: '1px solid var(--border-gold)' }}>
          <Link to="/admin">
            <Logo compact size={32} />
          </Link>
          <div style={{ fontSize: '0.68rem', color: 'var(--sand-muted)', letterSpacing: '0.18em', textTransform: 'uppercase', marginTop: 8 }}>
            Admin Control Suite
          </div>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 18, flex: 1 }}>
          {menu.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={16} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Link to="/" className="admin-nav-link">
            <ExternalLink size={15} /> View Website
          </Link>
          <button type="button" onClick={handleLogout} className="admin-nav-link danger">
            <LogOut size={15} /> Logout
          </button>
          <small style={{ color: 'var(--sand-muted)', fontSize: '0.72rem', padding: '4px 10px' }}>
            {user?.email}
          </small>
        </div>
      </aside>

      <main className="admin-main">
        <Outlet />
      </main>

      <style>{`
        .admin-shell {
          display: grid;
          grid-template-columns: 256px 1fr;
          min-height: 100vh;
          background: #0b0907;
        }
        .admin-sidebar {
          background: linear-gradient(180deg, #17120e 0%, #0d0a08 100%);
          border-right: 1px solid var(--border-gold);
          padding: 20px 14px;
          display: flex;
          flex-direction: column;
          position: sticky;
          top: 0;
          height: 100vh;
          overflow-y: auto;
        }
        .admin-nav-link {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 13px;
          border-radius: 10px;
          font-size: 0.86rem;
          color: var(--ivory-soft);
          transition: all 0.2s;
          text-align: left;
        }
        .admin-nav-link:hover {
          background: rgba(212, 175, 55, 0.1);
          color: var(--gold-light);
        }
        .admin-nav-link.active {
          background: var(--gold-gradient);
          color: #140f08;
          font-weight: 600;
        }
        .admin-nav-link.danger:hover {
          background: rgba(248, 113, 113, 0.15);
          color: #fca5a5;
        }
        .admin-main {
          padding: 28px 32px;
          overflow-x: hidden;
        }
        .admin-header {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          align-items: center;
          gap: 14px;
          margin-bottom: 24px;
        }
        .admin-header h1 {
          font-family: var(--font-display);
          font-size: 1.7rem;
          color: var(--warm-ivory);
        }
        @media (max-width: 920px) {
          .admin-shell { grid-template-columns: 1fr; }
          .admin-sidebar { position: relative; height: auto; border-right: none; border-bottom: 1px solid var(--border-gold); }
          .admin-main { padding: 20px 16px; }
        }
      `}</style>
    </div>
  );
}
