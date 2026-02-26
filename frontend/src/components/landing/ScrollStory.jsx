import React, { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Smartphone, ShoppingCart, Package, TrendingUp } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const ScrollStory = () => {
    const component = useRef();
    const container = useRef();
    const phoneRef = useRef();

    useLayoutEffect(() => {
        let ctx = gsap.context(() => {
            // Pin the section
            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: container.current,
                    start: 'top top',
                    end: '+=400%', // 400vh scroll length
                    scrub: 1,
                    pin: true,
                    anticipatePin: 1,
                }
            });

            // Step 1: Market Opens
            tl.fromTo('.step-1', { opacity: 0, x: -50 }, { opacity: 1, x: 0, duration: 2 });
            tl.fromTo('.visual-1', { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1, duration: 2 }, '<');

            // Step 2: Cashier Sale
            tl.to('.step-1', { opacity: 0, x: 50, duration: 2 }, '+=2');
            tl.to('.visual-1', { opacity: 0, scale: 1.2, duration: 2 }, '<');
            tl.fromTo('.step-2', { opacity: 0, x: -50 }, { opacity: 1, x: 0, duration: 2 });
            tl.fromTo('.visual-2', { y: 100, opacity: 0 }, { y: 0, opacity: 1, duration: 2 }, '<');

            // Step 3: Stock Update
            tl.to('.step-2', { opacity: 0, scale: 0.8, duration: 2 }, '+=2');
            tl.to('.visual-2', { opacity: 0, x: 100, duration: 2 }, '<');
            tl.fromTo('.step-3', { opacity: 0, x: -50 }, { opacity: 1, x: 0, duration: 2 });
            tl.fromTo('.visual-3', { rotateY: 90, opacity: 0 }, { rotateY: 0, opacity: 1, duration: 2 }, '<');

            // Step 4: Full Report
            tl.to('.step-3', { opacity: 0, y: -50, duration: 2 }, '+=2');
            tl.to('.visual-3', { opacity: 0, scale: 0.5, duration: 2 }, '<');
            tl.fromTo('.step-4', { opacity: 0, x: -50 }, { opacity: 1, x: 0, duration: 2 });
            tl.fromTo('.visual-4', { x: 200, opacity: 0 }, { x: 0, opacity: 1, duration: 2 }, '<');

        }, component);
        return () => ctx.revert();
    }, []);

    return (
        <div ref={component} className="bg-white">
            <div ref={container} className="h-screen w-full flex items-center overflow-hidden">
                <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">

                    {/* Text Content Area */}
                    <div className="relative h-[300px]">
                        {/* Step 1 */}
                        <div className="step-1 absolute inset-0 flex flex-col justify-center">
                            <h2 className="text-4xl md:text-6xl font-poppins font-light tracking-tight mb-4 text-slate-900">Subah market khulti hai...</h2>
                            <p className="text-xl text-slate-500 font-normal">DualKhata automatically check karta hai ke aaj kya sale hona hai.</p>
                        </div>

                        {/* Step 2 */}
                        <div className="step-2 absolute inset-0 flex flex-col justify-center opacity-0">
                            <h2 className="text-4xl md:text-6xl font-poppins font-light tracking-tight mb-4 text-slate-900">Cashier sale karta hai...</h2>
                            <p className="text-xl text-slate-500 font-normal">1 second mein receipt print, offline ya online. Customers khush!</p>
                        </div>

                        {/* Step 3 */}
                        <div className="step-3 absolute inset-0 flex flex-col justify-center opacity-0">
                            <h2 className="text-4xl md:text-6xl font-poppins font-light tracking-tight mb-4 text-slate-900">Stock automatically update hota hai...</h2>
                            <p className="text-xl text-slate-500 font-normal">Warehouse se shelf tak har product track ho raha hai.</p>
                        </div>

                        {/* Step 4 */}
                        <div className="step-4 absolute inset-0 flex flex-col justify-center opacity-0">
                            <h2 className="text-4xl md:text-6xl font-poppins font-light tracking-tight mb-4 text-slate-900">Raat ko — full report aapke phone pe.</h2>
                            <p className="text-xl text-slate-500 font-normal">WhatsApp pe notification: <span className="text-emerald-600 font-medium">"Aaj ka profit Rs. 12,400 ✓"</span></p>
                        </div>
                    </div>

                    {/* Visual Area */}
                    <div className="relative h-[400px] md:h-[600px] flex items-center justify-center perspective-1000">
                        {/* Visual 1: POS Screen */}
                        <div className="visual-1 absolute w-full max-w-sm aspect-video bg-white border border-slate-100 rounded-none shadow-xl p-4 flex items-center justify-center">
                            <div className="text-primary animate-pulse">
                                <ShoppingCart size={80} />
                            </div>
                        </div>

                        {/* Visual 2: Sale Animation */}
                        <div className="visual-2 absolute w-full max-w-xs aspect-[9/16] bg-white border border-slate-100 rounded-none shadow-xl p-6 flex flex-col gap-4 opacity-0">
                            <div className="h-8 w-full bg-slate-50 rounded" />
                            <div className="flex-1 space-y-2">
                                {[...Array(4)].map((_, i) => (
                                    <div key={i} className="h-3 w-full bg-slate-50 rounded" />
                                ))}
                            </div>
                            <div className="h-10 w-full bg-emerald-50 border border-emerald-100 rounded flex items-center justify-center text-emerald-600 font-bold">
                                Sale Successful
                            </div>
                        </div>

                        {/* Visual 3: Inventory Cubes */}
                        <div className="visual-3 absolute grid grid-cols-2 gap-4 opacity-0">
                            {[...Array(4)].map((_, i) => (
                                <div key={i} className="w-24 h-24 bg-white border border-slate-100 rounded-none shadow-lg flex items-center justify-center text-primary">
                                    <Package size={40} />
                                </div>
                            ))}
                        </div>

                        {/* Visual 4: Phone Mockup */}
                        <div className="visual-4 absolute w-full max-w-[280px] aspect-[9/19] bg-slate-900 border-8 border-slate-800 rounded-none p-4 shadow-2xl opacity-0 overflow-hidden">
                            <div className="w-20 h-6 bg-slate-800 rounded-none mx-auto mb-6" />
                            <div className="space-y-4">
                                <div className="p-3 bg-primary/10 rounded-none border border-primary/20">
                                    <p className="text-xs text-primary font-bold mb-1">WhatsApp Notification</p>
                                    <p className="text-sm text-white">Aaj ka total profit: Rs. 12,400. 💰</p>
                                </div>
                                <div className="h-40 bg-slate-800 rounded-none flex items-end p-4 gap-2">
                                    {[30, 60, 45, 80, 55].map((h, i) => (
                                        <div key={i} className="flex-1 bg-emerald-400 rounded-none" style={{ height: `${h}%` }} />
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ScrollStory;
