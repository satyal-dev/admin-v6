import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Input, Button, SegmentedControl, AppIcon } from '../../components/UI';
import { ICONS } from '../../constants';
import AuthLayout from './AuthLayout';

const ForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  const [method, setMethod] = useState<'phone' | 'email'>('phone');
  const [value, setValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      navigate('/auth/verify-otp');
    }, 1000);
  };

  return (
    <AuthLayout title="Reset Access" subtitle="Recover your account credentials.">
      <div className="space-y-8">
        <SegmentedControl
          options={[
            { label: 'Phone', value: 'phone' },
            { label: 'Email', value: 'email' },
          ]}
          value={method}
          onChange={(val) => setMethod(val as any)}
        />

        <p className="text-sm text-slate-500 font-medium leading-relaxed">
          Enter your registered {method} below. We'll send a secure verification code to verify your identity.
        </p>

        <form onSubmit={handleSubmit} className="space-y-8">
          <Input
            label={method === 'phone' ? "Phone Number" : "Email Address"}
            placeholder={method === 'phone' ? "+61 4XX XXX XXX" : "admin@driveadmin.com"}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            icon={<AppIcon icon={method === 'phone' ? ICONS.Smartphone : ICONS.Mail} />}
            required
          />

          <Button 
            type="submit" 
            className="w-full h-14 text-lg font-black shadow-lg" 
            isLoading={isLoading}
          >
            Reset Password
          </Button>

          <Link 
            to="/auth/sign-in" 
            className="flex items-center justify-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-300 transition-colors"
          >
            <AppIcon icon={ICONS.ChevronLeft} size={16} />
            Back to sign in
          </Link>
        </form>
      </div>
    </AuthLayout>
  );
};

export default ForgotPassword;
