import { Users } from "lucide-react";
export default function CRMPage() {
    return (
        <div className="space-y-4">
            <div className="flex items-center gap-3">
                <Users size={24} className="text-brand-600" />
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">CRM</h1>
            </div>
            <div className="card"><p className="text-gray-500">Customers, leads, and follow-ups will appear here.</p></div>
        </div>
    );
}
