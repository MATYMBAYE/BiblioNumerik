import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Trash, ShieldAlert, Check } from 'lucide-react';

const UsersManage = () => {
  const { token, user: currentUser } = useAuth();

  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsersAndRoles = async () => {
    setLoading(true);
    try {
      const rolesRes = await fetch('http://localhost:5000/api/users/roles', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (rolesRes.ok) {
        const rolesData = await rolesRes.json();
        setRoles(rolesData);
      }

      const usersRes = await fetch('http://localhost:5000/api/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsers(usersData);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsersAndRoles();
  }, [token]);

  const handleRoleChange = async (userId, roleId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ role_id: roleId })
      });
      const data = await res.json();
      if (res.ok) {
        alert('Rôle mis à jour avec succès.');
        fetchUsersAndRoles();
      } else {
        alert(data.message || 'Erreur lors de la modification.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Voulez-vous vraiment supprimer ce compte utilisateur ? Cette action est irréversible.')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/users/${userId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        alert('Utilisateur supprimé avec succès.');
        fetchUsersAndRoles();
      } else {
        alert(data.message || 'Erreur lors de la suppression.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      <div className="header-bar">
        <div>
          <h2>Gestion des Utilisateurs</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Gérez les utilisateurs enregistrés et attribuez leurs rôles système.</p>
        </div>
      </div>

      {loading ? (
        <p>Chargement des utilisateurs...</p>
      ) : (
        <div className="glass-panel table-container" style={{ padding: '24px' }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th>Utilisateur</th>
                <th>Email</th>
                <th>Rôle Actuel</th>
                <th>Attribuer Rôle</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => {
                const isSelf = u.id === currentUser.id;
                return (
                  <tr key={u.id} style={{ opacity: isSelf ? 0.8 : 1 }}>
                    <td>
                      <strong>{u.prenom} {u.nom}</strong>
                      {isSelf && <span style={{ marginLeft: '8px', fontSize: '11px', color: 'var(--primary)', backgroundColor: 'rgba(0, 0, 139, 0.08)', padding: '2px 6px', borderRadius: '4px' }}>Vous</span>}
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <span style={{ fontWeight: 600, color: u.role?.nom_role === 'Administrateur' ? '#ef4444' : u.role?.nom_role === 'Bibliothécaire' ? '#0d9488' : '#64748b' }}>
                        {u.role?.nom_role}
                      </span>
                    </td>
                    <td>
                      <select 
                        className="form-select" 
                        style={{ padding: '6px 12px', fontSize: '13px', width: '180px' }}
                        value={u.role_id}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        disabled={isSelf}
                      >
                        {roles.map(r => (
                          <option key={r.id} value={r.id}>{r.nom_role}</option>
                        ))}
                      </select>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button 
                        className="btn btn-danger" 
                        style={{ padding: '6px 10px' }} 
                        onClick={() => handleDeleteUser(u.id)}
                        disabled={isSelf}
                      >
                        <Trash size={14} />
                      </button>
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

export default UsersManage;
