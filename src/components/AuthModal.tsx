import React, { useState } from 'react';
import { X, Lock, Mail, User, ShieldAlert, ArrowRight, CheckCircle2 } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (email: string, password: string) => Promise<boolean>;
  onRegister: (name: string, email: string, password: string) => Promise<boolean>;
}

export default function AuthModal({ isOpen, onClose, onLogin, onRegister }: AuthModalProps) {
  const [isLoginTab, setIsLoginTab] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setIsSubmitting(true);

    if (!email || !password) {
      setErr('Please fill out all login credentials.');
      setIsSubmitting(false);
      return;
    }

    try {
      if (isLoginTab) {
        const success = await onLogin(email, password);
        if (success) {
          onClose();
          // Reset forms
          setEmail('');
          setPassword('');
        } else {
          setErr('Invalid email or password combination.');
        }
      } else {
        if (!name) {
          setErr('Name parameter is required');
          setIsSubmitting(false);
          return;
        }
        const success = await onRegister(name, email, password);
        if (success) {
          onClose();
          // Reset forms
          setName('');
          setEmail('');
          setPassword('');
        } else {
          setErr('Registration failed. Email might be in use.');
        }
      }
    } catch (e: any) {
      setErr(e.message || 'Verification anomaly occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickLogin = async (role: 'admin' | 'user') => {
    setErr('');
    setIsSubmitting(true);
    const demoEmail = role === 'admin' ? 'admin@gmail.com' : 'user@gmail.com';
    const demoPassword = role === 'admin' ? 'admin123' : 'user123';
    
    try {
      const success = await onLogin(demoEmail, demoPassword);
      if (success) {
        onClose();
        setEmail('');
        setPassword('');
      } else {
        setErr('Demo authentication failed.');
      }
    } catch (e: any) {
      setErr(e.message || 'Demo error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-hidden" id="auth-modal">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity animate-fade-in" onClick={onClose} />

      {/* Modal Card */}
      <div className="bg-slate-900 rounded-3xl w-full max-w-md shadow-2xl relative z-10 overflow-hidden border border-slate-800 flex flex-col md:max-h-[90vh]">
        
        {/* Header decoration */}
        <div className="bg-slate-950 text-white p-6 relative border-b border-slate-800/60">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          
          <span className="font-mono text-[9px] uppercase tracking-widest text-indigo-400 font-bold">Secure Access</span>
          <h2 className="font-sans font-black text-xl tracking-tight mt-1 text-slate-100">
            {isLoginTab ? 'Sign In to Your Account' : 'Create Customer Profile'}
          </h2>
          <p className="text-slate-400 font-sans text-xs mt-1.5 leading-relaxed">
            Manage your orders, write reviews, and checkout safely via integrated payments.
          </p>
        </div>

        {/* Content Tabs & Form */}
        <div className="p-6 overflow-y-auto space-y-4">
          
          {/* Switch Tab buttons */}
          <div className="flex border-b border-slate-800 pb-1 gap-4">
            <button
              onClick={() => { setIsLoginTab(true); setErr(''); }}
              className={`font-sans text-sm font-bold pb-2 border-b-2 transition-all ${
                isLoginTab 
                  ? 'border-indigo-500 text-slate-100' 
                  : 'border-transparent text-slate-450 text-slate-500 hover:text-slate-300'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setIsLoginTab(false); setErr(''); }}
              className={`font-sans text-sm font-bold pb-2 border-b-2 transition-all ${
                !isLoginTab 
                  ? 'border-indigo-500 text-slate-100' 
                  : 'border-transparent text-slate-450 text-slate-500 hover:text-slate-300'
              }`}
            >
              Quick Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4.5 pt-2">
            {!isLoginTab && (
              <div className="space-y-2">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
                <div className="relative flex items-center">
                  <User className="absolute left-3.5 w-4 h-4 text-slate-505 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-950/40 border border-slate-800 rounded-xl focus:ring-2 focus:ring-indigo-500 text-slate-100 focus:outline-hidden transition-all focus:border-indigo-500 placeholder-slate-600"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
              <div className="relative flex items-center">
                <Mail className="absolute left-3.5 w-4 h-4 text-slate-405 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="name@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-950/40 border border-slate-800 rounded-xl focus:ring-2 focus:ring-indigo-500 text-slate-100 focus:outline-hidden transition-all focus:border-indigo-500 placeholder-slate-600"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Password</label>
              <div className="relative flex items-center">
                <Lock className="absolute left-3.5 w-4 h-4 text-slate-405 text-slate-400" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-950/40 border border-slate-800 rounded-xl focus:ring-2 focus:ring-indigo-500 text-slate-100 focus:outline-hidden transition-all focus:border-indigo-500 placeholder-slate-600"
                />
              </div>
            </div>

            {err && (
              <div className="p-3 bg-red-950/30 border border-red-900/30 text-red-400 rounded-xl text-[11px] font-semibold leading-relaxed flex items-start gap-1.5 animate-pulse">
                <span>⚠️</span>
                <span>{err}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-sans font-bold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-1.5 active:scale-98 accent-glow"
              id="auth-submit-btn"
            >
              <span>{isLoginTab ? 'Continue Log In' : 'Register Profile'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Seeding accounts for review */}
          <div className="relative pt-4 text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-800" />
            </div>
            <span className="relative bg-slate-900 px-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              Demo Sandbox Fast Login
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1" id="quick-login-buttons">
            <button
              type="button"
              onClick={() => handleQuickLogin('user')}
              disabled={isSubmitting}
              className="p-2.5 rounded-xl border border-slate-800 bg-slate-950/35 hover:bg-slate-850/60 transition-colors text-left flex flex-col justify-between group active:scale-95"
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>Customer Log In</span>
              </div>
              <span className="font-mono text-[9px] text-slate-500 block mt-1">user@gmail.com</span>
              <span className="font-mono text-[8px] text-slate-500 block">Pass: user123</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('admin')}
              disabled={isSubmitting}
              className="p-2.5 rounded-xl border border-slate-800 bg-slate-950/35 hover:bg-slate-850/60 transition-colors text-left flex flex-col justify-between group active:scale-95"
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-400">
                <ShieldAlert className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                <span>Admin Log In</span>
              </div>
              <span className="font-mono text-[9px] text-slate-500 block mt-1">admin@gmail.com</span>
              <span className="font-mono text-[8px] text-slate-500 block">Pass: admin123</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
