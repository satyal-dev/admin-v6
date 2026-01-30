import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Input, Button, SegmentedControl, AppIcon } from '../../components/UI';
import { ICONS } from '../../constants';
import AuthLayout from './AuthLayout';

interface SignInProps {
  onLogin: () => void;
}

const SignIn: React.FC<SignInProps> = ({ onLogin }) => {
  const navigate = useNavigate();
  const [method, setMethod] = useState<'phone' | 'email'>('phone');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate Twilio/Auth Delay
    setTimeout(() => {
      setIsLoading(false);
      if (method === 'phone') {
        navigate('/auth/verify-otp');
      } else {
        onLogin();
        navigate('/');
      }
    }, 1000);
  };

  const handleGoogleLogin = () => {
    setIsLoading(true);
    // Simulate OAuth Redirect
    setTimeout(() => {
      onLogin();
      navigate('/');
    }, 1200);
  };

  return (
    <AuthLayout title="Sign In" subtitle="Access your management portal.">
      <div className="space-y-8">
        <SegmentedControl
          options={[
            { label: 'Phone', value: 'phone' },
            { label: 'Email', value: 'email' },
          ]}
          value={method}
          onChange={(val) => setMethod(val as any)}
        />

        <form onSubmit={handleSubmit} className="space-y-6">
          {method === 'phone' ? (
            <Input
              label="Phone Number"
              placeholder="+61 4XX XXX XXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              icon={<AppIcon icon={ICONS.Smartphone} />}
              required
            />
          ) : (
            <>
              <Input
                label="Email Address"
                type="email"
                placeholder="admin@driveadmin.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                icon={<AppIcon icon={ICONS.Mail} />}
                required
              />
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                icon={<AppIcon icon={ICONS.ShieldCheck} />}
                required
              />
            </>
          )}

          <div className="flex justify-end">
            <Link to="/auth/forgot-password" size="sm" className="text-sm font-black text-blue-600 hover:text-blue-700 uppercase tracking-widest">
              Forgot?
            </Link>
          </div>

          <Button 
            type="submit" 
            className="w-full h-14 text-lg font-black shadow-lg" 
            isLoading={isLoading}
          >
            {method === 'phone' ? 'Send Code' : 'Authorise Access'}
          </Button>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-800"></div>
          </div>
          <div className="relative flex justify-center text-xs uppercase tracking-[0.2em] font-black text-slate-300">
            <span className="bg-slate-900 px-4">OR</span>
          </div>
        </div>

        <div className="space-y-4">
          <Button 
            variant="social" 
            className="w-full h-14 font-bold border-slate-800" 
            onClick={handleGoogleLogin}
            icon={<img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />}
          >
            Continue with Google
          </Button>
          
          <p className="text-center text-sm font-medium text-slate-500 pt-4">
            New here? <Link to="/auth/sign-up" className="text-blue-600 font-bold hover:underline">Create an account</Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  );
};

export default SignIn;
