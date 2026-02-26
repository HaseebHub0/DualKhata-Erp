import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    TrendingUp, TrendingDown, Users,
    ShoppingCart, Package, AlertTriangle,
    ArrowUpRight, ArrowDownRight, DollarSign,
    Calendar, RefreshCw
} from 'lucide-react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, BarChart, Bar,
    Cell, PieChart, Pie
} from 'recharts';
import reportsApi from '@/api/reportsApi';

const Dashboard = () => {
    const { data: summary, isLoading, refetch } = useQuery({
        queryKey: ['dashboard', 'summary'],
        queryFn: () => reportsApi.getDashboardSummary().then(res => res.data)
    });

    if (isLoading || !summary) {
        return (
            <div className="p-8 flex items-center justify-center min-h-screen">
                <RefreshCw className="animate-spin text-indigo-600" size={48} />
            </div>
        );
    }

    const kpis = summary?.kpis || {};
    const charts = {
        sales_7_days: summary?.charts?.sales_7_days || [],
        top_products: summary?.charts?.top_products || []
    };

    const KPICard = ({ title, value, icon: Icon, trend, color }) => (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all relative overflow-hidden group">
            <div className={`absolute top-0 right-0 h-24 w-24 -mr-8 -mt-8 rounded-full opacity-5 ${color.bg}`} />
            <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-2xl ${color.bg} ${color.text} shadow-lg shadow-gray-100`}>
                    <Icon size={24} />
                </div>
                {trend && (
                    <div className={`flex items-center gap-1 text-xs font-black ${trend > 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                        {trend > 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                        {Math.abs(trend)}%
                    </div>
                )}
            </div>
            <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{title}</p>
                <h3 className="text-2xl font-black text-gray-900 mt-1">
                    {typeof value === 'number' && title.includes('Sales') ? `Rs. ${value.toLocaleString()}` : value}
                </h3>
            </div>
        </div>
    );

    return (
        <div className="p-8 space-y-8 max-w-[1600px] mx-auto animate-in fade-in duration-700">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-4xl font-black text-gray-900 tracking-tight">Executive Dashboard</h1>
                    <p className="text-gray-500 font-medium">Real-time business intelligence across all modules.</p>
                </div>
                <div className="flex gap-3">
                    <button className="flex items-center gap-2 bg-white border border-gray-200 px-5 py-3 rounded-2xl hover:bg-gray-50 transition-all font-bold text-sm shadow-sm">
                        <Calendar size={18} /> This Week
                    </button>
                    <button
                        onClick={() => refetch()}
                        className="p-3 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
                    >
                        <RefreshCw size={20} />
                    </button>
                </div>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <KPICard
                    title="Today's Sales"
                    value={kpis.today_sales}
                    icon={ShoppingCart}
                    trend={12.5}
                    color={{ bg: 'bg-emerald-50', text: 'text-emerald-600' }}
                />
                <KPICard
                    title="Monthly Revenue"
                    value={kpis.monthly_sales}
                    icon={TrendingUp}
                    trend={8.2}
                    color={{ bg: 'bg-indigo-50', text: 'text-indigo-600' }}
                />
                <KPICard
                    title="Outstanding"
                    value={kpis.outstanding_receivables}
                    icon={DollarSign}
                    trend={-2.4}
                    color={{ bg: 'bg-amber-50', text: 'text-amber-600' }}
                />
                <KPICard
                    title="Low Stock"
                    value={kpis.low_stock_count}
                    icon={AlertTriangle}
                    color={{ bg: 'bg-rose-50', text: 'text-rose-600' }}
                />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Sales Chart */}
                <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-center mb-8">
                        <h3 className="text-xl font-black text-gray-900 tracking-tight">Revenue Performance</h3>
                        <div className="flex gap-4">
                            <div className="flex items-center gap-2"><div className="h-3 w-3 rounded bg-indigo-600" /> <span className="text-xs font-bold text-gray-500">Sales</span></div>
                        </div>
                    </div>
                    <div className="h-[350px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={charts.sales_7_days}>
                                <defs>
                                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 700, fill: '#9ca3af' }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 700, fill: '#9ca3af' }} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '0px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', padding: '12px' }}
                                    itemStyle={{ fontWeight: 800, color: '#4f46e5' }}
                                />
                                <Area type="monotone" dataKey="amount" stroke="#4f46e5" strokeWidth={4} fillOpacity={1} fill="url(#colorSales)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Top Products */}
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                    <h3 className="text-xl font-black text-gray-900 tracking-tight mb-8">Today's Best Sellers</h3>
                    <div className="space-y-6">
                        {charts.top_products.map((item, i) => (
                            <div key={i} className="flex items-center justify-between group">
                                <div className="flex items-center gap-4">
                                    <div className="h-10 w-10 flex items-center justify-center bg-gray-50 rounded-xl font-black text-indigo-600 text-sm group-hover:bg-indigo-600 group-hover:text-white transition-all">
                                        {i + 1}
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-gray-900">{item.lines__product__name}</p>
                                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">{item.qty} units sold</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs font-black text-emerald-600">Rs. {parseFloat(item.revenue).toLocaleString()}</p>
                                </div>
                            </div>
                        ))}
                        {charts.top_products.length === 0 && (
                            <div className="flex flex-col items-center justify-center h-full text-gray-400 py-10 border border-dashed border-gray-100 rounded-2xl">
                                <ShoppingCart size={32} className="opacity-10 mb-2" />
                                <p className="text-xs italic">No sales recorded today.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Alerts & Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                    <h3 className="text-xl font-black text-gray-900 tracking-tight mb-6">Critical Alerts</h3>
                    <div className="space-y-4">
                        {kpis.low_stock_count > 0 && (
                            <div className="flex items-center gap-4 p-4 bg-rose-50 border border-rose-100 rounded-2xl text-rose-700">
                                <div className="bg-white p-2 rounded-xl text-rose-600 shadow-sm"><AlertTriangle size={20} /></div>
                                <div>
                                    <p className="font-bold text-sm">Low Stock Warning</p>
                                    <p className="text-xs opacity-80">{kpis.low_stock_count} items are performing below safety margins.</p>
                                </div>
                            </div>
                        )}
                        {kpis.outstanding_receivables > 100000 && (
                            <div className="flex items-center gap-4 p-4 bg-amber-50 border border-amber-100 rounded-2xl text-amber-700">
                                <div className="bg-white p-2 rounded-xl text-amber-600 shadow-sm"><DollarSign size={20} /></div>
                                <div>
                                    <p className="font-bold text-sm">Collections Required</p>
                                    <p className="text-xs opacity-80">High volume of outstanding receivables detected.</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                    <h3 className="text-xl font-black text-gray-900 tracking-tight mb-6">Recent Customers</h3>
                    <div className="text-center py-10 border border-dashed border-gray-100 rounded-2xl text-gray-400">
                        <Users size={32} className="opacity-10 mx-auto mb-2" />
                        <p className="text-xs italic">Awaiting new customer registrations...</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
