import React, { useRef, useState, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

const ProfileCard = ({
    name = "Javi A. Torres",
    title = "Software Engineer",
    handle = "javicodes",
    status = "Online",
    contactText = "Contact Me",
    avatarUrl = "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=2574&auto=format&fit=crop",
    showUserInfo = true,
    enableTilt = true,
    enableMobileTilt = false,
    onContactClick = () => console.log('Contact clicked'),
    behindGlowColor = "rgba(125, 190, 255, 0.67)",
    iconUrl = "/assets/iconpattern.png",
    behindGlowEnabled = true,
    innerGradient = "linear-gradient(145deg, #60496e8c 0%, #71C4FF44 100%)",
}) => {
    const containerRef = useRef(null);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 768);
        };
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const x = useMotionValue(0);
    const y = useMotionValue(0);

    const mouseXSpring = useSpring(x, { stiffness: 150, damping: 20 });
    const mouseYSpring = useSpring(y, { stiffness: 150, damping: 20 });

    const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["10deg", "-10deg"]);
    const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-10deg", "10deg"]);

    const handleMouseMove = (e) => {
        if (!enableTilt || (isMobile && !enableMobileTilt)) return;
        const rect = containerRef.current.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        const xPct = mouseX / width - 0.5;
        const yPct = mouseY / height - 0.5;
        x.set(xPct);
        y.set(yPct);
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
    };

    return (
        <div
            ref={containerRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="relative w-full h-full flex items-center justify-center p-4 overflow-visible"
        >
            {behindGlowEnabled && (
                <div
                    className="absolute w-64 h-64 blur-[80px] opacity-40 transition-colors duration-700 pointer-events-none"
                    style={{ backgroundColor: behindGlowColor, borderRadius: 'none', zIndex: 0 }}
                />
            )}

            <motion.div
                style={{
                    rotateX: (enableTilt && (!isMobile || enableMobileTilt)) ? rotateX : 0,
                    rotateY: (enableTilt && (!isMobile || enableMobileTilt)) ? rotateY : 0,
                    transformStyle: "preserve-3d",
                    background: innerGradient,
                    zIndex: 1,
                }}
                className="relative w-full max-w-[320px] aspect-[3/4] rounded-none border border-white/10 shadow-2xl backdrop-blur-md overflow-hidden flex flex-col justify-between p-6 group"
            >
                <div
                    className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-overlay grayscale invert"
                    style={{
                        backgroundImage: `url(${iconUrl})`,
                        backgroundSize: '120px',
                        backgroundRepeat: 'repeat'
                    }}
                />

                <div
                    className="relative w-full flex items-center justify-between bg-white/5 backdrop-blur-xl rounded-none p-3 border border-white/10 shadow-sm"
                    style={{ transform: "translateZ(30px)" }}
                >
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <img
                                src={avatarUrl}
                                alt={name}
                                className="w-10 h-10 rounded-none object-cover border border-white/20 shadow-inner"
                            />
                            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-none border-2 border-[#1a1a1a]" />
                        </div>
                        <div className="flex flex-col text-left">
                            <span className="text-white font-bold text-xs leading-none">{name}</span>
                            <span className="text-white/40 text-[9px] font-medium mt-1">@{handle}</span>
                        </div>
                    </div>
                    <div className="px-2 py-0.5 rounded-none bg-white/10 text-[8px] font-black uppercase tracking-wider text-white/60">
                        {status}
                    </div>
                </div>

                <div
                    className="flex-1 flex flex-col items-center justify-center text-center px-4"
                    style={{ transform: "translateZ(50px)" }}
                >
                    {showUserInfo && (
                        <>
                            <h2 className="text-2xl font-black text-white leading-tight mb-2 drop-shadow-md">
                                {title}
                            </h2>
                            <div className="w-10 h-1 bg-white/20" />
                        </>
                    )}
                </div>

                <button
                    onClick={onContactClick}
                    className="relative w-full bg-white text-black py-3.5 rounded-none font-extrabold text-[10px] uppercase tracking-[0.2em] transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-lg border-t border-white/50"
                    style={{ transform: "translateZ(40px)" }}
                >
                    {contactText}
                </button>

                <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-white/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
            </motion.div>
        </div>
    );
};

export default ProfileCard;
