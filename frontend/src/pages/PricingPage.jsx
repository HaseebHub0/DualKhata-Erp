import React from 'react';
import { motion } from 'framer-motion';
import PricingSection from '../components/landing/PricingSection';
import CTASection from '../components/landing/CTASection';

const PricingPage = () => {
    return (
        <div className="pt-32 pb-20">
            <div className="container mx-auto px-6 mb-20 text-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="max-w-3xl mx-auto"
                >
                    <h1 className="text-5xl md:text-7xl font-poppins font-light text-slate-900 mb-8">Simple Pricing.</h1>
                    <p className="text-xl text-slate-500 font-normal leading-relaxed">
                        Chahay aap start-up hon ya enterprise, hamare plans aapke saath grow karte hain.
                        No hidden fees. No surprises.
                    </p>
                </motion.div>
            </div>

            <PricingSection />

            {/* Comparison Table or FAQ could go here */}
            <div className="py-32 bg-slate-50">
                <div className="container mx-auto px-6">
                    <h2 className="text-3xl font-poppins font-light text-center mb-16">Price Comparison</h2>
                    <div className="max-w-4xl mx-auto bg-white shadow-xl overflow-hidden">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-950 text-white font-bold uppercase tracking-widest text-[10px]">
                                    <th className="p-6">Feature</th>
                                    <th className="p-6 text-center">Basic</th>
                                    <th className="p-6 text-center">Professional</th>
                                    <th className="p-6 text-center">Enterprise</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm">
                                {[
                                    { f: 'Modules included', b: '3', p: '10', e: 'Unlimited' },
                                    { f: 'Users', b: '2', p: '10', e: 'Unlimited' },
                                    { f: 'Support', b: 'Email', p: 'Priority', e: '24/7 Dedicated' },
                                    { f: 'Cloud Backup', b: 'Daily', p: 'Real-time', e: 'Real-time' },
                                ].map((row, i) => (
                                    <tr key={i} className="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
                                        <td className="p-6 font-bold">{row.f}</td>
                                        <td className="p-6 text-center text-slate-500">{row.b}</td>
                                        <td className="p-6 text-center text-slate-900 font-bold">{row.p}</td>
                                        <td className="p-6 text-center text-slate-500">{row.e}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <CTASection />
        </div>
    );
};

export default PricingPage;
