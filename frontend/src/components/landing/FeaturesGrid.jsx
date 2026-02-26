import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Zap, Package, Landmark, Users, Factory, MessageSquare, ShoppingCart, ArrowRight } from 'lucide-react';
import { ShimmerButton } from '../ui/shimmer-button';
import { Link } from 'react-router-dom';
import { SectionReveal } from './ScrollReveal';

const features = [
    { id: 1, icon: ShoppingCart, title: 'Point of Sale', description: 'Fast offline-capable POS for retail, restaurants & wholesale.', tag: 'Core', gradient: 'from-primary to-violet-600', accent: 'text-primary', glowColor: 'rgba(108,71,255,0.25)', details: ['Offline mode', 'Barcode scanning', 'Thermal printing'] },
    { id: 2, icon: Package, title: 'Inventory', description: 'Multi-warehouse stock, batches, expiry & real-time alerts.', tag: 'Core', gradient: 'from-violet-600 to-indigo-500', accent: 'text-violet-400', glowColor: 'rgba(139,92,246,0.25)', details: ['Multi-warehouse', 'Batch tracking', 'Low-stock alerts'] },
    { id: 3, icon: Landmark, title: 'Accounts', description: 'Trial Balance, P&L, Balance Sheet & bank reconciliation.', tag: 'Core', gradient: 'from-emerald-500 to-teal-500', accent: 'text-emerald-400', glowColor: 'rgba(16,185,129,0.25)', details: ['Double-entry', 'GST reporting', 'Bank sync'] },
    { id: 4, icon: Users, title: 'HR & Payroll', description: 'Employee management, attendance, salaries & performance.', tag: 'Add-on', gradient: 'from-orange-500 to-amber-500', accent: 'text-orange-400', glowColor: 'rgba(249,115,22,0.25)', details: ['Attendance', 'Payslips', 'Leave mgmt'] },
    { id: 5, icon: Factory, title: 'Manufacturing', description: 'BOM management, production orders & raw material costing.', tag: 'Add-on', gradient: 'from-blue-500 to-cyan-500', accent: 'text-blue-400', glowColor: 'rgba(59,130,246,0.25)', details: ['BOM management', 'Production track', 'Cost analysis'] },
    { id: 6, icon: MessageSquare, title: 'WhatsApp', description: 'Auto-send invoices, alerts and reports to customers.', tag: 'Add-on', gradient: 'from-green-500 to-emerald-600', accent: 'text-green-400', glowColor: 'rgba(34,197,94,0.25)', details: ['Invoice delivery', 'Payment reminders', 'Status alerts'] },
];

const card = {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }
};

/* 3D Tilt Card */
const TiltCard = ({ f }) => {
    const cardRef = useRef(null);
    const [tilt, setTilt] = useState({ x: 0, y: 0 });
    const [hovered, setHovered] = useState(false);

    const handleMouseMove = (e) => {
        const card = cardRef.current;
        if (!card) return;
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        setTilt({ x: y * 12, y: -x * 12 });
    };

    const handleMouseLeave = () => {
        setTilt({ x: 0, y: 0 });
        setHovered(false);
    };

    return (
        <motion.div
            ref={cardRef}
            variants={card}
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={handleMouseLeave}
            style={{
                transform: `perspective(800px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                transition: hovered ? 'transform 0.08s ease' : 'transform 0.5s ease',
                willChange: 'transform',
                boxShadow: hovered ? `0 20px 60px ${f.glowColor}, 0 8px 20px rgba(0,0,0,0.3)` : 'none',
            }}
            className="group bg-slate-800/50 border border-slate-700/50 p-6 flex flex-col gap-4 rounded-2xl cursor-default hover:border-slate-600 hover:bg-slate-800 transition-colors duration-300 relative overflow-hidden"
        >
            {/* Animated gradient border trace on hover */}
            {hovered && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 rounded-2xl pointer-events-none"
                    style={{
                        background: `linear-gradient(135deg, ${f.glowColor} 0%, transparent 60%)`,
                        opacity: 0.15,
                    }}
                />
            )}

            <div className="flex items-start justify-between relative z-10">
                <motion.div
                    whileHover={{ scale: 1.15, rotate: 5 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    className={`w-11 h-11 bg-gradient-to-br ${f.gradient} rounded-xl flex items-center justify-center text-white shadow-lg`}
                >
                    <f.icon size={18} />
                </motion.div>
                <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full ${f.tag === 'Core' ? 'bg-primary/15 text-primary border border-primary/20' : 'bg-orange-500/10 text-orange-400 border border-orange-500/20'}`}>
                    {f.tag}
                </span>
            </div>
            <div className="relative z-10">
                <h3 className="text-sm font-poppins font-bold text-slate-200 mb-1.5">{f.title}</h3>
                <p className="text-slate-500 font-light text-xs leading-relaxed">{f.description}</p>
            </div>
            <div className="flex flex-col gap-1 mt-auto relative z-10">
                {f.details.map((d, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0.6 }}
                        whileHover={{ opacity: 1, x: 3 }}
                        className="flex items-center gap-1.5 text-[10px] text-slate-600 transition-all"
                    >
                        <div className={`w-1.5 h-1.5 rounded-full bg-gradient-to-br ${f.gradient}`} />{d}
                    </motion.div>
                ))}
            </div>
            <motion.div
                initial={{ opacity: 0, x: -6 }}
                animate={hovered ? { opacity: 1, x: 0 } : { opacity: 0, x: -6 }}
                transition={{ duration: 0.2 }}
                className={`flex items-center gap-1 ${f.accent} text-xs font-semibold mt-1 relative z-10`}
            >
                Learn more <ArrowRight size={11} className={`${hovered ? 'translate-x-1' : ''} transition-transform`} />
            </motion.div>
        </motion.div>
    );
};

const FeaturesGrid = () => (
    <section id="features" className="py-24 px-6 bg-slate-900 overflow-hidden">
        <div className="container mx-auto max-w-6xl">

            {/* Header */}
            <div className="text-center mb-14">
                <SectionReveal>
                    <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 text-primary text-[11px] font-bold uppercase tracking-widest px-4 py-2 mb-6 rounded-full">
                        ✦ Features
                    </div>
                </SectionReveal>
                <SectionReveal delay={0.08}>
                    <h2 className="text-4xl md:text-5xl font-poppins font-light tracking-tight text-slate-200 mb-1">
                        Sab Kuch <span className="font-bold bg-gradient-to-r from-primary via-violet-400 to-accent bg-clip-text text-transparent">Ek Jagah</span>
                    </h2>
                </SectionReveal>
                <SectionReveal delay={0.16}>
                    <p className="text-slate-500 text-base max-w-sm mx-auto font-light mt-3">Complex tasks ko simple banaein. Growth pe focus karein.</p>
                </SectionReveal>
            </div>

            {/* Grid */}
            <motion.div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                variants={{ visible: { transition: { staggerChildren: 0.07 } } }}
                initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.1 }}
            >
                {features.map(f => <TiltCard key={f.id} f={f} />)}
            </motion.div>

            {/* Bottom CTA bar */}
            <SectionReveal delay={0.3}>
                <div className="mt-10 flex flex-col md:flex-row items-center justify-between gap-6 bg-slate-800/50 border border-slate-700/50 rounded-2xl p-7">
                    <div>
                        <div className="text-base font-poppins font-bold text-slate-200 mb-1">All modules included in your plan</div>
                        <p className="text-slate-500 text-xs font-light">Start with essentials, add more as your business grows. No hidden fees.</p>
                    </div>
                    <Link to="/register" className="flex-shrink-0">
                        <ShimmerButton shimmerColor="#fff" shimmerSize="0.08em" shimmerDuration="2.5s" borderRadius="100px" background="rgb(108,71,255)"
                            className="text-[13px] font-semibold h-11 px-7">
                            <span className="flex items-center gap-2">Sab Modules Dekhein <ArrowRight size={14} /></span>
                        </ShimmerButton>
                    </Link>
                </div>
            </SectionReveal>
        </div>
    </section>
);

export default FeaturesGrid;
