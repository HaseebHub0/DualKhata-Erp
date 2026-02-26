import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowRight, ChevronDown, Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const Navbar = () => {
    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();
    const isLight = theme === 'light';
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState(null);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleSectionNav = (sectionId) => {
        if (window.location.pathname !== '/') {
            navigate('/');
            setTimeout(() => {
                document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
            }, 300);
        } else {
            document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }
        setIsMobileMenuOpen(false);
    };

    const navLinks = [
        {
            name: 'Product',
            dropdown: [
                { name: 'Features', action: () => handleSectionNav('features') },
                { name: 'Modules', action: () => handleSectionNav('modules') },
                { name: 'How It Works', action: () => handleSectionNav('how-it-works') },
                { name: 'Why DualKhata', action: () => handleSectionNav('why') },
            ]
        },
        { name: 'Pricing', action: () => handleSectionNav('pricing') },
        { name: 'Testimonials', action: () => handleSectionNav('testimonials') },
        { name: 'Blog', href: '/blog' },
        { name: 'FAQ', action: () => handleSectionNav('faq') },
        { name: 'Contact', href: '/contact' },
    ];

    return (
        <nav
            className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${isScrolled
                    ? isLight
                        ? 'py-3 bg-white/97 backdrop-blur-lg shadow-lg shadow-black/5 border-b border-slate-200'
                        : 'py-3 bg-slate-950/95 backdrop-blur-lg shadow-lg shadow-black/20 border-b border-slate-800'
                    : isLight
                        ? 'py-5 bg-white/80 backdrop-blur-md border-b border-slate-100'
                        : 'py-5 bg-slate-950/70 backdrop-blur-md border-b border-transparent'
                }`}
        >
            <div className="container mx-auto px-6 flex items-center justify-between">
                {/* Logo */}
                <Link to="/" className="flex items-center gap-2.5 group cursor-pointer">
                    <div className="w-9 h-9 bg-primary flex items-center justify-center shadow-lg shadow-primary/30 group-hover:scale-110 transition-transform duration-300">
                        <span className="text-white font-poppins font-black text-lg">DK</span>
                    </div>
                    <span className={`text-xl font-poppins font-bold tracking-tight transition-colors duration-300 ${isLight ? 'text-slate-900' : 'text-white'} group-hover:text-primary`}>
                        DualKhata
                    </span>
                </Link>

                {/* Desktop Links */}
                <div className="hidden md:flex items-center gap-1">
                    {navLinks.map((link) => (
                        link.dropdown ? (
                            <div
                                key={link.name}
                                className="relative"
                                onMouseEnter={() => setActiveDropdown(link.name)}
                                onMouseLeave={() => setActiveDropdown(null)}
                            >
                                <button
                                    className={`flex items-center gap-1 px-4 py-2 text-sm font-medium transition-colors duration-200 text-slate-400 hover:text-primary`}
                                >
                                    {link.name}
                                    <ChevronDown size={14} className={`transition-transform ${activeDropdown === link.name ? 'rotate-180' : ''}`} />
                                </button>
                                <AnimatePresence>
                                    {activeDropdown === link.name && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 8, scale: 0.95 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: 8, scale: 0.95 }}
                                            transition={{ duration: 0.15 }}
                                            className="absolute top-full left-0 mt-2 w-52 bg-slate-900 border border-slate-800 shadow-2xl shadow-black/30 py-2 z-50 rounded-xl"
                                        >
                                            {link.dropdown.map((item) => (
                                                <button
                                                    key={item.name}
                                                    onClick={item.action}
                                                    className="w-full text-left px-4 py-2.5 text-sm text-slate-400 hover:text-primary hover:bg-primary/10 transition-colors flex items-center gap-2 group"
                                                >
                                                    <div className="w-0 h-0.5 bg-primary group-hover:w-2 transition-all" />
                                                    {item.name}
                                                </button>
                                            ))}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        ) : link.href ? (
                            <Link
                                key={link.name}
                                to={link.href}
                                className={`px-4 py-2 text-sm font-medium transition-colors duration-200 relative group text-slate-600 hover:text-primary`}
                            >
                                {link.name}
                                <span className="absolute bottom-1 left-4 right-4 h-0.5 bg-primary scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
                            </Link>
                        ) : (
                            <button
                                key={link.name}
                                onClick={link.action}
                                className={`px-4 py-2 text-sm font-medium transition-colors duration-200 relative group text-slate-400 hover:text-primary`}
                            >
                                {link.name}
                                <span className="absolute bottom-1 left-4 right-4 h-0.5 bg-primary scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
                            </button>
                        )
                    ))}
                </div>

                {/* Action Buttons */}
                <div className="hidden md:flex items-center gap-2">
                    {/* Theme Toggle */}
                    <motion.button
                        onClick={toggleTheme}
                        whileTap={{ scale: 0.88 }}
                        title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
                        className={`btn-press relative w-9 h-9 flex items-center justify-center transition-all overflow-hidden
                            ${isLight ? 'text-slate-600 hover:text-primary hover:bg-slate-100' : 'text-slate-400 hover:text-primary hover:bg-slate-800'}`}
                    >
                        <AnimatePresence mode="wait">
                            {isLight
                                ? <motion.div key="moon" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}><Moon size={17} /></motion.div>
                                : <motion.div key="sun" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}><Sun size={17} /></motion.div>
                            }
                        </AnimatePresence>
                    </motion.button>

                    <Link
                        to="/login"
                        className={`text-sm font-medium px-3 py-2 transition-colors btn-press relative overflow-hidden ${isLight ? 'text-slate-600 hover:text-primary' : 'text-slate-400 hover:text-primary'}`}
                    >
                        Login
                    </Link>
                    <motion.button
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.93 }}
                        onClick={() => navigate('/register')}
                        className="btn-press relative overflow-hidden bg-primary text-white px-5 py-2.5 text-sm font-bold flex items-center gap-2 group shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-shadow"
                    >
                        Free Trial
                        <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
                    </motion.button>
                </div>

                {/* Mobile Toggle */}
                <button
                    className={`md:hidden p-2 transition-colors ${isLight ? 'text-slate-900' : 'text-slate-100'}`}
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                >
                    <AnimatePresence mode="wait">
                        {isMobileMenuOpen
                            ? <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}><X size={26} /></motion.div>
                            : <motion.div key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}><Menu size={26} /></motion.div>
                        }
                    </AnimatePresence>
                </button>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="md:hidden bg-slate-950 border-t border-slate-800 overflow-hidden shadow-2xl"
                    >
                        <div className="flex flex-col py-4">
                            {navLinks.map((link) => (
                                link.dropdown ? (
                                    <div key={link.name}>
                                        <div className="px-6 py-2 text-xs font-black uppercase tracking-widest text-slate-400 mt-3">{link.name}</div>
                                        {link.dropdown.map((item) => (
                                            <button
                                                key={item.name}
                                                onClick={item.action}
                                                className="w-full text-left px-8 py-2.5 text-sm text-slate-400 hover:text-primary hover:bg-primary/10 transition-colors"
                                            >
                                                {item.name}
                                            </button>
                                        ))}
                                    </div>
                                ) : link.href ? (
                                    <Link
                                        key={link.name}
                                        to={link.href}
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className="px-6 py-3 text-slate-700 hover:text-primary hover:bg-primary/5 transition-colors text-sm font-medium"
                                    >
                                        {link.name}
                                    </Link>
                                ) : (
                                    <button
                                        key={link.name}
                                        onClick={link.action}
                                        className="text-left px-6 py-3 text-slate-700 hover:text-primary hover:bg-primary/5 transition-colors text-sm font-medium"
                                    >
                                        {link.name}
                                    </button>
                                )
                            ))}
                            <div className="px-6 pt-4 mt-2 border-t border-slate-100 flex flex-col gap-3">
                                <Link to="/login" onClick={() => setIsMobileMenuOpen(false)} className="text-center py-2.5 text-sm font-medium text-slate-400 border border-slate-700 hover:border-primary hover:text-primary transition-colors rounded-xl">
                                    Login
                                </Link>
                                <Link to="/register" onClick={() => setIsMobileMenuOpen(false)} className="text-center bg-primary text-white py-3 text-sm font-bold hover:brightness-110 transition-all rounded-xl">
                                    Free Trial Shuru Karo
                                </Link>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};

export default Navbar;
