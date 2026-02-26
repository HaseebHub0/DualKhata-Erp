import React from 'react';
import { motion } from 'framer-motion';
import {
    GitBranch, CalendarClock, BookOpen,
    CreditCard, FileText, Activity
} from 'lucide-react';

const exploreFeatures = [
    {
        title: 'Organizational Structure',
        description: 'Align tasks with the organizational structure and assign responsible employees.',
        icon: GitBranch,
        color: 'text-orange-500',
        bg: 'bg-orange-50',
    },
    {
        title: 'Attendance Management',
        description: 'Streamline the calculation of employee attendance.',
        icon: CalendarClock,
        color: 'text-blue-500',
        bg: 'bg-blue-50',
    },
    {
        title: 'Employee Training',
        description: 'The educational module organizes materials for each company position effectively.',
        icon: BookOpen,
        color: 'text-purple-500',
        bg: 'bg-purple-50',
    },
    {
        title: 'Tracking account transactions',
        description: 'Monitor and safely complete financial transactions out of any account.',
        icon: CreditCard,
        color: 'text-emerald-500',
        bg: 'bg-emerald-50',
    },
    {
        title: 'Contracts Management',
        description: 'View payment schedules, forms, and files for real and purchase contracts.',
        icon: FileText,
        color: 'text-violet-500',
        bg: 'bg-violet-50',
    },
    {
        title: 'Tracking Employee Performance',
        description: 'Monitor and analyze the time employees spend on each task.',
        icon: Activity,
        color: 'text-red-500',
        bg: 'bg-red-50',
    },
];

const ExploreFeatures = () => {
    return (
        <section className="py-24 px-6 bg-[#FAFAFC] overflow-hidden border-y border-slate-100">
            <div className="container mx-auto max-w-5xl">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    className="text-center mb-16"
                >
                    <h2 className="text-3xl md:text-4xl font-poppins font-bold text-[#1A1A2E] tracking-tight">
                        Explore the features we offer
                    </h2>
                </motion.div>

                {/* Grid */}
                <motion.div
                    variants={{
                        hidden: {},
                        visible: { transition: { staggerChildren: 0.1 } }
                    }}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: '-50px' }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4"
                >
                    {exploreFeatures.map((feat, i) => (
                        <motion.div
                            key={i}
                            variants={{
                                hidden: { opacity: 0, y: 15 },
                                visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
                            }}
                            whileHover={{ scale: 1.02 }}
                            className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:shadow-lg transition-all duration-300 flex gap-5 items-start cursor-default group"
                        >
                            <motion.div
                                whileHover={{ rotate: 10, scale: 1.1 }}
                                transition={{ type: "spring", stiffness: 400, damping: 10 }}
                                className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors ${feat.bg} group-hover:bg-opacity-80`}
                            >
                                <feat.icon size={22} className={feat.color} />
                            </motion.div>
                            <div className="pt-0.5">
                                <h3 className="text-sm font-semibold font-poppins text-slate-800 mb-1 tracking-tight group-hover:text-primary transition-colors">
                                    {feat.title}
                                </h3>
                                <p className="text-slate-500 text-xs leading-relaxed font-light">
                                    {feat.description}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>
            </div>
        </section>
    );
};

export default ExploreFeatures;
