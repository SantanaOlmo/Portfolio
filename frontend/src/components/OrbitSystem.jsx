import React, { useState, useEffect, useRef } from 'react';
import '../styles/OrbitSystem.css';
import meHero from '../assets/img/me_hero.png';

// Dynamically load all svgs from the orbit folder
const iconsModules = import.meta.glob('../assets/icons/orbit/*.svg', { eager: true, as: 'url' });

// Convert to array of objects { url, name } to identify specific icons
const icons = Object.entries(iconsModules).map(([path, url]) => {
    // Extract filename without extension (e.g., "../assets/icons/orbit/react.svg" -> "react")
    const name = path.split('/').pop().split('.')[0].toLowerCase();
    return { url, name };
});

const OrbitSystem = () => {
    const [rotation, setRotation] = useState(0);
    const [isHovered, setIsHovered] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [startX, setStartX] = useState(0);
    const [startRotation, setStartRotation] = useState(0);

    const requestRef = useRef();
    const previousTimeRef = useRef();

    // INITIAL SPIN LOGIC: Start with high velocity
    const velocityRef = useRef(10); // Start fast (10 degrees/frame)

    const normalSpeed = 0.1; // Reduced speed as requested
    const slowSpeed = 0.02; // Roughly quarter of normal

    const animate = (time) => {
        if (previousTimeRef.current !== undefined) {
            if (!isDragging) {
                let currentSpeed;

                // If still in initial spin phase
                if (velocityRef.current > normalSpeed) {
                    currentSpeed = velocityRef.current;
                    velocityRef.current *= 0.96; // Friction/Decay
                } else {
                    // Regular speed processing
                    currentSpeed = isHovered ? slowSpeed : normalSpeed;
                }

                setRotation(prev => (prev + currentSpeed) % 360);
            }
        }
        previousTimeRef.current = time;
        requestRef.current = requestAnimationFrame(animate);
    };

    useEffect(() => {
        requestRef.current = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(requestRef.current);
    }, [isHovered, isDragging]);

    // Tilt state for dynamic scroll effect
    const [tilt, setTilt] = useState(-5); // Start looking from slightly above

    useEffect(() => {
        const handleScroll = () => {
            // Calculate tilt based on scroll position
            // Range: -5deg (top, front low) to 5deg (scrolled down, front high)
            const maxScroll = window.innerHeight;
            const scrollY = window.scrollY;
            const scrollRatio = Math.min(scrollY / maxScroll, 1);

            // Interpolate between -5 and 5
            const newTilt = -5 + (scrollRatio * 10);
            setTilt(newTilt);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleMouseDown = (e) => {
        setIsDragging(true);
        setStartX(e.clientX);
        setStartRotation(rotation);
    };

    const handleMouseMove = (e) => {
        if (!isDragging) return;
        const deltaX = e.clientX - startX;
        setRotation(startRotation + deltaX * 0.5); // Sensitivity
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    const handleWheel = (e) => {
        // Allow horizontal scroll (e.deltaX) or vertical scroll (e.deltaY) to rotate
        const delta = e.deltaX || e.deltaY;
        setRotation(prev => prev + delta * 0.1);
    };

    const radius = 350; // Radius of orbit
    const anglePerIcon = icons.length > 0 ? 360 / icons.length : 0;

    return (
        <div
            className="orbit-container"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => { setIsHovered(false); setIsDragging(false); }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onWheel={handleWheel}
        >
            <div className="orbit-scaler">
                <div className="orbit-center">
                    {/* Central Image */}
                    <img src={meHero} alt="Me" className="center-img" />
                </div>

                <div className="orbit-ring" style={{ transform: `rotateX(${tilt}deg) rotateY(${rotation}deg)` }}>
                    {icons.map((icon, index) => {
                        const angle = index * anglePerIcon;
                        const shouldHaveBackground = ['mysql', 'react', 'java'].some(name => icon.name.includes(name));

                        // DEPTH OF FIELD LOGIC
                        // Calculate position in radians
                        const totalRotation = rotation + angle;
                        const rad = totalRotation * (Math.PI / 180);

                        // Cosine gives us Z-depth relative to camera (assuming standard 0 deg start)
                        // cos(0) = 1 (Front), cos(180) = -1 (Back)
                        const zDepth = Math.cos(rad);

                        // Blur only if partially behind (zDepth < 0.2)
                        // Max blur = 2px at zDepth = -1
                        const blurAmount = zDepth < 0.2 ? Math.abs(Math.min(0, zDepth - 0.2)) * 2 : 0;

                        return (
                            <div
                                key={index}
                                className={`orbit-item ${shouldHaveBackground ? 'with-bg' : ''}`}
                                style={{
                                    transform: `rotateY(${angle}deg) translateZ(${radius}px) rotateY(${-angle - rotation}deg) rotateX(${-tilt}deg)`,
                                    filter: `blur(${blurAmount}px)`, // Apply depth blur
                                    // opacity removed
                                }}
                            >
                                <img src={icon.url} alt={icon.name} />
                                <div className="orbit-tooltip">{icon.name}</div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default OrbitSystem;
