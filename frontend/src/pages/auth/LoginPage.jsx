import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authApi } from "@/api";
import useAuthStore from "@/store/useAuthStore";
import toast from "react-hot-toast";

export default function LoginPage() {
    const [form, setForm] = useState({ username: "", password: "" });
    const [loading, setLoading] = useState(false);
    const { login } = useAuthStore();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data } = await authApi.login(form);
            login({
                access: data.access,
                refresh: data.refresh,
                user: data.user,
            });
            toast.success("Welcome back!");
            navigate("/");
        } catch (err) {
            toast.error(
                err.response?.data?.detail ?? "Invalid credentials. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-brand-950 p-4">
            <div className="w-full max-w-sm">
                {/* Logo / Brand */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-14 h-14 bg-brand-600 mb-4">
                        <span className="text-2xl font-bold text-white">SK</span>
                    </div>
                    <h1 className="text-2xl font-bold text-white">DualKhata ERP</h1>
                    <p className="text-gray-400 text-sm mt-1">Sign in to your workspace</p>
                </div>

                {/* Form Card */}
                <div className="bg-white dark:bg-gray-900 shadow-2xl p-8">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label htmlFor="username" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                Username
                            </label>
                            <input
                                id="username"
                                name="username"
                                type="text"
                                autoComplete="username"
                                required
                                value={form.username}
                                onChange={handleChange}
                                className="input"
                                placeholder="Enter username"
                            />
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                Password
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="current-password"
                                required
                                value={form.password}
                                onChange={handleChange}
                                className="input"
                                placeholder="••••••••"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-primary w-full py-2.5"
                        >
                            {loading ? "Signing in…" : "Sign in"}
                        </button>
                    </form>
                </div>

                <p className="text-center text-xs text-gray-500 mt-6">
                    DualKhata ERP © {new Date().getFullYear()} — Made for Pakistani Businesses
                </p>
            </div>
        </div>
    );
}
