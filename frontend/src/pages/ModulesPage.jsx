import React from 'react';
import { motion } from 'framer-motion';
import ModuleMarketplace from '@/components/landing/ModuleMarketplace';
import CTASection from '@/components/landing/CTASection';

const ModulesPage = () => {
    return (
        <div className="pt-32 pb-20">
            <div className="container mx-auto px-6 mb-20 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-3xl mx-auto"
                >
                    <h1 className="text-5xl md:text-7xl font-poppins font-light text-slate-900 mb-8">The Marketplace.</h1>
                    <p className="text-xl text-slate-500 font-normal leading-relaxed">
                        Aapke business ki zarurat badalti rehti hai. Hamara marketplace aapko
                        naye modules instantly enable karne ki ijazat deta hai.
                    </p>
                </motion.div>
            </div>

            <ModuleMarketplace />

            {/* Why Modular? */}
            <div className="py-32 bg-slate-950 text-white overflow-hidden relative">
                <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary blur-[120px] rounded-full" />
                    <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent blur-[120px] rounded-full" />
                </div>

                <div className="container mx-auto px-6 relative z-10">
                    <div className="max-w-4xl mx-auto text-center">
                        <h2 className="text-4xl md:text-6xl font-poppins font-light mb-12">Pay only for what you use.</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-left">
                            <div className="p-8 bg-white/5 border border-white/10">
                                <h3 className="text-xl font-bold mb-4">No Bloatware</h3>
                                <p className="text-slate-400 font-normal">Aapka dashboard sirf wahi dikhata hai jo aap ne enable kia hai. Koi faltu options nahi.</p>
                            </div>
                            <div className="p-8 bg-white/5 border border-white/10">
                                <h3 className="text-xl font-bold mb-4">Scale Instantly</h3>
                                <p className="text-slate-400 font-normal">Nayi branch khulni hai? Manufacturing shuru karni hai? Ek click mein module tayyar.</p>
                            </div>
                            <div className="p-8 bg-white/5 border border-white/10">
                                <h3 className="text-xl font-bold mb-4">Cost Efficient</h3>
                                <p className="text-slate-400 font-normal">Pure suite ke paise kyun dein? Monthly plans module ke hisab se set karein.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <CTASection />
        </div>
    );
};

export default ModulesPage;
