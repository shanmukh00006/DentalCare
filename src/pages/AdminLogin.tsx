import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Lock, 
  Mail, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  AlertCircle, 
  ArrowLeft,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { CLINIC_DETAILS } from '../data/mockData';

interface AdminLoginProps {
  onLoginSuccess?: (token: string, email: string) => void;
}

export const AdminLoginPage: React.FC<AdminLoginProps> = ({ onLoginSuccess }) => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('vijaydental2026@gmail.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setErrorMessage(data.error || 'Authentication failed. Please check your credentials.');
        setIsLoading(false);
        return;
      }

      // Successful login
      sessionStorage.setItem('vdc_admin_token', data.token);
      sessionStorage.setItem('vdc_admin_email', data.email);
      if (onLoginSuccess) {
        onLoginSuccess(data.token, data.email);
      }
      navigate('/admin/dashboard');
    } catch (err: any) {
      setErrorMessage(err.message || 'Unable to connect to administration server.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-xl">
        
        {/* Top Header */}
        <div className="text-center space-y-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-teal-700 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Public Website</span>
          </Link>

          <div className="w-16 h-16 rounded-2xl bg-[#0F2942] text-teal-400 flex items-center justify-center mx-auto shadow-md">
            <Lock className="w-8 h-8" />
          </div>

          <div>
            <h2 className="text-2xl font-black text-[#0F2942] tracking-tight">
              Staff & Doctor Portal
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Authorized clinical administration for {CLINIC_DETAILS.name}
            </p>
          </div>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800 animate-in fade-in">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Authorized Administrator Email
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vijaydental2026@gmail.com"
                className="w-full pl-10 pr-3.5 py-3 rounded-xl border border-slate-300 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-slate-50 focus:bg-white transition"
              />
            </div>
            <span className="text-[10px] text-slate-400 mt-1 block">
              Default authorized account: <code className="text-slate-600 font-mono">vijaydental2026@gmail.com</code>
            </span>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Security Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-300 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-slate-50 focus:bg-white transition font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <span className="text-[10px] text-slate-400 mt-1 block">
              Default password: <code className="text-slate-600 font-mono">VijayDental@2026</code>
            </span>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className={`w-full py-3.5 rounded-xl font-bold text-xs text-white shadow-lg transition flex items-center justify-center gap-2 ${
              isLoading
                ? 'bg-slate-400 cursor-not-allowed'
                : 'bg-[#0F2942] hover:bg-slate-800 shadow-slate-900/20 active:scale-[0.99]'
            }`}
          >
            {isLoading ? (
              <span>Authenticating Credentials...</span>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4 text-teal-400" />
                <span>Secure Administrator Login</span>
              </>
            )}
          </button>
        </form>

        {/* Security Notice */}
        <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-center space-y-1">
          <div className="text-[11px] font-bold text-slate-700 flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
            <span>End-to-End Encrypted Session</span>
          </div>
          <p className="text-[10px] text-slate-500">
            Protected against brute-force attempts. Public registration is permanently disabled.
          </p>
        </div>

      </div>
    </div>
  );
};
