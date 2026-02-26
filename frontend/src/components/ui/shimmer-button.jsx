import React from "react";
import { cn } from "@/lib/utils";

/**
 * ShimmerButton — MagicUI-style shimmer button
 * Hardware-accelerated: uses transform + conic-gradient, no layout properties animated.
 */
export const ShimmerButton = React.forwardRef(
    (
        {
            shimmerColor = "#ffffff",
            shimmerSize = "0.05em",
            shimmerDuration = "3s",
            borderRadius = "100px",
            background = "rgba(0, 0, 0, 1)",
            className,
            children,
            ...props
        },
        ref
    ) => {
        return (
            <button
                style={{
                    "--spread": "90deg",
                    "--shimmer-color": shimmerColor,
                    "--radius": borderRadius,
                    "--speed": shimmerDuration,
                    "--cut": shimmerSize,
                    "--bg": background,
                }}
                className={cn(
                    // Base layout
                    "group relative z-0 flex cursor-pointer items-center justify-center overflow-hidden whitespace-nowrap",
                    // Border radius from CSS var
                    "[border-radius:var(--radius)]",
                    // Border & background
                    "border border-white/10 px-6 py-3 text-white [background:var(--bg)]",
                    // Hardware-accelerated transform transitions only
                    "transform-gpu transition-transform duration-200 ease-out active:translate-y-px",
                    // Hover scale
                    "hover:scale-[1.02] active:scale-[0.98]",
                    className
                )}
                ref={ref}
                {...props}
            >
                {/* Shimmer spark container — blur layer */}
                <div
                    className={cn(
                        "-z-30 blur-[2px]",
                        "[container-type:size] absolute inset-0 overflow-visible"
                    )}
                >
                    {/* Spark track */}
                    <div className="animate-shimmer-slide absolute inset-0 [aspect-ratio:1] h-[100cqh] [border-radius:0] [mask:none]">
                        {/* Conic gradient sweep */}
                        <div className="animate-spin-around absolute -inset-full w-auto rotate-0 [translate:0_0] [background:conic-gradient(from_calc(270deg-(var(--spread)*0.5)),transparent_0,var(--shimmer-color)_var(--spread),transparent_var(--spread))]" />
                    </div>
                </div>

                {/* Children */}
                {children}

                {/* Inset highlight */}
                <div
                    className={cn(
                        "absolute inset-0 size-full",
                        "[border-radius:var(--radius)] px-4 py-1.5 text-sm font-medium",
                        "shadow-[inset_0_-8px_10px_#ffffff1f]",
                        "transform-gpu transition-all duration-300 ease-in-out",
                        "group-hover:shadow-[inset_0_-6px_10px_#ffffff3f]",
                        "group-active:shadow-[inset_0_-10px_10px_#ffffff3f]"
                    )}
                />

                {/* Backdrop fill */}
                <div
                    className="absolute [inset:var(--cut)] -z-20 [border-radius:var(--radius)] [background:var(--bg)]"
                />
            </button>
        );
    }
);

ShimmerButton.displayName = "ShimmerButton";
