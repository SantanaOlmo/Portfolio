import React, { useState, useEffect } from 'react';
import { supabase } from '../../services/supabase';
import ArtisticImageCard from './ArtisticImageCard';
import ArtisticLightbox from './ArtisticLightbox';
import ArtisticLoadMore from './ArtisticLoadMore';

const ArtisticGallery = ({ images, user, loading }) => {
    const [selectedImage, setSelectedImage] = useState(null);
    const [localUpdates, setLocalUpdates] = useState({});
    const [visibleCount, setVisibleCount] = useState(25);

    // AGGRESSIVE FIX: Initialize columns immediately to prevent layout thrashing (3 -> 1 shift)
    const getInitialCols = () => {
        if (typeof window === 'undefined') return 3;
        const width = window.innerWidth;
        if (width < 600) return 1;
        if (width < 900) return 2;
        return 3;
    };
    const [numCols, setNumCols] = useState(getInitialCols);

    const validImages = images ? images.filter(img => img && img.url) : [];

    // Reset pagination when data changes
    useEffect(() => {
        setVisibleCount(25);
    }, [images]);

    // Handle Window Resize for Columns
    useEffect(() => {
        const handleResize = () => {
            const width = window.innerWidth;
            if (width < 600) setNumCols(1);
            else if (width < 900) setNumCols(2);
            else setNumCols(3);
        };

        handleResize(); // Init
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // SKELETON LOGIC: Create deterministic dummy items if loading
    const displayItems = React.useMemo(() => {
        if (!loading) return validImages.slice(0, visibleCount);

        // AGGRESSIVE FIX: Standardize skeletons to 1:1 to avoid wild ratio jumps
        return Array.from({ length: 9 }).map((_, i) => ({
            id: `skeleton-${i}`,
            isSkeleton: true,
            height: 1000,
            width: 1000
        }));
    }, [loading, validImages, visibleCount]);

    if (!loading && validImages.length === 0) {
        return (
            <div style={{ padding: '40px', color: '#666' }}>
                <p>No hay imágenes con los filtros seleccionados.</p>
            </div>
        );
    }

    // ... helper functions ... (handleRate, handleToggleHide, etc - keep existing, strictly not needed for skeleton but simplified for replace)
    // To minimize replacement size, I will just update the rendering logic block mostly. 
    // But I need the column logic to process displayItems.

    const handleRate = async (e, image, score) => {
        e.stopPropagation();
        const newScore = image.score === score ? 0 : score;

        setLocalUpdates(prev => ({
            ...prev,
            [image.id]: { ...prev[image.id], score: newScore }
        }));

        const { error } = await supabase
            .from('obras')
            .update({ puntuacion: newScore })
            .eq('id', image.id);

        if (error) console.error("Error updating score:", error);
    };

    const handleToggleHide = async (e, image) => {
        e.stopPropagation();
        const newHidden = !image.hidden;

        setLocalUpdates(prev => ({
            ...prev,
            [image.id]: { ...prev[image.id], hidden: newHidden }
        }));

        const { error } = await supabase
            .from('obras')
            .update({ oculto: newHidden })
            .eq('id', image.id);

        if (error) console.error("Error updating visibility:", error);
    };

    const handleToggleCarousel = async (e, image) => {
        e.stopPropagation();
        const newCarouselStatus = !image.is_carousel;

        setLocalUpdates(prev => ({
            ...prev,
            [image.id]: { ...prev[image.id], is_carousel: newCarouselStatus }
        }));

        const { error } = await supabase
            .from('obras')
            .update({ is_carousel: newCarouselStatus })
            .eq('id', image.id);

        if (error) console.error("Error updating carousel status:", error);
    };
    // RE-INLINE HELPER FUNCTIONS to avoid deleting them if I replace the whole top block
    // Wait, replacing the top block is risky if I miss functions.
    // I will replace the logic from `const handleRate` DOWN to the return, assuming standard function bodies.
    // actually, I'll use the existing functions in the file, I just need to change `displayedImages` definition and the return.

    // Let's rewrite the column distribution to use `displayItems`

    // Distribute images into columns (Shortest Column Algorithm)
    // Wrapped in useMemo to prevent re-calculation on every render -> layout thrashing
    const { columns, columnHeights } = React.useMemo(() => {
        const cols = Array.from({ length: numCols }, () => []);
        const colHeights = new Array(numCols).fill(0);

        displayItems.forEach((img) => {
            let minColIndex = 0;
            let minHeight = colHeights[0];
            for (let i = 1; i < numCols; i++) {
                if (colHeights[i] < minHeight) {
                    minHeight = colHeights[i];
                    minColIndex = i;
                }
            }
            cols[minColIndex].push(img);
            // Use 1 as default aspect ratio if missing
            const aspectRatio = (img.height && img.width) ? (img.height / img.width) : 1;
            colHeights[minColIndex] += aspectRatio;
        });

        return { columns: cols, columnHeights: colHeights };
    }, [displayItems, numCols]);


    // Handle updates from Lightbox (Rotation, Crop, etc.)
    const handleImageUpdate = (id, updates) => {
        setLocalUpdates(prev => ({
            ...prev,
            [id]: { ...prev[id], ...updates }
        }));
    };

    return (
        <div style={{ width: '100%', paddingBottom: '50px', minHeight: '100vh' }}>
            {/* Grid Container for Columns - Stable Layout */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${numCols}, 1fr)`,
                gap: '20px',
                alignItems: 'start',
                width: '100%'
            }}>
                {columns.map((colImages, colIndex) => (
                    <div
                        key={colIndex}
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '20px',
                            minWidth: 0 // Prevent flex/grid overflow
                        }}
                    >
                        {colImages.map((imgData, index) => {
                            if (imgData.isSkeleton) {
                                // SKELETON CARD (Standard 1:1)
                                return (
                                    <div key={index} style={{
                                        width: '100%',
                                        paddingBottom: '100%', // 1:1 Ratio
                                        backgroundColor: '#e0e0e0',
                                        borderRadius: '12px',
                                        animation: 'pulse 1.5s infinite ease-in-out',
                                        position: 'relative'
                                    }}>
                                        <style>{`
                                            @keyframes pulse {
                                                0% { background-color: #e0e0e0; }
                                                50% { background-color: #f0f0f0; }
                                                100% { background-color: #e0e0e0; }
                                            }
                                        `}</style>
                                    </div>
                                );
                            }

                            const updates = localUpdates[imgData.id] || {};
                            const image = { ...imgData, ...updates };

                            return (
                                <ArtisticImageCard
                                    key={image.id || index}
                                    image={image}
                                    user={user}
                                    onRate={handleRate}
                                    onToggleHide={handleToggleHide}
                                    onToggleCarousel={handleToggleCarousel}
                                    onClick={() => setSelectedImage(image)}
                                />
                            );
                        })}
                    </div>
                ))}
            </div>

            {visibleCount < validImages.length && (
                <ArtisticLoadMore onClick={() => setVisibleCount(prev => prev + 25)} />
            )}

            <ArtisticLightbox
                image={selectedImage}
                onClose={() => setSelectedImage(null)}
                user={user}
                onUpdate={handleImageUpdate}
            />
        </div>
    );
};

export default ArtisticGallery;
