import React, { useState, useEffect } from 'react';
import { supabase } from '../../services/supabase';
import { Trash2 } from 'lucide-react';

const AdminCarouselManager = () => {
    const [carouselImages, setCarouselImages] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchCarouselImages = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('obras')
            .select('id, titulo, url_directa, drive_id')
            .eq('is_carousel', true)
            .order('titulo');

        if (error) {
            console.error('Error fetching carousel images:', error);
        } else {
            setCarouselImages(data || []);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchCarouselImages();
    }, []);

    const handleRemoveFromCarousel = async (id) => {
        const { error } = await supabase
            .from('obras')
            .update({ is_carousel: false })
            .eq('id', id);

        if (error) {
            alert('Error removing image');
        } else {
            // Optimistic update
            setCarouselImages(prev => prev.filter(img => img.id !== id));
        }
    };

    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';

    return (
        <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto', textAlign: 'left' }}>
            <h2>Gestor de Carrusel (Fondo Proyectos)</h2>
            <p style={{ marginBottom: '20px', color: '#666' }}>
                Estas imágenes aparecerán como fondo en la sección "Proyectos Artísticos".
                Selecciona más imágenes desde la galería principal pulsando el icono de imagen.
            </p>

            {loading ? <p>Cargando...</p> : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '20px' }}>
                    {carouselImages.length === 0 && <p>No hay imágenes en el carrusel.</p>}

                    {carouselImages.map(img => {
                        const proxyUrl = img.drive_id
                            ? `${apiUrl}/api/portfolio/drive/image/${img.drive_id}`
                            : img.url_directa;

                        return (
                            <div key={img.id} style={{ position: 'relative', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
                                <img
                                    src={proxyUrl}
                                    alt={img.titulo}
                                    style={{ width: '100%', height: '150px', objectFit: 'cover' }}
                                />
                                <div style={{ padding: '10px', background: 'white' }}>
                                    <p style={{ margin: 0, fontSize: '12px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{img.titulo || 'Sin título'}</p>
                                </div>
                                <button
                                    onClick={() => handleRemoveFromCarousel(img.id)}
                                    style={{
                                        position: 'absolute',
                                        top: '5px',
                                        right: '5px',
                                        background: 'rgba(255,0,0,0.8)',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '4px',
                                        padding: '5px',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center'
                                    }}
                                    title="Quitar del carrusel"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default AdminCarouselManager;
