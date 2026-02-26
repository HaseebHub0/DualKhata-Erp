/**
 * usePOSOffline — handles offline detection, product IDB caching,
 * and sale queue auto-drain when connection is restored.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { cacheProducts, getPendingCount, getPendingSales, removePendingSale } from "@/lib/posDB";
import apiClient from "@/api/apiClient";
import toast from "react-hot-toast";

export function usePOSOffline() {
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [pendingCount, setPendingCount] = useState(0);
    const [syncing, setSyncing] = useState(false);
    const drainRef = useRef(false);

    // Refresh pending count
    const refreshCount = useCallback(async () => {
        const count = await getPendingCount();
        setPendingCount(count);
    }, []);

    // Sync product catalog from API → IndexedDB
    const syncProducts = useCallback(async () => {
        if (!navigator.onLine) return;
        try {
            const { data } = await apiClient.get("/pos/products/");
            await cacheProducts(data.products ?? data);
        } catch {
            // Offline or auth error — silently skip, use cached data
        }
    }, []);

    // Drain queued offline sales when back online
    const drainQueue = useCallback(async () => {
        if (drainRef.current || !navigator.onLine) return;
        drainRef.current = true;
        setSyncing(true);
        try {
            const pending = await getPendingSales();
            let synced = 0;
            for (const sale of pending) {
                try {
                    await apiClient.post("/pos/sale/", sale);
                    await removePendingSale(sale.offline_id);
                    synced++;
                } catch {
                    // Server error — leave in queue
                }
            }
            if (synced > 0) {
                toast.success(`${synced} offline sale${synced > 1 ? "s" : ""} synced!`);
            }
        } finally {
            drainRef.current = false;
            setSyncing(false);
            refreshCount();
        }
    }, [refreshCount]);

    useEffect(() => {
        const onOnline = () => {
            setIsOnline(true);
            drainQueue();
            syncProducts();
        };
        const onOffline = () => setIsOnline(false);

        window.addEventListener("online", onOnline);
        window.addEventListener("offline", onOffline);

        // Initial setup
        syncProducts();
        refreshCount();

        return () => {
            window.removeEventListener("online", onOnline);
            window.removeEventListener("offline", onOffline);
        };
    }, [drainQueue, refreshCount, syncProducts]);

    return { isOnline, pendingCount, syncing, syncProducts, refreshCount };
}
