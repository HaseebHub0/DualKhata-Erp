/**
 * usePOSStore — Zustand store for the POS module.
 * ALL cart operations are pure state mutations — zero API calls until checkout.
 */
import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import Decimal from "decimal.js";

function calcTotals(cart) {
    let subtotal = new Decimal(0);
    let taxTotal = new Decimal(0);
    let discountTotal = new Decimal(0);

    for (const item of cart) {
        const price = new Decimal(item.unit_price);
        const qty = new Decimal(item.quantity);
        const discPct = new Decimal(item.discount_percent || 0);
        const taxPct = new Decimal(item.tax_percent || item.tax_rate || 0);

        const lineGross = price.mul(qty);
        const discAmt = lineGross.mul(discPct).div(100);
        const taxable = lineGross.minus(discAmt);
        const taxAmt = taxable.mul(taxPct).div(100);

        subtotal = subtotal.plus(lineGross);
        discountTotal = discountTotal.plus(discAmt);
        taxTotal = taxTotal.plus(taxAmt);
    }

    const grandTotal = subtotal.minus(discountTotal).plus(taxTotal);
    return {
        subtotal: subtotal.toDecimalPlaces(2).toNumber(),
        discountTotal: discountTotal.toDecimalPlaces(2).toNumber(),
        taxTotal: taxTotal.toDecimalPlaces(2).toNumber(),
        grandTotal: grandTotal.toDecimalPlaces(2).toNumber(),
    };
}

const usePOSStore = create(
    subscribeWithSelector((set, get) => ({
        // ── Session ──────────────────────────────────────────────────
        session: null,
        setSession: (session) => set({ session }),

        // ── Cart ─────────────────────────────────────────────────────
        cart: [],
        customer: null,
        paymentMethod: "cash",
        amountReceived: 0,

        /** Add product to cart or increment quantity. */
        addItem: (product) =>
            set((state) => {
                const existing = state.cart.find((i) => i.id === product.id);
                if (existing) {
                    return {
                        cart: state.cart.map((i) =>
                            i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
                        ),
                    };
                }
                return {
                    cart: [
                        ...state.cart,
                        {
                            id: product.id,
                            name: product.name,
                            sku: product.sku,
                            barcode: product.barcode,
                            unit_price: parseFloat(product.selling_price),
                            tax_rate: parseFloat(product.tax_rate || 0),
                            tax_percent: parseFloat(product.tax_rate || 0),
                            quantity: 1,
                            discount_percent: 0,
                            stock_quantity: product.stock_quantity,
                        },
                    ],
                };
            }),

        /** Set exact quantity for a cart item. */
        setQty: (productId, qty) =>
            set((state) => ({
                cart:
                    qty <= 0
                        ? state.cart.filter((i) => i.id !== productId)
                        : state.cart.map((i) =>
                            i.id === productId ? { ...i, quantity: qty } : i
                        ),
            })),

        incrementQty: (productId) =>
            set((state) => ({
                cart: state.cart.map((i) =>
                    i.id === productId ? { ...i, quantity: i.quantity + 1 } : i
                ),
            })),

        decrementQty: (productId) =>
            set((state) => ({
                cart: state.cart
                    .map((i) =>
                        i.id === productId ? { ...i, quantity: i.quantity - 1 } : i
                    )
                    .filter((i) => i.quantity > 0),
            })),

        removeItem: (productId) =>
            set((state) => ({ cart: state.cart.filter((i) => i.id !== productId) })),

        /** Set per-item discount percentage. */
        setItemDiscount: (productId, discountPercent) =>
            set((state) => ({
                cart: state.cart.map((i) =>
                    i.id === productId ? { ...i, discount_percent: discountPercent } : i
                ),
            })),

        clearCart: () =>
            set({ cart: [], customer: null, amountReceived: 0, paymentMethod: "cash" }),

        setCustomer: (customer) => set({ customer }),
        setPaymentMethod: (method) => set({ paymentMethod: method }),
        setAmountReceived: (amount) => set({ amountReceived: parseFloat(amount) || 0 }),

        // ── Totals (Calculated on state change to avoid infinite loops) ──
        totals: { subtotal: 0, discountTotal: 0, taxTotal: 0, grandTotal: 0 },
        changeAmount: 0,
    }))
);

// Subscribe to cart changes to update totals
usePOSStore.subscribe(
    (state) => state.cart,
    (cart) => {
        const totals = calcTotals(cart);
        const { amountReceived } = usePOSStore.getState();
        const changeAmount = Math.max(0, amountReceived - totals.grandTotal);
        usePOSStore.setState({ totals, changeAmount });
    },
    { fireImmediately: true }
);

// Subscribe to amountReceived changes to update changeAmount
usePOSStore.subscribe(
    (state) => state.amountReceived,
    (amountReceived) => {
        const { totals } = usePOSStore.getState();
        const changeAmount = Math.max(0, amountReceived - totals.grandTotal);
        usePOSStore.setState({ changeAmount });
    },
    { fireImmediately: true }
);

export default usePOSStore;
