import React from 'react';
import { useLanguage } from '../context/LanguageContext';

const About = () => {
    const { t } = useLanguage();
    return (
        <div style={{ paddingTop: 'var(--header-height)', padding: '20px', minHeight: '80vh', color: 'var(--color-text-primary)' }}>
            <h1>{t('aboutTitle')}</h1>
            <p>{t('aboutDesc')}</p>
        </div>
    );
};

export default About;
