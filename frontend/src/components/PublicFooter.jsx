import React from 'react';
import { Link } from 'react-router-dom';

const PublicFooter = () => {
  return (
    <footer className="public-footer">
      <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <ul className="public-footer-links">
          <li>
            <Link to="/" className="public-footer-link">Catalogue</Link>
          </li>
          <li>
            <span className="public-footer-link" onClick={() => alert("Aide & Support: Contactez-nous à support@biblio.sn")}>Aide</span>
          </li>
          <li>
            <span className="public-footer-link" onClick={() => alert("BiblioNumerik - Version 1.0.0")}>À propos</span>
          </li>
        </ul>
        <p style={{ margin: 0, color: 'var(--text-muted)' }}>
          &copy; {new Date().getFullYear()} BiblioNumerik. Tous droits réservés. Plateforme de gestion de bibliothèque numérique de référence.
        </p>
      </div>
    </footer>
  );
};

export default PublicFooter;
