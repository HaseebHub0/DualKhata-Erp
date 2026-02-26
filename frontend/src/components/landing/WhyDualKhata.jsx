import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Check, ArrowRight } from 'lucide-react';
import { ShimmerButton } from '../ui/shimmer-button';
import { Link } from 'react-router-dom';
import { SectionReveal } from './ScrollReveal';

const comparisons = [
    { aspect: 'Setup Time', manual: '1–2 weeks', dualkhata: '30 minutes', icon: '⏱️' },
    { aspect: 'Data Accuracy', manual: 'Human errors', dualkhata: '99.9% accurate', icon: '✅' },
    { aspect: 'Reports', manual: 'Manual Excel (hours)', dualkhata: 'Instant 1-click', icon: '📊' },
    { aspect: 'Inventory', manual: 'Lagbooks & guessing', dualkhata: 'Real-time, all branches', icon: '📦' },
    { aspect: 'HR & Payroll', manual: 'Manual calculation', dualkhata: 'Fully automated', icon: '👥' },
    { aspect: 'WhatsApp', manual: 'Type manually', dualkhata: 'Auto-send 1 tap', icon: '💬' },
    { aspect: 'Annual Cost', manual: 'Rs. 60,000+ (clerk)', dualkhata: 'From Rs. 30,000', icon: '💰' },
    { aspect: 'Offline Access', manual: 'No system at all', dualkhata: 'Full offline POS', icon: '📶' },
];

const WhyDualKhata = () => {
    const [highlighted, setHighlighted] = useState(null);
    return (
        <section id="why" className="py-24 px-6 bg-slate-950 overflow-hidden">
            <div className="container mx-auto max-w-5xl">

                {/* Header */}
                <div className="text-center mb-12">
                    <SectionReveal>
                        <div className="inline-flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 text-[11px] font-bold uppercase tracking-widest px-4 py-2 mb-6 rounded-full">
                            Kyun DualKhata?
                        </div>
                    </SectionReveal>
                    <SectionReveal delay={0.08}>
                        <h2 className="text-4xl md:text-5xl font-poppins font-light tracking-tight text-slate-200 mb-1">
                            Manual Way vs <span className="font-bold bg-gradient-to-r from-primary to-violet-400 bg-clip-text text-transparent">DualKhata</span>
                        </h2>
                    </SectionReveal>
                    <SectionReveal delay={0.16}>
                        <p className="text-slate-500 text-base max-w-md mx-auto font-light mt-3">Excel aur manual registers ka zamana gaya. 2025 ka smart solution yeh hai.</p>
                    </SectionReveal>
                </div>

                {/* Table */}
                <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }}
                    className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl"
                >
                    {/* Table Header */}
                    <div className="grid grid-cols-3 bg-slate-800/80">
                        <div className="p-4 text-slate-500 text-[11px] font-bold uppercase tracking-widest">Feature</div>
                        <div className="p-4 text-center border-l border-slate-700">
                            <div className="flex items-center justify-center gap-1.5"><X size={12} className="text-red-400" /><span className="text-red-400 text-xs font-bold">Old Way</span></div>
                            <p className="text-slate-600 text-[9px] mt-0.5">Excel / Manual</p>
                        </div>
                        <div className="p-4 text-center border-l border-slate-700 bg-primary/5">
                            <div className="flex items-center justify-center gap-1.5"><Check size={12} className="text-primary" /><span className="text-primary text-xs font-bold">DualKhata</span></div>
                            <p className="text-slate-600 text-[9px] mt-0.5">Smart ERP</p>
                        </div>
                    </div>
                    {comparisons.map((row, i) => (
                        <motion.div key={i}
                            initial={{ opacity: 0, x: -16 }} whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }} transition={{ delay: 0.04 * i }}
                            onHoverStart={() => setHighlighted(i)} onHoverEnd={() => setHighlighted(null)}
                            className={`grid grid-cols-3 border-t border-slate-800 transition-colors duration-150 cursor-default ${highlighted === i ? 'bg-primary/5' : i % 2 === 0 ? 'bg-transparent' : 'bg-slate-800/20'}`}
                        >
                            <div className="p-3 flex items-center gap-2"><span className="text-base">{row.icon}</span><span className="text-slate-400 text-xs font-medium">{row.aspect}</span></div>
                            <div className="p-3 flex items-center justify-center border-l border-slate-800"><span className="text-red-400/70 text-xs text-center font-light">{row.manual}</span></div>
                            <div className={`p-3 flex items-center justify-center border-l border-slate-800 ${highlighted === i ? 'bg-primary/8' : ''}`}>
                                <span className="text-primary text-xs text-center font-semibold">{row.dualkhata}</span>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>

                {/* Bottom note + CTA */}
                <SectionReveal delay={0.3} className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-5">
                    <p className="text-slate-500 text-xs font-light">
                        💡 DualKhata businesses ki productivity <span className="text-primary font-semibold">3x barh gayi</span>
                    </p>
                    <Link to="/register">
                        <ShimmerButton shimmerColor="#fff" shimmerSize="0.08em" shimmerDuration="2.5s" borderRadius="100px" background="rgb(108,71,255)"
                            className="text-[13px] font-semibold h-10 px-6">
                            <span className="flex items-center gap-2">Switch Karo <ArrowRight size={13} /></span>
                        </ShimmerButton>
                    </Link>
                </SectionReveal>
            </div>
        </section>
    );
};

export default WhyDualKhata;
