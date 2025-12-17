import React from 'react';

const ArtisticCategoryList = ({ currentTabContent, setActiveSubcategory, activeSubcategory }) => {
    return (
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '15px', animation: 'fadeIn 0.5s', marginBottom: '30px' }}>
            {currentTabContent && currentTabContent.categories.length > 0 ? (
                currentTabContent.categories.map((cat, idx) => {
                    const isActive = activeSubcategory && activeSubcategory.name === cat.name;
                    return (
                        <div key={idx} style={{
                            padding: '15px 30px',
                            backgroundColor: isActive ? 'rgba(51, 51, 51, 0.1)' : 'rgba(255,255,255,0.6)',
                            border: isActive ? '2px solid #333' : '2px solid transparent',
                            borderRadius: '30px',
                            cursor: 'pointer',
                            fontWeight: '500',
                            fontSize: '1.1rem',
                            transition: 'all 0.2s',
                            transform: isActive ? 'scale(1.05)' : 'scale(1)'
                        }}
                            onClick={() => setActiveSubcategory(cat)}
                            onMouseEnter={(e) => {
                                if (!isActive) {
                                    e.currentTarget.style.transform = 'translateY(-2px)';
                                    e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.9)';
                                    e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.1)';
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (!isActive) {
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.6)';
                                    e.currentTarget.style.boxShadow = 'none';
                                }
                            }}
                        >
                            {cat.name}
                        </div>
                    );
                })
            ) : (
                <p style={{ fontStyle: 'italic', opacity: 0.7, marginTop: '20px' }}>
                    Próximamente...
                </p>
            )}
        </div>
    );
};

export default ArtisticCategoryList;
