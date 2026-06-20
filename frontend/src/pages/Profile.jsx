import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Download, 
  Calendar, 
  History, 
  Bell, 
  User as UserIcon,
  RotateCcw,
  Check,
  AlertTriangle,
  AlertCircle
} from 'lucide-react';

const Profile = () => {
  const { user, token, setUser } = useAuth();

  const [activeBorrows, setActiveBorrows] = useState([]);
  const [history, setHistory] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [activeTab, setActiveTab] = useState('borrows');

  // Profile Form state
  const [nom, setNom] = useState(user?.nom || '');
  const [prenom, setPrenom] = useState(user?.prenom || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [formMsg, setFormMsg] = useState(null);
  const [formErr, setFormErr] = useState(null);

  const fetchProfileData = async () => {
    if (!token) return;
    try {
      // 1. Fetch active borrows
      const borrowsRes = await fetch('http://localhost:5000/api/emprunts', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (borrowsRes.ok) {
        const borrowsData = await borrowsRes.json();
        setActiveBorrows(borrowsData.filter(b => b.statut === 'en_cours' || b.statut === 'retard'));
      }

      // 2. Fetch history
      const histRes = await fetch('http://localhost:5000/api/historique', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (histRes.ok) {
        const histData = await histRes.json();
        setHistory(histData);
      }

      // 3. Fetch notifications
      const notifRes = await fetch('http://localhost:5000/api/notifications', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (notifRes.ok) {
        const notifData = await notifRes.json();
        setNotifications(notifData);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, [token]);

  const handleReturnBook = async (empruntId) => {
    if (!window.confirm('Voulez-vous retourner ce livre numérique ?')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/emprunts/${empruntId}/retour`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message + (data.retard_jours > 0 ? ` Vous aviez ${data.retard_jours} jours de retard.` : ''));
        fetchProfileData();
      } else {
        alert(data.message || 'Erreur lors du retour.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAsRead = async (notifId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/notifications/${notifId}/lu`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchProfileData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setFormMsg(null);
    setFormErr(null);

    try {
      const res = await fetch('http://localhost:5000/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ nom, prenom, email, password })
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Erreur lors de la mise à jour.');
      }

      setFormMsg('Profil mis à jour avec succès !');
      setUser(data.user);
      setPassword('');
    } catch (err) {
      setFormErr(err.message);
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
          <h2>Mon Espace Lecteur</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Gérez vos emprunts, consultez vos alertes et modifiez votre profil.</p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '12px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '2px' }}>
        <button 
          className={`btn ${activeTab === 'borrows' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('borrows')}
        >
          <Calendar size={16} />
          <span>Emprunts en cours ({activeBorrows.length})</span>
        </button>

        <button 
          className={`btn ${activeTab === 'notifications' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('notifications')}
        >
          <Bell size={16} />
          <span>Notifications ({notifications.filter(n => !n.lu).length})</span>
        </button>

        <button 
          className={`btn ${activeTab === 'history' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('history')}
        >
          <History size={16} />
          <span>Historique de lecture</span>
        </button>

        <button 
          className={`btn ${activeTab === 'profile' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('profile')}
        >
          <UserIcon size={16} />
          <span>Modifier mon Profil</span>
        </button>
      </div>

      {/* Tab Contents */}
      <div style={{ marginTop: '16px' }}>
        
        {/* Tab 1: Active Borrows */}
        {activeTab === 'borrows' && (
          activeBorrows.length === 0 ? (
            <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
              <Calendar size={48} style={{ marginBottom: '16px', color: 'var(--text-muted)' }} />
              <h3>Aucun emprunt actif</h3>
              <p>Parcourez le catalogue pour emprunter des livres numériques.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {activeBorrows.map(borrow => {
                const book = borrow.livre;
                const isOverdue = borrow.statut === 'retard';
                return (
                  <div key={borrow.id} className="glass-panel" style={{ padding: '24px', display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <div style={{ width: '80px', height: '110px', borderRadius: '4px', overflow: 'hidden', backgroundColor: 'var(--bg-secondary)', flexShrink: 0 }}>
                      {book?.couverture ? (
                        <img src={`http://localhost:5000/uploads/${book.couverture}`} alt={book.titre} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}><Calendar size={24} /></div>
                      )}
                    </div>

                    <div style={{ flexGrow: 1, minWidth: '200px' }}>
                      <h4 style={{ fontSize: '18px', fontWeight: 700 }}>{book?.titre}</h4>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Par {book?.auteur}</p>
                      
                      <div style={{ display: 'flex', gap: '20px', marginTop: '12px', fontSize: '13px', flexWrap: 'wrap' }}>
                        <span>Emprunté le: <strong>{formatDate(borrow.date_emprunt)}</strong></span>
                        <span style={{ color: isOverdue ? 'var(--danger)' : 'var(--text-primary)' }}>
                          Retour prévu le: <strong>{formatDate(borrow.date_retour_prevue)}</strong>
                          {isOverdue && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', marginLeft: '8px', color: 'var(--danger)', fontWeight: 600 }}>
                              <AlertTriangle size={14} /> En retard !
                            </span>
                          )}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '12px', flexShrink: 0 }}>
                      {book?.fichier_pdf && (
                        <a 
                          href={`http://localhost:5000/uploads/${book.fichier_pdf}`} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="btn btn-primary"
                          style={{ textDecoration: 'none' }}
                        >
                          <Download size={16} />
                          Télécharger
                        </a>
                      )}
                      <button className="btn btn-outline" onClick={() => handleReturnBook(borrow.id)}>
                        <RotateCcw size={16} />
                        Retourner
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        )}

        {/* Tab 2: Notifications */}
        {activeTab === 'notifications' && (
          notifications.length === 0 ? (
            <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
              <Bell size={48} style={{ marginBottom: '16px', color: 'var(--text-muted)' }} />
              <h3>Aucune notification</h3>
              <p>Vous n'avez pas de nouvelles alertes.</p>
            </div>
          ) : (
            <div className="glass-panel" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {notifications.map(notif => (
                  <div key={notif.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--glass-border)', paddingBottom: '12px', opacity: notif.lu ? 0.6 : 1 }}>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                      <div style={{ marginTop: '4px', color: notif.lu ? 'var(--text-muted)' : 'var(--primary)' }}>
                        <Bell size={18} />
                      </div>
                      <div>
                        <p style={{ fontSize: '14px', fontWeight: notif.lu ? 400 : 600 }}>{notif.message}</p>
                        <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Recu le {formatDate(notif.createdAt)}</span>
                      </div>
                    </div>
                    {!notif.lu && (
                      <button className="btn btn-outline" style={{ padding: '4px 8px', borderRadius: '4px' }} onClick={() => handleMarkAsRead(notif.id)}>
                        <Check size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )
        )}

        {/* Tab 3: History */}
        {activeTab === 'history' && (
          history.length === 0 ? (
            <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
              <History size={48} style={{ marginBottom: '16px', color: 'var(--text-muted)' }} />
              <h3>Historique vide</h3>
              <p>Vous n'avez pas encore emprunté de livre.</p>
            </div>
          ) : (
            <div className="glass-panel" style={{ padding: '24px' }}>
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Livre</th>
                    <th>Auteur</th>
                    <th>Date de lecture</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map(item => (
                    <tr key={item.id}>
                      <td><strong>{item.livre?.titre}</strong></td>
                      <td>{item.livre?.auteur}</td>
                      <td>{formatDate(item.date_lecture)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}

        {/* Tab 4: Modify Profile */}
        {activeTab === 'profile' && (
          <div className="glass-panel" style={{ padding: '32px', maxWidth: '500px' }}>
            <h3 style={{ marginBottom: '20px' }}>Mettre à jour mes informations</h3>
            
            {formMsg && (
              <div className="alert alert-success">
                <Check size={18} />
                <span>{formMsg}</span>
              </div>
            )}

            {formErr && (
              <div className="alert alert-danger">
                <AlertCircle size={18} />
                <span>{formErr}</span>
              </div>
            )}

            <form onSubmit={handleUpdateProfile}>
              <div className="form-group">
                <label className="form-label" htmlFor="user-prenom">Prénom</label>
                <input 
                  type="text" 
                  id="user-prenom" 
                  className="form-input" 
                  value={prenom}
                  onChange={(e) => setPrenom(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="user-nom">Nom</label>
                <input 
                  type="text" 
                  id="user-nom" 
                  className="form-input" 
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="user-email">Adresse Email</label>
                <input 
                  type="email" 
                  id="user-email" 
                  className="form-input" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="user-password">Nouveau mot de passe (laisser vide pour ne pas modifier)</label>
                <input 
                  type="password" 
                  id="user-password" 
                  className="form-input" 
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ marginTop: '12px' }}>
                Enregistrer les modifications
              </button>
            </form>
          </div>
        )}

      </div>
    </>
  );
};

export default Profile;
