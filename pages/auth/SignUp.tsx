import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Input, Button, SegmentedControl, AppIcon } from '../../components/UI';
import { ICONS } from '../../constants';
import AuthLayout from './AuthLayout';

interface SignUpProps {
  onLogin: () => void;
}

const SignUp: React.FC<SignUpProps> = ({ onLogin }) => {
  const navigate = useNavigate();
  const [method, setMethod] = useState<'phone' | 'email'>('phone');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
    <AuthLayout title="Join DriveAdmin" subtitle="Establish your fleet operations account.">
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
          <Input
            label="Full Name"
            placeholder="John Wick"
            value={name}
            onChange={(e) => setName(e.target.value)}
            icon={<AppIcon icon={ICONS.Users} />}
            required
          />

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
                placeholder="ops@yourcompany.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                icon={<AppIcon icon={ICONS.Mail} />}
                required
              />
              <Input
                label="Password"
                type="password"
                placeholder="Create a strong password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                icon={<AppIcon icon={ICONS.ShieldCheck} />}
                required
              />
            </>
          )}

          <Button 
            type="submit" 
            className="w-full h-14 text-lg font-black shadow-lg" 
            isLoading={isLoading}
          >
            Create Account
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

        <div className="space-y-4 text-center">
          <Button 
            variant="social" 
            className="w-full h-14 font-bold border-slate-800" 
            onClick={() => navigate('/')}
            icon={<img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />}
          >
            Sign up with Google
          </Button>
          
          <p className="text-sm font-medium text-slate-500 pt-4">
            Already registered? <Link to="/auth/sign-in" className="text-blue-600 font-bold hover:underline">Sign in instead</Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  );
};

export default SignUp;
