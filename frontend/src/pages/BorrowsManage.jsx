import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { RotateCcw, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

const BorrowsManage = () => {
  const { token } = useAuth();

  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchBorrows = async () => {
    setLoading(true);
    try {
      let url = 'http://localhost:5000/api/emprunts?';
      if (statusFilter) url += `statut=${statusFilter}`;

      const res = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setBorrows(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBorrows();
  }, [statusFilter, token]);

  const handleReturn = async (empruntId) => {
    if (!window.confirm('Confirmer le retour de ce livre ?')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/emprunts/${empruntId}/retour`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message + (data.retard_jours > 0 ? ` Retard enregistré : ${data.retard_jours} jours.` : ''));
        fetchBorrows();
      } else {
        alert(data.message || 'Erreur lors du retour.');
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
          <h2>Gestion des Emprunts</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Suivez les emprunts en cours, contrôlez les retards et validez les retours.</p>
        </div>
      </div>

      {/* Filter bar */}
      <div className="glass-panel" style={{ padding: '20px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
        <button 
          className={`btn ${statusFilter === '' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setStatusFilter('')}
        >
          Tous les emprunts
        </button>

        <button 
          className={`btn ${statusFilter === 'en_cours' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setStatusFilter('en_cours')}
          style={{ display: 'inline-flex', gap: '6px' }}
        >
          <Clock size={16} />
          En cours
        </button>

        <button 
          className={`btn ${statusFilter === 'retard' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setStatusFilter('retard')}
          style={{ display: 'inline-flex', gap: '6px', color: statusFilter === 'retard' ? '#fff' : '#f87171' }}
        >
          <AlertTriangle size={16} />
          En retard
        </button>

        <button 
          className={`btn ${statusFilter === 'retourne' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setStatusFilter('retourne')}
          style={{ display: 'inline-flex', gap: '6px' }}
        >
          <CheckCircle size={16} />
          Retournés
        </button>
      </div>

      {loading ? (
        <p>Chargement des emprunts...</p>
      ) : (
        <div className="glass-panel table-container" style={{ padding: '24px' }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th>Lecteur</th>
                <th>Livre</th>
                <th>Date d'emprunt</th>
                <th>Date retour prévue</th>
                <th>Date de retour</th>
                <th>Statut</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {borrows.map(borrow => {
                const isOverdue = borrow.statut === 'retard';
                return (
                  <tr key={borrow.id}>
                    <td>
                      <strong>{borrow.user?.prenom} {borrow.user?.nom}</strong>
                      <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{borrow.user?.email}</div>
                    </td>
                    <td><strong>{borrow.livre?.titre}</strong></td>
                    <td>{formatDate(borrow.date_emprunt)}</td>
                    <td style={{ color: isOverdue ? 'var(--danger)' : 'var(--text-primary)' }}>
                      {formatDate(borrow.date_retour_prevue)}
                    </td>
                    <td>{formatDate(borrow.date_retour)}</td>
                    <td>
                      <span className={`book-badge ${
                        borrow.statut === 'retourne' ? 'badge-available' : 
                        borrow.statut === 'retard' ? 'badge-unavailable' : 'alert-info'
                      }`} style={{ position: 'relative', top: 0, right: 0, textTransform: 'capitalize', padding: '4px 8px', border: 'none' }}>
                        {borrow.statut === 'en_cours' ? 'En Cours' : 
                         borrow.statut === 'retard' ? 'En Retard' : 'Retourné'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {borrow.statut !== 'retourne' && (
                        <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '13px' }} onClick={() => handleReturn(borrow.id)}>
                          <RotateCcw size={14} />
                          <span style={{ marginLeft: '6px' }}>Enregistrer Retour</span>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
};

export default BorrowsManage;
