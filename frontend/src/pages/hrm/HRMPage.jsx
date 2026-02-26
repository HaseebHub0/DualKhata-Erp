import React from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import {
    Users, CalendarCheck,
    FileSpreadsheet, Landmark,
    Settings, Briefcase
} from 'lucide-react';

const HRMPage = () => {
    const location = useLocation();

    const tabs = [
        { id: 'employees', label: 'Employees', icon: Users, path: '/hrm/employees' },
        { id: 'attendance', label: 'Attendance', icon: CalendarCheck, path: '/hrm/attendance' },
        { id: 'leaves', label: 'Leave Management', icon: FileSpreadsheet, path: '/hrm/leaves' },
        { id: 'payroll', label: 'Payroll', icon: Landmark, path: '/hrm/payroll' },
        { id: 'settings', label: 'HR Settings', icon: Settings, path: '/hrm/settings' },
    ];

    return (
        <div className="min-h-screen bg-gray-50/30">
            {/* Sub-navigation */}
            <div className="bg-white border-b border-gray-100 flex justify-center px-8 sticky top-0 z-10 shadow-sm">
                <div className="flex gap-8 max-w-7xl w-full h-16 overflow-x-auto no-scrollbar">
                    {tabs.map((tab) => {
                        const isActive = location.pathname.startsWith(tab.path);
                        return (
                            <Link
                                key={tab.id}
                                to={tab.path}
                                className={`flex items-center gap-2.5 px-4 border-b-2 transition-all font-semibold text-sm whitespace-nowrap
                                    ${isActive
                                        ? 'border-indigo-600 text-indigo-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-200'}
                                `}
                            >
                                <tab.icon size={18} className={isActive ? 'text-indigo-600' : 'text-gray-400'} />
                                {tab.label}
                            </Link>
                        );
                    })}
                </div>
            </div>

            {/* Content Area */}
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                <Outlet />
            </div>
        </div>
    );
};

export default HRMPage;
