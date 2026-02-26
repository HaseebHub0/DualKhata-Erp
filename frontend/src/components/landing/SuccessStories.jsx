import React from 'react';
import { motion } from 'framer-motion';
import CardSwap, { Card } from './CardSwap';
import { Building2, ShoppingBag, Factory, ArrowRight, Star } from 'lucide-react';

const SuccessStories = () => {
    const stories = [
        {
            title: "Superstore Success",
            subtitle: "Hassan Departmental Store",
            content: "Inventory management ab 100% accurate hai. Expiring products ka alert time pe mil jata hai.",
            icon: <ShoppingBag size={24} className="text-primary" />,
            color: "bg-blue-50",
            borderColor: "border-blue-200"
        },
        {
            title: "Textile Giant",
            subtitle: "Gulberg Fabric Unit",
            content: "Production tracking aur wastage control ne hamari efficiency 30% barha di hai. Best for manufacturing.",
            icon: <Factory size={24} className="text-emerald-500" />,
            color: "bg-emerald-50",
            borderColor: "border-emerald-200"
        },
        {
            title: "General Trading",
            subtitle: "Peshawar Electronics Hub",
            content: "Multi-warehouse management aur easy invoicing. Ab hum multiple cities se operate kar rahe hain.",
            icon: <Building2 size={24} className="text-purple-500" />,
            color: "bg-purple-50",
            borderColor: "border-purple-200"
        }
    ];

    return (
        <section className="py-24 bg-white overflow-hidden relative border-t border-slate-100">
            <div className="container mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center">
                {/* Text Content */}
                <motion.div
                    initial={{ opacity: 0, x: -30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    <div className="flex items-center gap-2 mb-4">
                        <div className="flex gap-0.5">
                            {[...Array(5)].map((_, i) => (
                                <Star key={i} size={16} className="fill-yellow-400 text-yellow-400" />
                            ))}
                        </div>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                            Verified Success
                        </span>
                    </div>
                    <h2 className="text-4xl md:text-6xl font-poppins font-light tracking-tight text-slate-900 mb-6 leading-tight">
                        Real Businesses.<br />
                        <span className="text-primary font-medium">Real Growth.</span>
                    </h2>
                    <p className="text-lg text-slate-500 font-light mb-8 max-w-md leading-relaxed">
                        Dekhiye kaise Pakistan ke top businesses DualKhata ERP use kar ke apne operations ko digitalize kar rahe hain.
                        Scalability jo aapko barhne se nahi rokegi.
                    </p>

                    <button className="flex items-center gap-3 text-slate-900 font-medium group">
                        In ki Success Story Parhein
                        <div className="w-10 h-10 border border-slate-200 flex items-center justify-center group-hover:bg-slate-50 transition-all">
                            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                        </div>
                    </button>
                </motion.div>

                {/* CardSwap Container */}
                <div className="relative h-[500px] flex items-center justify-center">
                    <CardSwap
                        width={400}
                        height={320}
                        cardDistance={40}
                        verticalDistance={50}
                        delay={4000}
                        easing="elastic"
                    >
                        {stories.map((story, i) => (
                            <Card key={i} customClass={`${story.color} ${story.borderColor} p-8 shadow-2xl`}>
                                <div className="flex flex-col h-full justify-between">
                                    <div>
                                        <div className="w-12 h-12 bg-white border border-slate-100 flex items-center justify-center mb-6">
                                            {story.icon}
                                        </div>
                                        <h3 className="text-2xl font-poppins font-light text-slate-900 mb-1">{story.title}</h3>
                                        <p className="text-sm font-bold text-primary uppercase tracking-widest mb-4">
                                            {story.subtitle}
                                        </p>
                                        <div className="w-12 h-1 bg-primary/20 mb-6" />
                                        <p className="text-slate-600 font-light italic leading-relaxed">
                                            "{story.content}"
                                        </p>
                                    </div>
                                    <div className="flex justify-between items-center pt-6 border-t border-slate-200/50 mt-auto">
                                        <span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">
                                            DualKhata Partner
                                        </span>
                                        <div className="h-2 w-12 bg-slate-200/50" />
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </CardSwap>
                </div>
            </div>
        </section>
    );
};

export default SuccessStories;
