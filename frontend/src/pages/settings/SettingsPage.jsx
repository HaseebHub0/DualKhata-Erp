import { Settings } from "lucide-react";
export default function SettingsPage() {
    return (
        <div className="space-y-4">
            <div className="flex items-center gap-3">
                <Settings size={24} className="text-brand-600" />
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
            </div>
            <div className="card"><p className="text-gray-500">Organization settings, user management, and subscription will appear here.</p></div>
        </div>
    );
}
