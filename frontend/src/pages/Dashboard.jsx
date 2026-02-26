import { useQuery } from "@tanstack/react-query";
import useAuthStore from "@/store/useAuthStore";
import { authApi, inventoryApi, salesApi } from "@/api";
import { Package, TrendingUp, Users, ArrowUpRight, AlertCircle, ShoppingCart, DollarSign, Calendar } from "lucide-react";
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    AreaChart, Area
} from 'recharts';

const data = [
    { name: 'Mon', sales: 4000, orders: 2400 },
    { name: 'Tue', sales: 3000, orders: 1398 },
    { name: 'Wed', sales: 2000, orders: 9800 },
    { name: 'Thu', sales: 2780, orders: 3908 },
    { name: 'Fri', sales: 1890, orders: 4800 },
    { name: 'Sat', sales: 2390, orders: 3800 },
    { name: 'Sun', sales: 3490, orders: 4300 },
];

function StatCard({ icon: Icon, label, value, trend, color }) {
    return (
        <div className="card group hover:-translate-y-1 transition-transform duration-300">
            <div className="flex items-start justify-between">
                <div className={`p-2.5 bg-${color}-50 text-${color}-600`}>
                    <Icon size={18} strokeWidth={1.5} />
                </div>
                {trend && (
                    <div className="flex items-center gap-1 text-emerald-500 font-bold text-[10px] tracking-tight">
                        <ArrowUpRight size={10} strokeWidth={2.5} />
                        {trend}
                    </div>
                )}
            </div>
            <div className="mt-4">
                <p className="text-[11px] font-medium text-slate-400 uppercase tracking-widest leading-none mb-2">{label}</p>
                <p className="text-2xl font-semibold text-slate-900 leading-none tracking-tight">{value}</p>
            </div>
        </div>
    );
}

export default function Dashboard() {
    const user = useAuthStore((s) => s.user);

    const { data: summary, isLoading: isSummaryLoading } = useQuery({
        queryKey: ["dashboard-summary"],
        queryFn: () => reportsApi.getDashboardSummary().then((r) => r.data),
    });

    const { data: profileData } = useQuery({
        queryKey: ["me"],
        queryFn: () => authApi.getMe().then((r) => r.data),
    });

    const currentUser = profileData ?? user;
    const greeting = new Date().getHours() < 12 ? "Good morning" : new Date().getHours() < 18 ? "Good afternoon" : "Good evening";

    return (
        <div className="animate-in fade-in duration-700 slide-in-from-bottom-4">
            {/* ── Header ─────────────────────────────────────────── */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
                <div>
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-brand-50 text-brand-600">
                            <TrendingUp size={18} strokeWidth={1.5} />
                        </div>
                        <h3 className="text-sm font-semibold text-slate-900">Quick Actions</h3>
                    </div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tighter">
                        {greeting}, {currentUser?.first_name || currentUser?.username || "Admin"} <span className="text-brand-500">.</span>
                    </h1>
                </div>

                <div className="flex items-center gap-3">
                    <button className="btn bg-white shadow-soft border border-slate-100 text-slate-600 px-4 py-2 flex items-center gap-2 font-light">
                        <Calendar size={16} strokeWidth={1.5} />
                        <span className="text-[11px] font-medium">Oct 2020 - Oct 2021</span>
                    </button>
                    <button className="btn-primary py-2 text-[11px]">
                        Generate Report
                    </button>
                </div>
            </div>

            {/* ── KPI Widgets ───────────────────────────────────── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-10">
                <StatCard
                    label="Today's Revenue"
                    value={`Rs. ${summary?.kpis?.today_sales?.toLocaleString() ?? "0"}`}
                    icon={DollarSign}
                    color="emerald"
                    trend={summary?.kpis?.today_sales > 0 ? "+Live" : null}
                />
                <StatCard
                    label="Monthly Sales"
                    value={`Rs. ${summary?.kpis?.monthly_sales?.toLocaleString() ?? "0"}`}
                    icon={TrendingUp}
                    color="brand"
                    trend={null}
                />
                <StatCard
                    label="Low Stock Items"
                    value={summary?.kpis?.low_stock_count ?? "0"}
                    icon={AlertCircle}
                    color="amber"
                    trend={null}
                />
                <StatCard
                    label="Total Customers"
                    value={summary?.kpis?.total_customers ?? "0"}
                    icon={Users}
                    color="slate"
                    trend={null}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* ── Main Chart ── */}
                <div className="lg:col-span-2 card">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-sm font-semibold text-slate-900">7-Day Sales Trend</h3>
                            <p className="text-xs text-slate-400 font-light mt-1">Daily revenue overview</p>
                        </div>
                    </div>

                    <div className="h-[350px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={summary?.charts?.sales_7_days || []}>
                                <defs>
                                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#008efa" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#008efa" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis
                                    dataKey="label"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }}
                                    dy={10}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }}
                                />
                                <Tooltip
                                    contentStyle={{ border: 'none', boxShadow: '0 10px 40px rgba(0,0,0,0.05)' }}
                                    formatter={(val) => [`Rs. ${val.toLocaleString()}`, "Revenue"]}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="amount"
                                    stroke="#008efa"
                                    strokeWidth={4}
                                    fillOpacity={1}
                                    fill="url(#colorSales)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* ── Side Widget ── */}
                <div className="space-y-8">
                    {/* Low Stock Widget */}
                    <div className="card glass border-none">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-rose-50 text-rose-600">
                                <AlertCircle size={18} strokeWidth={1.5} />
                            </div>
                            <h3 className="text-sm font-semibold text-slate-900">Critical Stock</h3>
                        </div>

                        <div className="space-y-4">
                            {summary?.low_stock_items?.slice(0, 4).map((item) => (
                                <div key={item.id} className="group flex items-center justify-between p-4 bg-white/50 border border-slate-100 hover:border-brand-200 transition-all cursor-pointer">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-brand-50 group-hover:text-brand-500 transition-colors">
                                            <Package size={20} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-900">{item.name}</p>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">SKU: {item.sku}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[11px] font-bold text-rose-600">{item.total_stock} left</p>
                                        <p className="text-[9px] text-slate-400 font-light">Min: {item.min_stock}</p>
                                    </div>
                                </div>
                            ))}
                            {(!summary?.low_stock_items || summary?.low_stock_items.length === 0) && (
                                <div className="py-10 text-center">
                                    <p className="text-sm font-bold text-slate-400">All stock levels are healthy</p>
                                </div>
                            )}
                        </div>

                        <button className="w-full mt-6 py-3 bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/10">
                            Manage Inventory
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
