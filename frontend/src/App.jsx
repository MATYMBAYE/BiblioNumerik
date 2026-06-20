import React from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';

// Pages
import Catalog from './pages/Catalog';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Dashboard from './pages/Dashboard';
import BooksManage from './pages/BooksManage';
import CategoriesManage from './pages/CategoriesManage';
import UsersManage from './pages/UsersManage';
import BorrowsManage from './pages/BorrowsManage';
import ReservationsManage from './pages/ReservationsManage';

import PublicHeader from './components/PublicHeader';
import PublicFooter from './components/PublicFooter';

// Layout wrapping public pages with Header and Footer
const PublicLayout = () => {
  return (
    <div className="public-container">
      <PublicHeader />
      <main className="public-content">
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  );
};

// Layout wrapping dashboard pages with Sidebar
const MainLayout = () => {
  return (
    <div className="app-container">
      <Sidebar />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Auth pages without sidebar */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Public Storefront Layout */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Catalog />} />
          </Route>

          {/* Dashboard Backoffice Layout */}
          <Route element={<MainLayout />}>
            {/* Reader protected path */}
            <Route 
              path="/espace-perso" 
              element={
                <ProtectedRoute allowedRoles={['Lecteur']}>
                  <Profile />
                </ProtectedRoute>
              } 
            />

            {/* Librarian & Admin paths */}
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute allowedRoles={['Bibliothécaire', 'Administrateur']}>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/gestion-livres" 
              element={
                <ProtectedRoute allowedRoles={['Bibliothécaire', 'Administrateur']}>
                  <BooksManage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/gestion-emprunts" 
              element={
                <ProtectedRoute allowedRoles={['Bibliothécaire', 'Administrateur']}>
                  <BorrowsManage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/gestion-reservations" 
              element={
                <ProtectedRoute allowedRoles={['Bibliothécaire', 'Administrateur']}>
                  <ReservationsManage />
                </ProtectedRoute>
              } 
            />

            {/* Admin only paths */}
            <Route 
              path="/gestion-categories" 
              element={
                <ProtectedRoute allowedRoles={['Administrateur']}>
                  <CategoriesManage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/gestion-utilisateurs" 
              element={
                <ProtectedRoute allowedRoles={['Administrateur']}>
                  <UsersManage />
                </ProtectedRoute>
              } 
            />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
