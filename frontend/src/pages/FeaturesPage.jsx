import React from 'react';
import { motion } from 'framer-motion';
import FeaturesGrid from '@/components/landing/FeaturesGrid';
import CTASection from '@/components/landing/CTASection';

const FeaturesPage = () => {
    return (
        <div className="pt-32 pb-20">
            <div className="container mx-auto px-6 mb-20">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-3xl"
                >
                    <h1 className="text-5xl md:text-7xl font-poppins font-light text-slate-900 mb-8">Modular Power.</h1>
                    <p className="text-xl text-slate-500 font-normal leading-relaxed">
                        DualKhata ko modularity ko dhiyaan mein rakh kar banaya gaya hai.
                        Aap sirf woh features enable karein jo aapke business ke liye zaroori hain.
                    </p>
                </motion.div>
            </div>

            <FeaturesGrid />

            {/* Detailed Feature 1 */}
            <div className="py-32 bg-slate-50 relative overflow-hidden">
                <div className="container mx-auto px-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-20 items-center">
                        <div>
                            <span className="text-primary font-bold tracking-widest uppercase text-xs mb-4 block">Inventory Control</span>
                            <h2 className="text-4xl md:text-5xl font-poppins font-light text-slate-900 mb-8">Live Stock Tracking</h2>
                            <p className="text-lg text-slate-600 font-normal leading-relaxed mb-8">
                                Har product ki history track karein. Batch numbers se expiry dates tak,
                                DualKhata aapko mukammal control deta hai. Real-time updates aapko stock-outs se bachate hain.
                            </p>
                            <ul className="space-y-4 mb-10">
                                {['Batch & Expiry Tracking', 'Multi-Warehouse Support', 'Low Stock Alerts', 'Barcode Integration'].map(item => (
                                    <li key={item} className="flex items-center gap-3 font-bold text-slate-700 text-sm">
                                        <span className="w-1.5 h-1.5 bg-primary rounded-full" />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="relative group">
                            <div className="absolute -inset-4 bg-primary/20 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                            <div className="bg-white p-2 shadow-2xl relative">
                                <div className="h-80 bg-slate-100 flex items-center justify-center text-slate-300 font-bold uppercase tracking-[0.2em] text-xs">
                                    Inventory Screenshot / Mockup
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Detailed Feature 2 */}
            <div className="py-32 bg-white">
                <div className="container mx-auto px-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-20 items-center">
                        <div className="order-2 md:order-1 relative group">
                            <div className="absolute -inset-4 bg-accent/20 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                            <div className="bg-white p-2 shadow-2xl relative">
                                <div className="h-80 bg-slate-100 flex items-center justify-center text-slate-300 font-bold uppercase tracking-[0.2em] text-xs">
                                    POS Screenshot / Mockup
                                </div>
                            </div>
                        </div>
                        <div className="order-1 md:order-2">
                            <span className="text-accent font-bold tracking-widest uppercase text-xs mb-4 block">Point of Sale</span>
                            <h2 className="text-4xl md:text-5xl font-poppins font-light text-slate-900 mb-8">Ultra-fast Checkouts</h2>
                            <p className="text-lg text-slate-600 font-normal leading-relaxed mb-8">
                                Offline capability ke saath rapid sales experience. Aapka counter kabhi ruka nahi rahay ga,
                                chahay internet ho ya na ho.
                            </p>
                            <ul className="space-y-4 mb-10">
                                {['Offline First Mode', 'WhatsApp Receipts', 'Loyalty Points', 'Multiple Payment Methods'].map(item => (
                                    <li key={item} className="flex items-center gap-3 font-bold text-slate-700 text-sm">
                                        <span className="w-1.5 h-1.5 bg-accent rounded-full" />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            <CTASection />
        </div>
    );
};

export default FeaturesPage;
