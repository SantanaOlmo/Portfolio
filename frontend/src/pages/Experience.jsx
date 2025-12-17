import React from 'react';
import { useLanguage } from '../context/LanguageContext';

const Experience = () => {
    const { t } = useLanguage();
    return (
        <div style={{ paddingTop: 'var(--header-height)', padding: '20px', minHeight: '80vh', color: 'var(--color-text-primary)' }}>
            <h1>{t('experienceTitle')}</h1>
            <p>{t('experienceDesc')}</p>
        </div>
    );
};

export default Experience;
