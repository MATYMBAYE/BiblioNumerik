import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Book, ArrowRight } from 'lucide-react';

const BookCarousel = ({ books, onBookClick }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  // Filter books that have covers to display in the carousel
  const carouselBooks = books.filter(book => book.couverture).slice(0, 5);

  // Auto-play interval
  useEffect(() => {
    if (carouselBooks.length <= 1) return;
    const interval = setInterval(() => {
      setActiveIndex(prev => (prev + 1) % carouselBooks.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [carouselBooks.length]);

  if (carouselBooks.length === 0) {
    return null; // Don't render anything if no books have covers
  }

  const nextSlide = () => {
    setActiveIndex(prev => (prev + 1) % carouselBooks.length);
  };

  const prevSlide = () => {
    setActiveIndex(prev => (prev - 1 + carouselBooks.length) % carouselBooks.length);
  };

  const currentBook = carouselBooks[activeIndex];
  const coverUrl = `http://localhost:5000/uploads/${currentBook.couverture}`;

  return (
    <div className="glass-panel book-carousel-container" style={{ 
      position: 'relative',
      padding: '30px 40px',
      marginBottom: '40px',
      borderRadius: 'var(--radius-lg)',
      background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(253, 251, 234, 0.85) 100%)',
      border: '1px solid var(--glass-border)',
      overflow: 'hidden',
      minHeight: '280px'
    }}>
      {/* Decorative background glows */}
      <div style={{ position: 'absolute', top: '-20%', right: '-10%', width: '250px', height: '250px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(205, 127, 50, 0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />
      
      {/* Slide Content */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '40px', flexWrap: 'wrap' }}>
        
        {/* Book Details (Left side) */}
        <div style={{ flex: '1 1 350px', display: 'flex', flexDirection: 'column', gap: '12px', zIndex: 1 }}>
          <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--secondary)', textTransform: 'uppercase', letterSpacing: '1px', background: 'rgba(184, 115, 51, 0.12)', padding: '4px 10px', borderRadius: '20px', width: 'fit-content' }}>
            À LA UNE
          </span>
          <h2 style={{ fontSize: '28px', fontWeight: 800, margin: 0, lineHeight: '1.2', color: 'var(--text-primary)' }}>
            {currentBook.titre}
          </h2>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', margin: 0 }}>
            Par <strong style={{ color: 'var(--text-primary)' }}>{currentBook.auteur}</strong> | {currentBook.category?.nom || 'Général'}
          </p>
          <p style={{ 
            fontSize: '14px', 
            color: 'var(--text-secondary)', 
            margin: '8px 0 16px 0', 
            lineHeight: '1.6',
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }}>
            {currentBook.description || "Découvrez ce livre fantastique dans notre catalogue numérique."}
          </p>
          
          <button 
            className="btn btn-primary" 
            onClick={() => onBookClick(currentBook)}
            style={{ width: 'fit-content', display: 'flex', gap: '8px', padding: '10px 20px', fontSize: '13px' }}
          >
            <span>Découvrir le livre</span>
            <ArrowRight size={16} />
          </button>
        </div>

        {/* Book Cover (Right side) */}
        <div style={{ 
          flex: '0 0 180px', 
          height: '240px', 
          borderRadius: 'var(--radius-md)', 
          overflow: 'hidden', 
          boxShadow: '0 15px 30px rgba(74, 21, 21, 0.12), 0 5px 15px rgba(184, 115, 51, 0.15)',
          border: '1px solid var(--glass-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'var(--bg-secondary)',
          margin: '0 auto',
          position: 'relative',
          transform: 'perspective(500px) rotateY(-5deg)',
          transition: 'transform 0.5s ease',
          zIndex: 1
        }}>
          {currentBook.couverture ? (
            <img 
              src={coverUrl} 
              alt={currentBook.titre} 
              style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', color: 'var(--text-muted)' }}>
              <Book size={48} />
              <span style={{ fontSize: '11px' }}>Pas d'image</span>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Arrows */}
      {carouselBooks.length > 1 && (
        <>
          <button 
            onClick={prevSlide} 
            style={{ 
              position: 'absolute', 
              left: '10px', 
              top: '50%', 
              transform: 'translateY(-50%)', 
              background: 'rgba(255, 255, 255, 0.8)', 
              border: '1px solid var(--glass-border)', 
              color: 'var(--text-primary)', 
              width: '36px', 
              height: '36px', 
              borderRadius: '50%', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              cursor: 'pointer',
              zIndex: 2,
              transition: 'background 0.2s'
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--primary)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.8)'}
          >
            <ChevronLeft size={20} />
          </button>
          <button 
            onClick={nextSlide} 
            style={{ 
              position: 'absolute', 
              right: '10px', 
              top: '50%', 
              transform: 'translateY(-50%)', 
              background: 'rgba(255, 255, 255, 0.8)', 
              border: '1px solid var(--glass-border)', 
              color: 'var(--text-primary)', 
              width: '36px', 
              height: '36px', 
              borderRadius: '50%', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              cursor: 'pointer',
              zIndex: 2,
              transition: 'background 0.2s'
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--primary)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.8)'}
          >
            <ChevronRight size={20} />
          </button>
        </>
      )}

      {/* Dots Indicator */}
      {carouselBooks.length > 1 && (
        <div style={{ 
          position: 'absolute', 
          bottom: '12px', 
          left: '50%', 
          transform: 'translateX(-50%)', 
          display: 'flex', 
          gap: '8px',
          zIndex: 2
        }}>
          {carouselBooks.map((_, idx) => (
            <button 
              key={idx} 
              onClick={() => setActiveIndex(idx)}
              style={{ 
                width: activeIndex === idx ? '24px' : '8px', 
                height: '8px', 
                borderRadius: '4px', 
                background: activeIndex === idx ? 'var(--primary)' : 'var(--text-muted)', 
                border: 'none', 
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default BookCarousel;
