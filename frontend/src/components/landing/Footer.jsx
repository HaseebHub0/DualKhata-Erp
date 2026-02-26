import React from 'react';
import { motion } from 'framer-motion';
import { Facebook, Twitter, Instagram, Linkedin, Mail, Phone, MapPin, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
    const year = new Date().getFullYear();

    return (
        <footer className="bg-slate-950 text-slate-400 font-poppins font-light">
            {/* Newsletter bar */}
            <div className="border-b border-slate-800 py-10 px-6">
                <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
                    <div>
                        <h3 className="text-white font-bold text-xl mb-1">Updates pe rehna chahte hain?</h3>
                        <p className="text-slate-500 text-sm">New features & tips seedha inbox mein.</p>
                    </div>
                    <div className="flex w-full md:w-auto">
                        <input
                            type="email"
                            placeholder="aapka@email.com"
                            className="bg-slate-900 border border-slate-700 text-white px-4 py-3 text-sm flex-1 md:w-72 focus:outline-none focus:border-primary transition-colors placeholder:text-slate-600"
                        />
                        <button className="bg-primary text-white px-6 py-3 text-sm font-bold hover:brightness-110 transition-all flex items-center gap-2 group">
                            Subscribe
                            <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Main Footer Grid */}
            <div className="py-16 px-6">
                <div className="container mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
                    {/* Brand Col */}
                    <div className="lg:col-span-2 space-y-6">
                        <Link to="/" className="flex items-center gap-2.5 group w-fit">
                            <div className="w-9 h-9 bg-primary flex items-center justify-center shadow-lg shadow-primary/30 group-hover:scale-110 transition-transform">
                                <span className="text-white font-poppins font-black text-lg">DK</span>
                            </div>
                            <span className="text-xl font-poppins font-bold tracking-tight text-white group-hover:text-primary transition-colors">
                                DualKhata
                            </span>
                        </Link>
                        <p className="text-sm leading-relaxed max-w-xs text-slate-500">
                            Pakistan's most powerful modular ERP & POS solution.
                            Built for businesses that want to scale with simplicity.
                        </p>
                        <div className="flex gap-3">
                            {[Facebook, Twitter, Instagram, Linkedin].map((Icon, i) => (
                                <motion.div
                                    key={i}
                                    whileHover={{ scale: 1.1, y: -2 }}
                                    className="w-9 h-9 bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 hover:bg-primary hover:text-white hover:border-primary transition-all cursor-pointer"
                                >
                                    <Icon size={16} />
                                </motion.div>
                            ))}
                        </div>
                    </div>

                    {/* Product Col */}
                    <div>
                        <h4 className="text-white font-semibold mb-5 text-sm uppercase tracking-widest">Product</h4>
                        <ul className="space-y-3 text-sm">
                            {[
                                { name: 'Features', path: '/' },
                                { name: 'Modules', path: '/' },
                                { name: 'Pricing', path: '/' },
                                { name: 'Changelog', path: '#' },
                                { name: 'Roadmap', path: '#' },
                            ].map((item) => (
                                <li key={item.name}>
                                    <Link to={item.path} className="hover:text-primary transition-colors group flex items-center gap-2">
                                        <div className="w-0 h-0.5 bg-primary group-hover:w-2 transition-all" />
                                        {item.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Company Col */}
                    <div>
                        <h4 className="text-white font-semibold mb-5 text-sm uppercase tracking-widest">Company</h4>
                        <ul className="space-y-3 text-sm">
                            {[
                                { name: 'About Us', path: '/about' },
                                { name: 'Contact', path: '/contact' },
                                { name: 'Blog', path: '#' },
                                { name: 'Careers', path: '#' },
                                { name: 'Partners', path: '#' },
                            ].map((item) => (
                                <li key={item.name}>
                                    <Link to={item.path} className="hover:text-primary transition-colors group flex items-center gap-2">
                                        <div className="w-0 h-0.5 bg-primary group-hover:w-2 transition-all" />
                                        {item.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact Col */}
                    <div>
                        <h4 className="text-white font-semibold mb-5 text-sm uppercase tracking-widest">Contact</h4>
                        <ul className="space-y-4 text-sm">
                            <li className="flex items-center gap-3 hover:text-primary transition-colors cursor-pointer">
                                <Mail size={15} className="text-primary flex-shrink-0" />
                                <span>contact@dualkhata.pk</span>
                            </li>
                            <li className="flex items-center gap-3 hover:text-primary transition-colors cursor-pointer">
                                <Phone size={15} className="text-primary flex-shrink-0" />
                                <span>+92 300 0000000</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <MapPin size={15} className="text-primary flex-shrink-0 mt-0.5" />
                                <span>Phase 7, Hayatabad, Peshawar</span>
                            </li>
                            <li className="pt-2">
                                <a
                                    href="https://wa.me/923000000000"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-2 bg-green-500/10 border border-green-500/30 text-green-400 text-xs font-bold px-3 py-2 hover:bg-green-500/20 transition-colors"
                                >
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                                    </svg>
                                    WhatsApp Support
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Bottom Bar */}
            <div className="border-t border-slate-800 py-6 px-6">
                <div className="container mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                        <span>© {year} DualSync Technologies.</span>
                        <span className="text-primary font-semibold">All rights reserved.</span>
                    </div>
                    <div className="flex gap-6">
                        <span className="hover:text-slate-300 transition-colors cursor-pointer">Terms of Service</span>
                        <span className="hover:text-slate-300 transition-colors cursor-pointer">Privacy Policy</span>
                        <span className="hover:text-slate-300 transition-colors cursor-pointer">Cookies</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="bg-primary/10 text-primary text-[10px] font-bold px-3 py-1 border border-primary/20 uppercase tracking-widest">
                            By DualSync Technologies
                        </span>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
