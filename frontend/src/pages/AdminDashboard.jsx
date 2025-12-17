import React from 'react';
import AdminCarouselManager from '../components/admin/AdminCarouselManager';

const AdminDashboard = () => {
    return (
        <div style={{ padding: '40px', textAlign: 'center' }}>
            <h1>Admin Dashboard</h1>
            <p>Welcome, Administrator.</p>
            <hr style={{ margin: '40px 0', border: 'none', borderTop: '1px solid #eee' }} />
            <AdminCarouselManager />
        </div>
    );
};

export default AdminDashboard;
