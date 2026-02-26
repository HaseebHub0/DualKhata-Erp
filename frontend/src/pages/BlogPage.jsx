import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, User, ArrowRight, Search, Tag, TrendingUp, BookOpen, Zap, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SectionReveal } from '../components/landing/ScrollReveal';
import { useTheme } from '../context/ThemeContext';
import { Meteors } from '../components/ui/meteors';

/* ─── Blog Data ─────────────────────────────────────────── */
const posts = [
    {
        id: 1, featured: true,
        category: 'Business Tips', categoryColor: 'text-primary bg-primary/10',
        title: 'Pakistan Mein Chhota Business Kaise Chalayein 2025 Mein?',
        titleEn: 'How to Run a Small Business in Pakistan in 2025',
        excerpt: 'POS system se le kar inventory management tak, sab kuch digitally manage karna ab Pakistani businesses ke liye zaroorat ban chuka hai — yeh guide aapke liye hai.',
        author: 'Ahmed Raza', role: 'Business Consultant',
        date: 'Feb 20, 2025', readTime: '8 min read',
        tags: ['Business', 'ERP', 'POS'],
        gradient: 'from-primary/20 to-violet-600/10',
    },
    {
        id: 2, featured: false,
        category: 'ERP Guide', categoryColor: 'text-emerald-400 bg-emerald-400/10',
        title: 'Inventory Management: Stock Lagbooks Se DualKhata Tak',
        titleEn: 'Stock Registers to Digital Inventory',
        excerpt: 'Haath se stock likhne ka zamana gaya. Dekhein kaise DualKhata aapko real-time inventory visibility deta hai, chahe aapke paas ek ya das branches hon.',
        author: 'Sara Khan', role: 'Inventory Specialist',
        date: 'Feb 15, 2025', readTime: '5 min read',
        tags: ['Inventory', 'How-To'],
        gradient: 'from-emerald-500/10 to-teal-500/10',
    },
    {
        id: 3, featured: false,
        category: 'Finance', categoryColor: 'text-orange-400 bg-orange-400/10',
        title: 'Tax FBR Filing: DualKhata Se Kaise Karo Accounts Tayyar',
        titleEn: 'Preparing for FBR Tax Filing with DualKhata',
        excerpt: 'Tax season aa gaya! Hamare finance module se automatically reports generate karo jo directly FBR filing ke liye ready hoti hain.',
        author: 'Usman Ali', role: 'Tax Advisor',
        date: 'Feb 10, 2025', readTime: '6 min read',
        tags: ['Finance', 'Tax', 'FBR'],
        gradient: 'from-orange-400/10 to-amber-500/10',
    },
    {
        id: 4, featured: false,
        category: 'POS', categoryColor: 'text-violet-400 bg-violet-400/10',
        title: 'Offline POS: Internet Nahi? Koi Baat Nahi — Billings Chalti Rahengi',
        titleEn: 'Offline POS — Billing Without Internet',
        excerpt: 'Pakistan mein load shedding aur net issues aam baat hai. DualKhata ka offline-first POS ensure karta hai ke aapki sales kabhi nahi rukti.',
        author: 'Bilal Shah', role: 'Product Manager',
        date: 'Feb 5, 2025', readTime: '4 min read',
        tags: ['POS', 'Offline'],
        gradient: 'from-violet-400/10 to-indigo-500/10',
    },
    {
        id: 5, featured: false,
        category: 'WhatsApp', categoryColor: 'text-green-400 bg-green-400/10',
        title: 'WhatsApp Se Invoice Bhejo — Automatically, Ek Click Mein',
        titleEn: 'Send Invoices via WhatsApp — 1 Click',
        excerpt: 'Pakistan mein 80% business communication WhatsApp pe hoti hai. DualKhata ke WhatsApp integration se invoices, reminders sab auto bhejte hain.',
        author: 'Farah Naz', role: 'Support Lead',
        date: 'Jan 30, 2025', readTime: '3 min read',
        tags: ['WhatsApp', 'Automation'],
        gradient: 'from-green-400/10 to-emerald-500/10',
    },
    {
        id: 6, featured: false,
        category: 'HRM', categoryColor: 'text-rose-400 bg-rose-400/10',
        title: 'Payroll Automation: Employee ka Hisaab Kitaab Easy Karo',
        titleEn: 'Payroll Automation for Pakistani Businesses',
        excerpt: 'Monthly payroll manually calculate karna time-consuming aur error-prone hai. DualKhata HRM module se payslips ek minute mein generate karo.',
        author: 'Ahmed Raza', role: 'Business Consultant',
        date: 'Jan 25, 2025', readTime: '5 min read',
        tags: ['HRM', 'Payroll'],
        gradient: 'from-rose-400/10 to-pink-500/10',
    },
];

const categories = ['All', 'Business Tips', 'ERP Guide', 'Finance', 'POS', 'WhatsApp', 'HRM', 'Inventory'];

/* ─── Featured Post ────────────────────────────────────── */
const FeaturedPost = ({ post, isLight }) => (
    <motion.div
        initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }} whileHover={{ y: -3 }}
        style={{ willChange: 'transform' }}
        className={`group relative p-8 border cursor-pointer overflow-hidden ${isLight ? 'bg-white border-slate-200 hover:border-primary/30' : 'bg-slate-900 border-slate-800 hover:border-primary/30'}`}
    >
        <div className={`absolute inset-0 bg-gradient-to-br ${post.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
        <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
                <span className={`text-[11px] font-bold px-3 py-1 ${post.categoryColor} uppercase tracking-wide`}>★ Featured — {post.category}</span>
                <span className={`text-xs ${isLight ? 'text-slate-400' : 'text-slate-600'}`}>{post.date}</span>
            </div>
            <h2 className={`text-2xl md:text-3xl font-poppins font-bold mb-2 ${isLight ? 'text-slate-900' : 'text-slate-100'} group-hover:text-primary transition-colors`}>
                {post.title}
            </h2>
            <p className={`text-sm mb-1 ${isLight ? 'text-slate-500' : 'text-slate-500'} font-medium italic`}>{post.titleEn}</p>
            <p className={`mt-3 text-base leading-relaxed mb-6 max-w-2xl ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>{post.excerpt}</p>
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 flex items-center justify-center font-bold text-sm ${isLight ? 'bg-slate-100 text-slate-700' : 'bg-slate-800 text-slate-300'}`}>
                        {post.author[0]}
                    </div>
                    <div>
                        <div className={`text-sm font-semibold ${isLight ? 'text-slate-800' : 'text-slate-300'}`}>{post.author}</div>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                            <Clock size={10} />{post.readTime}
                        </div>
                    </div>
                </div>
                <motion.span whileHover={{ x: 4 }} className="btn-press inline-flex items-center gap-2 text-primary text-sm font-bold">
                    Poora Article <ArrowRight size={14} />
                </motion.span>
            </div>
        </div>
    </motion.div>
);

/* ─── Post Card ─────────────────────────────────────────── */
const PostCard = ({ post, index, isLight }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }} transition={{ delay: index * 0.07 }}
        whileHover={{ y: -4 }} style={{ willChange: 'transform' }}
        className={`group relative border cursor-pointer overflow-hidden flex flex-col ${isLight ? 'bg-white border-slate-200 hover:border-primary/40' : 'bg-slate-900 border-slate-800 hover:border-primary/40'}`}
    >
        {/* Category gradient bar */}
        <div className={`h-[3px] bg-gradient-to-r ${post.gradient.replace('/10', '')}`} />
        <div className="p-5 flex-1 flex flex-col">
            <div className="flex items-center gap-2 mb-3">
                <span className={`text-[10px] font-bold px-2 py-0.5 ${post.categoryColor} uppercase tracking-wide`}>{post.category}</span>
                <span className={`text-[10px] flex items-center gap-1 ${isLight ? 'text-slate-400' : 'text-slate-600'}`}><Clock size={9} />{post.readTime}</span>
            </div>
            <h3 className={`text-base font-bold font-poppins mb-1 leading-snug group-hover:text-primary transition-colors ${isLight ? 'text-slate-900' : 'text-slate-200'}`}>
                {post.title}
            </h3>
            <p className={`text-[11px] mb-2 ${isLight ? 'text-slate-400' : 'text-slate-600'} italic`}>{post.titleEn}</p>
            <p className={`text-sm leading-relaxed flex-1 mb-4 ${isLight ? 'text-slate-600' : 'text-slate-500'}`}>{post.excerpt.slice(0, 120)}...</p>
            <div className="flex items-center justify-between mt-auto pt-3 border-t" style={{ borderColor: isLight ? '#e2e8f0' : 'rgba(255,255,255,0.06)' }}>
                <div className="flex items-center gap-2">
                    <div className={`w-6 h-6 text-[10px] flex items-center justify-center font-bold ${isLight ? 'bg-slate-100' : 'bg-slate-800'}`}>
                        {post.author[0]}
                    </div>
                    <span className={`text-xs ${isLight ? 'text-slate-600' : 'text-slate-500'}`}>{post.author}</span>
                </div>
                <span className={`text-[10px] flex items-center gap-1 ${isLight ? 'text-slate-400' : 'text-slate-600'}`}>
                    <Calendar size={9} /> {post.date}
                </span>
            </div>
        </div>
    </motion.div>
);

/* ─── Main Blog Page ─────────────────────────────────────── */
const BlogPage = () => {
    const { theme } = useTheme();
    const isLight = theme === 'light';
    const [search, setSearch] = useState('');
    const [activeCategory, setActiveCategory] = useState('All');

    const filtered = posts.filter(p => {
        const matchCat = activeCategory === 'All' || p.category === activeCategory;
        const matchSearch = !search || p.title.toLowerCase().includes(search.toLowerCase()) || p.excerpt.toLowerCase().includes(search.toLowerCase());
        return matchCat && matchSearch;
    });

    const featured = filtered.find(p => p.featured);
    const rest = filtered.filter(p => !p.featured);

    return (
        <div className={`min-h-screen pt-20 ${isLight ? 'bg-slate-50' : 'bg-slate-950'}`}>

            {/* ── Hero Banner ─────────────────────────── */}
            <div className={`relative overflow-hidden py-20 px-6 ${isLight ? 'bg-white border-b border-slate-200' : 'bg-slate-950 border-b border-slate-800'}`}>
                {!isLight && (
                    <div className="absolute inset-0 pointer-events-none overflow-hidden">
                        <Meteors number={12} minDuration={5} maxDuration={14} className="bg-violet-400" />
                        <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(108,71,255,0.1) 0%, transparent 70%)' }} />
                    </div>
                )}
                <div className="container mx-auto max-w-5xl text-center relative z-10">
                    <SectionReveal>
                        <div className={`inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest px-4 py-2 mb-5 border ${isLight ? 'bg-primary/5 border-primary/20 text-primary' : 'bg-primary/10 border-primary/20 text-primary'}`}>
                            <BookOpen size={12} /> Blog & Resources
                        </div>
                    </SectionReveal>
                    <SectionReveal delay={0.08}>
                        <h1 className={`text-4xl md:text-6xl font-poppins font-black tracking-tight mb-3 ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
                            DualKhata <span className="bg-gradient-to-r from-primary to-violet-400 bg-clip-text text-transparent">Blog</span>
                        </h1>
                    </SectionReveal>
                    <SectionReveal delay={0.15}>
                        <p className={`text-base max-w-xl mx-auto mb-8 ${isLight ? 'text-slate-500' : 'text-slate-500'}`}>
                            Pakistani businesses ke liye practical guides, ERP tips aur business insights.
                        </p>
                    </SectionReveal>

                    {/* Search */}
                    <SectionReveal delay={0.2}>
                        <div className="relative max-w-md mx-auto">
                            <Search size={15} className={`absolute left-4 top-1/2 -translate-y-1/2 ${isLight ? 'text-slate-400' : 'text-slate-600'}`} />
                            <input
                                type="text" value={search} onChange={e => setSearch(e.target.value)}
                                placeholder="Articles search karo..."
                                className={`w-full pl-10 pr-4 py-3 text-sm border outline-none transition-all focus:border-primary/60 focus:ring-2 focus:ring-primary/10 ${isLight ? 'bg-white border-slate-200 text-slate-800 placeholder-slate-400' : 'bg-slate-900 border-slate-700 text-slate-200 placeholder-slate-600'}`}
                            />
                        </div>
                    </SectionReveal>
                </div>
            </div>

            <div className="container mx-auto max-w-6xl px-6 py-14">

                {/* ── Category Filter Tabs ─────────────── */}
                <div className="flex flex-wrap gap-2 mb-10">
                    {categories.map(cat => (
                        <button key={cat} onClick={() => setActiveCategory(cat)}
                            className={`btn-press text-xs font-bold px-4 py-2 border transition-all relative overflow-hidden
                                ${activeCategory === cat
                                    ? 'bg-primary text-white border-primary'
                                    : isLight
                                        ? 'bg-white border-slate-200 text-slate-600 hover:border-primary/40 hover:text-primary'
                                        : 'bg-slate-900 border-slate-700 text-slate-500 hover:border-primary/40 hover:text-primary'
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* ── Featured Post ────────────────────── */}
                {featured && (
                    <div className="mb-10">
                        <FeaturedPost post={featured} isLight={isLight} />
                    </div>
                )}

                {/* ── Grid ─────────────────────────────── */}
                {rest.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {rest.map((post, i) => (
                            <PostCard key={post.id} post={post} index={i} isLight={isLight} />
                        ))}
                    </div>
                ) : (
                    <div className={`text-center py-20 ${isLight ? 'text-slate-400' : 'text-slate-600'}`}>
                        <BookOpen size={40} className="mx-auto mb-3 opacity-30" />
                        <p className="text-sm">Koi article nahi mila</p>
                    </div>
                )}

                {/* ── Newsletter CTA ───────────────────── */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className={`mt-16 relative overflow-hidden p-10 border ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'}`}
                >
                    <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 60% 70% at 80% 50%, rgba(108,71,255,0.07) 0%, transparent 70%)' }} />
                    <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <Zap size={14} className="text-primary" />
                                <span className={`text-xs font-bold uppercase tracking-widest ${isLight ? 'text-slate-500' : 'text-slate-500'}`}>Newsletter</span>
                            </div>
                            <h3 className={`text-xl font-poppins font-bold mb-1 ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>Naye Articles Directly Inbox Mein</h3>
                            <p className={`text-sm ${isLight ? 'text-slate-500' : 'text-slate-500'}`}>Har hafte Pakistani businesses ke liye practical ERP tips.</p>
                        </div>
                        <div className="flex gap-2 w-full md:w-auto">
                            <input
                                type="email" placeholder="aapka@email.com"
                                className={`flex-1 md:w-64 px-4 py-3 text-sm border outline-none focus:border-primary/60 transition-all ${isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-800 border-slate-700 text-slate-200'}`}
                            />
                            <button className="btn-press relative overflow-hidden bg-primary text-white px-6 py-3 text-sm font-bold hover:bg-primary/90 transition-colors">
                                Subscribe
                            </button>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default BlogPage;
