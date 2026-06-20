import React from 'react';
import { Book } from 'lucide-react';

const BookCard = ({ livre, onClick }) => {
  const coverUrl = livre.couverture 
    ? `http://localhost:5000/uploads/${livre.couverture}` 
    : null;

  return (
    <div className="glass-panel book-card" onClick={onClick}>
      <div className="book-cover-container">
        {coverUrl ? (
          <img src={coverUrl} alt={livre.titre} className="book-cover" />
        ) : (
          <div className="book-cover-placeholder">
            <Book size={48} />
            <span style={{ fontSize: '11px' }}>Aucune couverture</span>
          </div>
        )}
        
        <span className={`book-badge ${livre.disponible ? 'badge-available' : 'badge-unavailable'}`}>
          {livre.disponible ? 'Disponible' : 'Emprunté'}
        </span>
      </div>

      <div className="book-info">
        <span className="book-category">{livre.category?.nom || 'Sans Catégorie'}</span>
        <h4 className="book-title" title={livre.titre}>{livre.titre}</h4>
        <span className="book-author">{livre.auteur}</span>
        <div style={{ marginTop: 'auto', paddingTop: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Voir plus →
          </span>
        </div>
      </div>
    </div>
  );
};

export default BookCard;
