import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../landing/Navbar';
import Footer from '../landing/Footer';

// Landing page is ALWAYS light — no ThemeProvider here.
// ThemeProvider is only used in DashboardLayout for the app.
const LandingLayout = () => (
    <div className="dk-landing min-h-screen flex flex-col bg-white text-slate-900">
        <Navbar />
        <main className="flex-1">
            <Outlet />
        </main>
        <Footer />
    </div>
);

export default LandingLayout;
