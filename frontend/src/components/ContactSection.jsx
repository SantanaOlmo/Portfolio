import React from 'react';
import '../styles/ContactSection.css';
import githubIcon from '../assets/icons/social_media/MdiGithub.svg';
import linkedinIcon from '../assets/icons/social_media/SkillIconsLinkedin.svg';
import gmailIcon from '../assets/icons/social_media/SkillIconsGmailLight.svg';
import whatsappIcon from '../assets/icons/social_media/LogosWhatsappIcon.svg';

const ContactSection = () => {
    return (
        <section id="contact" className="contact-section">
            <div className="contact-icons">
                <a href="https://github.com/SantanaOlmo" target="_blank" rel="noopener noreferrer" className="icon-link github">
                    <img src={githubIcon} alt="Github" style={{ width: 40, height: 40 }} />
                </a>
                <a href="mailto:alberto16166@gmail.com" className="icon-link gmail">
                    <img src={gmailIcon} alt="Gmail" style={{ width: 40, height: 40 }} />
                </a>
                <a href="https://wa.me/" target="_blank" rel="noopener noreferrer" className="icon-link whatsapp">
                    <img src={whatsappIcon} alt="WhatsApp" style={{ width: 40, height: 40 }} />
                </a>
                <a href="https://www.linkedin.com/feed/" target="_blank" rel="noopener noreferrer" className="icon-link linkedin">
                    <img src={linkedinIcon} alt="LinkedIn" style={{ width: 40, height: 40 }} />
                </a>
            </div>
        </section>
    );
};

export default ContactSection;
