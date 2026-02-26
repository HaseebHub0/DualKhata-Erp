/**
 * usePOSSocket — WebSocket connection to /ws/pos/live/
 * Fires callbacks on new_sale events from other terminals.
 */
import { useEffect, useRef, useCallback } from "react";
import useAuthStore from "@/store/useAuthStore";
import toast from "react-hot-toast";

const WS_BASE = import.meta.env.VITE_WS_URL ?? `ws://${window.location.host}`;

export function usePOSSocket({ onNewSale } = {}) {
    const wsRef = useRef(null);
    const reconnectTimer = useRef(null);
    const { token } = useAuthStore();

    const connect = useCallback(() => {
        if (!token) return;

        // Append JWT token as query param (Channels JWT auth middleware reads it)
        const url = `${WS_BASE}/ws/pos/live/?token=${token}`;
        const ws = new WebSocket(url);
        wsRef.current = ws;

        ws.onopen = () => {
            // Start keepalive ping every 25s
            ws._pingInterval = setInterval(() => {
                if (ws.readyState === WebSocket.OPEN) {
                    ws.send(JSON.stringify({ type: "ping" }));
                }
            }, 25_000);
        };

        ws.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                if (data.type === "new_sale") {
                    onNewSale?.(data);
                    toast(
                        `💰 ${data.cashier}: Rs. ${parseFloat(data.total).toLocaleString()} — ${data.invoice_number}`,
                        { duration: 4000, icon: "🧾" }
                    );
                }
            } catch {
                // Ignore malformed messages
            }
        };

        ws.onclose = () => {
            clearInterval(ws._pingInterval);
            // Reconnect after 5s
            reconnectTimer.current = setTimeout(connect, 5_000);
        };

        ws.onerror = () => {
            ws.close();
        };
    }, [token, onNewSale]);

    useEffect(() => {
        connect();
        return () => {
            clearTimeout(reconnectTimer.current);
            if (wsRef.current) {
                wsRef.current.onclose = null; // prevent reconnect on unmount
                wsRef.current.close();
            }
        };
    }, [connect]);
}
