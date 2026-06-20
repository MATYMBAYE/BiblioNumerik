import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  BookOpen, 
  LayoutDashboard, 
  BookMarked, 
  Layers, 
  Users, 
  ClipboardList, 
  Calendar,
  LogOut, 
  User as UserIcon,
  Bell
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userRole = user?.role?.nom_role || 'Visiteur';

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <BookOpen size={28} />
        <span>BiblioNumerik</span>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <ul className="sidebar-menu">
          {/* General routes */}
          <li>
            <NavLink to="/" className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`} end>
              <BookOpen size={20} />
              <span>Catalogue</span>
            </NavLink>
          </li>

          {/* Reader routes */}
          {userRole === 'Lecteur' && (
            <>
              <li>
                <NavLink to="/espace-perso" className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}>
                  <UserIcon size={20} />
                  <span>Mon Espace</span>
                </NavLink>
              </li>
            </>
          )}

          {/* Librarian & Admin routes */}
          {(userRole === 'Bibliothécaire' || userRole === 'Administrateur') && (
            <>
              <li>
                <NavLink to="/dashboard" className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}>
                  <LayoutDashboard size={20} />
                  <span>Dashboard</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/gestion-livres" className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}>
                  <BookMarked size={20} />
                  <span>Gestion Livres</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/gestion-emprunts" className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}>
                  <ClipboardList size={20} />
                  <span>Gestion Emprunts</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/gestion-reservations" className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}>
                  <Calendar size={20} />
                  <span>Gestion Résas</span>
                </NavLink>
              </li>
            </>
          )}

          {/* Admin specific routes */}
          {userRole === 'Administrateur' && (
            <>
              <li>
                <NavLink to="/gestion-categories" className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}>
                  <Layers size={20} />
                  <span>Catégories</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/gestion-utilisateurs" className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}>
                  <Users size={20} />
                  <span>Utilisateurs</span>
                </NavLink>
              </li>
            </>
          )}
        </ul>

        {user ? (
          <div className="sidebar-footer">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px' }}>
              <div className="user-avatar">
                {user.prenom ? user.prenom[0].toUpperCase() : 'U'}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <span style={{ fontWeight: 600, fontSize: '13px', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                  {user.prenom} {user.nom}
                </span>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                  {userRole}
                </span>
              </div>
            </div>
            <button className="btn btn-outline" onClick={handleLogout} style={{ justifyContent: 'flex-start', padding: '8px 12px', width: '100%' }}>
              <LogOut size={16} />
              <span>Se déconnecter</span>
            </button>
          </div>
        ) : (
          <div className="sidebar-footer">
            <NavLink to="/login" className="btn btn-primary" style={{ display: 'flex', width: '100%', gap: '8px', padding: '10px 14px', textDecoration: 'none' }}>
              <LogOut size={16} style={{ transform: 'rotate(180deg)' }} />
              <span>Se connecter</span>
            </NavLink>
          </div>
        )}
      </nav>
    </aside>
  );
};

export default Sidebar;
