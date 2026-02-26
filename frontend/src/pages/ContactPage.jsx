import React from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, ArrowRight } from 'lucide-react';

const ContactPage = () => {
    return (
        <div className="pt-40 pb-20 overflow-hidden relative">
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/5 blur-[120px] rounded-full -mr-40 -mt-40" />
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-accent/5 blur-[120px] rounded-full -ml-40 -mb-40" />

            <div className="container mx-auto px-6 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-start">
                    <div>
                        <motion.span
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="text-primary font-bold tracking-widest uppercase text-xs mb-4 block"
                        >
                            Get in touch
                        </motion.span>
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="text-5xl md:text-8xl font-poppins font-light text-slate-900 mb-8 tracking-tighter"
                        >
                            Let's Talk <br />
                            <span className="text-gradient">Business.</span>
                        </motion.h1>
                        <p className="text-xl text-slate-500 font-normal mb-12 max-w-md leading-relaxed">
                            Aapka business scale karne ke liye hum tayyar hain. Demo chahiye ya koi swal?
                            Humein abhi rabta karein.
                        </p>

                        <div className="space-y-10">
                            {[
                                { icon: Mail, label: 'Email', value: 'hello@dualkhata.com', sub: '24/7 Support' },
                                { icon: Phone, label: 'Phone', value: '+92 300 0000000', sub: 'Mon-Fri, 9am-6pm' },
                                { icon: MapPin, label: 'Office', value: 'Hayatabad, Peshawar', sub: 'Visit us for a coffee' }
                            ].map((item, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.3 + i * 0.1 }}
                                    className="flex items-start gap-6 group"
                                >
                                    <div className="w-14 h-14 bg-white shadow-xl shadow-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300">
                                        <item.icon size={24} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{item.label}</p>
                                        <p className="text-lg font-bold text-slate-900 mb-0.5">{item.value}</p>
                                        <p className="text-sm text-slate-400">{item.sub}</p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5 }}
                        className="bg-white p-8 md:p-16 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.1)] border border-slate-50 relative"
                    >
                        <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 -mr-8 -mt-8" />
                        <form className="relative z-10 space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Full Name</label>
                                    <input placeholder="Haseeb Khan" className="w-full bg-slate-50 border-none px-6 py-4 font-bold text-slate-900 focus:ring-2 focus:ring-primary/20 transition-all" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Email Address</label>
                                    <input type="email" placeholder="haseeb@company.com" className="w-full bg-slate-50 border-none px-6 py-4 font-bold text-slate-900 focus:ring-2 focus:ring-primary/20 transition-all" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Company Name</label>
                                <input placeholder="Your Trading Co." className="w-full bg-slate-50 border-none px-6 py-4 font-bold text-slate-900 focus:ring-2 focus:ring-primary/20 transition-all" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Interested In</label>
                                <select className="w-full bg-slate-50 border-none px-6 py-4 font-bold text-slate-900 focus:ring-2 focus:ring-primary/20 transition-all">
                                    <option>Full ERP Suite</option>
                                    <option>POS & Inventory</option>
                                    <option>Accounts & Finance</option>
                                    <option>Manufacturing Module</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Message</label>
                                <textarea rows={4} placeholder="How can we help?" className="w-full bg-slate-50 border-none px-6 py-4 font-bold text-slate-900 focus:ring-2 focus:ring-primary/20 transition-all"></textarea>
                            </div>
                            <button className="bg-slate-900 text-white w-full py-5 font-black uppercase tracking-[0.2em] text-sm hover:bg-primary transition-all duration-300 shadow-xl shadow-primary/10 group">
                                Send Inquiry
                                <ArrowRight className="inline-block ml-3 group-hover:translate-x-2 transition-transform" size={18} />
                            </button>
                        </form>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default ContactPage;
