import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, User, LogOut, LayoutDashboard, CalendarCheck, ChevronDown } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Rooms & Suites', to: '/rooms' },
  { label: 'Facilities', to: '/#facilities' },
  { label: 'Services', to: '/#services' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Offers', to: '/offers' },
  { label: 'Reviews', to: '/reviews' },
  { label: 'Contact', to: '/contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  const handleHashNav = (e, to) => {
    if (to.startsWith('/#')) {
      e.preventDefault();
      const targetId = to.replace('/#', '');
      if (location.pathname !== '/') {
        navigate('/');
        setTimeout(() => {
          document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }
      setMobileOpen(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className={`mhl-navbar ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="container nav-inner">
        <Link to="/" aria-label="MAHALAKSHMI Home">
          <Logo compact={false} size={36} />
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          {navLinks.map((item) =>
            item.to.startsWith('/#') ? (
              <a
                key={item.label}
                href={item.to}
                className="nav-link"
                onClick={(e) => handleHashNav(e, item.to)}
              >
                {item.label}
              </a>
            ) : (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                {item.label}
              </NavLink>
            )
          )}
        </nav>

        <div className="nav-actions">
          {isAuthenticated ? (
            <div className="nav-user-wrap">
              <button
                type="button"
                className="nav-user-btn"
                onClick={() => setMenuOpen((prev) => !prev)}
              >
                <User size={15} />
                <span>{user?.name?.split(' ')[0]}</span>
                <ChevronDown size={14} />
              </button>
              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    className="nav-dropdown"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.18 }}
                  >
                    <Link to="/dashboard" className="nav-dropdown-item">
                      <CalendarCheck size={15} /> My Dashboard
                    </Link>
                    {isAdmin && (
                      <Link to="/admin" className="nav-dropdown-item">
                        <LayoutDashboard size={15} /> Admin Dashboard
                      </Link>
                    )}
                    <button type="button" className="nav-dropdown-item danger" onClick={handleLogout}>
                      <LogOut size={15} /> Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link to="/login" className="nav-auth-link">
              Login / Register
            </Link>
          )}

          <Link to="/booking" className="btn btn-gold btn-sm">
            Book Now
          </Link>

          <button
            type="button"
            className="nav-mobile-toggle"
            aria-label="Toggle Menu"
            onClick={() => setMobileOpen((p) => !p)}
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="mobile-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="container mobile-drawer-inner">
              {navLinks.map((item) =>
                item.to.startsWith('/#') ? (
                  <a
                    key={item.label}
                    href={item.to}
                    className="mobile-link"
                    onClick={(e) => handleHashNav(e, item.to)}
                  >
                    {item.label}
                  </a>
                ) : (
                  <Link key={item.label} to={item.to} className="mobile-link">
                    {item.label}
                  </Link>
                )
              )}
              <div className="gold-divider" />
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard" className="mobile-link">My Dashboard</Link>
                  {isAdmin && <Link to="/admin" className="mobile-link">Admin Dashboard</Link>}
                  <button type="button" className="mobile-link text-left" onClick={handleLogout}>
                    Logout
                  </button>
                </>
              ) : (
                <div style={{ display: 'flex', gap: 12 }}>
                  <Link to="/login" className="btn btn-outline btn-sm" style={{ flex: 1 }}>
                    Login
                  </Link>
                  <Link to="/register" className="btn btn-ghost btn-sm" style={{ flex: 1 }}>
                    Register
                  </Link>
                </div>
              )}
              <Link to="/booking" className="btn btn-gold" style={{ marginTop: 8 }}>
                Book Your Stay
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
