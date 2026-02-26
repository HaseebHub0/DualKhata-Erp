import React from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, Package, Users, Landmark, Factory, Smartphone, MessageSquare, TrendingUp, ArrowRight, CheckCircle2 } from 'lucide-react';
import { OrbitingCircles } from '../ui/orbiting-circles';
import { ShimmerButton } from '../ui/shimmer-button';
import { Link } from 'react-router-dom';
import { SectionReveal } from './ScrollReveal';
import { Iphone } from '../ui/iphone';
import { AnimatedGridPattern } from '../ui/animated-grid-pattern';

const modules = [
    { icon: <ShoppingCart />, name: 'POS Module', price: 'Included', color: 'text-primary' },
    { icon: <Package />, name: 'Inventory', price: 'Included', color: 'text-violet-400' },
    { icon: <Landmark />, name: 'Finance', price: 'Included', color: 'text-emerald-400' },
    { icon: <Users />, name: 'HRM & Payroll', price: '+500/mo', color: 'text-orange-400' },
    { icon: <Factory />, name: 'Manufacturing', price: '+1500/mo', color: 'text-blue-400' },
    { icon: <TrendingUp />, name: 'Accounts', price: 'Included', color: 'text-teal-400' },
    { icon: <Smartphone />, name: 'CRM', price: '+300/mo', color: 'text-rose-400' },
    { icon: <MessageSquare />, name: 'WhatsApp', price: '+500/mo', color: 'text-green-400' },
];

/* Mini POS screen rendered inside the iPhone frame */
const POSScreen = () => (
    <div className="w-full h-full bg-slate-900 flex flex-col text-[8px] p-2">
        <div className="text-[9px] font-bold text-white mb-1.5">DualKhata POS</div>
        <div className="bg-slate-800 rounded p-1.5 mb-1">
            <div className="text-slate-400 mb-0.5">Ahmed Textile</div>
            {['Fabric x2 — Rs 1,200', 'Thread x5 — Rs 300'].map((i, k) => (
                <div key={k} className="flex justify-between text-[7px] text-slate-500">
                    <span>{i.split('—')[0]}</span><span className="text-primary">{i.split('—')[1]}</span>
                </div>
            ))}
        </div>
        <div className="flex justify-between items-center bg-slate-800 rounded p-1.5 mb-1.5">
            <span className="text-slate-400">Total</span>
            <span className="text-primary font-bold text-[9px]">Rs 1,500</span>
        </div>
        <div className="bg-primary text-white text-center py-1 rounded font-bold text-[8px]">Print Receipt</div>
        <div className="text-center text-slate-600 text-[7px] mt-1">Offline Mode Active ✓</div>
    </div>
);

/* Central animated hub */
const ModuleHub = () => (
    <div className="relative flex justify-center items-center h-[500px] w-full max-w-[500px]">
        {/* Center: iPhone with POS app overlaid on screen area */}
        <div className="absolute z-20" style={{ width: 110 }}>
            <div className="relative">
                <Iphone className="w-full" />
                {/* Screen content overlay — matches Iphone screen viewport */}
                <div className="absolute z-10 overflow-hidden" style={{
                    left: '4.9%', top: '2.2%',
                    width: '90.1%', height: '95.6%',
                    borderRadius: '12.87% / 6.31%',
                    filter: 'drop-shadow(0 0 24px rgba(108,71,255,0.35))'
                }}>
                    <POSScreen />
                </div>
            </div>
        </div>

        {/* Orbit 1 */}
        <OrbitingCircles radius={100} duration={20} speed={1}>
            <div className="bg-slate-900 p-2.5 rounded-full shadow-lg border border-slate-700 text-primary"><ShoppingCart size={16} /></div>
            <div className="bg-slate-900 p-2.5 rounded-full shadow-lg border border-slate-700 text-violet-400"><Package size={16} /></div>
            <div className="bg-slate-900 p-2.5 rounded-full shadow-lg border border-slate-700 text-emerald-400"><Landmark size={16} /></div>
        </OrbitingCircles>

        {/* Orbit 2 */}
        <OrbitingCircles radius={175} duration={34} reverse speed={1}>
            <div className="bg-slate-900 p-2.5 rounded-full shadow-lg border border-slate-700 text-orange-400"><Users size={16} /></div>
            <div className="bg-slate-900 p-2.5 rounded-full shadow-lg border border-slate-700 text-blue-400"><Factory size={16} /></div>
            <div className="bg-slate-900 p-2.5 rounded-full shadow-lg border border-slate-700 text-teal-400"><TrendingUp size={16} /></div>
        </OrbitingCircles>

        {/* Orbit 3 */}
        <OrbitingCircles radius={230} duration={50} speed={1}>
            <div className="bg-slate-900 p-2.5 rounded-full shadow-lg border border-slate-700 text-rose-400"><Smartphone size={16} /></div>
            <div className="bg-slate-900 p-2.5 rounded-full shadow-lg border border-slate-700 text-green-400"><MessageSquare size={16} /></div>
        </OrbitingCircles>

        {/* Orbit rings */}
        {[100, 175, 230].map((r, i) => (
            <div key={i} className="absolute rounded-full border border-slate-800" style={{ width: r * 2, height: r * 2 }} />
        ))}
    </div>
);

const ModuleMarketplace = () => (
    <section id="modules" className="bg-slate-900 overflow-hidden border-t border-slate-800 py-24 px-6 relative">
        {/* Animated grid pattern background */}
        <AnimatedGridPattern
            width={56} height={56}
            numSquares={15}
            maxOpacity={0.025}
            duration={5}
            className="fill-white/5 stroke-white/5 z-0"
        />
        <div className="container mx-auto max-w-6xl">
            <div className="flex flex-col lg:flex-row items-center gap-16">

                {/* Left — Text + Module List */}
                <div className="w-full lg:w-1/2">
                    <SectionReveal>
                        <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 text-primary text-[11px] font-bold uppercase tracking-widest px-4 py-2 mb-6 rounded-full">
                            ✦ Modules
                        </div>
                    </SectionReveal>
                    <SectionReveal delay={0.08}>
                        <h2 className="text-4xl md:text-5xl font-poppins font-light tracking-tight text-slate-200 mb-2">Everything you need.</h2>
                    </SectionReveal>
                    <SectionReveal delay={0.14}>
                        <h2 className="text-4xl md:text-5xl font-poppins font-bold tracking-tight bg-gradient-to-r from-primary to-violet-400 bg-clip-text text-transparent mb-5">All in one app.</h2>
                    </SectionReveal>
                    <SectionReveal delay={0.2}>
                        <p className="text-slate-500 font-light text-base mb-8 max-w-md">Pick the modules that fit your business. Start with the essentials, expand as you grow.</p>
                    </SectionReveal>

                    {/* Module 2-col grid */}
                    <div className="grid grid-cols-2 gap-2.5 mb-8">
                        {modules.map((m, i) => (
                            <motion.div key={i}
                                initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }} transition={{ delay: 0.05 * i }}
                                whileHover={{ x: 3 }}
                                style={{ willChange: 'transform' }}
                                className="flex items-center gap-2.5 p-3 bg-slate-800/50 border border-slate-700/50 rounded-xl hover:border-primary/30 hover:bg-slate-800 transition-all cursor-default group"
                            >
                                <div className={`${m.color} group-hover:scale-110 transition-transform`}>
                                    {React.cloneElement(m.icon, { size: 15 })}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="text-xs font-semibold text-slate-300 truncate">{m.name}</div>
                                </div>
                                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${m.price === 'Included' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-primary/10 text-primary border border-primary/20'}`}>
                                    {m.price === 'Included' ? '✓' : m.price}
                                </span>
                            </motion.div>
                        ))}
                    </div>

                    <Link to="/register">
                        <ShimmerButton shimmerColor="#fff" shimmerSize="0.08em" shimmerDuration="2.5s" borderRadius="100px" background="rgb(108,71,255)"
                            className="text-[13px] font-semibold h-11 px-7">
                            <span className="flex items-center gap-2">Start Free Trial <ArrowRight size={14} /></span>
                        </ShimmerButton>
                    </Link>
                </div>

                {/* Right — Orbiting Circles */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full lg:w-1/2 flex justify-center items-center"
                    style={{ willChange: 'transform' }}
                >
                    <ModuleHub />
                </motion.div>
            </div>
        </div>
    </section>
);

export default ModuleMarketplace;
