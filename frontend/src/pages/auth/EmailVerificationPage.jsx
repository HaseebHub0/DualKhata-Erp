import React, { useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { MailCheck, Loader2, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import { apiClient } from '@/api';
import { toast } from 'react-hot-toast';

export default function EmailVerificationPage() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');

    const mutation = useMutation({
        mutationFn: (token) => apiClient.post('/auth/verify-email/', { token }),
        onSuccess: () => {
            toast.success('Email verified successfully!');
        },
        onError: () => {
            toast.error('Verification failed or token expired.');
        }
    });

    useEffect(() => {
        if (token) {
            mutation.mutate(token);
        }
    }, [token]);

    return (
        <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6 relative overflow-hidden">
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-50 rounded-full blur-3xl" />

            <div className="w-full max-w-lg relative z-10">
                <div className="bg-white rounded-[40px] shadow-2xl border border-gray-100 p-10 md:p-14 text-center">
                    {mutation.isPending ? (
                        <div className="py-10">
                            <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600 mx-auto mb-8 animate-spin">
                                <Loader2 size={40} />
                            </div>
                            <h2 className="text-3xl font-black text-slate-900 tracking-tight">Verifying...</h2>
                            <p className="text-slate-400 mt-4 font-medium">Please wait while we confirm your email address.</p>
                        </div>
                    ) : mutation.isSuccess ? (
                        <div className="py-10">
                            <div className="w-24 h-24 bg-emerald-50 rounded-[35%] text-emerald-500 mx-auto mb-8 flex items-center justify-center animate-in zoom-in duration-500">
                                <CheckCircle2 size={48} strokeWidth={2.5} />
                            </div>
                            <h2 className="text-3xl font-black text-slate-900 tracking-tight">Verified!</h2>
                            <p className="text-slate-400 mt-4 font-medium leading-relaxed">
                                Your email has been successfully verified. You now have full access to the DualKhata ecosystem.
                            </p>
                            <button
                                onClick={() => navigate('/auth/login')}
                                className="mt-10 w-full bg-slate-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 active:scale-95 flex items-center justify-center gap-2"
                            >
                                Continue to Dashboard <ArrowRight size={18} />
                            </button>
                        </div>
                    ) : (
                        <div className="py-10">
                            <div className="w-24 h-24 bg-rose-50 rounded-[35%] text-rose-500 mx-auto mb-8 flex items-center justify-center">
                                <XCircle size={48} strokeWidth={2.5} />
                            </div>
                            <h2 className="text-3xl font-black text-slate-900 tracking-tight">Link Expired</h2>
                            <p className="text-slate-400 mt-4 font-medium leading-relaxed">
                                The verification link is invalid or has expired. Please log in to request a new verification email.
                            </p>
                            <button
                                onClick={() => navigate('/auth/login')}
                                className="mt-10 w-full bg-indigo-600 text-white py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl active:scale-95"
                            >
                                Back to Login
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
