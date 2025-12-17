import React from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import '../styles/Header.css';

const Header = () => {
    const { t } = useLanguage();
    const location = useLocation();
    // Enable transparent header for Projects and Home (where Hero background exists)
    const isTransparent = ['/projects', '/'].includes(location.pathname);

    // Helper to apply active class
    const getLinkClass = ({ isActive }) => isActive ? "nav-link active" : "nav-link";

    const headerStyle = {
        background: isTransparent ? 'transparent' : undefined,
        boxShadow: isTransparent ? 'none' : undefined,
        // CSS Variables for dynamic styling
        '--header-text-color': isTransparent ? '#ffffff' : 'var(--color-text-primary)',
        '--header-text-shadow': isTransparent ? '0 0 10px rgba(0,0,0,0.5)' : 'none',
        '--header-active-border': isTransparent ? '#ffffff' : 'var(--color-text-primary)'
    };

    return (
        <header className="header" style={headerStyle}>
            <div className="header-logo">
                <Link to="/">Alberto Estepa Gómez</Link>
            </div>
            <nav className="header-nav">
                <NavLink to="/projects" className={getLinkClass}>{t('projects')}</NavLink>
                <NavLink to="/about" className={getLinkClass}>{t('about')}</NavLink>
                <NavLink to="/experience" className={getLinkClass}>{t('experience')}</NavLink>
            </nav>
        </header>
    );
};

export default Header;
