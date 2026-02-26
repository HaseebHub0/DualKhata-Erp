import React, { useEffect, useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Star, Quote, ArrowRight } from 'lucide-react';
import { DotPattern } from '../ui/dot-pattern';
import { ShimmerButton } from '../ui/shimmer-button';
import { Link } from 'react-router-dom';

const allTestimonials = [
    { text: "DualKhata ne hamara POS bilkul badal diya. Ab offline bhi kaam karta hai aur sales kabhi nahi rukti!", author: "Ahmed Textile", city: "Peshawar", role: "Textile Retailer", type: "Retail", stars: 5 },
    { text: "Rs. 2,500 mein itna powerful software? Believe nahi hota. Inventory, billing, sab ek jagah.", author: "Karkhano Electronics", city: "Peshawar", role: "Electronics Dealer", type: "Electronics", stars: 5 },
    { text: "Reports ab WhatsApp pe aati hain automatically. Owner ghar pe baithe sab dekh leta hai. Zabardast!", author: "Zain Traders", city: "Lahore", role: "Wholesale Trader", type: "Wholesale", stars: 5 },
    { text: "Best ERP for our manufacturing unit. Production tracking itna aasaan ho gaya, soch ke hairan hoon.", author: "Siddique Steels", city: "Gujranwala", role: "Steel Manufacturer", type: "Manufacturing", stars: 5 },
    { text: "Pehle hum Excel use karte the. Ab DualKhata pe 300 products real-time mein track hote hain.", author: "Faisal Wholesale", city: "Sialkot", role: "Wholesale Distributor", type: "Distribution", stars: 5 },
    { text: "Free trial mein hi sale ho gayi — product itna acha tha ke hum ne immediately subscribe kar liya.", author: "Bilal Pharmacy", city: "Islamabad", role: "Pharmacy Owner", type: "Healthcare", stars: 5 },
    { text: "Hamari production efficiency 5 guna barh gayi. HR module se staff ka hisaab bilkul accurate hai.", author: "Hassan Manufacturers", city: "Faisalabad", role: "Factory Owner", type: "Manufacturing", stars: 5 },
    { text: "Customer support is top-notch. WhatsApp pe 15 minute mein reply milta hai. DualKhata number 1!", author: "Awan & Co", city: "Karachi", role: "Trading Company", type: "Trading", stars: 5 },
];

const row1 = allTestimonials.slice(0, 4);
const row2 = allTestimonials.slice(4, 8);

const StarRating = ({ count }) => (
    <div className="flex gap-0.5">
        {Array.from({ length: count }).map((_, i) => (
            <Star key={i} size={14} className="text-yellow-400 fill-yellow-400" />
        ))}
    </div>
);

const TestimonialCard = ({ item }) => (
    <div className="flex-shrink-0 w-[360px] bg-slate-900 border border-slate-800 p-6 group hover:border-primary/50 transition-all duration-300 relative overflow-hidden rounded-2xl cursor-default"
        style={{ willChange: 'transform' }}
    >
        {/* Quote icon */}
        <Quote className="absolute top-4 right-4 text-slate-700 group-hover:text-primary/20 transition-colors" size={36} />

        {/* Stars */}
        <div className="relative z-10 mb-3">
            <StarRating count={item.stars} />
        </div>

        {/* Text */}
        <p className="text-slate-300 font-light leading-relaxed mb-4 text-sm relative z-10">"{item.text}"</p>

        {/* Author */}
        <div className="flex items-center gap-3 pt-3 border-t border-slate-800 relative z-10">
            <div className="w-9 h-9 bg-primary/20 flex items-center justify-center text-primary font-bold flex-shrink-0 rounded-full border border-primary/30 text-sm">
                {item.author[0]}
            </div>
            <div className="flex-1">
                <div className="font-semibold text-white text-sm font-poppins">{item.author}</div>
                <div className="text-xs text-slate-400 font-light">{item.role} · {item.city}</div>
            </div>
            <span className="text-[9px] font-bold uppercase tracking-widest bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full border border-slate-700">
                {item.type}
            </span>
        </div>
    </div>
);

const CounterItem = ({ value, label, prefix = '' }) => {
    const [count, setCount] = useState(0);
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true });

    useEffect(() => {
        if (!isInView) return;
        const end = parseInt(value.replace(/[^0-9]/g, ''));
        if (!end) return;
        let start = 0;
        const duration = 1500;
        const step = Math.ceil(end / (duration / 30));
        const timer = setInterval(() => {
            start = Math.min(start + step, end);
            setCount(start);
            if (start >= end) clearInterval(timer);
        }, 30);
        return () => clearInterval(timer);
    }, [isInView, value]);

    return (
        <div ref={ref} className="flex flex-col items-center gap-2 py-8 text-white">
            <div className="text-4xl md:text-5xl font-poppins font-bold tracking-tighter">
                {prefix}{count}{value.includes('+') ? '+' : ''}{value.includes('%') ? '%' : ''}
            </div>
            <div className="text-slate-400 text-xs font-bold uppercase tracking-widest">{label}</div>
        </div>
    );
};

const Testimonials = () => {
    return (
        <section id="testimonials" className="py-28 bg-slate-950 overflow-hidden text-white relative">
            {/* DotPattern bg texture */}
            <DotPattern
                width={24}
                height={24}
                cx={12}
                cy={12}
                cr={1}
                className="opacity-20 text-slate-700 z-0"
                glow={false}
            />

            {/* Header */}
            <div className="container mx-auto px-6 mb-16 text-center relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="inline-flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 text-xs font-bold uppercase tracking-widest px-4 py-2 mb-6 rounded-full"
                >
                    ⭐ Customer Stories
                </motion.div>
                <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.1 }}
                    className="text-4xl md:text-6xl font-poppins font-bold tracking-tight text-white mb-4"
                >
                    Unka Kehna Hai...
                </motion.h2>
                <p className="text-slate-400 font-light max-w-lg mx-auto">
                    Trusted by 500+ small shops and large industries across Pakistan.
                </p>
            </div>

            {/* Marquee Row 1 — LTR */}
            <div className="flex overflow-hidden mb-5 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] relative z-10">
                <motion.div
                    animate={{ x: [0, -1600] }}
                    transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
                    className="flex gap-5 flex-nowrap"
                    style={{ willChange: 'transform' }}
                >
                    {[...row1, ...row1, ...row1].map((item, i) => (
                        <TestimonialCard key={i} item={item} />
                    ))}
                </motion.div>
            </div>

            {/* Marquee Row 2 — RTL */}
            <div className="flex overflow-hidden mb-20 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] relative z-10">
                <motion.div
                    animate={{ x: [-1600, 0] }}
                    transition={{ duration: 50, repeat: Infinity, ease: 'linear' }}
                    className="flex gap-5 flex-nowrap"
                    style={{ willChange: 'transform' }}
                >
                    {[...row2, ...row2, ...row2].map((item, i) => (
                        <TestimonialCard key={i} item={item} />
                    ))}
                </motion.div>
            </div>

            {/* Stats */}
            <div className="container mx-auto px-6 border-t border-slate-800/50 relative z-10">
                <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-slate-800/50 pt-8 mb-10">
                    <CounterItem value="500+" label="Businesses" />
                    <CounterItem value="2" label="Crore+ Sales (Rs)" prefix="₨ " />
                    <CounterItem value="30" label="Min Setup" />
                    <CounterItem value="99.9%" label="Uptime" />
                </div>
                <div className="flex justify-center pb-12">
                    <Link to="/register">
                        <ShimmerButton shimmerColor="#fff" shimmerSize="0.08em" shimmerDuration="2.5s" borderRadius="100px" background="rgb(108,71,255)"
                            className="text-[13px] font-semibold h-11 px-8">
                            <span className="flex items-center gap-2">Join 500+ Businesses <ArrowRight size={14} /></span>
                        </ShimmerButton>
                    </Link>
                </div>
            </div>
        </section>
    );
};

export default Testimonials;
