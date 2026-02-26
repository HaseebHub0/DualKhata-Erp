import React from 'react';
import { motion } from 'framer-motion';
import { UserPlus, Upload, TrendingUp, ArrowRight, CheckCircle2 } from 'lucide-react';
import { ShimmerButton } from '../ui/shimmer-button';
import { Link } from 'react-router-dom';
import { SectionReveal } from './ScrollReveal';
import { Safari } from '../ui/safari';

const steps = [
    {
        number: '01', icon: UserPlus, title: 'Account Banao', titleEn: 'Create Account',
        description: 'Sirf 2 minute mein free account create karo. Koi technical knowledge nahi chahiye.',
        color: 'from-primary to-violet-600', features: ['Free 30-day trial', 'No credit card', 'Instant access'],
    },
    {
        number: '02', icon: Upload, title: 'Data Import Karo', titleEn: 'Import Your Data',
        description: 'Excel ya CSV se products, customers aur inventory import karo. Ham help karein ge.',
        color: 'from-violet-600 to-indigo-500', features: ['Excel import', 'Free onboarding', 'Team training'],
    },
    {
        number: '03', icon: TrendingUp, title: 'Business Chalao', titleEn: 'Run & Grow',
        description: 'POS billing, inventory track karo, real-time reports dekho — sab ek screen pe.',
        color: 'from-emerald-500 to-teal-500', features: ['Real-time reports', 'WhatsApp alerts', 'Mobile app'],
    },
];

/* Dashboard preview rendered inside the Safari browser mockup */
const DashboardPreview = () => (
    <div className="w-full h-full bg-slate-900 flex flex-col" style={{ minHeight: 360 }}>
        <div className="flex flex-1 overflow-hidden">
            {/* Mini sidebar */}
            <div className="w-12 bg-slate-950 border-r border-slate-800 flex flex-col items-center py-3 gap-3 flex-shrink-0">
                {['🏠', '🛒', '📦', '💰', '👥', '📊'].map((icon, i) => (
                    <div key={i} className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] cursor-default ${i === 0 ? 'bg-primary/20' : 'hover:bg-slate-800'} transition-colors`}>{icon}</div>
                ))}
            </div>
            {/* Main content */}
            <div className="flex-1 p-4 overflow-hidden">
                <div className="text-[10px] font-bold text-slate-300 mb-3">Dashboard Overview</div>
                <div className="grid grid-cols-3 gap-2 mb-3">
                    {[{ l: 'Revenue', v: '84,200', c: 'text-primary', e: '↑ 12%' }, { l: 'Orders', v: '127', c: 'text-emerald-400', e: '↑ 8%' }, { l: 'Stock', v: '98%', c: 'text-orange-400', e: 'OK' }].map((s, i) => (
                        <div key={i} className="bg-slate-800 p-2 rounded-lg">
                            <div className="text-[8px] text-slate-500">{s.l}</div>
                            <div className={`text-xs font-bold ${s.c} font-poppins`}>{s.v}</div>
                            <div className="text-[7px] text-slate-600 mt-0.5">{s.e}</div>
                        </div>
                    ))}
                </div>
                <div className="bg-slate-800 rounded-lg p-2 mb-2">
                    <div className="text-[8px] text-slate-500 mb-1.5">Weekly Revenue (Rs)</div>
                    <div className="flex items-end gap-0.5 h-10">
                        {[30, 55, 40, 75, 50, 90, 65].map((h, i) => (
                            <div key={i} className={`flex-1 rounded-t-sm ${i === 5 ? 'bg-primary' : 'bg-primary/25'}`} style={{ height: `${h}%` }} />
                        ))}
                    </div>
                </div>
                <div className="bg-slate-800 rounded-lg p-2">
                    <div className="text-[8px] text-slate-500 mb-1">Recent Transactions</div>
                    {['Ahmed Textile — Rs 12,000', 'Bilal Retail — Rs 4,500', 'Tariq Foods — Rs 3,200'].map((t, i) => (
                        <div key={i} className="flex justify-between py-0.5 border-b border-slate-700/40 text-[7px] last:border-0">
                            <span className="text-slate-400">{t.split('—')[0]}</span>
                            <span className="text-emerald-400 font-bold">{t.split('—')[1]}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    </div>
);

const HowItWorks = () => (
    <section id="how-it-works" className="py-24 px-6 bg-slate-950 overflow-hidden">
        <div className="container mx-auto max-w-6xl">

            {/* Header */}
            <div className="text-center mb-16">
                <SectionReveal>
                    <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 text-primary text-[11px] font-bold uppercase tracking-widest px-4 py-2 mb-6 rounded-full">
                        Shuru Karna Asaan Hai
                    </div>
                </SectionReveal>
                <SectionReveal delay={0.08}>
                    <h2 className="text-4xl md:text-5xl font-poppins font-light tracking-tight text-slate-200 mb-1">
                        3 Steps Mein <span className="font-bold bg-gradient-to-r from-primary to-violet-400 bg-clip-text text-transparent">Ready</span>
                    </h2>
                </SectionReveal>
                <SectionReveal delay={0.16}>
                    <p className="text-slate-500 text-base max-w-sm mx-auto font-light mt-3">30 minute mein setup, lifetime mein faida.</p>
                </SectionReveal>
            </div>

            <div className="flex flex-col lg:flex-row items-center gap-16">

                {/* Steps */}
                <div className="w-full lg:w-1/2 space-y-5">
                    {steps.map((step, index) => (
                        <motion.div key={index}
                            initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }} transition={{ duration: 0.4, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
                            whileHover={{ x: 4, scale: 1.01 }}
                            style={{ willChange: 'transform' }}
                            className="flex items-start gap-5 bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/5 transition-all cursor-default group"
                        >
                            <div className="relative flex-shrink-0">
                                <div className={`w-12 h-12 bg-gradient-to-br ${step.color} rounded-xl flex items-center justify-center text-white group-hover:scale-110 transition-transform duration-300`}>
                                    <step.icon size={20} />
                                </div>
                                <div className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-slate-950 border border-slate-700 rounded-full flex items-center justify-center shadow-sm">
                                    <span className="text-[9px] font-black text-primary">{step.number}</span>
                                </div>
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-baseline gap-2 mb-1">
                                    <h3 className="text-sm font-poppins font-bold text-slate-200">{step.title}</h3>
                                    <span className="text-[10px] text-slate-600 font-medium">{step.titleEn}</span>
                                </div>
                                <p className="text-slate-500 text-sm font-light leading-relaxed mb-3">{step.description}</p>
                                <div className="flex flex-wrap gap-1.5">
                                    {step.features.map((f, i) => (
                                        <span key={i} className="text-[10px] text-slate-500 bg-slate-800 border border-slate-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                                            <CheckCircle2 size={8} className="text-primary" /> {f}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                    <SectionReveal delay={0.4} className="pt-2">
                        <Link to="/register">
                            <ShimmerButton shimmerColor="#fff" shimmerSize="0.08em" shimmerDuration="2.5s" borderRadius="100px" background="rgb(108,71,255)"
                                className="text-[13px] font-semibold h-11 px-7">
                                <span className="flex items-center gap-2">Free Start Karo <ArrowRight size={14} /></span>
                            </ShimmerButton>
                        </Link>
                    </SectionReveal>
                </div>

                {/* Safari mockup with live dashboard preview */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full lg:w-1/2 flex justify-center relative"
                    style={{ willChange: 'transform' }}
                >
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="w-80 h-80 rounded-full" style={{ background: 'radial-gradient(circle, rgba(108,71,255,0.07) 0%, transparent 70%)' }} />
                    </div>
                    <div className="relative z-10 w-full max-w-[520px] drop-shadow-2xl">
                        <div className="relative">
                            <Safari url="app.dualkhata.pk" className="w-full" />
                            {/* DashboardPreview fills the browser screen area */}
                            <div className="absolute overflow-hidden" style={{
                                left: '0.08%', top: '6.9%',
                                width: '99.75%', height: '93%',
                            }}>
                                <DashboardPreview />
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    </section>
);

export default HowItWorks;
