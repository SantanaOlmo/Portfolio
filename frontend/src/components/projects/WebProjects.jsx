import React from 'react';
import Footer from '../Footer';

const WebProjects = ({ expanded }) => {
    return (
        <div style={{
            height: '100%', // Ensure consistent height for centering
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            // Always align to top
            justifyContent: 'flex-start',
            alignItems: 'center',
            width: '100vw', // AGGRESSIVE FIX: Lock width to viewport to prevent reflow
            overflowX: 'hidden',
            position: 'relative'
        }}>
            {/* SPLIT TITLE (Bottom Right) */}
            <div style={{
                position: 'absolute',
                bottom: '40px',
                right: '25px', // 5px padding + 20px safe area
                opacity: expanded ? 0 : 1,
                transform: expanded ? 'translateY(20px)' : 'translateY(0)',
                transition: 'all 0.4s ease', // Faster transition
                pointerEvents: expanded ? 'none' : 'auto',
                zIndex: 20,
                textAlign: 'right'
            }}>
                <h2 className="bbh-hegarty-regular" style={{
                    fontSize: '3rem',
                    fontWeight: 'bold',
                    margin: 0,
                    textTransform: 'uppercase',
                    color: '#fff',
                    textShadow: '0 2px 4px rgba(0,0,0,0.4)',
                    lineHeight: 1
                }}>
                    PROYECTOS WEB
                </h2>
            </div>

            {/* GALLERY TITLE (Top Center) - Absolute to prevent CLS */}
            <div style={{
                position: 'absolute',
                top: '50px',
                left: 0,
                width: '100%',
                textAlign: 'center',
                opacity: expanded ? 1 : 0,
                transform: expanded ? 'translateX(0)' : 'translateX(-100vw)', // Slide from left
                transition: expanded ? 'all 0.5s cubic-bezier(0.25, 1, 0.5, 1) 0.2s' : 'all 0s',
                pointerEvents: expanded ? 'auto' : 'none',
                zIndex: 15
            }}>
                <h1 className="bbh-hegarty-regular" style={{
                    fontSize: '3rem',
                    color: '#333', // Use dark text for web section if background is light? Or stick to white?
                    // The Artistic section used consistent White text on dark bg. 
                    // Let's assume Web Projects uses standard text color or theme.
                    // Checking existing: it didn't specify color, inherited. 
                    // Let's safe-guard with inherit or theme var if possible, but hardcoding #333 for contrast vs lightness might be risky if theme is dark.
                    // Reverting to 'inherit' or 'var(--color-text-primary)' is safer.
                    color: 'var(--color-text-primary)',
                    fontWeight: '700',
                    margin: 0,
                    textTransform: 'uppercase',
                    letterSpacing: '2px'
                }}>
                    PROYECTOS WEB
                </h1>
            </div>

            <div style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                width: '100%',
                paddingTop: '160px', // Reserve header space
                opacity: expanded ? 1 : 0,
                transition: 'opacity 0.3s ease 0.2s' // Fade in content after expansion
            }}>
                {expanded && (
                    <div style={{ padding: '20px', textAlign: 'center' }}>
                        {/* Placeholder Content */}
                        <p>Contenido de Proyectos Web...</p>
                        <div style={{ height: '800px' }}></div>
                    </div>
                )}
            </div>

            {/* Show Footer only when expanded */}
            {expanded && <Footer />}
        </div>
    );
};

export default WebProjects;
