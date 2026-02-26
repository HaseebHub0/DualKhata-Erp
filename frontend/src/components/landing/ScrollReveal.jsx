import React from 'react';
import { motion } from 'framer-motion';

/**
 * SectionReveal — wraps any content with a scroll-triggered
 * fade-up reveal. Hardware-accelerated (opacity + translateY only).
 *
 * Usage:
 *   <SectionReveal>
 *     <YourContent />
 *   </SectionReveal>
 *
 * Props:
 *   - delay  — stagger delay in seconds (default 0)
 *   - y      — initial Y offset in px (default 24)
 *   - amount — intersection ratio to trigger (default 0.15)
 *   - className — forwarded to wrapper div
 */
export const SectionReveal = ({
    children,
    delay = 0,
    y = 24,
    amount = 0.15,
    className = '',
    as = 'div',
    ...rest
}) => {
    const MotionTag = motion[as] ?? motion.div;

    return (
        <MotionTag
            initial={{ opacity: 0, y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount }}
            transition={{
                duration: 0.45,
                delay,
                ease: [0.22, 1, 0.36, 1], // ease-out cubic
            }}
            style={{ willChange: 'transform, opacity' }}
            className={className}
            {...rest}
        >
            {children}
        </MotionTag>
    );
};

/**
 * SectionHeading — standardised animated section header block.
 * Includes a pill badge, h2, and optional subtitle.
 */
export const SectionHeading = ({ badge, title, titleHighlight, subtitle, light = false }) => (
    <div className="text-center mb-14">
        {badge && (
            <SectionReveal>
                <div className={`inline-flex items-center gap-2 border text-[11px] font-bold uppercase tracking-widest px-4 py-2 mb-6 rounded-full ${light
                    ? 'bg-white/10 border-white/20 text-white'
                    : 'bg-primary/8 border-primary/15 text-primary'
                    }`}>
                    {badge}
                </div>
            </SectionReveal>
        )}
        <SectionReveal delay={0.08}>
            <h2 className={`text-4xl md:text-5xl font-poppins font-light tracking-tight mb-1 ${light ? 'text-white' : 'text-slate-900'}`}>
                {title}{' '}
                {titleHighlight && (
                    <span className="font-bold bg-gradient-to-r from-primary via-violet-500 to-accent bg-clip-text text-transparent">
                        {titleHighlight}
                    </span>
                )}
            </h2>
        </SectionReveal>
        {subtitle && (
            <SectionReveal delay={0.16}>
                <p className={`text-base max-w-sm mx-auto font-light mt-3 ${light ? 'text-slate-400' : 'text-slate-400'}`}>
                    {subtitle}
                </p>
            </SectionReveal>
        )}
    </div>
);

export default SectionReveal;
