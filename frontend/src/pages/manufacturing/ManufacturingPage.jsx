import { Cpu } from "lucide-react";
export default function ManufacturingPage() {
    return (
        <div className="space-y-4">
            <div className="flex items-center gap-3">
                <Cpu size={24} className="text-brand-600" />
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Manufacturing</h1>
            </div>
            <div className="card"><p className="text-gray-500">Bills of material and work orders will appear here.</p></div>
        </div>
    );
}
