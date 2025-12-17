import React, { useState } from 'react';
import { Heart, Eye, EyeOff, Image as ImageIcon } from 'lucide-react';
import Loader from '../Loader'; // Import Loader

const ArtisticImageCard = ({ image, user, onRate, onToggleHide, onToggleCarousel, onClick }) => {
    // Data Preparation
    const width = image.width || 1000;
    const height = image.height || 1000;
    const rot = image.rotation || 0;
    const [isLoaded, setIsLoaded] = useState(false); // Track loading state

    const ct = image.crop_top || 0;
    const cr = image.crop_right || 0;
    const cb = image.crop_bottom || 0;
    const cl = image.crop_left || 0;

    // 1. Calculate Unrotated Visual Dimensions (The crop window on the original)
    const vwp = 100 - cl - cr; // Visual Width Percentage
    const vhp = 100 - ct - cb; // Visual Height Percentage
    const vw = width * (vwp / 100); // Visual Width px
    const vh = height * (vhp / 100); // Visual Height px

    // 2. Determine Final Box Dimensions (Swapped if rotated 90/270)
    const isVertical = rot % 180 === 90;
    const finalW = isVertical ? vh : vw;
    const finalH = isVertical ? vw : vh;

    const aspectRatio = (finalH / finalW) * 100; // Height as % of Width

    return (
        <div
            style={{
                marginBottom: '20px',
                breakInside: 'avoid',
                borderRadius: '12px',
                overflow: 'hidden',
                cursor: 'pointer',
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                transition: 'transform 0.2s',
                backgroundColor: '#eee',
                position: 'relative',
                opacity: image.hidden ? 0.5 : 1,
                filter: image.hidden ? 'grayscale(100%)' : 'none',
                // Aspect Ratio Hack Container
                paddingBottom: `${aspectRatio}%`,
                // AGGRESSIVE FIX: Explicit aspect-ratio for modern browsers
                aspectRatio: `${finalW} / ${finalH}`,
                width: '100%',
                transform: 'translateZ(0)'
            }}
            onClick={onClick}
            onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.02) translateZ(0)';
            }}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1) translateZ(0)'}
        >
            {/* Display Loader until Image is Loaded */}
            {!isLoaded && (
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: '#f5f5f5',
                    zIndex: 2
                }}>
                    <Loader />
                </div>
            )}

            {/* Rotator Wrapper: Centers and Orientates the Visual Window */}
            <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: `translate(-50%, -50%) rotate(${rot}deg)`,
                width: isVertical ? `${(vh / vw) * 100 * (finalW / finalH)}%` : '100%', // Complicated? Simply:
                // If vertical, Outer Width is vh. We want Width to be vw.
                // So vw / vh * 100% of Outer Width.
                // Let's re-verify math:
                // If Vert: OuterW = vh. InnerW required = vw. Pct = (vw/vh)*100.
                // OuterH = vw. InnerH required = vh. Pct = (vh/vw)*100.
                width: isVertical ? `${(vw / vh) * 100}%` : '100%',
                height: isVertical ? `${(vh / vw) * 100}%` : '100%',
                overflow: 'hidden', // Crops to the Visual Window
                pointerEvents: 'none'
            }}>
                {/* Image Scaler: Zooms the original image to fill the Visual Window at correct position */}
                <img
                    src={image.url}
                    alt={image.title || 'Artistic Project'}
                    onLoad={() => setIsLoaded(true)} // Set loaded state
                    style={{
                        position: 'absolute',
                        // Scale up: Original / Visual
                        width: `${(100 / vwp) * 100}%`,
                        height: `${(100 / vhp) * 100}%`,
                        // Shift: -CropLeft * Scale
                        left: `${-(cl / vwp) * 100}%`,
                        top: `${-(ct / vhp) * 100}%`,
                        maxWidth: 'none', // Critical
                        display: 'block',
                        opacity: isLoaded ? 1 : 0, // Hide until loaded
                        transition: 'opacity 0.5s ease-in' // Clean fade in
                    }}
                    loading="lazy"
                />
            </div>

            {/* Admin Overlay */}
            {user && (
                <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    padding: '10px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start', // Align to top
                    opacity: 1,
                    pointerEvents: 'auto',
                    background: 'transparent' // Removed gradient
                }}
                    className="admin-overlay"
                >
                    {/* Hearts - Pill shape background */}
                    <div style={{
                        display: 'flex',
                        gap: '2px',
                        background: 'rgba(0, 0, 0, 0.5)',
                        padding: '4px 8px',
                        borderRadius: '20px',
                        backdropFilter: 'blur(2px)', // Nice glass effect
                        boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                    }}>
                        {[1, 2, 3, 4, 5].map(star => (
                            <Heart
                                key={star}
                                size={14} // Slightly smaller to fit nicely
                                fill={image.score >= star ? "#ff4d4d" : "none"} // Brighter red
                                color={image.score >= star ? "#ff4d4d" : "rgba(255,255,255,0.8)"}
                                onClick={(e) => onRate(e, image, star)}
                                style={{ cursor: 'pointer' }}
                            />
                        ))}
                    </div>

                    {/* Visibility Toggle - Circle background */}
                    <div
                        onClick={(e) => onToggleHide(e, image)}
                        style={{
                            cursor: 'pointer',
                            color: 'white',
                            background: 'rgba(0, 0, 0, 0.5)',
                            borderRadius: '50%',
                            width: '28px',
                            height: '28px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backdropFilter: 'blur(2px)',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                        }}
                    >
                        {image.hidden ? <EyeOff size={16} /> : <Eye size={16} />}
                    </div>

                    {/* Carousel Toggle - Circle background */}
                    <div
                        onClick={(e) => onToggleCarousel(e, image)}
                        style={{
                            cursor: 'pointer',
                            color: image.is_carousel ? '#4facfe' : 'white', // Blue if active
                            background: 'rgba(0, 0, 0, 0.5)',
                            borderRadius: '50%',
                            width: '28px',
                            height: '28px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backdropFilter: 'blur(2px)',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                        }}
                        title={image.is_carousel ? "Quitar del Carrusel" : "Añadir al Carrusel"}
                    >
                        <ImageIcon size={16} />
                    </div>
                </div>
            )}
        </div>
    );
};

export default ArtisticImageCard;
