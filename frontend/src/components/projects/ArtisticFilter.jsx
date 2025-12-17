import React from 'react';

const ArtisticFilter = ({ availableTags, selectedTags, toggleTag, setSelectedTags, expanded }) => {
    return (
        <div
            className="start-content" // Added for scrollbar hiding
            style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '10px',
                marginTop: '20px',
                marginBottom: '40px',
                maxWidth: '800px',
                marginLeft: 'auto',
                marginRight: 'auto',
                opacity: expanded ? 1 : 0,
                // AGGRESSIVE FIX: Taller fixed height for 4 rows of tags
                height: '250px',
                overflowY: 'auto', // Allow internal scrolling, NEVER expand
                alignItems: 'flex-start',
                alignContent: 'flex-start', // Align content to the start of the cross axis
                pointerEvents: expanded ? 'auto' : 'none',
                transition: 'opacity 0.3s ease',
                // Hide scrollbar for cleaner look
                scrollbarWidth: 'none',
                msOverflowStyle: 'none'
            }}
        >
            <style>{`
                .start-content::-webkit-scrollbar {
                    display: none;
                }
            `}</style>
            {availableTags.map(tagObj => {
                const tag = tagObj.name;
                const isHidden = tagObj.hidden;
                const isSelected = selectedTags.includes(tag);
                return (
                    <button
                        key={tag}
                        onClick={() => toggleTag(tag)}
                        style={{
                            padding: '8px 16px',
                            borderRadius: '20px',
                            border: isSelected ? '1px solid #1a73e8' : (isHidden ? '1px dashed #999' : '1px solid #dadce0'),
                            backgroundColor: isSelected ? '#1a73e8' : (isHidden ? '#f0f0f0' : '#fff'),
                            color: isSelected ? '#fff' : (isHidden ? '#888' : '#3c4043'),
                            fontSize: '14px',
                            fontWeight: '500',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            fontFamily: 'inherit',
                            boxShadow: isSelected ? '0 1px 2px rgba(66,133,244,0.3)' : 'none',
                            outline: 'none',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px'
                        }}
                        onMouseEnter={(e) => {
                            if (!isSelected) e.currentTarget.style.backgroundColor = '#f8f9fa';
                        }}
                        onMouseLeave={(e) => {
                            if (!isSelected) e.currentTarget.style.backgroundColor = isHidden ? '#f0f0f0' : '#fff';
                        }}
                    >
                        {tag}
                        {isHidden && <span style={{ fontSize: '10px' }}>👁️‍🗨️</span>}
                    </button>
                );
            })}

            {/* Clear Filters Button */}
            {selectedTags.length > 0 && (
                <button
                    onClick={() => setSelectedTags([])}
                    style={{
                        padding: '8px 16px',
                        borderRadius: '20px',
                        border: '1px solid #d93025',
                        backgroundColor: '#d93025',
                        color: '#fff',
                        fontSize: '14px',
                        fontWeight: '500',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        fontFamily: 'inherit',
                        boxShadow: '0 1px 2px rgba(217,48,37,0.3)',
                        outline: 'none'
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#b21f16';
                        e.currentTarget.style.borderColor = '#b21f16';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#d93025';
                        e.currentTarget.style.borderColor = '#d93025';
                    }}
                >
                    Limpiar filtros
                </button>
            )}
        </div>
    );
};

export default ArtisticFilter;
