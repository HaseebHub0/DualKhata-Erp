import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const problems = [
    {
        title: 'Issues with the Organizational Structure',
        description: 'Sab kuch manually track karna muhal hai. Excel sheets, manual registers, aur alag alag files mein data rakhna — ek galti se sara hisaab kharab ho jata hai. Time bhi waste, accuracy bhi zero.',
    },
    {
        title: 'Lack of control and monitoring over employee tasks.',
        description: 'Jab organization mein control nahi hota toh managers employee tasks ke baare mein poori tarah aware nahi hotay. Employees samajh nahi paate kaunse tasks priority hain jab sab kuch manual ho.',
    },
    {
        title: 'No clear plan or system for employee skill development.',
        description: 'The lack of opportunity for companies to harness the necessary knowledge and requirements for each position, to prepare each task into disregarded and unsupported skills.',
    },
    {
        title: 'Failure to keep track of enterprise expenses.',
        description: 'Finance aur accounts ka andaaza nahi hota. Profit kahan se aa raha hai, kaun sa expense zyada hai, bank balance aur ledger mein match nahi — in sawaalon ka jawab asaan nahi jab sab kuch manual ho.',
    },
];

const ProblemItem = ({ problem, index }) => {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, margin: '-80px' });
    const isEven = index % 2 === 0;

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, x: isEven ? -40 : 40 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className={`flex flex-col md:flex-row items-start gap-8 md:gap-16 py-14 border-b border-slate-100 last:border-b-0 ${isEven ? '' : 'md:flex-row-reverse'}`}
        >
            {/* Big number */}
            <div className={`flex-shrink-0 relative ${isEven ? 'md:text-right' : ''}`}>
                <motion.div
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={inView ? { opacity: 1, scale: 1 } : {}}
                    transition={{ duration: 0.5, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                    className="text-[120px] md:text-[140px] font-poppins font-black leading-none select-none"
                    style={{
                        WebkitTextStroke: '2px rgba(108,71,255,0.15)',
                        color: 'transparent',
                        lineHeight: 0.9,
                    }}
                >
                    {index + 1}
                </motion.div>
                {/* Small colored number on top */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={inView ? { opacity: 1 } : {}}
                    transition={{ delay: 0.3 }}
                    className="absolute top-4 left-4 w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary text-xs font-bold font-poppins"
                >
                    {index + 1}
                </motion.div>
            </div>

            {/* Text */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="flex-1 pt-3"
            >
                <h3 className="text-xl md:text-2xl font-poppins font-bold text-slate-900 tracking-tight mb-4 leading-snug">
                    {problem.title}
                </h3>
                <p className="text-slate-500 font-light leading-relaxed max-w-lg">
                    {problem.description}
                </p>
                {/* Animated line accent */}
                <motion.div
                    initial={{ scaleX: 0 }}
                    animate={inView ? { scaleX: 1 } : {}}
                    transition={{ duration: 0.6, delay: 0.35, ease: 'easeOut' }}
                    className="mt-5 h-0.5 w-16 bg-gradient-to-r from-primary to-violet-400 origin-left rounded-full"
                />
            </motion.div>
        </motion.div>
    );
};

const ProblemsSection = () => (
    <section id="problems" className="py-24 px-6 bg-white overflow-hidden">
        <div className="container mx-auto max-w-5xl">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="text-center mb-4"
            >
                <h2 className="text-3xl md:text-[2.75rem] font-poppins font-bold text-slate-900 tracking-tight leading-tight">
                    Problems that complicate<br />business management
                </h2>
                <p className="text-slate-500 text-base mt-4 max-w-md mx-auto font-light leading-relaxed">
                    Yeh problems every Pakistani business owner face karta hai. DualKhata inhe solve karta hai.
                </p>
            </motion.div>

            {/* Problems list */}
            <div className="mt-4">
                {problems.map((p, i) => (
                    <ProblemItem key={i} problem={p} index={i} />
                ))}
            </div>
        </div>
    </section>
);

export default ProblemsSection;
