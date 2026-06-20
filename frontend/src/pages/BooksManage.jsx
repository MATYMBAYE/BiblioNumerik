import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Plus, Edit, Trash, X, Save, Upload, Book } from 'lucide-react';

const BooksManage = () => {
  const { token } = useAuth();
  
  const [livres, setLivres] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLivre, setEditingLivre] = useState(null);

  // Form State
  const [titre, setTitre] = useState('');
  const [auteur, setAuteur] = useState('');
  const [isbn, setIsbn] = useState('');
  const [categorieId, setCategorieId] = useState('');
  const [description, setDescription] = useState('');
  const [auteurBiographie, setAuteurBiographie] = useState('');
  const [disponible, setDisponible] = useState(true);
  const [coverFile, setCoverFile] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);
  const [error, setError] = useState(null);

  const fetchBooksAndCategories = async () => {
    setLoading(true);
    try {
      const catRes = await fetch('http://localhost:5000/api/categories');
      if (catRes.ok) {
        const catData = await catRes.json();
        setCategories(catData);
      }

      const bookRes = await fetch('http://localhost:5000/api/livres');
      if (bookRes.ok) {
        const bookData = await bookRes.json();
        setLivres(bookData);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooksAndCategories();
  }, []);

  const handleOpenAddModal = () => {
    setEditingLivre(null);
    setTitre('');
    setAuteur('');
    setIsbn('');
    setCategorieId('');
    setDescription('');
    setAuteurBiographie('');
    setDisponible(true);
    setCoverFile(null);
    setPdfFile(null);
    setError(null);
    setModalOpen(true);
  };

  const handleOpenEditModal = (livre) => {
    setEditingLivre(livre);
    setTitre(livre.titre || '');
    setAuteur(livre.auteur || '');
    setIsbn(livre.isbn || '');
    setCategorieId(livre.categorie_id || '');
    setDescription(livre.description || '');
    setAuteurBiographie(livre.auteur_biographie || '');
    setDisponible(livre.disponible !== undefined ? livre.disponible : true);
    setCoverFile(null);
    setPdfFile(null);
    setError(null);
    setModalOpen(true);
  };

  const handleDelete = async (livreId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce livre ? Tous les emprunts et réservations associés seront également affectés.')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/livres/${livreId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert('Livre supprimé avec succès.');
        fetchBooksAndCategories();
      } else {
        const data = await res.json();
        alert(data.message || 'Erreur de suppression.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!categorieId) {
      setError('Veuillez sélectionner une catégorie.');
      return;
    }

    const formData = new FormData();
    formData.append('titre', titre);
    formData.append('auteur', auteur);
    formData.append('isbn', isbn);
    formData.append('categorie_id', categorieId);
    formData.append('description', description);
    formData.append('auteur_biographie', auteurBiographie);
    formData.append('disponible', disponible);
    
    if (coverFile) {
      formData.append('couverture', coverFile);
    }
    if (pdfFile) {
      formData.append('fichier_pdf', pdfFile);
    }

    const url = editingLivre 
      ? `http://localhost:5000/api/livres/${editingLivre.id}`
      : 'http://localhost:5000/api/livres';

    const method = editingLivre ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method: method,
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Une erreur est survenue.');
      }

      setModalOpen(false);
      fetchBooksAndCategories();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <div className="header-bar">
        <div>
          <h2>Gestion des Livres</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Ajoutez, modifiez ou supprimez des documents du catalogue.</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAddModal}>
          <Plus size={16} />
          <span>Ajouter un livre</span>
        </button>
      </div>

      {loading ? (
        <p>Chargement des livres...</p>
      ) : (
        <div className="glass-panel table-container" style={{ padding: '24px' }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th>Couverture</th>
                <th>Titre</th>
                <th>Auteur</th>
                <th>Catégorie</th>
                <th>ISBN</th>
                <th>Statut</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {livres.map(livre => (
                <tr key={livre.id}>
                  <td>
                    <div style={{ width: '40px', height: '55px', borderRadius: '4px', overflow: 'hidden', backgroundColor: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {livre.couverture ? (
                        <img src={`http://localhost:5000/uploads/${livre.couverture}`} alt={livre.titre} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <Book size={18} style={{ color: 'var(--text-muted)' }} />
                      )}
                    </div>
                  </td>
                  <td><strong>{livre.titre}</strong></td>
                  <td>{livre.auteur}</td>
                  <td>{livre.category?.nom || 'Sans Catégorie'}</td>
                  <td>{livre.isbn || '-'}</td>
                  <td>
                    <span className={`book-badge ${livre.disponible ? 'badge-available' : 'badge-unavailable'}`} style={{ position: 'relative', top: 0, right: 0 }}>
                      {livre.disponible ? 'Disponible' : 'Emprunté'}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '8px' }}>
                      <button className="btn btn-outline" style={{ padding: '6px 10px' }} onClick={() => handleOpenEditModal(livre)}>
                        <Edit size={14} />
                      </button>
                      <button className="btn btn-danger" style={{ padding: '6px 10px' }} onClick={() => handleDelete(livre.id)}>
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

      {/* Add / Edit Book Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="glass-panel modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <button className="modal-close" onClick={() => setModalOpen(false)}>
              <X size={24} />
            </button>

            <h3 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '24px' }}>
              {editingLivre ? 'Modifier le livre' : 'Ajouter un livre numérique'}
            </h3>

            {error && (
              <div className="alert alert-danger">
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="book-title">Titre *</label>
                  <input 
                    type="text" 
                    id="book-title" 
                    className="form-input" 
                    value={titre}
                    onChange={(e) => setTitre(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="book-author">Auteur *</label>
                  <input 
                    type="text" 
                    id="book-author" 
                    className="form-input" 
                    value={auteur}
                    onChange={(e) => setAuteur(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="book-isbn">ISBN</label>
                  <input 
                    type="text" 
                    id="book-isbn" 
                    className="form-input" 
                    value={isbn}
                    onChange={(e) => setIsbn(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="book-cat">Catégorie *</label>
                  <select 
                    id="book-cat" 
                    className="form-select" 
                    value={categorieId}
                    onChange={(e) => setCategorieId(e.target.value)}
                    required
                  >
                    <option value="">Sélectionner...</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.nom}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="book-desc">Description (Synopsis)</label>
                <textarea 
                  id="book-desc" 
                  className="form-textarea" 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="book-bio">Biographie de l'auteur</label>
                <textarea 
                  id="book-bio" 
                  className="form-textarea" 
                  value={auteurBiographie}
                  onChange={(e) => setAuteurBiographie(e.target.value)}
                  placeholder="Biographie de l'auteur..."
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="book-cover">Couverture (Image)</label>
                  <input 
                    type="file" 
                    id="book-cover" 
                    className="form-input" 
                    accept="image/*"
                    onChange={(e) => setCoverFile(e.target.files[0])}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="book-pdf">Fichier Livre (PDF) *</label>
                  <input 
                    type="file" 
                    id="book-pdf" 
                    className="form-input" 
                    accept="application/pdf"
                    onChange={(e) => setPdfFile(e.target.files[0])}
                    required={!editingLivre} // required only for creation
                  />
                </div>
              </div>

              <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '10px', marginTop: '10px' }}>
                <input 
                  type="checkbox" 
                  id="book-dispo" 
                  checked={disponible}
                  onChange={(e) => setDisponible(e.target.checked)}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <label className="form-label" htmlFor="book-dispo" style={{ cursor: 'pointer' }}>Disponible pour emprunt</label>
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

export default BooksManage;
