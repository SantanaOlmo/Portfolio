import React, { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { supabase } from '../services/supabase';
import { Link } from 'react-router-dom';

const Footer = () => {
    const { theme, toggleTheme } = useTheme();
    const { language, setLanguage, t } = useLanguage();
    const [user, setUser] = useState(null);

    useEffect(() => {
        // Check active session
        supabase.auth.getSession().then(({ data: { session } }) => {
            setUser(session?.user ?? null);
        });

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
        });

        return () => subscription.unsubscribe();
    }, []);

    return (
        <footer style={{
            backgroundColor: 'var(--color-bg-secondary)',
            color: 'var(--color-text-primary)',
            padding: '40px 20px',
            textAlign: 'center',
            marginTop: 'auto',
            transition: 'background-color 0.3s'
        }}>
            <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'center', gap: '20px', alignItems: 'center' }}>

                {/* Language Selector */}
                <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    style={{
                        padding: '5px 10px',
                        borderRadius: '5px',
                        border: '1px solid var(--color-text-secondary)',
                        backgroundColor: 'var(--color-bg-primary)',
                        color: 'var(--color-text-primary)',
                        cursor: 'pointer'
                    }}
                >
                    <option value="es">Español</option>
                    <option value="en">English</option>
                    <option value="fr">Français</option>
                    <option value="de">Deutsch</option>
                </select>

                {/* Theme Toggle - Moved to Right */}
                <button
                    onClick={toggleTheme}
                    style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: 'var(--color-text-primary)',
                        display: 'flex',
                        alignItems: 'center'
                    }}
                    title={theme === 'light' ? "Switch to Dark Mode" : "Switch to Light Mode"}
                >
                    {theme === 'light' ? <Moon size={24} /> : <Sun size={24} />}
                </button>
            </div>

            {/* Extra Info Links */}
            <div style={{ marginBottom: '15px', display: 'flex', justifyContent: 'center', gap: '20px', fontSize: '0.9rem' }}>
                <Link to="/sitemap" style={{ color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Mapa del sitio</Link>
                <Link to="/cookies" style={{ color: 'var(--color-text-secondary)', textDecoration: 'none' }}>Uso de cookies</Link>
            </div>

            <p>&copy; {new Date().getFullYear()} Mi Portafolio. {t('footerRights')}</p>

            {/* Admin Login Link */}
            <div style={{ marginTop: '10px', fontSize: '0.8rem' }}>
                <Link to={user ? "/admin" : "/login"} style={{ color: 'var(--color-text-secondary)', textDecoration: 'none', opacity: 0.5 }}>
                    {user ? "Admin" : "Login"}
                </Link>
            </div>
        </footer>
    );
};

export default Footer;
