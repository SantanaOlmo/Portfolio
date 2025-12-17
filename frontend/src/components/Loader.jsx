import React from 'react';
import '../styles/Loader.css';

const Loader = () => {
    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '50px' }}>
            <div className="loader"></div>
        </div>
    );
};

export default Loader;
