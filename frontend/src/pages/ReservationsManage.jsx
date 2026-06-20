import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { CalendarCheck, XCircle, Clock } from 'lucide-react';

const ReservationsManage = () => {
  const { token } = useAuth();

  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('en_attente');

  const fetchReservations = async () => {
    setLoading(true);
    try {
      let url = 'http://localhost:5000/api/reservations?';
      if (statusFilter) url += `statut=${statusFilter}`;

      const res = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setReservations(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, [statusFilter, token]);

  const handleValidate = async (resId) => {
    if (!window.confirm('Voulez-vous valider cette réservation et l\'enregistrer comme emprunt actif ?')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/reservations/${resId}/valider`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message);
        fetchReservations();
      } else {
        alert(data.message || 'Erreur lors de la validation.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancel = async (resId) => {
    if (!window.confirm('Voulez-vous annuler cette réservation ?')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/reservations/${resId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message);
        fetchReservations();
      } else {
        alert(data.message || 'Erreur lors de l\'annulation.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <>
      <div className="header-bar">
        <div>
          <h2>Gestion des Réservations</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Validez les réservations des lecteurs prioritaires ou gérez la file d'attente.</p>
        </div>
      </div>

      {/* Filter tab bar */}
      <div style={{ display: 'flex', gap: '12px' }}>
        <button 
          className={`btn ${statusFilter === 'en_attente' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setStatusFilter('en_attente')}
          style={{ display: 'inline-flex', gap: '6px' }}
        >
          <Clock size={16} />
          <span>En Attente</span>
        </button>

        <button 
          className={`btn ${statusFilter === 'validee' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setStatusFilter('validee')}
          style={{ display: 'inline-flex', gap: '6px' }}
        >
          <CalendarCheck size={16} />
          <span>Validées</span>
        </button>

        <button 
          className={`btn ${statusFilter === 'annulee' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setStatusFilter('annulee')}
          style={{ display: 'inline-flex', gap: '6px' }}
        >
          <XCircle size={16} />
          <span>Annulées</span>
        </button>
      </div>

      {loading ? (
        <p>Chargement des réservations...</p>
      ) : reservations.length === 0 ? (
        <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
          <Clock size={48} style={{ marginBottom: '16px', color: 'var(--text-muted)' }} />
          <h3>Aucune réservation dans cette catégorie</h3>
        </div>
      ) : (
        <div className="glass-panel table-container" style={{ padding: '24px' }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th>Lecteur</th>
                <th>Livre réservé</th>
                <th>Date de réservation</th>
                <th>Statut</th>
                {statusFilter === 'en_attente' && <th style={{ textAlign: 'right' }}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {reservations.map(res => (
                <tr key={res.id}>
                  <td>
                    <strong>{res.user?.prenom} {res.user?.nom}</strong>
                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{res.user?.email}</div>
                  </td>
                  <td><strong>{res.livre?.titre}</strong></td>
                  <td>{formatDate(res.date_reservation)}</td>
                  <td>
                    <span className={`book-badge ${
                      res.statut === 'validee' ? 'badge-available' : 
                      res.statut === 'annulee' ? 'badge-unavailable' : 'alert-info'
                    }`} style={{ position: 'relative', top: 0, right: 0, textTransform: 'capitalize', padding: '4px 8px', border: 'none' }}>
                      {res.statut === 'en_attente' ? 'En Attente' : 
                       res.statut === 'validee' ? 'Validée' : 'Annulée'}
                    </span>
                  </td>
                  {statusFilter === 'en_attente' && (
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                        <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '13px' }} onClick={() => handleValidate(res.id)}>
                          <CalendarCheck size={14} />
                          <span style={{ marginLeft: '6px' }}>Valider</span>
                        </button>
                        <button className="btn btn-danger" style={{ padding: '6px 12px', fontSize: '13px' }} onClick={() => handleCancel(res.id)}>
                          <XCircle size={14} />
                          <span style={{ marginLeft: '6px' }}>Annuler</span>
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
};

export default ReservationsManage;
