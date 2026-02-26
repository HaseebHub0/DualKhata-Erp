/**
 * TrialBanner — sticky banner shown when trial has fewer than 7 days remaining.
 */
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useSubscriptionStore from "@/store/useSubscriptionStore";
import { AlertTriangle, X } from "lucide-react";

export default function TrialBanner() {
    const [dismissed, setDismissed] = useState(false);
    const { subscription } = useSubscriptionStore();
    const navigate = useNavigate();

    if (dismissed || !subscription) return null;

    const { status, trial_days_remaining: daysLeft } = subscription;
    if (status !== "trial" || daysLeft > 7) return null;

    const isUrgent = daysLeft <= 3;

    return (
        <div
            className={`w-full px-4 py-2.5 flex items-center justify-between gap-4 text-sm font-medium
        ${isUrgent ? "bg-red-600 text-white" : "bg-amber-500 text-white"}`}
        >
            <div className="flex items-center gap-2">
                <AlertTriangle size={16} className="flex-shrink-0" />
                <span>
                    {daysLeft === 0
                        ? "Your trial has expired!"
                        : `${daysLeft} day${daysLeft !== 1 ? "s" : ""} left in your free trial.`}
                    {" "}Upgrade now to keep your data and access.
                </span>
            </div>
            <div className="flex items-center gap-3 flex-shrink-0">
                <button
                    onClick={() => navigate("/pricing")}
                    className="underline underline-offset-2 hover:no-underline whitespace-nowrap"
                >
                    Upgrade Now →
                </button>
                <button
                    onClick={() => setDismissed(true)}
                    className="p-0.5 rounded hover:bg-black/20"
                    aria-label="Dismiss"
                >
                    <X size={14} />
                </button>
            </div>
        </div>
    );
}
