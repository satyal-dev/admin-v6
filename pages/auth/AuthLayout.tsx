import React from 'react';
import { ICONS } from '../../constants';
import { AppIcon } from '../../components/UI';

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children, title, subtitle }) => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-6 md:p-12">
      <div className="w-full max-w-md space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
        {/* Brand/Logo Header */}
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center shadow-2xl shadow-slate-200">
            <AppIcon icon={ICONS.Car} className="text-white" size={32} />
          </div>
          <div className="space-y-1">
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">{title}</h1>
            {subtitle && (
              <p className="text-lg text-slate-500 font-medium">{subtitle}</p>
            )}
          </div>
        </div>

        {/* Content Card */}
        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-2xl shadow-slate-200/50 overflow-hidden">
          <div className="p-8 md:p-10">
            {children}
          </div>
        </div>

        {/* Footer Legal Area */}
        <div className="flex flex-col items-center text-center space-y-4">
          <p className="text-slate-400 text-sm font-medium leading-relaxed">
            By continuing, you agree to our <br />
            <button className="text-slate-600 hover:underline font-bold">Terms of Service</button> and <button className="text-slate-600 hover:underline font-bold">Privacy Policy</button>.
          </p>
          <p className="text-slate-300 text-xs font-bold uppercase tracking-widest">
            &copy; 2024 DriveAdmin Global Logistics
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
