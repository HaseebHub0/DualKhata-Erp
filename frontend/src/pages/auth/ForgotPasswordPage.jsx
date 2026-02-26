import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Send, CheckCircle2 } from 'lucide-react';
import { authApi } from '@/api';
import { toast } from 'react-hot-toast';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [isSent, setIsSent] = useState(false);

    const mutation = useMutation({
        mutationFn: (email) => authApi.forgotPassword(email),
        onSuccess: () => {
            setIsSent(true);
            toast.success('Reset link sent to your email');
        },
        onError: (error) => {
            toast.error(error.response?.data?.detail || 'Failed to send reset link');
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        mutation.mutate(email);
    };

    return (
        <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6 relative overflow-hidden">
            {/* Decorative background blobs */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-100/50 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-50 rounded-full blur-3xl" />

            <div className="w-full max-w-lg relative z-10">
                <div className="bg-white rounded-[40px] shadow-2xl shadow-gray-200/50 border border-gray-100 p-10 md:p-14">
                    <div className="mb-10">
                        <Link to="/auth/login" className="inline-flex items-center gap-2 text-xs font-black text-indigo-600 uppercase tracking-widest hover:gap-3 transition-all">
                            <ArrowLeft size={16} />
                            Back to Login
                        </Link>
                    </div>

                    {!isSent ? (
                        <>
                            <div className="mb-10">
                                <h1 className="text-4xl font-black text-slate-900 tracking-tight leading-tight">
                                    Forgot <span className="text-indigo-600">Password?</span>
                                </h1>
                                <p className="text-slate-400 mt-4 font-medium leading-relaxed">
                                    Don't worry, it happens. Enter your email and we'll send you a link to reset your password.
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-8">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Work Email</label>
                                    <div className="group relative">
                                        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-600 transition-colors">
                                            <Mail size={20} />
                                        </div>
                                        <input
                                            type="email"
                                            required
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="name@company.com"
                                            className="w-full pl-14 pr-6 py-5 bg-slate-50 border-none rounded-2xl text-slate-900 font-bold placeholder:text-slate-300 focus:ring-4 focus:ring-indigo-100 transition-all"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={mutation.isPending}
                                    className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3"
                                >
                                    {mutation.isPending ? 'Sending...' : (
                                        <>
                                            Send Reset Link
                                            <Send size={18} />
                                        </>
                                    )}
                                </button>
                            </form>
                        </>
                    ) : (
                        <div className="text-center py-8">
                            <div className="inline-flex items-center justify-center w-24 h-24 bg-emerald-50 rounded-[35%] text-emerald-500 mb-8 animate-bounce">
                                <CheckCircle2 size={48} strokeWidth={2.5} />
                            </div>
                            <h2 className="text-3xl font-black text-slate-900 tracking-tight">Check your Email</h2>
                            <p className="text-slate-400 mt-4 font-medium leading-relaxed max-w-sm mx-auto">
                                We've sent a password reset link to <span className="text-slate-900 font-bold">{email}</span>.
                                Please check your inbox and spam folder.
                            </p>
                            <button
                                onClick={() => setIsSent(false)}
                                className="mt-10 text-indigo-600 font-black text-sm uppercase tracking-widest hover:underline"
                            >
                                Try another email
                            </button>
                        </div>
                    )}
                </div>

                <div className="mt-10 text-center">
                    <p className="text-slate-400 font-bold text-sm">
                        DualKhata Cloud ERP v2.0
                    </p>
                </div>
            </div>
        </div>
    );
}
