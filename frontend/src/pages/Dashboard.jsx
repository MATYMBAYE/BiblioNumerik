import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Book, 
  BookOpen, 
  CheckCircle2, 
  Users, 
  Clock, 
  AlertTriangle,
  Library
} from 'lucide-react';

const Dashboard = () => {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    if (!token) return;
    try {
      const res = await fetch('http://localhost:5000/api/dashboard', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [token]);

  if (loading) {
    return <p>Chargement des statistiques...</p>;
  }

  if (!stats) {
    return <p>Impossible de charger les statistiques.</p>;
  }

  // Calculate percentages for premium visual indicators
  const availabilityRate = stats.livres_total > 0 
    ? Math.round((stats.livres_disponibles / stats.livres_total) * 100) 
    : 0;

  const borrowRate = stats.livres_total > 0 
    ? Math.round((stats.livres_empruntes / stats.livres_total) * 100) 
    : 0;

  const delayRate = stats.emprunts_en_cours + stats.retards > 0 
    ? Math.round((stats.retards / (stats.emprunts_en_cours + stats.retards)) * 100) 
    : 0;

  return (
    <>
      <div className="header-bar">
        <div>
          <h2>Tableau de Bord</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Statistiques globales et suivi d'activité de BiblioNumerik.</p>
        </div>
      </div>

      {/* Grid of indicators */}
      <div className="dashboard-grid">
        <div className="glass-panel stat-card">
          <div className="stat-info">
            <h3>Livres Totaux</h3>
            <p>{stats.livres_total}</p>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(0, 0, 139, 0.08)', color: 'var(--primary)' }}>
            <Library size={24} />
          </div>
        </div>

        <div className="glass-panel stat-card">
          <div className="stat-info">
            <h3>Livres Disponibles</h3>
            <p>{stats.livres_disponibles}</p>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(16, 185, 129, 0.15)', color: 'var(--success)' }}>
            <CheckCircle2 size={24} />
          </div>
        </div>

        <div className="glass-panel stat-card">
          <div className="stat-info">
            <h3>Total Lecteurs</h3>
            <p>{stats.lecteurs_total}</p>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(13, 148, 136, 0.15)', color: 'var(--secondary)' }}>
            <Users size={24} />
          </div>
        </div>

        <div className="glass-panel stat-card">
          <div className="stat-info">
            <h3>Emprunts Actifs</h3>
            <p>{stats.emprunts_en_cours}</p>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(234, 179, 8, 0.15)', color: 'var(--accent)' }}>
            <Clock size={24} />
          </div>
        </div>

        <div className="glass-panel stat-card" style={{ borderColor: stats.retards > 0 ? 'rgba(239, 68, 68, 0.3)' : 'var(--glass-border)' }}>
          <div className="stat-info">
            <h3>Retards de retour</h3>
            <p style={{ color: stats.retards > 0 ? 'var(--danger)' : 'var(--text-primary)' }}>{stats.retards}</p>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(239, 68, 68, 0.15)', color: 'var(--danger)' }}>
            <AlertTriangle size={24} />
          </div>
        </div>
      </div>

      {/* Visual Analytics Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        
        <div className="glass-panel" style={{ padding: '32px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '24px' }}>Taux de Disponibilité du Catalogue</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '8px', color: 'var(--text-secondary)' }}>
                <span>Disponibles ({stats.livres_disponibles})</span>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{availabilityRate}%</span>
              </div>
              <div style={{ height: '8px', backgroundColor: 'var(--bg-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${availabilityRate}%`, height: '100%', backgroundColor: 'var(--success)' }}></div>
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '8px', color: 'var(--text-secondary)' }}>
                <span>Empruntés ({stats.livres_empruntes})</span>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{borrowRate}%</span>
              </div>
              <div style={{ height: '8px', backgroundColor: 'var(--bg-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${borrowRate}%`, height: '100%', backgroundColor: 'var(--primary)' }}></div>
              </div>
            </div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '32px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '24px' }}>Alerte Retards</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '8px', color: 'var(--text-secondary)' }}>
                <span>Taux de retard sur emprunts</span>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{delayRate}%</span>
              </div>
              <div style={{ height: '8px', backgroundColor: 'var(--bg-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${delayRate}%`, height: '100%', backgroundColor: 'var(--danger)' }}></div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', backgroundColor: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.15)', padding: '16px', borderRadius: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>
              <AlertTriangle size={24} style={{ color: 'var(--danger)', flexShrink: 0 }} />
              <div>
                <strong>Attention:</strong> {stats.retards} emprunt(s) ont dépassé la date limite de 14 jours. Les lecteurs concernés sont suspendus d'emprunt jusqu'au retour effectif du document.
              </div>
            </div>
          </div>
        </div>

      </div>
    </>
  );
};

export default Dashboard;
