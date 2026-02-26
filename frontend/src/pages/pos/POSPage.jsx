/**
 * POSPage — the main full-screen POS interface.
 *
 * Layout:
 *   LEFT  : search + category tabs + product grid
 *   RIGHT : cart → payment panel (toggled)
 *
 * Keyboard shortcuts:
 *   F2  = focus search
 *   F4  = open item discount (focused item)
 *   F8  = open payment panel
 *   F12 = new sale
 *   Esc = close modal / go back
 */
import { useCallback, useEffect, useReducer, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import usePOSStore from "@/store/usePOSStore";
import { usePOSOffline } from "@/hooks/usePOSOffline";
import { usePOSSocket } from "@/hooks/usePOSSocket";
import { getByBarcode, getCachedProducts, queueSale } from "@/lib/posDB";
import apiClient from "@/api/apiClient";

import POSSearchBar from "@/components/pos/POSSearchBar";
import ProductGrid from "@/components/pos/ProductGrid";
import CartPanel from "@/components/pos/CartPanel";
import PaymentPanel from "@/components/pos/PaymentPanel";
import ReceiptModal from "@/components/pos/ReceiptModal";
import SessionModal from "@/components/pos/SessionModal";
import OfflineBanner from "@/components/pos/OfflineBanner";

import {
    LayoutGrid, ShoppingCart, Banknote, Settings2,
    RefreshCw, LogOut, Package,
} from "lucide-react";
import { clsx } from "clsx";

// ─── State machine: right panel can be "cart" | "payment" ──────────────────
const PANEL = { CART: "cart", PAYMENT: "payment" };

export default function POSPage() {
    const [panel, setPanel] = useState(PANEL.CART);
    const [searchQuery, setSearchQuery] = useState("");
    const [receipt, setReceipt] = useState(null);
    const [sessionModal, setSessionModal] = useState(null); // "open" | "close" | null

    const { session, setSession, cart, clearCart, addItem } = usePOSStore();
    const { isOnline, pendingCount, syncing, syncProducts } = usePOSOffline();
    const qc = useQueryClient();

    // ── WebSocket (real-time notifications from other terminals) ──────────────
    usePOSSocket({
        onNewSale: (data) => {
            qc.invalidateQueries(["pos-today"]);
        },
    });

    // ── Products ──────────────────────────────────────────────────────────────
    const { data: productData, isLoading: productsLoading } = useQuery({
        queryKey: ["pos-products"],
        queryFn: async () => {
            if (!isOnline) {
                // Use IndexedDB cache
                const cached = await getCachedProducts();
                return { products: cached, categories: [] };
            }
            const { data } = await apiClient.get("/pos/products/");
            return data;
        },
        staleTime: 5 * 60 * 1000, // 5min
    });

    const products = productData?.products ?? [];
    const categories = productData?.categories ?? [];

    // ── Session on mount ──────────────────────────────────────────────────────
    const { data: sessionData } = useQuery({
        queryKey: ["pos-session"],
        queryFn: () => apiClient.get("/pos/session/current/").then((r) => r.data.session),
        retry: false,
    });

    useEffect(() => {
        if (sessionData !== undefined) {
            setSession(sessionData);
        }
    }, [sessionData, setSession]);

    // ── Today summary ─────────────────────────────────────────────────────────
    const { data: todaySummary } = useQuery({
        queryKey: ["pos-today"],
        queryFn: () => apiClient.get("/pos/sales/today/").then((r) => r.data),
        enabled: !!session,
        refetchInterval: 60_000,
    });

    // ── Session open ──────────────────────────────────────────────────────────
    const openSessionMutation = useMutation({
        mutationFn: (data) => apiClient.post("/pos/session/open/", data),
        onSuccess: (res) => {
            setSession(res.data);
            setSessionModal(null);
            toast.success("Session opened!");
        },
        onError: (err) => toast.error(err.response?.data?.detail ?? "Failed to open session"),
    });

    // ── Session close ─────────────────────────────────────────────────────────
    const closeSessionMutation = useMutation({
        mutationFn: (data) => apiClient.post("/pos/session/close/", data),
        onSuccess: () => {
            setSession(null);
            setSessionModal(null);
            clearCart();
            qc.invalidateQueries(["pos-session"]);
            toast.success("Session closed.");
        },
        onError: (err) => toast.error(err.response?.data?.detail ?? "Failed to close session"),
    });

    // ── Sale creation ─────────────────────────────────────────────────────────
    const saleMutation = useMutation({
        mutationFn: (payload) => {
            if (!isOnline) {
                // Queue offline
                return queueSale(payload).then((offlineId) => ({
                    data: { invoice_number: `OFFLINE-${offlineId}`, _offline: true },
                }));
            }
            return apiClient.post("/pos/sale/", payload);
        },
        onSuccess: (res) => {
            const data = res.data;
            if (data._offline) {
                toast("Sale saved offline. Will sync when online.", { icon: "📴" });
                clearCart();
                setPanel(PANEL.CART);
            } else {
                setReceipt(data);
                clearCart();
                setPanel(PANEL.CART);
                qc.invalidateQueries(["pos-today"]);
            }
        },
        onError: (err) => toast.error(err.response?.data?.detail ?? "Sale failed"),
    });

    const handleCheckout = () => {
        if (!session) {
            toast.error("No active session. Please open a session first.");
            setSessionModal("open");
            return;
        }
        if (cart.length === 0) return;
        setPanel(PANEL.PAYMENT);
    };

    const handleConfirmPayment = useCallback(
        ({ paymentMethod, amountReceived }) => {
            const payload = {
                items: cart.map((item) => ({
                    product_id: item.id,
                    quantity: item.quantity,
                    unit_price: item.unit_price,
                    discount_percent: item.discount_percent,
                    tax_percent: item.tax_percent,
                })),
                payment_method: paymentMethod,
                amount_received: amountReceived,
            };
            saleMutation.mutate(payload);
        },
        [cart, saleMutation]
    );

    // ── Barcode scanner ───────────────────────────────────────────────────────
    const handleBarcode = useCallback(
        async (barcode) => {
            // Try API first, fall back to IDB
            let product = null;
            if (isOnline) {
                try {
                    const { data } = await apiClient.get(`/pos/products/${barcode}/`);
                    product = data;
                } catch {
                    product = await getByBarcode(barcode);
                }
            } else {
                product = await getByBarcode(barcode);
            }

            if (product) {
                addItem(product);
                toast.success(`Added: ${product.name}`, { duration: 1500 });
            } else {
                toast.error(`Barcode not found: ${barcode}`, { duration: 2000 });
            }
        },
        [addItem, isOnline]
    );

    // ── Keyboard shortcuts ────────────────────────────────────────────────────
    useEffect(() => {
        const handler = (e) => {
            if (e.key === "F8") { e.preventDefault(); if (cart.length > 0) setPanel(PANEL.PAYMENT); }
            if (e.key === "F12") { e.preventDefault(); clearCart(); setPanel(PANEL.CART); }
            if (e.key === "Escape") { setPanel(PANEL.CART); setSessionModal(null); }
        };
        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, [cart, clearCart]);

    const cartCount = cart.reduce((a, i) => a + i.quantity, 0);

    return (
        <div className="flex flex-col h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
            {/* ── Offline / Trial banner ──────────────────────────────── */}
            <OfflineBanner isOnline={isOnline} pendingCount={pendingCount} syncing={syncing} />

            {/* ── Top bar ─────────────────────────────────────────────── */}
            <header className="flex items-center gap-4 px-4 py-2.5 bg-gray-900 text-white flex-shrink-0">
                <div className="flex items-center gap-2">
                    <LayoutGrid size={20} className="text-brand-400" />
                    <span className="font-bold text-sm">DualKhata POS</span>
                </div>

                {/* Session info */}
                {session ? (
                    <div className="flex items-center gap-2 bg-green-800/40 rounded-lg px-3 py-1.5 text-xs">
                        <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                        <span>Session #{session.id} · {session.cashier_name ?? "Cashier"}</span>
                    </div>
                ) : (
                    <div className="flex items-center gap-2 bg-red-800/40 rounded-lg px-3 py-1.5 text-xs text-red-300">
                        <span className="w-2 h-2 rounded-full bg-red-400" />
                        No active session
                    </div>
                )}

                {/* Today stats */}
                {todaySummary && (
                    <div className="hidden md:flex items-center gap-4 text-xs text-gray-400 ml-2">
                        <span>Today: <strong className="text-white">{todaySummary.total_sales}</strong> sales</span>
                        <span>Revenue: <strong className="text-green-400">Rs. {Number(todaySummary.total_revenue).toLocaleString()}</strong></span>
                    </div>
                )}

                <div className="ml-auto flex items-center gap-2">
                    <button
                        onClick={syncProducts}
                        title="Sync products"
                        className="p-2 rounded-lg hover:bg-gray-700 text-gray-400 hover:text-white transition-colors"
                    >
                        <RefreshCw size={16} />
                    </button>
                    <button
                        onClick={() => setSessionModal(session ? "close" : "open")}
                        title={session ? "Close session" : "Open session"}
                        className="p-2 rounded-lg hover:bg-gray-700 text-gray-400 hover:text-white transition-colors"
                    >
                        {session ? <LogOut size={16} /> : <Banknote size={16} />}
                    </button>
                </div>
            </header>

            {/* ── Main content ─────────────────────────────────────────── */}
            <div className="flex flex-1 overflow-hidden">
                {/* LEFT: Products ───────────────────────────────────────── */}
                <div className="flex flex-col flex-1 overflow-hidden p-4 gap-3">
                    <POSSearchBar
                        onSearch={setSearchQuery}
                        onBarcode={handleBarcode}
                    />
                    <div className="flex-1 overflow-hidden">
                        <ProductGrid
                            products={products}
                            categories={categories}
                            searchQuery={searchQuery}
                            loading={productsLoading}
                        />
                    </div>
                </div>

                {/* DIVIDER */}
                <div className="w-px bg-gray-200 dark:bg-gray-800 flex-shrink-0" />

                {/* RIGHT: Cart / Payment ────────────────────────────────── */}
                <div className="w-96 flex-shrink-0 flex flex-col bg-white dark:bg-gray-900 p-4 overflow-hidden">
                    {panel === PANEL.CART ? (
                        <CartPanel onCheckout={handleCheckout} />
                    ) : (
                        <div>
                            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                                Payment — F8
                            </h3>
                            <PaymentPanel
                                onConfirm={handleConfirmPayment}
                                onCancel={() => setPanel(PANEL.CART)}
                            />
                        </div>
                    )}

                    {/* Keyboard shortcut hint bar */}
                    <div className="mt-auto pt-3 border-t border-gray-100 dark:border-gray-800 flex gap-3 text-[10px] text-gray-400 flex-wrap">
                        <span>F2=Search</span>
                        <span>F8=Pay</span>
                        <span>F12=New Sale</span>
                        <span>Esc=Back</span>
                    </div>
                </div>
            </div>

            {/* ── Modals ─────────────────────────────────────────────── */}
            {receipt && (
                <ReceiptModal
                    isOpen
                    receipt={receipt}
                    onClose={() => setReceipt(null)}
                    onNewSale={() => { setReceipt(null); clearCart(); }}
                />
            )}

            {sessionModal && (
                <SessionModal
                    mode={sessionModal}
                    session={session}
                    onOpen={(data) => openSessionMutation.mutate(data)}
                    onClose={(data) => closeSessionMutation.mutate(data)}
                    onDismiss={() => setSessionModal(null)}
                    loading={openSessionMutation.isPending || closeSessionMutation.isPending}
                />
            )}
        </div>
    );
}
