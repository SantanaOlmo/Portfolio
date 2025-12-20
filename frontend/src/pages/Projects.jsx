import React, { useState, useRef, useEffect } from 'react';
import WebProjects from '../components/projects/WebProjects';
import ArtisticProjects from '../components/projects/ArtisticProjects';
import { supabase } from '../services/supabase';
import { useTheme } from '../context/ThemeContext';

const Projects = () => {
  // 50 means 50/50 split. 
  // 100 means Left is full width.
  // 0 means Right is full width (Left is 0).
  const [splitPercentage, setSplitPercentage] = useState(50);

  // Carousel Logic for Right Section
  const [carouselImages, setCarouselImages] = useState([]);
  const [currentBgIndex, setCurrentBgIndex] = useState(0);

  useEffect(() => {
    const fetchCarousel = async () => {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
      const { data } = await supabase
        .from('obras')
        .select('id, drive_id, url_directa')
        .eq('is_carousel', true);

      if (data) {
        const processed = data.map(img => ({
          ...img,
          url: img.drive_id ? `${apiUrl}/api/portfolio/drive/image/${img.drive_id}` : img.url_directa
        }));
        setCarouselImages(processed);
      }
    };
    fetchCarousel();
  }, []);

  useEffect(() => {
    if (carouselImages.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentBgIndex(prev => (prev + 1) % carouselImages.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [carouselImages]);

  const { theme } = useTheme();
  const bgColor = theme === 'light' ? '#ffffff' : '#1a1a1a';
  const dotColor = theme === 'light' ? 'rgba(0, 0, 0, 0.1)' : 'rgba(255, 255, 255, 0.1)';

  const handleExpand = (side) => {
    if (side === 'left') setSplitPercentage(100);
    if (side === 'right') setSplitPercentage(0);
  };

  const handleRestore = (e) => {
    e.stopPropagation();
    setSplitPercentage(50);
  };

  return (
    <div style={{
      display: 'grid',
      width: '100%',
      minHeight: '100vh',
      overflow: 'hidden', // ... existing
      gridTemplateColumns: `${splitPercentage}% ${100 - splitPercentage}%`,
      transition: 'grid-template-columns 0.4s ease'
    }}>
      {/* Back Button - Visible only when expanded */}
      {splitPercentage !== 50 && (
        <button
          onClick={handleRestore}
          style={{
            position: 'fixed',
            top: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 100,
            backgroundColor: 'rgba(0,0,0,0.7)',
            color: 'white',
            border: 'none',
            borderRadius: '30px',
            padding: '10px 20px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backdropFilter: 'blur(5px)',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
          }}
        >
          <span>VOLVER / CERRAR</span>
        </button>
      )}

      {/* Left Section - Web Projects */}
      <div
        onClick={() => splitPercentage === 50 && handleExpand('left')}
        style={{
          backgroundColor: '#B3E5FC', // Pastel Blue
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          justifyContent: 'flex-start',
          color: '#333',
          overflowY: splitPercentage >= 100 ? 'auto' : 'hidden',
          overflowX: 'hidden', // Enforce no horizontal scroll
          height: '100vh',
          position: 'relative',
          zIndex: 10,
          minWidth: 0,
          cursor: splitPercentage === 50 ? 'pointer' : 'default',
          // Hover effect for affordance
          filter: splitPercentage === 50 ? 'brightness(1)' : 'brightness(1)',
          transition: 'filter 0.3s ease'
        }}
        onMouseEnter={(e) => {
          if (splitPercentage === 50) e.currentTarget.style.filter = 'brightness(0.95)';
        }}
        onMouseLeave={(e) => {
          if (splitPercentage === 50) e.currentTarget.style.filter = 'brightness(1)';
        }}
      >
        <WebProjects expanded={splitPercentage >= 100} />
      </div>

      {/* Right Section - Artistic Projects */}
      <div
        onClick={() => splitPercentage === 50 && handleExpand('right')}
        style={{
          backgroundColor: bgColor,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          justifyContent: 'flex-start',
          color: '#333',
          overflowY: splitPercentage <= 0 ? 'auto' : 'hidden',
          overflowX: 'hidden', // Enforce no horizontal scroll
          height: '100vh',
          position: 'relative',
          transition: 'background-color 0.3s ease',
          minWidth: 0,
          cursor: splitPercentage === 50 ? 'pointer' : 'default'
        }}
        onMouseEnter={(e) => {
          if (splitPercentage === 50) e.currentTarget.style.filter = 'brightness(0.9)';
        }}
        onMouseLeave={(e) => {
          if (splitPercentage === 50) e.currentTarget.style.filter = 'brightness(1)';
        }}
      >
        {/* Carousel Background */}
        <div style={{
          position: 'absolute',
          inset: 0,
          zIndex: 0,
          overflow: 'hidden',
          pointerEvents: 'none',
          transition: 'opacity 0.5s ease'
        }}>
          {carouselImages.length > 0 && carouselImages.map((img, i) => (
            <img
              key={img.id}
              src={img.url}
              alt=""
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                opacity: i === currentBgIndex ? 1 : 0,
                transition: 'opacity 1.5s ease'
              }}
            />
          ))}
          {/* Gradient Fade Overlay */}
          <div style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(to bottom, transparent 0%, transparent 40%, ${bgColor} 90%, ${bgColor} 100%)`,
            pointerEvents: 'none',
            opacity: splitPercentage <= 0 ? 1 : 0,
            transition: 'opacity 0.5s ease'
          }}></div>
        </div>

        {/* Content */}
        <div style={{ position: 'relative', zIndex: 1, width: '100%', height: '100%' }}>
          <ArtisticProjects expanded={splitPercentage <= 0} />
        </div>
      </div>
    </div>
  );
};

export default Projects;
