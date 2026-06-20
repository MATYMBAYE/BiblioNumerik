import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BookOpen, LogIn, LogOut, LayoutDashboard, User, UserCheck } from 'lucide-react';

const PublicHeader = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Helper to determine role string safely from user object
  const getUserRole = () => {
    if (!user || !user.role) return null;
    if (typeof user.role === 'string') return user.role;
    return user.role.nom_role;
  };

  const userRole = getUserRole();

  return (
    <header className="public-header">
      <div style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '22px', fontWeight: 800, background: 'linear-gradient(135deg, #CD7F32, var(--primary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          <BookOpen size={28} style={{ color: 'var(--primary)' }} />
          <span>BiblioNumerik</span>
        </Link>
        
        <nav style={{ display: 'flex', gap: '20px' }}>
          <Link to="/" className="public-footer-link" style={{ fontSize: '15px', fontWeight: 500 }}>
            Catalogue
          </Link>
        </nav>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {user ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'var(--bg-secondary)', padding: '6px 14px', borderRadius: '20px', border: '1px solid var(--glass-border)' }}>
              <div className="user-avatar" style={{ width: '24px', height: '24px', fontSize: '12px' }}>
                {user.prenom ? user.prenom[0].toUpperCase() : 'U'}
              </div>
              <span style={{ fontSize: '13px', fontWeight: 600 }}>
                {user.prenom} {user.nom}
              </span>
              <span style={{ fontSize: '11px', color: 'var(--text-secondary)', background: 'rgba(184, 115, 51, 0.15)', padding: '2px 8px', borderRadius: '10px' }}>
                {userRole}
              </span>
            </div>

            {userRole === 'Lecteur' ? (
              <Link to="/espace-perso" className="btn btn-primary" style={{ display: 'flex', gap: '8px', padding: '8px 16px', fontSize: '13px' }}>
                <User size={16} />
                <span>Mon Espace</span>
              </Link>
            ) : (
              <Link to="/dashboard" className="btn btn-primary" style={{ display: 'flex', gap: '8px', padding: '8px 16px', fontSize: '13px' }}>
                <LayoutDashboard size={16} />
                <span>Dashboard</span>
              </Link>
            )}

            <button className="btn btn-outline" onClick={handleLogout} style={{ display: 'flex', gap: '8px', padding: '8px 16px', fontSize: '13px' }}>
              <LogOut size={16} />
              <span>Se déconnecter</span>
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-outline" style={{ display: 'flex', gap: '8px', padding: '8px 16px', fontSize: '13px' }}>
              <LogIn size={16} />
              <span>Se connecter</span>
            </Link>
            <Link to="/register" className="btn btn-primary" style={{ display: 'flex', gap: '8px', padding: '8px 16px', fontSize: '13px' }}>
              <UserCheck size={16} />
              <span>S'inscrire</span>
            </Link>
          </>
        )}
      </div>
    </header>
  );
};

export default PublicHeader;
