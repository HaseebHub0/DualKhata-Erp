import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, MessageCircle } from 'lucide-react';
import { SectionReveal } from './ScrollReveal';
import { DotPattern } from '../ui/dot-pattern';
import { Ripple } from '../ui/ripple';

const faqs = [
    { q: 'Kya DualKhata internet ke bina bhi kaam karta hai?', a: 'Haan! DualKhata ka POS module fully offline kaam karta hai. Jab bhi internet aaye, data automatically sync ho jaata hai. Aapki sales kabhi nahi rukegi.' },
    { q: 'Setup mein kitna time lagta hai?', a: 'Sirf 30 minute! Aapko products, customers aur opening stock import karna hota hai. Hamari onboarding team aapko step-by-step guide karti hai. Koi technical knowledge ki zaroorat nahi.' },
    { q: 'Kya main apna existing Excel data import kar sakta hoon?', a: 'Bilkul! DualKhata Excel (.xlsx) aur CSV format se products, customers, aur inventory data ko directly import karta hai. Hamari team free mein import assistance bhi provide karti hai.' },
    { q: 'Ek se zyada branches manage kar sakte hain?', a: 'Haan, Business aur Enterprise plans mein multi-branch support included hai. Sab branches ka data ek single dashboard pe real-time mein dekh sakte hain.' },
    { q: 'Data kitna secure hai?', a: 'Aapka data SSL encryption ke saath Pakistan ke sovereign servers pe store hota hai. Daily automated backups, role-based access control, aur full audit logs available hain.' },
    { q: 'WhatsApp integration kaise kaam karti hai?', a: 'DualKhata officially WhatsApp Business API se connected hai. Aap customers ko invoices, payment reminders, aur order updates directly WhatsApp pe bheij sakte hain — ek tap mein.' },
    { q: 'Trial mein kya features available hain?', a: '30-day free trial mein sare features unlocked hain including POS, Inventory, Finance, HR, aur Reports. Koi credit card nahi chahiye.' },
    { q: 'Support kaise milta hai?', a: 'WhatsApp pe 9am–9pm support available hai. Business aur Enterprise customers ko dedicated account manager bhi milta hai. Average response time sirf 15 minute hai.' },
];

const FAQItem = ({ item, index, isOpen, onToggle }) => (
    <motion.div
        initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }} transition={{ delay: index * 0.04 }}
        className="relative border-b border-slate-100 last:border-b-0 overflow-hidden group"
    >
        {/* Animated hover background highlight */}
        <div className="absolute inset-0 bg-slate-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none -z-10" />

        <button onClick={onToggle} className="w-full text-left flex items-start justify-between gap-4 py-5 px-2">
            <span className={`text-[13px] font-semibold font-poppins transition-colors duration-200 leading-relaxed ${isOpen ? 'text-primary' : 'text-slate-800 group-hover:text-primary'}`}>
                {item.q}
            </span>
            <motion.div
                animate={{ rotate: isOpen ? 180 : 0 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300 ${isOpen ? 'bg-primary/10 text-primary' : 'bg-slate-100 text-slate-500 group-hover:bg-primary/5 group-hover:text-primary'}`}
            >
                {isOpen ? <Minus size={13} /> : <Plus size={13} />}
            </motion.div>
        </button>
        <AnimatePresence initial={false}>
            {isOpen && (
                <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{
                        height: { type: 'spring', stiffness: 300, damping: 25 },
                        opacity: { duration: 0.2 }
                    }}
                    className="overflow-hidden px-2"
                >
                    <p className="text-slate-500 font-light leading-relaxed pb-6 text-[13px] pr-10">{item.a}</p>
                </motion.div>
            )}
        </AnimatePresence>
    </motion.div>
);

const FAQSection = () => {
    const [openIndex, setOpenIndex] = useState(0);
    return (
        <section id="faq" className="py-24 px-6 bg-white relative overflow-hidden">
            {/* Subtle dot pattern background */}
            <DotPattern
                width={28} height={28} cx={14} cy={14} cr={1}
                className="opacity-[0.03] text-slate-400 z-0"
                glow={false}
            />
            <div className="container mx-auto max-w-3xl relative z-10">
                <div className="text-center mb-14">
                    <SectionReveal>
                        <h2 className="text-3xl md:text-[2.5rem] font-poppins font-bold tracking-tight text-[#1A1A2E] mb-4">
                            Frequently Asked Questions
                        </h2>
                    </SectionReveal>
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }} transition={{ delay: 0.2 }}
                    className="bg-white border border-slate-100 rounded-2xl px-5 shadow-sm"
                >
                    {faqs.map((item, index) => (
                        <FAQItem key={index} item={item} index={index} isOpen={openIndex === index} onToggle={() => setOpenIndex(openIndex === index ? null : index)} />
                    ))}
                </motion.div>

                <SectionReveal delay={0.3} className="mt-10 text-center">
                    <p className="text-slate-500 text-sm mb-4 font-light">Abhi bhi koi confusion hai?</p>
                    <div className="relative inline-block">
                        <Ripple
                            mainCircleSize={80}
                            mainCircleOpacity={0.08}
                            numCircles={5}
                            className="[mask-image:none] z-0"
                        />
                        <motion.a href="https://wa.me/923000000000" target="_blank" rel="noreferrer"
                            whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                            style={{ willChange: 'transform' }}
                            className="relative z-10 inline-flex items-center gap-3 bg-green-500 text-white px-7 py-3 rounded-full font-bold text-sm hover:bg-green-400 transition-colors shadow-lg shadow-green-500/20"
                        >
                            <MessageCircle size={17} /> WhatsApp Pe Poochho
                        </motion.a>
                    </div>
                </SectionReveal>
            </div>
        </section>
    );
};

export default FAQSection;
