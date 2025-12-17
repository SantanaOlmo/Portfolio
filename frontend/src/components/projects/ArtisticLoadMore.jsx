import React from 'react';
import { ChevronDown } from 'lucide-react';

const ArtisticLoadMore = ({ onClick }) => {
    return (
        <div style={{
            marginTop: '20px',
            width: '100%',
            display: 'flex',
            justifyContent: 'center',
            padding: '20px 0'
        }}>
            <button
                onClick={onClick}
                style={{
                    background: 'transparent',
                    border: '1px solid #ccc',
                    borderRadius: '50%',
                    width: '50px',
                    height: '50px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    color: '#555',
                    boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
                }}
                onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#f0f0f0';
                    e.currentTarget.style.transform = 'translateY(2px)';
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.transform = 'translateY(0)';
                }}
                title="Cargar más imágenes"
            >
                <ChevronDown size={28} />
            </button>
        </div>
    );
};

export default ArtisticLoadMore;
