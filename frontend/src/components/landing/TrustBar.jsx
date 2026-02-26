import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Clock, Globe, Award, TrendingUp } from 'lucide-react';

const stats = [
    { icon: ShieldCheck, value: '500+', label: 'Businesses Trust Us', color: 'text-primary' },
    { icon: TrendingUp, value: '99.9%', label: 'Uptime SLA', color: 'text-emerald-400' },
    { icon: Globe, value: 'Pakistan', label: 'Made & Hosted Locally', color: 'text-violet-400' },
    { icon: Award, value: '4.9/5', label: 'Customer Rating', color: 'text-yellow-400' },
];

const TrustBar = () => (
    <section className="py-8 px-6 bg-slate-900 border-y border-slate-800">
        <div className="container mx-auto max-w-5xl">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-0 divide-x divide-slate-800">
                {stats.map((s, i) => (
                    <motion.div key={i}
                        initial={{ opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.07, duration: 0.35, ease: 'easeOut' }}
                        className="flex flex-col items-center gap-2 text-center py-6 px-4"
                    >
                        <s.icon size={20} className={s.color} />
                        <div className="text-2xl font-poppins font-bold text-white">{s.value}</div>
                        <div className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">{s.label}</div>
                    </motion.div>
                ))}
            </div>
        </div>
    </section>
);

export default TrustBar;
