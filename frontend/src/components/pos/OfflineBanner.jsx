/**
 * OfflineBanner — yellow sticky banner shown when browser is offline.
 * Also shows pending offline queue count and sync status.
 */
import { WifiOff, RefreshCw, CheckCircle2 } from "lucide-react";
import { clsx } from "clsx";

export default function OfflineBanner({ isOnline, pendingCount, syncing }) {
    if (isOnline && pendingCount === 0) return null;

    return (
        <div
            className={clsx(
                "w-full px-4 py-2 flex items-center justify-between gap-4 text-sm font-medium",
                !isOnline ? "bg-amber-400 text-amber-900" : "bg-blue-500 text-white"
            )}
        >
            <div className="flex items-center gap-2">
                {!isOnline ? (
                    <>
                        <WifiOff size={16} className="flex-shrink-0" />
                        <span>
                            OFFLINE MODE — Sales are being saved locally.
                            {pendingCount > 0 && ` (${pendingCount} queued)`}
                        </span>
                    </>
                ) : syncing ? (
                    <>
                        <RefreshCw size={16} className="flex-shrink-0 animate-spin" />
                        <span>Syncing {pendingCount} offline sale{pendingCount !== 1 ? "s" : ""}…</span>
                    </>
                ) : (
                    <>
                        <CheckCircle2 size={16} className="flex-shrink-0" />
                        <span>Back online — all sales synced!</span>
                    </>
                )}
            </div>
        </div>
    );
}
