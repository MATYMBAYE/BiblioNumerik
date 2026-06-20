import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Plus, Edit, Trash, X, Save } from 'lucide-react';

const CategoriesManage = () => {
  const { token } = useAuth();
  
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  // Form State
  const [nom, setNom] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState(null);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/categories');
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleOpenAddModal = () => {
    setEditingCategory(null);
    setNom('');
    setDescription('');
    setError(null);
    setModalOpen(true);
  };

  const handleOpenEditModal = (cat) => {
    setEditingCategory(cat);
    setNom(cat.nom || '');
    setDescription(cat.description || '');
    setError(null);
    setModalOpen(true);
  };

  const handleDelete = async (catId) => {
    if (!window.confirm('Voulez-vous vraiment supprimer cette catégorie ?')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/categories/${catId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        alert('Catégorie supprimée avec succès.');
        fetchCategories();
      } else {
        alert(data.message || 'Erreur lors de la suppression.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const url = editingCategory
      ? `http://localhost:5000/api/categories/${editingCategory.id}`
      : 'http://localhost:5000/api/categories';
    
    const method = editingCategory ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ nom, description })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Une erreur est survenue.');
      }

      setModalOpen(false);
      fetchCategories();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <div className="header-bar">
        <div>
          <h2>Gestion des Catégories</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Créez et configurez les catégories thématiques de livres.</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAddModal}>
          <Plus size={16} />
          <span>Créer une catégorie</span>
        </button>
      </div>

      {loading ? (
        <p>Chargement des catégories...</p>
      ) : (
        <div className="glass-panel table-container" style={{ padding: '24px' }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Description</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map(cat => (
                <tr key={cat.id}>
                  <td><strong>{cat.nom}</strong></td>
                  <td style={{ color: 'var(--text-secondary)' }}>{cat.description || '-'}</td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '8px' }}>
                      <button className="btn btn-outline" style={{ padding: '6px 10px' }} onClick={() => handleOpenEditModal(cat)}>
                        <Edit size={14} />
                      </button>
                      <button className="btn btn-danger" style={{ padding: '6px 10px' }} onClick={() => handleDelete(cat.id)}>
                        <Trash size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Category Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="glass-panel modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setModalOpen(false)}>
              <X size={24} />
            </button>

            <h3 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '24px' }}>
              {editingCategory ? 'Modifier la catégorie' : 'Créer une nouvelle catégorie'}
            </h3>

            {error && (
              <div className="alert alert-danger">
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="cat-name">Nom de la catégorie *</label>
                <input 
                  type="text" 
                  id="cat-name" 
                  className="form-input" 
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="cat-desc">Description</label>
                <textarea 
                  id="cat-desc" 
                  className="form-textarea" 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px', borderTop: '1px solid var(--glass-border)', paddingTop: '20px' }}>
                <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary">
                  <Save size={16} />
                  <span>Enregistrer</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default CategoriesManage;
