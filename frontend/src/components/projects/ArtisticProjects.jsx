import React, { useState, useMemo, useEffect, useTransition } from 'react';
import { useArtisticImages } from '../../hooks/useArtisticImages';
import ArtisticGallery from './ArtisticGallery';
import Footer from '../Footer';
import { supabase } from '../../services/supabase';
import Loader from '../Loader';
import ArtisticProjectsHeader from './ArtisticProjectsHeader';
import ArtisticFilter from './ArtisticFilter';

const ArtisticProjects = ({ expanded }) => {
    const { allImages, allTags, loading } = useArtisticImages();
    const [selectedTags, setSelectedTags] = useState([]);
    const [user, setUser] = useState(null);
    const [isPending, startTransition] = useTransition(); // INP Optimization

    // INP FIX: Defer heavy layout changes (height: auto, overflow: visible)
    // until AFTER the expansion animation (400ms) completes.
    // This prevents the browser from doing a massive Reflow during the transition frame.
    const [layoutReady, setLayoutReady] = useState(expanded);

    useEffect(() => {
        let timeout;
        if (expanded) {
            // Wait for transition to finish before unlocking layout
            timeout = setTimeout(() => setLayoutReady(true), 400);
        } else {
            // Reset immediately when collapsing
            setLayoutReady(false);
        }
        return () => clearTimeout(timeout);
    }, [expanded]);

    // Auth Check
    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setUser(session?.user ?? null);
        });
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
        });
        return () => subscription.unsubscribe();
    }, []);

    // Filtering Logic
    const filteredImages = useMemo(() => {
        if (!allImages) return [];
        let visible = allImages;
        if (!user) {
            visible = visible.filter(img => !img.hidden);
        }
        if (selectedTags.length === 0) return visible;

        const normalize = (str) => str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const normalizedSelected = selectedTags.map(normalize);

        return visible.filter(img => {
            const imgTags = img.normalizedTags || [];
            return normalizedSelected.every(selTag => imgTags.includes(selTag));
        });
    }, [allImages, selectedTags, user]);

    // Available Tags Logic
    const availableTags = useMemo(() => {
        if (!filteredImages) return [];
        const tagMap = new Map();
        filteredImages.forEach(img => {
            if (img.tagsDetails) {
                img.tagsDetails.forEach(t => {
                    if (user || !t.hidden) tagMap.set(t.name, t);
                });
            } else {
                img.tags.forEach(t => tagMap.set(t, { name: t, hidden: false }));
            }
        });
        return Array.from(tagMap.values()).sort((a, b) => a.name.localeCompare(b.name));
    }, [filteredImages, user]);

    const toggleTag = (tagName) => {
        // AGGRESSIVE INP FIX: Mark this update as transition (low priority)
        // This ensures the click event finishes immediately (feedback), 
        // while the heavy filtering happens in the background.
        startTransition(() => {
            if (selectedTags.includes(tagName)) {
                setSelectedTags(prev => prev.filter(t => t !== tagName));
            } else {
                setSelectedTags(prev => [...prev, tagName]);
            }
        });
    };

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            width: '100%', // Fixed: Use percent to fit container, avoiding overflow in split view
            // IMPORTANT: Force height to viewport when not expanded to ensure bottom positioning works
            // INP FIX: Only switch to 'auto' after animation completes (layoutReady)
            height: layoutReady ? 'auto' : '100vh',
            minHeight: '100%',
            overflowY: layoutReady ? 'visible' : 'hidden', // Explicit Y overflow to avoid conflict with overflowX
            overflowX: 'hidden', // X overflow must be hidden
            boxSizing: 'border-box',
            position: 'relative', // Root relative context
        }}>
            {/* 
                Structure:
                1. Header (Titles)
                2. Filters
                3. Gallery
                4. Footer
            */}

            <div style={{
                position: 'relative',
                paddingTop: '160px',
                paddingBottom: '20px',
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-start'
            }}>
                <ArtisticProjectsHeader expanded={expanded} />

                <ArtisticFilter
                    availableTags={availableTags}
                    selectedTags={selectedTags}
                    toggleTag={toggleTag}
                    setSelectedTags={setSelectedTags}
                    expanded={expanded}
                />

                {/* Gallery Area */}
                <div style={{
                    flex: 1,
                    opacity: expanded ? 1 : 0,
                    // AGGRESSIVE FIX: 0.4s to fit in CLS Grace Period (< 0.5s)
                    transition: 'opacity 0.4s ease',
                    filter: expanded ? 'none' : 'blur(5px)',
                    padding: '0 20px',
                    pointerEvents: expanded ? 'auto' : 'none'
                }}>
                    <ArtisticGallery images={filteredImages} user={user} loading={loading} />
                </div>
            </div>

            {/* Footer */}
            {expanded && (
                <div style={{ width: '100%', marginTop: 'auto' }}>
                    <Footer />
                </div>
            )}
        </div>
    );
};

export default ArtisticProjects;
