import React from 'react';

const ArtisticProjectsHeader = ({ expanded, titleText = "PROYECTOS ARTÍSTICOS" }) => {
    return (
        <>
            {/* Split View Title - Bottom Left, Fades Out */}
            <h1 className="bbh-hegarty-regular" style={{
                position: 'absolute',
                bottom: '40px',
                left: '20px',
                fontSize: '4rem',
                color: '#ffffff',
                fontWeight: '700',
                margin: 0,
                textTransform: 'uppercase',
                letterSpacing: '2px',
                textShadow: '0 2px 4px rgba(0,0,0,0.6)',
                textAlign: 'left',
                zIndex: 20,
                opacity: expanded ? 0 : 1,
                transform: expanded ? 'translateY(20px)' : 'translateY(0)',
                pointerEvents: 'none',
                transition: 'all 0.5s ease'
            }}>
                {titleText.split(' ').map((word, i) => (
                    <React.Fragment key={i}>
                        {word}<br />
                    </React.Fragment>
                ))}
            </h1>

            {/* Gallery View Title - Slides in from Right */}
            <div style={{
                textAlign: 'center',
                // Removed marginBottom to avoid affecting flow
                opacity: expanded ? 1 : 0,
                transform: expanded ? 'translateX(0)' : 'translateX(100vw)',
                // AGGRESSIVE FIX: 0.4s to fit in CLS Grace Period (< 0.5s)
                transition: expanded ? 'all 0.4s cubic-bezier(0.25, 1, 0.5, 1) 0.1s' : 'all 0s',
                // FIXED: Absolute positioning to prevent pushing content (CLS)
                position: 'absolute',
                top: '50px', // Center vertically within the 160px padding area
                left: 0,
                width: '100%',
                pointerEvents: expanded ? 'auto' : 'none',
                zIndex: 15
            }}>
                <h1 className="bbh-hegarty-regular" style={{
                    fontSize: '3rem',
                    color: '#ffffff',
                    fontWeight: '700',
                    margin: 0,
                    textTransform: 'uppercase',
                    letterSpacing: '2px',
                    textShadow: '0 2px 4px rgba(0,0,0,0.6)'
                }}>
                    {titleText}
                </h1>
            </div>
        </>
    );
};

export default ArtisticProjectsHeader;
