import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading, token } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#0f172a', color: '#f8fafc' }}>
        <p>Chargement du profil...</p>
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user && user.role) {
    const userRole = user.role.nom_role;
    if (!allowedRoles.includes(userRole)) {
      // Not authorized, redirect to catalog page
      return <Navigate to="/" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
