import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, AppIcon } from '../../components/UI';
import { ICONS } from '../../constants';
import AuthLayout from './AuthLayout';

interface VerifyOTPProps {
  onVerify: () => void;
}

const VerifyOTP: React.FC<VerifyOTPProps> = ({ onVerify }) => {
  const navigate = useNavigate();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [timer, setTimer] = useState(30);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    if (value && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const data = e.clipboardData.getData('text').slice(0, 6);
    if (!/^\d+$/.test(data)) return;
    
    const newOtp = [...otp];
    data.split('').forEach((char, i) => {
      if (i < 6) newOtp[i] = char;
    });
    setOtp(newOtp);
    inputs.current[Math.min(data.length, 5)]?.focus();
  };

  const handleVerify = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onVerify();
      navigate('/');
    }, 1200);
  };

  return (
    <AuthLayout title="Verification" subtitle="We've sent a code to your device.">
      <div className="space-y-10">
        <div className="flex justify-between gap-2" onPaste={handlePaste}>
          {otp.map((digit, idx) => (
            <input
              key={idx}
              ref={(el) => (inputs.current[idx] = el)}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(idx, e.target.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              className="w-12 h-14 md:w-14 md:h-16 text-center text-2xl font-black text-slate-100 bg-slate-900 border-2 border-slate-800 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
            />
          ))}
        </div>

        <div className="space-y-6">
          <Button 
            className="w-full h-14 text-lg font-black shadow-lg" 
            onClick={handleVerify}
            isLoading={isLoading}
            disabled={otp.some(d => !d)}
          >
            Verify & Continue
          </Button>

          <div className="flex flex-col items-center gap-4">
            <p className="text-sm font-medium text-slate-500">
              Didn't receive the code?
            </p>
            {timer > 0 ? (
              <p className="text-sm font-bold text-slate-500">
                Resend in <span className="text-slate-100">{timer}s</span>
              </p>
            ) : (
              <button className="text-sm font-black text-blue-600 hover:text-blue-700 uppercase tracking-widest transition-colors">
                Resend SMS Code
              </button>
            )}
          </div>

          <button 
            onClick={() => navigate('/auth/sign-in')}
            className="w-full text-sm font-bold text-slate-500 hover:text-slate-300 transition-colors flex items-center justify-center gap-2"
          >
            <AppIcon icon={ICONS.ChevronLeft} size={16} />
            Try another method
          </button>
        </div>
      </div>
    </AuthLayout>
  );
};

export default VerifyOTP;
