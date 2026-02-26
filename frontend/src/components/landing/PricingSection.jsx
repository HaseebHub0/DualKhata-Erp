import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { ShimmerButton } from '../ui/shimmer-button';
import { Link } from 'react-router-dom';
import { SectionReveal } from './ScrollReveal';

const plans = [
    {
        name: 'Starter', tagline: 'Chhoti dukaan ke liye', monthlyPrice: 2500, annualPrice: 2000,
        highlight: 'Affordable', icon: '🛒', featured: false,
        features: ['Up to 3 users', 'POS + Inventory', 'Basic Reports', 'WhatsApp Invoices', 'Standard Support'],
        cta: 'Free Try Karo', gradient: 'from-slate-700 to-slate-800',
    },
    {
        name: 'Business', tagline: 'Growing businesses ke liye', monthlyPrice: 6000, annualPrice: 5000,
        highlight: 'Most Popular', icon: '🚀', featured: true,
        features: ['Up to 15 users', 'All Starter Features', 'Sales, Accounts & HRM', 'CRM & Loyalty Points', 'Free Onboarding', 'Priority Support'],
        cta: 'Free Try Karo', gradient: 'from-primary to-violet-600',
    },
    {
        name: 'Enterprise', tagline: 'Multi-branch ke liye', monthlyPrice: 15000, annualPrice: 12500,
        highlight: 'Full Power', icon: '🏢', featured: false,
        features: ['Unlimited users', 'All Business Features', 'Manufacturing Module', 'Multi-Branch Sync', 'Dedicated Manager', 'Custom API'],
        cta: 'Demo Book Karo', gradient: 'from-slate-700 to-slate-800',
    },
];

const PricingCard = ({ plan, isAnnual, index }) => {
    const price = isAnnual ? plan.annualPrice : plan.monthlyPrice;
    return (
        <motion.div
            initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.5, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -6 }}
            style={{ willChange: 'transform' }}
            className={`relative flex flex-col rounded-2xl border transition-all duration-300 ${plan.featured ? 'border-primary bg-gradient-to-b from-primary/10 to-slate-900 shadow-2xl shadow-primary/15 scale-[1.04] z-10' : 'border-slate-800 bg-slate-900/60 hover:border-slate-600'}`}
        >
            {plan.featured && (
                <div className="absolute -top-4 inset-x-0 flex justify-center">
                    <div className="bg-primary text-white text-[10px] font-black uppercase tracking-widest px-5 py-1.5 rounded-full flex items-center gap-1.5 shadow-xl shadow-primary/30">
                        ⭐ {plan.highlight}
                    </div>
                </div>
            )}
            <div className={`p-6 rounded-t-2xl pb-5 border-b ${plan.featured ? 'border-primary/20' : 'border-slate-800'}`}>
                <div className="text-2xl mb-2.5">{plan.icon}</div>
                <h3 className="text-lg font-poppins font-bold text-slate-200 mb-0.5">{plan.name}</h3>
                <p className="text-slate-500 text-xs font-light">{plan.tagline}</p>
                <div className="mt-5 flex items-baseline gap-1">
                    <span className="text-slate-500 text-xs mr-0.5">Rs.</span>
                    <span className={`text-3xl font-poppins font-bold tracking-tighter ${plan.featured ? 'text-primary' : 'text-slate-200'}`}>{price.toLocaleString()}</span>
                    <span className="text-slate-500 text-xs">/mo</span>
                </div>
                {isAnnual && <div className="text-[10px] text-emerald-400 font-semibold mt-1">Save Rs. {((plan.monthlyPrice - plan.annualPrice) * 12).toLocaleString()}/year</div>}
            </div>
            <div className="p-6 flex-1 flex flex-col gap-5">
                <div className="space-y-2.5">
                    {plan.features.map((f, i) => (
                        <div key={i} className="flex items-center gap-2.5">
                            <div className={`flex-shrink-0 w-4 h-4 rounded-full flex items-center justify-center ${plan.featured ? 'bg-primary text-white' : 'bg-slate-700 text-slate-400'}`}>
                                <svg viewBox="0 0 10 8" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-2.5 h-2"><polyline points="1 4 3.5 6.5 9 1" /></svg>
                            </div>
                            <span className="text-xs text-slate-400 font-light">{f}</span>
                        </div>
                    ))}
                </div>
                {plan.featured ? (
                    <Link to="/register" className="mt-auto">
                        <ShimmerButton shimmerColor="#fff" shimmerSize="0.08em" shimmerDuration="2s" borderRadius="12px" background="rgb(108,71,255)"
                            className="w-full text-[13px] font-semibold h-11">
                            <span className="flex items-center gap-2">{plan.cta} <ArrowRight size={14} /></span>
                        </ShimmerButton>
                    </Link>
                ) : (
                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                        className="mt-auto py-3 text-xs font-bold rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 transition-all flex items-center justify-center gap-2 group">
                        {plan.cta} <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                    </motion.button>
                )}
            </div>
        </motion.div>
    );
};

const PricingSection = () => {
    const [isAnnual, setIsAnnual] = useState(false);
    return (
        <section id="pricing" className="py-24 px-6 bg-slate-950 overflow-hidden relative">
            {/* Soft glow */}
            <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(108,71,255,0.07) 0%, transparent 60%)' }} />
            <div className="container mx-auto max-w-5xl relative z-10">
                <div className="text-center mb-12">
                    <SectionReveal>
                        <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 text-primary text-[11px] font-bold uppercase tracking-widest px-4 py-2 mb-6 rounded-full">
                            Transparent Pricing
                        </div>
                    </SectionReveal>
                    <SectionReveal delay={0.08}>
                        <h2 className="text-4xl md:text-5xl font-poppins font-light tracking-tight text-slate-200 mb-1">Simple Pricing.</h2>
                    </SectionReveal>
                    <SectionReveal delay={0.14}>
                        <h2 className="text-4xl md:text-5xl font-poppins font-bold tracking-tight bg-gradient-to-r from-primary via-violet-400 to-accent bg-clip-text text-transparent mb-4">
                            Koi Surprise Nahi.
                        </h2>
                    </SectionReveal>
                    {/* Toggle */}
                    <SectionReveal delay={0.2}>
                        <div className="flex items-center justify-center gap-4 mt-8">
                            <span className={`text-sm font-medium transition-colors ${!isAnnual ? 'text-white' : 'text-slate-600'}`}>Monthly</span>
                            <button onClick={() => setIsAnnual(!isAnnual)}
                                className={`relative w-12 h-6 transition-colors duration-300 rounded-full ${isAnnual ? 'bg-primary' : 'bg-slate-700'}`}>
                                <motion.div animate={{ x: isAnnual ? 24 : 2 }} transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                                    className="absolute top-1 w-4 h-4 bg-white shadow rounded-full" />
                            </button>
                            <span className={`text-sm font-medium transition-colors ${isAnnual ? 'text-white' : 'text-slate-600'}`}>
                                Annual <span className="ml-1 text-[9px] bg-emerald-500/10 text-emerald-400 font-bold px-2 py-0.5 rounded-full border border-emerald-500/20">2 MONTHS FREE</span>
                            </span>
                        </div>
                    </SectionReveal>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-center">
                    {plans.map((plan, i) => <PricingCard key={i} plan={plan} isAnnual={isAnnual} index={i} />)}
                </div>
                <SectionReveal delay={0.3} className="mt-10 flex flex-col items-center gap-2">
                    <div className="flex items-center gap-2 text-slate-500 text-xs font-light">
                        <ShieldCheck size={16} className="text-emerald-400" />
                        <span>30-day free trial · No credit card · Cancel anytime</span>
                    </div>
                    <p className="text-slate-600 text-xs">Need custom? <a href="/contact" className="text-primary font-bold ml-1 hover:underline">Talk to sales →</a></p>
                </SectionReveal>
            </div>
        </section>
    );
};

export default PricingSection;
