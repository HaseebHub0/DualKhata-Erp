import React from 'react';
import { motion } from 'framer-motion';

const Blob = ({ color, className, delay = 0 }) => (
    <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{
            opacity: 0.4,
            scale: 1,
            y: [0, -20, 0],
            rotate: [0, 5, 0]
        }}
        transition={{
            duration: 8,
            delay,
            repeat: Infinity,
            ease: "easeInOut"
        }}
        className={`absolute rounded-full blur-[80px] ${color} ${className}`}
        style={{ borderRadius: '100px' }} // Pills need radius, but we'll use sharp design for actual content
    />
);

export const BackgroundBlobs = () => {
    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 bg-white">
            {/* Top Left - Purple/Blue Pill */}
            <Blob
                color="bg-purple-400"
                className="w-[500px] h-[120px] -top-20 -left-20 rotate-[35deg]"
                delay={0}
            />

            {/* Top Right - Orange/Yellow Pill */}
            <Blob
                color="bg-orange-200"
                className="w-[400px] h-[100px] top-10 -right-20 -rotate-[25deg]"
                delay={2}
            />

            {/* Center Left - Soft Blue Pill */}
            <Blob
                color="bg-blue-300"
                className="w-[600px] h-[150px] top-1/2 -left-40 -translate-y-1/2 rotate-[15deg]"
                delay={4}
            />

            {/* Bottom Right - Pink/Peach Pill */}
            <Blob
                color="bg-rose-200"
                className="w-[500px] h-[130px] -bottom-20 -right-20 rotate-[10deg]"
                delay={1}
            />

            {/* Subtle Grid overlay for that clean SaaS look */}
            <div className="absolute inset-0 opacity-[0.03]"
                style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        </div>
    );
};
