import React from 'react';
import { motion } from 'framer-motion';
import ProfileCard from '../components/landing/ProfileCard';

const AboutPage = () => {
    return (
        <div className="pt-40 pb-20 overflow-hidden">
            <div className="container mx-auto px-6 mb-32">
                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-5xl md:text-8xl font-poppins font-light text-slate-900 mb-12 tracking-tighter"
                >
                    Designed for <br />
                    <span className="text-gradient">Pakistan's Future.</span>
                </motion.h1>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-20 max-w-5xl">
                    <p className="text-xl text-slate-600 font-normal leading-relaxed">
                        DualKhata ERP sirf aik software nahi hai. Yeh Pakistani entrepreneurs ka aik vision hai jo apne
                        local businesses ko world-class technology se equip karna chahte hain.
                        Humne isay ground up se likha hai taake yeh hamari market ki complexity ko handle kar sakay.
                    </p>
                    <div className="space-y-12">
                        <div>
                            <h3 className="text-2xl font-bold text-slate-900 mb-4">Hamara Mission</h3>
                            <p className="text-slate-500 font-normal">Aik aesa ecosystem banana jahan chota shopkeeper bhi modern ERP features afford kar sakay.</p>
                        </div>
                        <div>
                            <h3 className="text-2xl font-bold text-slate-900 mb-4">Hamari Values</h3>
                            <p className="text-slate-500 font-normal">Transparency, Simplicity, aur Local Empowerment hamare core principles hain.</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Meet the Founder Section */}
            <div className="container mx-auto px-6 py-24 border-t border-slate-100">
                <div className="grid lg:grid-cols-2 gap-16 items-center">
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <h2 className="text-4xl md:text-6xl font-poppins font-light text-slate-900 mb-8 tracking-tight">Hamare <span className="text-primary font-medium">Founder</span> Se Milein</h2>
                        <p className="text-lg text-slate-600 font-normal leading-relaxed mb-8">
                            DualKhata ERP ki bunyad is liye rakhi gayi taake Pakistan ke har digital sapne ko haqiqat banaya ja sakay.
                            Hamari team har waqt aese features banane mein masroof hai jo aapke business ki rukanat ko khatam karein aur aapko mazeed grow karne mein madad dein.
                        </p>
                        <div className="space-y-6">
                            <div className="flex items-center gap-4 text-slate-700">
                                <div className="w-2 h-2 bg-primary" />
                                <span className="font-medium">Expertise in FinTech & ERP Solutions</span>
                            </div>
                            <div className="flex items-center gap-4 text-slate-700">
                                <div className="w-2 h-2 bg-primary" />
                                <span className="font-medium">Vision for Local Business Empowerment</span>
                            </div>
                            <div className="flex items-center gap-4 text-slate-700">
                                <div className="w-2 h-2 bg-primary" />
                                <span className="font-medium">Commitment to Cutting-Edge Tech</span>
                            </div>
                        </div>
                    </motion.div>

                    <div className="flex justify-center lg:justify-end h-[600px] items-center relative">
                        <ProfileCard
                            name="Muhammad Haseeb"
                            title="Founder & Lead Architect"
                            handle="dual_sync"
                            status="Building sync"
                            contactText="Connect with me"
                            avatarUrl="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=2574&auto=format&fit=crop"
                            showUserInfo={true}
                            enableTilt={true}
                            enableMobileTilt={false}
                            onContactClick={() => window.location.href = '/contact'}
                            behindGlowColor="rgba(108, 71, 255, 0.4)"
                            iconUrl="/assets/demo/iconpattern.png"
                            behindGlowEnabled={true}
                            innerGradient="linear-gradient(145deg, #392e4e8c 0%, #6C47FF22 100%)"
                        />
                    </div>
                </div>
            </div>

            {/* Local Impact Section */}
            <div className="bg-slate-50 py-32">
                <div className="container mx-auto px-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        {[
                            { label: 'Founded in', value: '2023' },
                            { label: 'Active Users', value: '5,000+' },
                            { label: 'Cities Covered', value: '15+' },
                            { label: 'Uptime', value: '99.9%' }
                        ].map(stat => (
                            <div key={stat.label} className="text-center">
                                <p className="text-primary text-4xl md:text-5xl font-poppins font-light mb-2">{stat.value}</p>
                                <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">{stat.label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-6 py-32">
                <div className="max-w-4xl mx-auto text-center">
                    <h2 className="text-4xl font-poppins font-light text-slate-900 mb-8 tracking-tight">Tayyar Hain?</h2>
                    <p className="text-xl text-slate-500 font-light mb-12 italic leading-relaxed">
                        "Hum chahte hain ke Pakistan ka har business data-driven faislay kar sakay aur world-class competition ka samna kar sake."
                    </p>
                    <button className="bg-primary text-white border-none px-12 py-5 font-bold hover:shadow-xl hover:shadow-primary/30 transition-all uppercase tracking-[0.2em] text-xs">
                        Hamare Saath Judein
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AboutPage;

