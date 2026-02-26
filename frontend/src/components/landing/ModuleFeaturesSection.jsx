import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Users, BarChart3, Package, Warehouse, ArrowRight, TrendingUp, CheckCircle } from 'lucide-react';
import { ShimmerButton } from '../ui/shimmer-button';
import { Link } from 'react-router-dom';

/* ─── Mini App Screenshots for each module ─── */
const HRMockup = () => (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden relative">
        {/* Floating badge */}
        <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -top-3 -right-3 z-10 bg-violet-600 text-white text-[10px] font-bold px-3 py-1.5 rounded-full shadow-lg shadow-violet-500/30"
        >
            35 Employees Active
        </motion.div>
        <div className="bg-slate-900 px-4 py-3 flex items-center gap-2">
            <span className="text-white text-xs font-poppins font-bold">HR & Payroll</span>
        </div>
        <div className="p-4 bg-slate-50">
            {/* Dept cards */}
            <div className="grid grid-cols-3 gap-2 mb-3">
                {[
                    { name: 'Administration', count: 12 },
                    { name: 'Finance', count: 8 },
                    { name: 'Technical', count: 15 },
                ].map((d, i) => (
                    <div key={i} className="bg-white border border-slate-100 rounded-lg p-2 text-center">
                        <div className="text-[10px] text-slate-500 mb-1">{d.name}</div>
                        <div className="text-xs font-bold text-primary font-poppins">{d.count}</div>
                        <div className="text-[8px] text-slate-400">employees</div>
                    </div>
                ))}
            </div>
            {/* Employee rows */}
            {['Ahmed Ali', 'Bilal Khan', 'Sara Ahmed', 'Tariq Mahmood'].map((name, i) => (
                <div key={i} className="flex items-center gap-2.5 py-1.5 border-b border-slate-100 last:border-0">
                    <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-primary text-[9px] font-bold shrink-0">{name[0]}</div>
                    <div className="flex-1">
                        <div className="text-[10px] font-medium text-slate-700">{name}</div>
                        <div className="text-[8px] text-slate-400">{['Manager', 'Sales', 'Finance', 'IT'][i]}</div>
                    </div>
                    <div className="text-[9px] text-emerald-600 font-semibold">Rs {[45, 35, 40, 38][i]}k</div>
                </div>
            ))}
        </div>
    </div>
);

const FinanceMockup = () => (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden relative">
        {/* Floating badge */}
        <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -top-3 -right-3 z-10 bg-emerald-500 text-white text-[10px] font-bold px-3 py-1.5 rounded-full shadow-lg shadow-emerald-500/30"
        >
            ↑ 12.4% Growth
        </motion.div>
        <div className="bg-slate-900 px-4 py-3"><span className="text-white text-xs font-poppins font-bold">Finance & Accounts</span></div>
        <div className="p-4 bg-slate-50">
            <div className="bg-white border border-slate-100 rounded-lg p-3 mb-3">
                <div className="text-[10px] text-slate-400 mb-1">Total Revenue (This Month)</div>
                <div className="text-lg font-bold text-slate-900 font-poppins">Rs 2,839,700.00</div>
                <div className="text-[9px] text-emerald-600 mt-0.5">↑ 12.4% vs last month</div>
            </div>
            <div className="bg-white border border-slate-100 rounded-lg p-3">
                <div className="text-[10px] text-slate-500 mb-2 font-semibold">Product Category Breakdown</div>
                {['Electronics', 'Fabric & Textile', 'Food Items'].map((c, i) => (
                    <div key={i} className="flex items-center justify-between py-1 text-[9px]">
                        <span className="text-slate-600">{c}</span>
                        <span className="font-bold text-slate-800">Rs {['84,200', '120,500', '64,800'][i]}</span>
                    </div>
                ))}
            </div>
        </div>
    </div>
);

const InventoryMockup = () => (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden relative">
        {/* Floating badge */}
        <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -top-3 -right-3 z-10 bg-blue-600 text-white text-[10px] font-bold px-3 py-1.5 rounded-full shadow-lg shadow-blue-500/30"
        >
            4,320 Items Tracked
        </motion.div>
        <div className="bg-slate-900 px-4 py-3"><span className="text-white text-xs font-poppins font-bold">Inventory Management</span></div>
        <div className="p-4 bg-slate-50">
            <div className="grid grid-cols-3 gap-2 mb-3">
                {[{ l: 'Total Items', v: '4,320' }, { l: 'Low Stock', v: '12' }, { l: 'Value', v: 'Rs 8.4M' }].map((s, i) => (
                    <div key={i} className="bg-white border border-slate-100 rounded-lg p-2 text-center">
                        <div className="text-[8px] text-slate-400">{s.l}</div>
                        <div className={`text-[11px] font-bold font-poppins ${i === 1 ? 'text-red-500' : 'text-slate-800'}`}>{s.v}</div>
                    </div>
                ))}
            </div>
            {['Cotton Fabric', 'Samsung TV 40"', 'Basmati Rice 5kg', 'Mobile Charger'].map((item, i) => (
                <div key={i} className="flex items-center justify-between py-1.5 border-b border-slate-100 last:border-0">
                    <span className="text-[10px] text-slate-700">{item}</span>
                    <div className="flex items-center gap-2">
                        <span className="text-[9px] text-slate-500">{[450, 12, 230, 78][i]} units</span>
                        <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full ${[false, true, false, false][i] ? 'bg-red-50 text-red-500' : 'bg-emerald-50 text-emerald-600'}`}>
                            {[false, true, false, false][i] ? 'Low' : 'OK'}
                        </span>
                    </div>
                </div>
            ))}
        </div>
    </div>
);

/* ─── Animated Bullet Point ─── */
const AnimatedBullet = ({ text, delay = 0, accent = 'bg-primary' }) => {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, margin: '-30px' });
    return (
        <motion.li
            ref={ref}
            initial={{ opacity: 0, x: -16 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-3 text-sm text-slate-700"
        >
            <motion.div
                initial={{ scale: 0 }}
                animate={inView ? { scale: 1 } : {}}
                transition={{ duration: 0.35, delay: delay + 0.1, ease: 'backOut' }}
                className="flex-shrink-0 w-5 h-5 rounded-full bg-white border-2 border-primary flex items-center justify-center"
            >
                <motion.div
                    initial={{ scale: 0 }}
                    animate={inView ? { scale: 1 } : {}}
                    transition={{ duration: 0.25, delay: delay + 0.2 }}
                    className="w-2 h-2 bg-primary rounded-full"
                />
            </motion.div>
            {text}
        </motion.li>
    );
};

/* ─── Module Feature Data ─── */
const moduleFeatures = [
    {
        id: 'hr',
        label: 'HR Management',
        accentColor: 'text-violet-600',
        bg: 'bg-violet-50/60',
        borderAccent: 'border-violet-200',
        title: 'Make your HR management easier by improving your management skills.',
        description: 'DualKhata ka HR module aapko salaries, attendance, aur employee performance sab kuch ek jagah manage karne deta hai. Manual register ki zaroorat nahi.',
        points: ['Automated Payroll Calculation', 'Attendance Tracking & Leave Management', 'Employee Performance Reports', 'WhatsApp Salary Slips'],
        mockup: <HRMockup />,
        flip: false,
    },
    {
        id: 'finance',
        label: 'Finance',
        accentColor: 'text-emerald-600',
        bg: 'bg-emerald-50/60',
        borderAccent: 'border-emerald-200',
        title: 'Monitor financial reports and prioritize experience effectively.',
        description: 'Real-time P&L, Trial Balance, bank reconciliation aur GST reports — sab kuch ek click mein. Chahay main office ho ya ghar, reports hamesha haath mein.',
        points: ['Profit & Loss Statement', 'Balance Sheet & Trial Balance', 'Bank Reconciliation', 'GST / Tax Reporting'],
        mockup: <FinanceMockup />,
        flip: true,
    },
    {
        id: 'inventory',
        label: 'Warehouse & Inventory',
        accentColor: 'text-blue-600',
        bg: 'bg-blue-50/60',
        borderAccent: 'border-blue-200',
        title: 'Maintain control over your warehouse operations.',
        description: 'Multi-warehouse stock tracking, batch management, expiry dates aur real-time low-stock alerts. Chahe 1 branch ho ya 10, sab sync rehta hai.',
        points: ['Multi-Warehouse Support', 'Batch & Expiry Tracking', 'Real-time Low Stock Alerts', 'Stock Transfer Between Branches'],
        mockup: <InventoryMockup />,
        flip: false,
    },
];

const ModuleFeaturesSection = () => (
    <section id="module-features" className="pb-16">
        {moduleFeatures.map((mod) => (
            <div key={mod.id} className={`py-20 px-6 ${mod.bg}`}>
                <div className="container mx-auto max-w-5xl">
                    <div className={`flex flex-col ${mod.flip ? 'lg:flex-row-reverse' : 'lg:flex-row'} items-center gap-14`}>

                        {/* Text side */}
                        <motion.div
                            initial={{ opacity: 0, x: mod.flip ? 40 : -40 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true, margin: '-80px' }}
                            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                            className="w-full lg:w-5/12"
                        >
                            <span className={`text-[11px] font-bold uppercase tracking-widest ${mod.accentColor} block mb-3`}>{mod.label}</span>
                            <h2 className="text-2xl md:text-3xl font-poppins font-bold text-slate-900 leading-snug tracking-tight mb-4">
                                {mod.title}
                            </h2>
                            <p className="text-slate-500 text-sm font-light leading-relaxed mb-6">{mod.description}</p>
                            <ul className="space-y-3 mb-8">
                                {mod.points.map((pt, i) => (
                                    <AnimatedBullet key={i} text={pt} delay={i * 0.08} />
                                ))}
                            </ul>
                            <Link to="/register">
                                <ShimmerButton shimmerColor="#fff" shimmerSize="0.08em" shimmerDuration="2.5s" borderRadius="8px" background="rgb(108,71,255)"
                                    className="text-[13px] font-semibold h-10 px-6">
                                    <span className="flex items-center gap-2">Try Free <ArrowRight size={13} /></span>
                                </ShimmerButton>
                            </Link>
                        </motion.div>

                        {/* Mockup side */}
                        <motion.div
                            initial={{ opacity: 0, x: mod.flip ? -40 : 40, y: 20 }}
                            whileInView={{ opacity: 1, x: 0, y: 0 }}
                            viewport={{ once: true, margin: '-80px' }}
                            transition={{ duration: 0.75, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                            whileHover={{ y: -4 }}
                            className="w-full lg:w-7/12 pt-4"
                        >
                            {mod.mockup}
                        </motion.div>
                    </div>
                </div>
            </div>
        ))}
    </section>
);

export default ModuleFeaturesSection;
