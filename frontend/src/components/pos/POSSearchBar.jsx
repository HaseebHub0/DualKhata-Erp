/**
 * POSSearchBar — auto-focus search + barcode scanner detection.
 * Rapid keypresses (< 50ms apart) are treated as barcode scanner input.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { Search, X, Zap } from "lucide-react";

const BARCODE_TIMEOUT = 80; // ms between chars to count as scanner

export default function POSSearchBar({ onSearch, onBarcode, className = "" }) {
    const [value, setValue] = useState("");
    const inputRef = useRef(null);
    const barcodeBuffer = useRef("");
    const lastKeyTime = useRef(0);
    const barcodeTimer = useRef(null);

    // Barcode scanner: characters arrive very fast, then Enter
    const handleKeyDown = useCallback(
        (e) => {
            const now = Date.now();
            const gap = now - lastKeyTime.current;
            lastKeyTime.current = now;

            if (e.key === "Enter" && barcodeBuffer.current.length > 3) {
                e.preventDefault();
                onBarcode?.(barcodeBuffer.current);
                barcodeBuffer.current = "";
                return;
            }

            if (gap < BARCODE_TIMEOUT && e.key.length === 1) {
                barcodeBuffer.current += e.key;
                clearTimeout(barcodeTimer.current);
                barcodeTimer.current = setTimeout(() => {
                    barcodeBuffer.current = "";
                }, 500);
            } else {
                barcodeBuffer.current = "";
            }
        },
        [onBarcode]
    );

    const handleChange = useCallback(
        (e) => {
            const val = e.target.value;
            setValue(val);
            onSearch(val);
        },
        [onSearch]
    );

    const clear = () => {
        setValue("");
        onSearch("");
        inputRef.current?.focus();
    };

    // F2 = focus search
    useEffect(() => {
        const handler = (e) => {
            if (e.key === "F2") {
                e.preventDefault();
                inputRef.current?.focus();
            }
        };
        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, []);

    // Auto-focus on mount
    useEffect(() => {
        setTimeout(() => inputRef.current?.focus(), 100);
    }, []);

    return (
        <div className={`relative ${className}`}>
            <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            />
            <input
                ref={inputRef}
                type="text"
                value={value}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                placeholder="Search product or scan barcode… (F2)"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700
          bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm
          focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all"
            />
            {value && (
                <button onClick={clear} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    <X size={16} />
                </button>
            )}
        </div>
    );
}
