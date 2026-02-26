import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { authApi } from "@/api";
import useAuthStore from "@/store/useAuthStore";
import toast from "react-hot-toast";

export default function RegisterPage() {
    const [form, setForm] = useState({
        username: "",
        email: "",
        first_name: "",
        last_name: "",
        company_name: "",
        password: "",
        password2: "",
    });
    const [loading, setLoading] = useState(false);
    const { login } = useAuthStore();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (form.password !== form.password2) {
            return toast.error("Passwords do not match!");
        }

        setLoading(true);
        try {
            // 1. Register
            await authApi.register(form);

            // 2. Auto-login after registration
            const { data: loginData } = await authApi.login({
                username: form.username,
                password: form.password,
            });

            login({
                access: loginData.access,
                refresh: loginData.refresh,
                user: loginData.user,
            });

            toast.success("Welcome to DualKhata! Your workspace is ready.");
            navigate("/");
        } catch (err) {
            const errors = err.response?.data;
            if (typeof errors === 'object') {
                Object.values(errors).flat().forEach(msg => toast.error(msg));
            } else {
                toast.error("Registration failed. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-900 to-slate-900 p-6">
            <div className="w-full max-w-xl">
                {/* Brand */}
                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-white shadow-2xl mb-6">
                        <span className="text-3xl font-black text-indigo-600">SK</span>
                    </div>
                    <h1 className="text-4xl font-black text-white tracking-tight">DualKhata <span className="text-indigo-400">ERP</span></h1>
                    <p className="text-indigo-200/60 font-medium mt-3 uppercase tracking-[0.2em] text-[10px]">Onboard Your Business in Seconds</p>
                </div>

                {/* Form Card */}
                <div className="bg-white shadow-2xl p-12 relative overflow-hidden">
                    {/* Decorative element */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 -mr-10 -mt-10" />

                    <form onSubmit={handleSubmit} className="relative z-10 space-y-8">
                        <div className="grid grid-cols-2 gap-6">
                            <div className="col-span-2 space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Company / Trading Name</label>
                                <input
                                    name="company_name"
                                    required
                                    value={form.company_name}
                                    onChange={handleChange}
                                    placeholder="e.g. Test Traders, Peshawar"
                                    className="w-full px-6 py-4 bg-slate-50 border-none text-sm font-bold focus:ring-4 focus:ring-indigo-100 transition-all placeholder:text-slate-300"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Username</label>
                                <input name="username" required value={form.username} onChange={handleChange} className="w-full px-6 py-4 bg-slate-50 border-none text-sm font-bold focus:ring-4 focus:ring-indigo-100 transition-all" />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                                <input name="email" type="email" required value={form.email} onChange={handleChange} className="w-full px-6 py-4 bg-slate-50 border-none text-sm font-bold focus:ring-4 focus:ring-indigo-100 transition-all" />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">First Name</label>
                                <input name="first_name" required value={form.first_name} onChange={handleChange} className="w-full px-6 py-4 bg-slate-50 border-none text-sm font-bold focus:ring-4 focus:ring-indigo-100 transition-all" />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Last Name</label>
                                <input name="last_name" required value={form.last_name} onChange={handleChange} className="w-full px-6 py-4 bg-slate-50 border-none text-sm font-bold focus:ring-4 focus:ring-indigo-100 transition-all" />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Create Password</label>
                                <input name="password" type="password" required value={form.password} onChange={handleChange} className="w-full px-6 py-4 bg-slate-50 border-none text-sm font-bold focus:ring-4 focus:ring-indigo-100 transition-all" />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Confirm Password</label>
                                <input name="password2" type="password" required value={form.password2} onChange={handleChange} className="w-full px-6 py-4 bg-slate-50 border-none text-sm font-bold focus:ring-4 focus:ring-indigo-100 transition-all" />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-slate-900 text-white py-5 font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-2xl shadow-indigo-100 flex items-center justify-center gap-3 active:scale-[0.98]"
                        >
                            {loading ? "Initializing Workspace..." : "Create Business Account"}
                        </button>
                    </form>

                    <div className="mt-10 pt-10 border-t border-slate-50 text-center">
                        <p className="text-slate-400 text-sm font-bold">
                            Already have an account?{" "}
                            <Link to="/login" className="text-indigo-600 hover:text-indigo-700 transition-colors ml-1 underline decoration-2 underline-offset-4">Sign In</Link>
                        </p>
                    </div>
                </div>

                <p className="text-center text-xs text-indigo-300/50 mt-12 font-black uppercase tracking-[0.3em]">
                    DualKhata ERP — Premium Business Infrastructure
                </p>
            </div>
        </div>
    );
}
