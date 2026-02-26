/**
 * ProductGrid — category tabs + product cards grid.
 */
import { useState, useMemo } from "react";
import usePOSStore from "@/store/usePOSStore";
import { Package, AlertTriangle } from "lucide-react";
import { clsx } from "clsx";

function StockBadge({ qty }) {
    if (qty <= 0) return <span className="absolute top-1.5 right-1.5 badge-red text-[10px] py-0">Out</span>;
    if (qty <= 5) return <span className="absolute top-1.5 right-1.5 badge-yellow text-[10px] py-0">Low</span>;
    return null;
}

export default function ProductGrid({ products, categories, searchQuery, loading }) {
    const [activeCategory, setActiveCategory] = useState(null);
    const addItem = usePOSStore((s) => s.addItem);

    const filtered = useMemo(() => {
        let list = products;
        if (activeCategory) list = list.filter((p) => p.category === activeCategory);
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            list = list.filter(
                (p) =>
                    p.name.toLowerCase().includes(q) ||
                    p.sku?.toLowerCase().includes(q) ||
                    p.barcode?.toLowerCase().includes(q)
            );
        }
        return list;
    }, [products, activeCategory, searchQuery]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-40">
                <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full overflow-hidden">
            {/* Category tabs */}
            <div className="flex gap-2 overflow-x-auto pb-2 flex-shrink-0 scrollbar-none">
                <button
                    onClick={() => setActiveCategory(null)}
                    className={clsx(
                        "px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all flex-shrink-0",
                        activeCategory === null
                            ? "bg-brand-600 text-white"
                            : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200"
                    )}
                >
                    All
                </button>
                {categories.map((cat) => (
                    <button
                        key={cat.id}
                        onClick={() => setActiveCategory(cat.id)}
                        className={clsx(
                            "px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all flex-shrink-0",
                            activeCategory === cat.id
                                ? "bg-brand-600 text-white"
                                : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200"
                        )}
                    >
                        {cat.name}
                    </button>
                ))}
            </div>

            {/* Product grid */}
            <div className="flex-1 overflow-y-auto mt-2 pr-1">
                {filtered.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-32 text-gray-400">
                        <Package size={32} className="mb-2 opacity-40" />
                        <p className="text-sm">No products found</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
                        {filtered.map((product) => {
                            const outOfStock = product.stock_quantity <= 0;
                            return (
                                <button
                                    key={product.id}
                                    onClick={() => !outOfStock && addItem(product)}
                                    disabled={outOfStock}
                                    className={clsx(
                                        "relative text-left rounded-xl border p-2.5 transition-all group",
                                        outOfStock
                                            ? "opacity-50 cursor-not-allowed border-gray-200 dark:border-gray-800"
                                            : "border-gray-200 dark:border-gray-700 hover:border-brand-400 hover:shadow-md hover:shadow-brand-100 dark:hover:shadow-brand-900/20 active:scale-95"
                                    )}
                                >
                                    {/* Product image */}
                                    <div className="aspect-square rounded-lg bg-gray-100 dark:bg-gray-800 mb-2 overflow-hidden flex items-center justify-center">
                                        {product.image_url ? (
                                            <img
                                                src={product.image_url}
                                                alt={product.name}
                                                className="w-full h-full object-cover"
                                                loading="lazy"
                                            />
                                        ) : (
                                            <Package size={28} className="text-gray-300" />
                                        )}
                                    </div>

                                    <StockBadge qty={product.stock_quantity} />

                                    <p className="text-xs font-semibold text-gray-900 dark:text-white line-clamp-2 leading-tight">
                                        {product.name}
                                    </p>
                                    <p className="text-brand-600 font-bold text-sm mt-0.5">
                                        Rs. {Number(product.selling_price).toLocaleString()}
                                    </p>
                                    {product.tax_rate > 0 && (
                                        <p className="text-[10px] text-gray-400">+{product.tax_rate}% GST</p>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Count */}
            <p className="text-xs text-gray-400 mt-2 flex-shrink-0">
                {filtered.length} product{filtered.length !== 1 ? "s" : ""}
            </p>
        </div>
    );
}
