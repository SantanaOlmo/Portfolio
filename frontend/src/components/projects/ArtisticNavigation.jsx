import React from 'react';

const ArtisticNavigation = ({ artisticProjects, activeTab, setActiveTab, setActiveSubcategory }) => {
    return (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '30px', marginBottom: '40px' }}>
            {artisticProjects.map((section) => (
                <div
                    key={section.title}
                    onClick={() => {
                        setActiveTab(section.title);
                        setActiveSubcategory(null); // Reset subcategory when switching tabs
                    }}
                    style={{
                        cursor: 'pointer',
                        paddingRight: '10px',
                        paddingLeft: '10px',
                        paddingBottom: '5px',
                        borderBottom: activeTab === section.title ? '2px solid #333' : '2px solid transparent',
                        fontWeight: activeTab === section.title ? 'bold' : 'normal',
                        opacity: activeTab === section.title ? 1 : 0.6,
                        fontSize: '1.2rem',
                        transition: 'all 0.3s'
                    }}
                >
                    {section.title}
                </div>
            ))}
        </div>
    );
};

export default ArtisticNavigation;
