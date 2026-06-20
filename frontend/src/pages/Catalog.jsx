import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import BookCard from '../components/BookCard';
import BookCarousel from '../components/BookCarousel';
import { Search, X, Book, Download, BookOpenCheck, BookmarkPlus, CalendarDays } from 'lucide-react';

const Catalog = () => {
  const { user, token } = useAuth();
  
  const [livres, setLivres] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedBook, setSelectedBook] = useState(null);
  const [myActiveBorrows, setMyActiveBorrows] = useState([]);
  
  const [actionMessage, setActionMessage] = useState(null);
  const [actionError, setActionError] = useState(null);

  // Fetch books and categories
  const fetchData = async () => {
    setLoading(true);
    try {
      const catRes = await fetch('http://localhost:5000/api/categories');
      if (catRes.ok) {
        const catData = await catRes.json();
        setCategories(catData);
      }

      let url = 'http://localhost:5000/api/livres?';
      if (selectedCategory) url += `category_id=${selectedCategory}&`;
      if (search) url += `search=${search}`;

      const bookRes = await fetch(url);
      if (bookRes.ok) {
        const bookData = await bookRes.json();
        setLivres(bookData);
      }
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch user active borrows to check if they currently borrow the selected book
  const fetchMyActiveBorrows = async () => {
    if (!token || user?.role?.nom_role !== 'Lecteur') return;
    try {
      const res = await fetch('http://localhost:5000/api/emprunts?statut=en_cours', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMyActiveBorrows(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedCategory, search]);

  useEffect(() => {
    fetchMyActiveBorrows();
  }, [token, user]);

  const handleBookClick = (book) => {
    setSelectedBook(book);
    setActionMessage(null);
    setActionError(null);
  };

  const handleCloseModal = () => {
    setSelectedBook(null);
  };

  // Check if current user is borrowing this book
  const isCurrentlyBorrowing = (bookId) => {
    return myActiveBorrows.some(b => b.livre_id === bookId);
  };

  // Get active borrow object for a book
  const getActiveBorrow = (bookId) => {
    return myActiveBorrows.find(b => b.livre_id === bookId);
  };

  const handleBorrow = async (bookId) => {
    if (!token) return;
    setActionMessage(null);
    setActionError(null);

    try {
      const res = await fetch('http://localhost:5000/api/emprunts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ livre_id: bookId })
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Erreur lors de l\'emprunt.');
      }

      setActionMessage('Livre emprunté avec succès ! Retrouvez le dans votre Espace Perso pour le télécharger.');
      fetchData(); // refresh availability
      fetchMyActiveBorrows(); // refresh user borrows
      
      // Update selected book view
      setSelectedBook(prev => ({ ...prev, disponible: false }));
    } catch (err) {
      setActionError(err.message);
    }
  };

  const handleReserve = async (bookId) => {
    if (!token) return;
    setActionMessage(null);
    setActionError(null);

    try {
      const res = await fetch('http://localhost:5000/api/reservations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ livre_id: bookId })
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Erreur lors de la réservation.');
      }

      setActionMessage('Réservation enregistrée en attente ! Vous serez notifié dès que le livre sera disponible.');
      fetchData();
    } catch (err) {
      setActionError(err.message);
    }
  };

  return (
    <>
      {/* Hero Banner Section */}
      <div className="glass-panel" style={{ 
        padding: '50px 40px', 
        marginBottom: '40px', 
        borderRadius: 'var(--radius-lg)',
        background: 'linear-gradient(135deg, rgba(184, 115, 51, 0.12) 0%, rgba(255, 200, 124, 0.08) 50%, rgba(255, 255, 255, 0.85) 100%)',
        border: '1px solid var(--glass-border)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: '16px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Glow effects */}
        <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '300px', height: '300px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(205, 127, 50, 0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: '300px', height: '300px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(184, 115, 51, 0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />
        
        <h1 style={{ fontSize: '38px', fontWeight: 800, margin: 0, background: 'linear-gradient(135deg, #800000 0%, #B87333 50%, #CD7F32 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: '1.2' }}>
          Bienvenue sur BiblioNumerik
        </h1>
        <p style={{ fontSize: '16px', color: 'var(--text-secondary)', maxWidth: '650px', margin: '0 auto', lineHeight: '1.6' }}>
          Votre portail de lecture numérique interactif. Parcourez, empruntez et réservez notre collection d'ouvrages au format PDF. Connectez-vous pour accéder à votre espace personnel et suivre vos lectures.
        </p>
        
        {!token && (
          <div style={{ display: 'flex', gap: '16px', marginTop: '8px', zIndex: 1 }}>
            <button className="btn btn-primary" onClick={() => window.location.href = '/login'} style={{ padding: '12px 24px', fontSize: '15px' }}>
              Se connecter
            </button>
            <button className="btn btn-outline" onClick={() => window.location.href = '/register'} style={{ padding: '12px 24px', fontSize: '15px' }}>
              Créer un compte
            </button>
          </div>
        )}
      </div>

      {/* Book Carousel */}
      <BookCarousel books={livres} onBookClick={handleBookClick} />

      <div style={{ marginBottom: '20px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 4px 0' }}>Notre Catalogue</h2>
        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '14px' }}>Explorez notre collection et découvrez de nouvelles lectures passionnantes.</p>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel search-filter-bar" style={{ padding: '20px' }}>
        <div className="search-input-wrapper">
          <Search size={20} />
          <input 
            type="text" 
            className="form-input" 
            placeholder="Rechercher par titre ou auteur..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ minWidth: '200px' }}>
          <select 
            className="form-select" 
            value={selectedCategory} 
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="">Toutes les catégories</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.nom}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid of Books */}
      {loading ? (
        <p>Chargement des documents...</p>
      ) : livres.length === 0 ? (
        <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
          <Book size={48} style={{ marginBottom: '16px', color: 'var(--text-muted)' }} />
          <h3>Aucun livre trouvé</h3>
          <p>Essayez de modifier vos critères de recherche ou de filtre.</p>
        </div>
      ) : (
        <div className="book-grid">
          {livres.map(livre => (
            <BookCard 
              key={livre.id} 
              livre={livre} 
              onClick={() => handleBookClick(livre)} 
            />
          ))}
        </div>
      )}

      {/* Detailed View Modal */}
      {selectedBook && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="glass-panel modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '650px' }}>
            <button className="modal-close" onClick={handleCloseModal}>
              <X size={24} />
            </button>

            <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', marginTop: '16px' }}>
              <div style={{ width: '160px', height: '220px', borderRadius: '8px', overflow: 'hidden', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--glass-border)', flexShrink: 0 }}>
                {selectedBook.couverture ? (
                  <img src={`http://localhost:5000/uploads/${selectedBook.couverture}`} alt={selectedBook.titre} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)', gap: '12px' }}>
                    <Book size={48} />
                    <span style={{ fontSize: '12px' }}>Pas d'image</span>
                  </div>
                )}
              </div>

              <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', minWidth: '250px' }}>
                <span className="book-category" style={{ fontSize: '13px' }}>{selectedBook.category?.nom || 'Général'}</span>
                <h3 style={{ fontSize: '24px', fontWeight: 800, margin: '4px 0 8px 0' }}>{selectedBook.titre}</h3>
                <span style={{ fontSize: '16px', color: 'var(--text-secondary)', marginBottom: '16px' }}>Par <strong>{selectedBook.auteur}</strong></span>

                <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                  <span>ISBN: <strong>{selectedBook.isbn || 'Non renseigné'}</strong></span>
                  <span>Disponibilité: 
                    <strong style={{ color: selectedBook.disponible ? '#34d399' : '#f87171', marginLeft: '6px' }}>
                      {selectedBook.disponible ? 'Disponible' : 'Emprunté'}
                    </strong>
                  </span>
                </div>

                <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '16px', flexGrow: 1 }}>
                  <h5 style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '6px' }}>Synopsis</h5>
                  <p style={{ fontSize: '14px', color: 'var(--text-secondary)', whiteSpace: 'pre-line', lineHeight: '1.6', marginBottom: '16px' }}>
                    {selectedBook.description || "Aucun synopsis disponible pour ce livre."}
                  </p>

                  {selectedBook.auteur_biographie && (
                    <div style={{ borderTop: '1px dotted var(--glass-border)', paddingTop: '12px' }}>
                      <h5 style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '6px' }}>Biographie de l'auteur</h5>
                      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', fontStyle: 'italic', lineHeight: '1.5' }}>
                        {selectedBook.auteur_biographie}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {actionMessage && (
              <div className="alert alert-success" style={{ marginTop: '24px' }}>
                <BookOpenCheck size={18} />
                <span>{actionMessage}</span>
              </div>
            )}

            {actionError && (
              <div className="alert alert-danger" style={{ marginTop: '24px' }}>
                <X size={18} />
                <span>{actionError}</span>
              </div>
            )}

            {/* Actions Bar */}
            <div style={{ borderTop: '1px solid var(--glass-border)', marginTop: '24px', paddingTop: '20px', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              {!token ? (
                <button className="btn btn-primary" onClick={() => window.location.href = '/login'}>
                  Se connecter pour emprunter
                </button>
              ) : user?.role?.nom_role === 'Lecteur' ? (
                <>
                  {isCurrentlyBorrowing(selectedBook.id) ? (
                    <a 
                      href={`http://localhost:5000/uploads/${selectedBook.fichier_pdf}`} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="btn btn-secondary"
                      style={{ textDecoration: 'none' }}
                    >
                      <Download size={16} />
                      Télécharger le PDF
                    </a>
                  ) : selectedBook.disponible ? (
                    <button className="btn btn-primary" onClick={() => handleBorrow(selectedBook.id)}>
                      <BookOpenCheck size={16} />
                      Emprunter maintenant
                    </button>
                  ) : (
                    <button className="btn btn-secondary" onClick={() => handleReserve(selectedBook.id)}>
                      <BookmarkPlus size={16} />
                      Réserver le livre
                    </button>
                  )}
                </>
              ) : (
                <span style={{ fontSize: '14px', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  Action d'emprunt réservée aux lecteurs.
                </span>
              )}
              <button className="btn btn-outline" onClick={handleCloseModal}>Fermer</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Catalog;
