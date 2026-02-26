import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Rocket, Phone, Play } from 'lucide-react';
import { ShimmerButton } from '../ui/shimmer-button';
import { Link } from 'react-router-dom';
import { SectionReveal } from './ScrollReveal';
import { LightRays } from '../ui/light-rays';
import { AnimatedGridPattern } from '../ui/animated-grid-pattern';

const CTASection = () => (
    <section className="bg-slate-900 overflow-hidden relative">
        {/* Top "Tour the product" Banner (Ongila style) */}
        <div className="w-full bg-gradient-to-r from-[#F0F5FF] via-[#E8F8FF] to-[#E6F0FE] py-16 px-6 relative overflow-hidden">
            <div className="absolute inset-0 opacity-40 bg-[radial-gradient(circle_at_center,rgba(108,71,255,0.08)_0,transparent_100%)]" />
            <div className="container mx-auto max-w-4xl relative z-10 text-center">
                <motion.h3
                    initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}
                    className="text-2xl md:text-3xl font-poppins font-bold text-[#1A1A2E] mb-3"
                >
                    Tour the product
                </motion.h3>
                <motion.p
                    initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.1 }}
                    className="text-slate-600 text-sm md:text-base font-light mb-6 max-w-lg mx-auto"
                >
                    One of our specialists will walk you through the platform and demonstrate how our solution can help!
                </motion.p>
                <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.2 }}>
                    <motion.button
                        whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                        className="bg-primary text-white font-medium text-sm px-8 py-3.5 rounded-xl shadow-lg shadow-primary/30 flex items-center gap-2 mx-auto hover:bg-opacity-90 transition-all"
                    >
                        <Play size={14} fill="currentColor" /> Watch a Demo
                    </motion.button>
                </motion.div>
            </div>
        </div>

        {/* Main Dark CTA Area */}
        <div className="py-20 px-6 relative">
            {/* LightRays — dramatic atmosphere */}
            <LightRays
                count={5} color="rgba(108, 71, 255, 0.18)" blur={40} speed={12} length="60vh" className="z-0"
            />
            {/* AnimatedGridPattern subtle bg */}
            <AnimatedGridPattern
                width={48} height={48} numSquares={20} maxOpacity={0.03} duration={4} className="fill-white/5 stroke-white/5 z-0"
            />
            <div className="absolute inset-0 z-[1] pointer-events-none bg-slate-900/60" />

            <div className="container mx-auto max-w-4xl relative z-10 text-center">
                <SectionReveal>
                    <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 text-primary text-[11px] font-bold uppercase tracking-widest px-4 py-2 mb-8 rounded-full">
                        <Rocket size={11} /> Abhi Start Karo
                    </div>
                </SectionReveal>
                <SectionReveal delay={0.08}>
                    <h2 className="text-4xl md:text-5xl font-poppins font-light tracking-tight text-slate-200 mb-2">
                        Apna Business Level Up Karo —
                    </h2>
                </SectionReveal>
                <SectionReveal delay={0.14}>
                    <h2 className="text-4xl md:text-5xl font-poppins font-extrabold tracking-tight bg-gradient-to-r from-primary via-violet-400 to-accent bg-clip-text text-transparent mb-6">
                        Aaj Se, Abhi Se.
                    </h2>
                </SectionReveal>
                <SectionReveal delay={0.2}>
                    <p className="text-slate-400 text-lg font-light max-w-lg mx-auto mb-10">
                        30 minute setup. No credit card. Pakistan's most trusted business ERP — ab aapke haath mein.
                    </p>
                </SectionReveal>

                <SectionReveal delay={0.28} className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <Link to="/register">
                        <ShimmerButton shimmerColor="#fff" shimmerSize="0.08em" shimmerDuration="2.5s" borderRadius="100px" background="rgb(108,71,255)"
                            className="text-sm font-semibold h-14 px-10 shadow-2xl shadow-primary/25">
                            <span className="flex items-center gap-2">
                                <Rocket size={16} /> Free Trial Shuru Karo
                            </span>
                        </ShimmerButton>
                    </Link>
                    <motion.a href="https://wa.me/923000000000" target="_blank" rel="noreferrer"
                        whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                        style={{ willChange: 'transform' }}
                        className="h-14 px-8 rounded-full border border-slate-700 text-slate-300 text-sm font-medium flex items-center gap-2.5 hover:border-green-500/40 hover:text-green-400 transition-colors"
                    >
                        <Phone size={15} /> WhatsApp Karo
                    </motion.a>
                </SectionReveal>

                {/* Trust badges */}
                <SectionReveal delay={0.4} className="mt-10 flex flex-wrap items-center justify-center gap-4 text-slate-600 text-[11px] font-medium">
                    {['✓ 30-Day Free Trial', '✓ No Credit Card', '✓ Cancel Anytime', '✓ Local Support'].map((b, i) => (
                        <span key={i} className="bg-slate-800 border border-slate-700 px-3 py-1.5 rounded-full">{b}</span>
                    ))}
                </SectionReveal>
            </div>
        </div>
    </section>
);

export default CTASection;
