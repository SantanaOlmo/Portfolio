import { useMemo } from 'react';

import { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';

export const useArtisticImages = () => {
    const [images, setImages] = useState({ allImages: [], allTags: [], loading: true });

    useEffect(() => {
        const fetchImages = async () => {
            // Fetch with tags
            // Note: This relies on Supabase nested select with Many-to-Many
            // Syntax: select('*, tags(*)') might not work directly for M-M if not defined tightly.
            // Often it's: select('*, obra_tags(tags(*))')
            // Let's assume standard PostgREST:
            const { data, error } = await supabase
                .from('obras')
                .select('id, drive_id, titulo, url_directa, puntuacion, oculto, width, height, tags ( nombre, oculto ), rotation, crop_top, crop_right, crop_bottom, crop_left, ficha_tecnica, is_carousel')
                // Sort by Score (Desc), then by Title/ID
                .order('puntuacion', { ascending: false, nullsFirst: true })
                .order('id', { ascending: true }); // Tie breaker

            if (error) {
                console.error('Error fetching artistic images:', error);
                return;
            }

            // Transform data into flat structure with tags
            const flatImages = [];
            const tagSet = new Set();

            const normalize = (str) => str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

            // Pre-process and sort in JS
            const sortedData = (data || []).sort((a, b) => {
                const scoreA = a.puntuacion || 0;
                const scoreB = b.puntuacion || 0;
                if (scoreA === scoreB) return 0;
                if (scoreA === 0) return 1;
                if (scoreB === 0) return -1;
                return scoreB - scoreA;
            });

            // Base API URL for Backend Proxy
            const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';

            sortedData.forEach(item => {
                const { id, drive_id, url_directa, titulo, tags, puntuacion, oculto, width, height, rotation, crop_top, crop_right, crop_bottom, crop_left, ficha_tecnica, is_carousel } = item;

                // Construct Proxy URL if drive_id exists
                const proxyUrl = drive_id
                    ? `${apiUrl}/api/portfolio/drive/image/${drive_id}`
                    : url_directa;

                // tags is an array of objects from DB
                const formattedTags = tags.map(t => ({
                    name: t.nombre,
                    hidden: t.oculto || false
                }));

                const tagNames = formattedTags.map(t => t.name);

                // Add to unique tag set
                tagNames.forEach(t => tagSet.add(t));

                flatImages.push({
                    id: id,
                    drive_id: drive_id,
                    url: proxyUrl,
                    originalUrl: url_directa,
                    title: titulo,
                    tags: tagNames,
                    tagsDetails: formattedTags,
                    normalizedTags: tagNames.map(normalize),
                    score: puntuacion || 0,
                    hidden: oculto || false,
                    width: width || 1000,
                    height: height || 1000,
                    // New Fields
                    is_carousel: is_carousel || false,
                    rotation: rotation || 0,
                    crop_top: crop_top || 0,
                    crop_right: crop_right || 0,
                    crop_bottom: crop_bottom || 0,
                    crop_left: crop_left || 0,
                    ficha_tecnica: ficha_tecnica || {}
                });
            });

            // Sort tags alphabetically
            const uniqueTags = Array.from(tagSet).sort();

            setImages({
                allImages: flatImages,
                allTags: uniqueTags,
                loading: false // Data ready
            });
        };

        fetchImages();
    }, []);

    return images;
};

