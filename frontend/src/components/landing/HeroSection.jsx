import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion';
import { ArrowRight, Play, TrendingUp, Users, ShoppingCart, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ShimmerButton } from '../ui/shimmer-button';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/* ── Animated Counter ── */
const Counter = ({ to, suffix = '', prefix = '' }) => {
    const [count, setCount] = useState(0);
    const ref = useRef(null);
    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                let start = 0;
                const duration = 1800;
                const step = Math.ceil(to / (duration / 16));
                const timer = setInterval(() => {
                    start += step;
                    if (start >= to) { setCount(to); clearInterval(timer); }
                    else setCount(start);
                }, 16);
                observer.disconnect();
            }
        }, { threshold: 0.5 });
        if (ref.current) observer.observe(ref.current);
        return () => observer.disconnect();
    }, [to]);
    return <span ref={ref}>{prefix}{count.toLocaleString()}{suffix}</span>;
};

/* ── Floating Notification Card ── */
const FloatingNotification = () => (
    <motion.div
        initial={{ opacity: 0, x: 40, y: 10 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ delay: 1.2, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="absolute -right-4 top-8 z-20 bg-white border border-slate-100 rounded-2xl shadow-xl px-4 py-3 flex items-center gap-3 min-w-[200px]"
        style={{ animation: 'floatCard 4s ease-in-out infinite' }}
    >
        <div className="w-9 h-9 rounded-full bg-emerald-50 flex items-center justify-center flex-shrink-0">
            <TrendingUp size={16} className="text-emerald-500" />
        </div>
        <div>
            <div className="text-[10px] text-slate-400 font-medium">Today's Revenue</div>
            <div className="text-sm font-bold text-slate-900 font-poppins">Rs 84,200 <span className="text-emerald-500 text-[10px]">↑ 18%</span></div>
        </div>
    </motion.div>
);

/* ── Floating Alert Card ── */
const FloatingAlert = () => (
    <motion.div
        initial={{ opacity: 0, x: -40, y: 10 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ delay: 1.5, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="absolute -left-4 bottom-16 z-20 bg-white border border-slate-100 rounded-2xl shadow-xl px-4 py-3 flex items-center gap-3 min-w-[190px]"
        style={{ animation: 'floatCard2 5s ease-in-out infinite' }}
    >
        <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <CheckCircle2 size={16} className="text-primary" />
        </div>
        <div>
            <div className="text-[10px] text-slate-400 font-medium">New Order Placed</div>
            <div className="text-xs font-semibold text-slate-800">Ahmed Textile — #1247</div>
        </div>
    </motion.div>
);

/* ── In-hero Dashboard Screenshot mockup ── */
const AppScreenshot = () => (
    <div className="w-full bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Top bar */}
        <div className="flex items-center gap-1.5 px-4 py-3 border-b border-slate-100 bg-slate-50">
            <div className="w-3 h-3 rounded-full bg-red-400" />
            <div className="w-3 h-3 rounded-full bg-yellow-400" />
            <div className="w-3 h-3 rounded-full bg-green-400" />
            <div className="flex-1 mx-4">
                <div className="bg-white border border-slate-200 rounded-full px-3 py-0.5 text-[10px] text-slate-400 text-center w-48 mx-auto">app.dualkhata.pk</div>
            </div>
        </div>
        {/* App layout */}
        <div className="flex min-h-[340px]">
            {/* Sidebar */}
            <div className="w-44 bg-slate-900 flex flex-col py-4 px-3 shrink-0">
                <div className="text-white font-poppins font-black text-base mb-5 px-1">DualKhata</div>
                {['Dashboard', 'POS / Sales', 'Inventory', 'Finance', 'HR & Payroll', 'Reports', 'Settings'].map((item, i) => (
                    <div key={i} className={`text-[11px] px-3 py-2 rounded-lg mb-0.5 font-medium transition-all duration-200 ${i === 0 ? 'bg-primary text-white' : 'text-slate-400 hover:text-white hover:bg-white/10'}`}>{item}</div>
                ))}
            </div>
            {/* Main content */}
            <div className="flex-1 bg-slate-50 p-4 overflow-hidden">
                <div className="text-sm font-bold text-slate-900 mb-3 font-poppins">Dashboard Overview</div>
                {/* KPI row */}
                <div className="grid grid-cols-4 gap-2 mb-3">
                    {[
                        { l: "Today's Sales", v: "Rs 84,200", c: "text-primary", bg: "bg-primary/8" },
                        { l: 'Orders', v: '127', c: 'text-emerald-600', bg: 'bg-emerald-50' },
                        { l: 'Inventory', v: '4,320', c: 'text-blue-600', bg: 'bg-blue-50' },
                        { l: 'Due Receivables', v: 'Rs 12,500', c: 'text-orange-600', bg: 'bg-orange-50' },
                    ].map((s, i) => (
                        <div key={i} className={`${s.bg} border border-white rounded-xl p-2.5`}>
                            <div className="text-[9px] text-slate-500 mb-0.5">{s.l}</div>
                            <div className={`text-xs font-bold ${s.c} font-poppins`}>{s.v}</div>
                        </div>
                    ))}
                </div>
                {/* Chart row */}
                <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2 bg-white border border-slate-100 rounded-xl p-3">
                        <div className="text-[10px] font-semibold text-slate-700 mb-2">Weekly Revenue</div>
                        <div className="flex items-end gap-1.5 h-16">
                            {[35, 58, 42, 75, 52, 90, 68].map((h, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ scaleY: 0, originY: 1 }}
                                    animate={{ scaleY: 1 }}
                                    transition={{ delay: 0.8 + i * 0.07, duration: 0.4, ease: 'easeOut' }}
                                    className={`flex-1 rounded-t-sm ${i === 5 ? 'bg-primary' : 'bg-primary/15'}`}
                                    style={{ height: `${h}%`, transformOrigin: 'bottom' }}
                                />
                            ))}
                        </div>
                        <div className="flex justify-between mt-1">
                            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
                                <span key={d} className="text-[8px] text-slate-400">{d}</span>
                            ))}
                        </div>
                    </div>
                    <div className="bg-white border border-slate-100 rounded-xl p-3">
                        <div className="text-[10px] font-semibold text-slate-700 mb-2">Top Products</div>
                        {['Fabric A', 'Electronics', 'Food'].map((p, i) => (
                            <div key={i} className="mb-1.5">
                                <div className="flex justify-between text-[8px] text-slate-500 mb-0.5"><span>{p}</span><span>{[62, 45, 33][i]}%</span></div>
                                <div className="h-1 bg-slate-100 rounded-full">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${[62, 45, 33][i]}%` }}
                                        transition={{ delay: 1 + i * 0.15, duration: 0.6, ease: 'easeOut' }}
                                        className="h-full bg-primary/60 rounded-full"
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    </div>
);

/* ── Module Tab ── */
const tabs = ['POS Module', 'HR Management', 'Finance', 'Inventory', 'Warehouse'];

const HeroSection = () => {
    const [activeTab, setActiveTab] = useState(0);
    const screenshotRef = useRef(null);

    // GSAP parallax on screenshot
    useEffect(() => {
        if (!screenshotRef.current) return;
        const tl = gsap.to(screenshotRef.current, {
            y: -40,
            ease: 'none',
            scrollTrigger: {
                trigger: screenshotRef.current,
                start: 'top 80%',
                end: 'bottom top',
                scrub: 1.5,
            }
        });
        return () => {
            tl.scrollTrigger?.kill();
        };
    }, []);

    return (
        <section className="relative pt-28 pb-0 px-6 bg-white overflow-hidden">
            {/* Animated gradient blob background */}
            <div className="absolute top-0 left-0 right-0 h-[600px] pointer-events-none overflow-hidden">
                <div
                    className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full opacity-[0.06] blur-3xl"
                    style={{ background: 'radial-gradient(circle, #6C47FF, transparent)', animation: 'blobMove1 8s ease-in-out infinite' }}
                />
                <div
                    className="absolute -top-20 right-0 w-[400px] h-[400px] rounded-full opacity-[0.05] blur-3xl"
                    style={{ background: 'radial-gradient(circle, #00FFB2, transparent)', animation: 'blobMove2 10s ease-in-out infinite' }}
                />
                <div
                    className="absolute top-60 left-1/2 -translate-x-1/2 w-[600px] h-[200px] rounded-full opacity-[0.04] blur-3xl"
                    style={{ background: 'radial-gradient(ellipse, #6C47FF, transparent)' }}
                />
            </div>

            <div className="container mx-auto max-w-5xl relative z-10">
                {/* Badge */}
                <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="flex justify-center mb-6"
                >
                    <motion.span
                        whileHover={{ scale: 1.04 }}
                        className="inline-flex items-center gap-2 bg-primary/8 text-primary text-[11px] font-semibold px-4 py-1.5 rounded-full border border-primary/15 cursor-default"
                    >
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
                        </span>
                        🇵🇰 Pakistan's #1 Business ERP — Free 30-Day Trial
                    </motion.span>
                </motion.div>

                {/* Headline */}
                <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="text-4xl md:text-5xl lg:text-[3.6rem] font-poppins font-bold text-slate-900 text-center leading-[1.15] tracking-tight mb-5 max-w-3xl mx-auto"
                >
                    Make your business systematic<br />
                    <span className="bg-gradient-to-r from-primary via-violet-500 to-indigo-500 bg-clip-text text-transparent">
                        and easy to manage.
                    </span>
                </motion.h1>

                {/* Subtitle */}
                <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.5 }}
                    className="text-slate-500 text-base text-center max-w-xl mx-auto font-light leading-relaxed mb-8"
                >
                    We provide Pakistani businesses with a complete ERP — POS, inventory, HR, finance, and warehouse management, all in one place.
                </motion.p>

                {/* CTA */}
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.5 }}
                    className="flex justify-center gap-3 mb-10"
                >
                    <Link to="/register">
                        <ShimmerButton shimmerColor="#fff" shimmerSize="0.08em" shimmerDuration="2.5s" borderRadius="8px" background="rgb(108,71,255)"
                            className="text-[13px] font-semibold h-11 px-7">
                            <span className="flex items-center gap-2">Abhi Register Karo <ArrowRight size={14} /></span>
                        </ShimmerButton>
                    </Link>
                    <motion.button
                        whileHover={{ scale: 1.03, borderColor: 'rgba(108,71,255,0.4)' }}
                        whileTap={{ scale: 0.97 }}
                        className="h-11 px-5 border border-slate-200 rounded-lg text-slate-600 text-[13px] font-medium flex items-center gap-2 hover:text-primary transition-all"
                    >
                        <motion.div
                            whileHover={{ scale: 1.1 }}
                            className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center"
                        >
                            <Play size={10} fill="currentColor" className="text-primary ml-0.5" />
                        </motion.div>
                        Watch Demo
                    </motion.button>
                </motion.div>

                {/* Stats row */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45, duration: 0.5 }}
                    className="flex flex-wrap justify-center gap-8 mb-8"
                >
                    {[
                        { icon: Users, label: 'Businesses', value: 5000, suffix: '+' },
                        { icon: ShoppingCart, label: 'Transactions/day', value: 50000, suffix: '+' },
                        { icon: TrendingUp, label: 'Uptime', value: 99, suffix: '.9%' },
                    ].map(({ icon: Icon, label, value, suffix }, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.5 + i * 0.1 }}
                            className="flex items-center gap-2.5 group cursor-default"
                        >
                            <div className="w-8 h-8 rounded-lg bg-primary/8 flex items-center justify-center group-hover:bg-primary/15 transition-colors">
                                <Icon size={14} className="text-primary" />
                            </div>
                            <div>
                                <div className="text-lg font-poppins font-bold text-slate-900 leading-none">
                                    <Counter to={value} suffix={suffix} />
                                </div>
                                <div className="text-[10px] text-slate-400 font-medium">{label}</div>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>

                {/* Module tabs — animated sliding pill */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.55 }}
                    className="flex items-center justify-center gap-1.5 flex-wrap mb-8"
                >
                    {tabs.map((tab, i) => (
                        <button key={i} onClick={() => setActiveTab(i)}
                            className="relative text-[12px] font-medium px-4 py-2 rounded-full border transition-all duration-200"
                            style={{
                                borderColor: activeTab === i ? 'rgb(108,71,255)' : 'rgb(226,232,240)',
                                color: activeTab === i ? 'white' : 'rgb(100,116,139)',
                            }}
                        >
                            {activeTab === i && (
                                <motion.div
                                    layoutId="activeTabPill"
                                    className="absolute inset-0 bg-primary rounded-full"
                                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                                />
                            )}
                            <span className="relative z-10">{tab}</span>
                        </button>
                    ))}
                </motion.div>

                {/* App screenshot with floating cards */}
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.9, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="relative"
                    ref={screenshotRef}
                >
                    {/* Floating notification cards */}
                    <FloatingNotification />
                    <FloatingAlert />

                    {/* Fade bottom */}
                    <div className="absolute -inset-x-4 bottom-0 h-28 bg-gradient-to-t from-white to-transparent z-10 pointer-events-none" />

                    <div className="relative" style={{ boxShadow: '0 30px 80px rgba(108,71,255,0.12), 0 12px 40px rgba(0,0,0,0.08)' }}>
                        <AppScreenshot />
                    </div>
                </motion.div>
            </div>

            {/* Keyframe styles */}
            <style>{`
                @keyframes floatCard {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-8px); }
                }
                @keyframes floatCard2 {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-6px); }
                }
                @keyframes blobMove1 {
                    0%, 100% { transform: translate(0, 0) scale(1); }
                    33% { transform: translate(40px, -20px) scale(1.1); }
                    66% { transform: translate(-20px, 20px) scale(0.95); }
                }
                @keyframes blobMove2 {
                    0%, 100% { transform: translate(0, 0) scale(1); }
                    50% { transform: translate(-30px, 15px) scale(1.05); }
                }
            `}</style>
        </section>
    );
};

export default HeroSection;
