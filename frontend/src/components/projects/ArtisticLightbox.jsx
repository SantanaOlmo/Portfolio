import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom'; // Import ReactDOM for Portal
import { supabase } from '../../services/supabase';
import '../../styles/ArtisticLightbox.css';
import { Info } from 'lucide-react';

const ArtisticLightbox = ({ image, onClose, user, onUpdate }) => {
    // ---- State ----
    const [rotation, setRotation] = useState(0);
    const [crop, setCrop] = useState({ top: 0, right: 0, bottom: 0, left: 0 });
    const [meta, setMeta] = useState({
        titulo: '',
        anio: '',
        tecnicas: '',
        medidas: '',
        descripcion: ''
    });

    const [isCropMode, setIsCropMode] = useState(false);
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
    const [notification, setNotification] = useState(null);
    const [showMobileInfo, setShowMobileInfo] = useState(false);

    // Initial Load
    useEffect(() => {
        if (image) {
            setRotation(image.rotation || 0);
            setCrop({
                top: image.crop_top || 0,
                right: image.crop_right || 0,
                bottom: image.crop_bottom || 0,
                left: image.crop_left || 0
            });
            setMeta({
                titulo: image.ficha_tecnica?.titulo || '',
                anio: image.ficha_tecnica?.anio || '',
                tecnicas: image.ficha_tecnica?.tecnicas || '',
                medidas: image.ficha_tecnica?.medidas || '',
                descripcion: image.ficha_tecnica?.descripcion || ''
            });
            setHasUnsavedChanges(false);
            setIsCropMode(false);
            setNotification(null);
            setShowMobileInfo(false);

            // Lock Body Scroll
            document.body.style.overflow = 'hidden';
        } else {
            // Unlock Body Scroll
            document.body.style.overflow = '';
        }

        return () => {
            document.body.style.overflow = '';
        };
    }, [image]);

    // ... (rest of the component logic kept same until return) ...

    /* I need to keep the logic for rotation/crop etc because I'm replacing the whole file structure or a large chunk? 
       Wait, replacing up to line 333 involves existing logic.
       I should try to Replace imports and the Return statement separately if possible, or careful chunks.
       Or I can replace the whole file if I have it. I have it from the view_file call.
       Let's replace imports first, then the return.
    */

    // ... EXISTING LOGIC ...
    // (I will actually use replace_file_content to wrap the return in Portal)

    /* 
       Wait, I need to insert ReactDOM import at top.
       Then wrap return in Portal.
       Then add scroll lock effect.
    */


    // Cleanup notification timer
    useEffect(() => {
        let timer;
        if (notification) {
            timer = setTimeout(() => {
                setNotification(null);
            }, 3000);
        }
        return () => clearTimeout(timer);
    }, [notification]);

    if (!image) return null;

    // ---- Admin Check ----
    const isAdmin = user && (
        user.email?.toLowerCase().trim() === 'alberto16166@alumnos.ilerna.com' ||
        user.email?.toLowerCase().trim() === 'alberto16166@gmail.com' ||
        user.role === 'admin'
    );

    const hasContent = Object.values(meta).some(val => val && val.trim() !== '');
    const showInfo = isAdmin || hasContent;

    // ---- Helpers for Visual Crop Mapping ----
    const getVisualCropValue = (visualSide) => {
        const r = ((rotation % 360) + 360) % 360;
        let dataSide = visualSide;

        if (r === 90) {
            if (visualSide === 'top') dataSide = 'left';
            else if (visualSide === 'right') dataSide = 'top';
            else if (visualSide === 'bottom') dataSide = 'right';
            else if (visualSide === 'left') dataSide = 'bottom';
        } else if (r === 180) {
            if (visualSide === 'top') dataSide = 'bottom';
            else if (visualSide === 'right') dataSide = 'left';
            else if (visualSide === 'bottom') dataSide = 'top';
            else if (visualSide === 'left') dataSide = 'right';
        } else if (r === 270) {
            if (visualSide === 'top') dataSide = 'right';
            else if (visualSide === 'right') dataSide = 'bottom';
            else if (visualSide === 'bottom') dataSide = 'left';
            else if (visualSide === 'left') dataSide = 'top';
        }

        return crop[dataSide];
    };

    const updateCropFromVisual = (visualSide, value) => {
        const r = ((rotation % 360) + 360) % 360;
        let dataSide = visualSide;

        if (r === 90) {
            if (visualSide === 'top') dataSide = 'left';
            else if (visualSide === 'right') dataSide = 'top';
            else if (visualSide === 'bottom') dataSide = 'right';
            else if (visualSide === 'left') dataSide = 'bottom';
        } else if (r === 180) {
            if (visualSide === 'top') dataSide = 'bottom';
            else if (visualSide === 'right') dataSide = 'left';
            else if (visualSide === 'bottom') dataSide = 'top';
            else if (visualSide === 'left') dataSide = 'right';
        } else if (r === 270) {
            if (visualSide === 'top') dataSide = 'right';
            else if (visualSide === 'right') dataSide = 'bottom';
            else if (visualSide === 'bottom') dataSide = 'left';
            else if (visualSide === 'left') dataSide = 'top';
        }

        setCrop(prev => ({ ...prev, [dataSide]: parseInt(value) || 0 }));
        setHasUnsavedChanges(true);
    };


    // ---- Handlers ----
    const handleRotateLeft = () => { setRotation(prev => (prev - 90)); setHasUnsavedChanges(true); };
    const handleRotateRight = () => { setRotation(prev => (prev + 90)); setHasUnsavedChanges(true); };

    // Note: handleCropChange is now internal to updateCropFromVisual for logic, but we can keep simple one for direct updates if needed.
    // But we use mapping now.

    const handleMetaChange = (field, value) => {
        setMeta(prev => ({ ...prev, [field]: value }));
        setHasUnsavedChanges(true);
    };

    const handleSave = async () => {
        try {
            const normalizedRotation = rotation % 360;
            const updates = {
                rotation: normalizedRotation,
                crop_top: crop.top,
                crop_right: crop.right,
                crop_bottom: crop.bottom,
                crop_left: crop.left,
                ficha_tecnica: meta
            };

            const { error } = await supabase.from('obras').update(updates).eq('id', image.id);
            if (error) throw error;

            // Notify parent to update gallery grid
            if (onUpdate) onUpdate(image.id, updates);

            setHasUnsavedChanges(false);
            setIsCropMode(false);
            setNotification('Guardado con éxito');
        } catch (error) {
            console.error('Error saving:', error);
            alert('Error al guardar.');
        }
    };

    const getClipPath = () => `inset(${crop.top}% ${crop.right}% ${crop.bottom}% ${crop.left}%)`;

    // ---- Render Parts ----

    const renderControls = () => {
        if (!isAdmin) return null;

        return (
            <div className="lightbox-controls-area" onClick={(e) => e.stopPropagation()}>
                <div className="control-btn-group">
                    <button className="float-btn" onClick={() => setIsCropMode(!isCropMode)} title="Recortar">
                        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 17V1H5v4H1v2h4v10a2 2 0 0 0 2 2h10v4h2v-4h4v-2H7z" /></svg>
                        Crop
                    </button>

                    {/* Fixed Icons: Rot Left is Counter Clockwise, Rot Right is Clockwise */}
                    <button className="float-btn" onClick={handleRotateLeft} title="Rotar Izquierda (-90°)">
                        <svg viewBox="0 0 24 24" fill="currentColor">
                            <path d="M7.11 8.53L5.7 7.11C4.8 8.27 4.24 9.61 4.07 11h2.02c.14-.87.49-1.72 1.02-2.47zM6.09 13H4.07c.17 1.39.72 2.73 1.62 3.89l1.41-1.42c-.52-.75-.87-1.59-1.01-2.47zm1.01 5.32c1.16 1.15 2.53 1.91 3.99 2.19v-2.03c-.88-.28-1.75-.81-2.45-1.63L7.1 18.32zM13 4.07V1L8.45 5.55 13 10V6.09c2.84.48 5 2.94 5 5.91s-2.16 5.43-5 5.91v2.02c3.95-.49 7-3.85 7-7.93s-3.05-7.44-7-7.93z" />
                        </svg>
                        L
                    </button>

                    <button className="float-btn" onClick={handleRotateRight} title="Rotar Derecha (+90°)">
                        <svg viewBox="0 0 24 24" fill="currentColor" style={{ transform: 'scaleX(-1)' }}>
                            <path d="M7.11 8.53L5.7 7.11C4.8 8.27 4.24 9.61 4.07 11h2.02c.14-.87.49-1.72 1.02-2.47zM6.09 13H4.07c.17 1.39.72 2.73 1.62 3.89l1.41-1.42c-.52-.75-.87-1.59-1.01-2.47zm1.01 5.32c1.16 1.15 2.53 1.91 3.99 2.19v-2.03c-.88-.28-1.75-.81-2.45-1.63L7.1 18.32zM13 4.07V1L8.45 5.55 13 10V6.09c2.84.48 5 2.94 5 5.91s-2.16 5.43-5 5.91v2.02c3.95-.49 7-3.85 7-7.93s-3.05-7.44-7-7.93z" />
                        </svg>
                        R
                    </button>
                </div>
            </div>
        );
    };

    const renderImage = () => {
        return (
            <div className="lightbox-image-area">
                {isAdmin && isCropMode && (
                    <div className="crop-panel" onClick={e => e.stopPropagation()}>
                        <div className="crop-row">
                            <label>Top: {getVisualCropValue('top')}%</label>
                            <input type="range" min="0" max="50" value={getVisualCropValue('top')} onChange={(e) => updateCropFromVisual('top', e.target.value)} />
                        </div>
                        <div className="crop-row">
                            <label>Right: {getVisualCropValue('right')}%</label>
                            <input type="range" min="0" max="50" value={getVisualCropValue('right')} onChange={(e) => updateCropFromVisual('right', e.target.value)} />
                        </div>
                        <div className="crop-row">
                            <label>Bottom: {getVisualCropValue('bottom')}%</label>
                            <input type="range" min="0" max="50" value={getVisualCropValue('bottom')} onChange={(e) => updateCropFromVisual('bottom', e.target.value)} />
                        </div>
                        <div className="crop-row">
                            <label>Left: {getVisualCropValue('left')}%</label>
                            <input type="range" min="0" max="50" value={getVisualCropValue('left')} onChange={(e) => updateCropFromVisual('left', e.target.value)} />
                        </div>
                        <div className="crop-btns">
                            <button className="btn-mini btn-cancel" onClick={() => setIsCropMode(false)}>Cerrar</button>
                        </div>
                    </div>
                )}

                <div className="lightbox-image-container">
                    <img
                        src={image.url}
                        alt={image.title || 'Artwork'}
                        className={`lightbox-image ${isCropMode ? 'cropping' : ''}`}
                        style={{
                            transform: `rotate(${rotation}deg)`,
                            clipPath: getClipPath()
                        }}
                        onClick={e => e.stopPropagation()}
                    />
                </div>
            </div>
        );
    };

    const renderInfo = () => {
        if (!showInfo) return null;

        return (
            <div className={`lightbox-info-area ${showMobileInfo ? 'mobile-visible' : ''}`} onClick={e => e.stopPropagation()}>
                <div className={`cartela-card ${!isAdmin ? 'read-only' : ''}`}>

                    {/* Mobile Close Button (X) */}
                    <button className="cartela-close-mobile" onClick={() => setShowMobileInfo(false)}>&times;</button>

                    <div className="cartela-head">
                        {isAdmin ? (
                            <input
                                className="cartela-input cartela-title"
                                placeholder="Título Obra"
                                value={meta.titulo || ''}
                                onChange={e => handleMetaChange('titulo', e.target.value)}
                            />
                        ) : (
                            meta.titulo && <h2 className="cartela-title">{meta.titulo}</h2>
                        )}

                        {isAdmin ? (
                            <input
                                className="cartela-input cartela-year"
                                placeholder="Año"
                                value={meta.anio || ''}
                                onChange={e => handleMetaChange('anio', e.target.value)}
                            />
                        ) : (
                            meta.anio && <span className="cartela-year">{meta.anio}</span>
                        )}
                    </div>

                    {(isAdmin || meta.tecnicas) && (
                        <div className="cartela-field">
                            <div className="cartela-field-label">Técnica</div>
                            {isAdmin ? (
                                <input className="cartela-input cartela-text" placeholder="Ej. Acuarela" value={meta.tecnicas || ''} onChange={e => handleMetaChange('tecnicas', e.target.value)} />
                            ) : <div className="cartela-text">{meta.tecnicas}</div>}
                        </div>
                    )}

                    {(isAdmin || meta.medidas) && (
                        <div className="cartela-field">
                            <div className="cartela-field-label">Medidas</div>
                            {isAdmin ? (
                                <input className="cartela-input cartela-text" placeholder="Ej. 20x30 cm" value={meta.medidas || ''} onChange={e => handleMetaChange('medidas', e.target.value)} />
                            ) : <div className="cartela-text">{meta.medidas}</div>}
                        </div>
                    )}

                    {(isAdmin || meta.descripcion) && (
                        <div className="cartela-field">
                            <div className="cartela-field-label">Descripción</div>
                            {isAdmin ? (
                                <textarea className="cartela-textarea cartela-text" placeholder="Descripción..." value={meta.descripcion || ''} onChange={e => handleMetaChange('descripcion', e.target.value)} />
                            ) : <div className="cartela-text">{meta.descripcion}</div>}
                        </div>
                    )}

                    {isAdmin && (
                        <button className={`btn-cartela-save ${hasUnsavedChanges ? 'active' : ''}`} onClick={handleSave}>
                            {hasUnsavedChanges ? 'Guardar Cambios' : 'Datos Guardados'}
                        </button>
                    )}
                </div>
            </div>
        );
    };

    return ReactDOM.createPortal(
        <div className="lightbox-overlay" onClick={onClose}>
            <button className="lightbox-close-btn" onClick={onClose}>&times;</button>

            <div className={`lightbox-main-layout ${showInfo ? 'has-info' : ''}`}>
                {renderControls()}
                {renderImage()}
                {renderInfo()}
            </div>

            {/* Mobile Toggle Button (Visible only on small screens) */}
            {showInfo && !showMobileInfo && (
                <button className="mobile-info-toggle" onClick={(e) => { e.stopPropagation(); setShowMobileInfo(true); }}>
                    <Info size={24} />
                    <span>Ficha</span>
                </button>
            )}

            {notification && (
                <div className="lightbox-notification">
                    {notification}
                </div>
            )}
        </div>,
        document.body
    );
};

export default ArtisticLightbox;
