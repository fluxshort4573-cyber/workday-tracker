import { useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';
import './Layout.css';

const navItems = [
  { to: '/dashboard', label: 'Ana Sayfa', icon: '🏠' },
  { to: '/workdays', label: 'Çalıştığım Günler', icon: '📅' },
  { to: '/salary', label: 'Maaş Hesaplama', icon: '💰' },
  { to: '/reports', label: 'Raporlar', icon: '📊' },
  { to: '/history', label: 'Geçmiş Takibi', icon: '📋' },
  { to: '/finance', label: 'Birikim & Harcama', icon: '💳' },
  { to: '/certificates', label: 'Sertifika Takibi', icon: '🤿' },
  { to: '/settings', label: 'Ayarlar', icon: '⚙️' }
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="layout">
      <header className="navbar">
        <div className="navbar-brand">
          <Logo size="small" />
          <span className="brand-text">WorkDay Tracker</span>
        </div>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menü">
          {menuOpen ? '✕' : '☰'}
        </button>
        <nav className={`navbar-nav ${menuOpen ? 'open' : ''}`}>
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="navbar-user">
          <span className="user-name">{user?.name}</span>
          <button className="btn btn-outline btn-sm" onClick={handleLogout}>Çıkış</button>
        </div>
      </header>

      <main className="main-content">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
