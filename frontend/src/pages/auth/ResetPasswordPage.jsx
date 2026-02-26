import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, ShieldCheck, CheckCircle2, AlertTriangle } from 'lucide-react';
import { authApi } from '@/api';
import { toast } from 'react-hot-toast';

export default function ResetPasswordPage() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const uid = searchParams.get('uid');

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isSuccess, setIsSuccess] = useState(false);

    const mutation = useMutation({
        mutationFn: (data) => authApi.resetPassword(data),
        onSuccess: () => {
            setIsSuccess(true);
            toast.success('Password reset successfully');
        },
        onError: (error) => {
            toast.error(error.response?.data?.detail || 'Invalid or expired reset link');
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }
        mutation.mutate({ token, uid, new_password: password });
    };

    if (!token || !uid) {
        return (
            <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6">
                <div className="bg-white p-12 rounded-[40px] shadow-2xl border border-rose-100 text-center max-w-md">
                    <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center text-rose-500 mx-auto mb-6">
                        <AlertTriangle size={40} />
                    </div>
                    <h2 className="text-2xl font-black text-slate-900">Invalid Link</h2>
                    <p className="text-slate-400 mt-4 font-medium leading-relaxed">
                        This password reset link is invalid or has expired. Please request a new one.
                    </p>
                    <button
                        onClick={() => navigate('/auth/forgot-password')}
                        className="mt-8 w-full bg-slate-900 text-white py-4 rounded-2xl font-bold"
                    >
                        Request New Link
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6 relative overflow-hidden">
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-100/50 rounded-full blur-3xl" />

            <div className="w-full max-w-lg relative z-10">
                <div className="bg-white rounded-[40px] shadow-2xl border border-gray-100 p-10 md:p-14">
                    {!isSuccess ? (
                        <>
                            <div className="mb-10 text-center">
                                <div className="inline-flex items-center justify-center w-20 h-20 bg-indigo-50 rounded-[30%] text-indigo-600 mb-6 font-black text-2xl">
                                    <Lock size={32} />
                                </div>
                                <h1 className="text-4xl font-black text-slate-900 tracking-tight">
                                    Set New <span className="text-indigo-600">Password</span>
                                </h1>
                                <p className="text-slate-400 mt-4 font-medium">
                                    Please enter your new professional credentials below.
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">New Password</label>
                                    <div className="group relative">
                                        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-600 transition-colors">
                                            <ShieldCheck size={20} />
                                        </div>
                                        <input
                                            type="password"
                                            required
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="••••••••"
                                            className="w-full pl-14 pr-6 py-5 bg-slate-50 border-none rounded-2xl text-slate-900 font-bold focus:ring-4 focus:ring-indigo-100 transition-all"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Confirm Password</label>
                                    <div className="group relative">
                                        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-600 transition-colors">
                                            <ShieldCheck size={20} />
                                        </div>
                                        <input
                                            type="password"
                                            required
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            placeholder="••••••••"
                                            className="w-full pl-14 pr-6 py-5 bg-slate-50 border-none rounded-2xl text-slate-900 font-bold focus:ring-4 focus:ring-indigo-100 transition-all"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={mutation.isPending}
                                    className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 active:scale-95 disabled:opacity-50"
                                >
                                    {mutation.isPending ? 'Updating...' : 'Reset Password'}
                                </button>
                            </form>
                        </>
                    ) : (
                        <div className="text-center py-8">
                            <div className="inline-flex items-center justify-center w-24 h-24 bg-indigo-50 rounded-[35%] text-indigo-600 mb-8 animate-in zoom-in duration-500">
                                <CheckCircle2 size={48} strokeWidth={2.5} />
                            </div>
                            <h2 className="text-3xl font-black text-slate-900 tracking-tight">All Set!</h2>
                            <p className="text-slate-400 mt-4 font-medium leading-relaxed">
                                Your password has been successfully reset. You can now login with your new credentials.
                            </p>
                            <button
                                onClick={() => navigate('/auth/login')}
                                className="mt-10 w-full bg-indigo-600 text-white py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 active:scale-95"
                            >
                                Login to Console
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
