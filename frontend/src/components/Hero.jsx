import React from 'react';
import '../styles/Hero.css';
import { useLanguage } from '../context/LanguageContext';
import OrbitSystem from './OrbitSystem';
import ContactSection from './ContactSection';
import bgHero from '../assets/img/background.png';

const Hero = () => {
    const { t } = useLanguage();
    return (
        <>
            <section className="hero">
                {/* Background Image - Absolute Bottom Layer */}
                <img src={bgHero} alt="Hero Background" className="hero-bg-img" />

                {/* Orbit System - Full Screen Layer */}
                <OrbitSystem />

                <div className="hero-content">

                </div>
            </section>
            <ContactSection />
        </>
    );
};

export default Hero;
