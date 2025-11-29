import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Phone, ArrowRight, ShieldCheck } from 'lucide-react';
import { Button, Input } from '../components/Components';

interface Props {
    onLogin: () => void;
}

const GuestLogin: React.FC<Props> = ({ onLogin }) => {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1); // 1: Phone, 2: OTP
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSendOtp = () => {
      setLoading(true);
      setTimeout(() => {
          setLoading(false);
          setStep(2);
      }, 1000);
  };

  const handleVerify = () => {
      setLoading(true);
      setTimeout(() => {
          setLoading(false);
          onLogin(); // Update parent state
          navigate('/profile');
      }, 1000);
  };

  return (
    <div className="max-w-md mx-auto mt-10">
      <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 text-center">
        <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6 text-emerald-600">
            <Phone size={32} />
        </div>
        <h1 className="text-2xl font-black text-gray-800 mb-2">Welcome to UtsavStay</h1>
        <p className="text-gray-500 mb-8">Login to book faster and manage your stays.</p>

        {step === 1 ? (
            <div className="space-y-4">
                <Input 
                    label="Mobile Number" 
                    placeholder="98765 43210" 
                    value={phone} 
                    onChange={e => setPhone(e.target.value)}
                    type="tel"
                />
                <Button className="w-full" onClick={handleSendOtp} isLoading={loading} disabled={phone.length < 10}>
                    Get OTP <ArrowRight size={18} />
                </Button>
            </div>
        ) : (
            <div className="space-y-4 animate-in slide-in-from-right">
                 <Input 
                    label="Enter OTP" 
                    placeholder="1234" 
                    value={otp} 
                    onChange={e => setOtp(e.target.value)}
                    type="number"
                    className="text-center tracking-widest text-2xl"
                />
                <p className="text-xs text-gray-400">OTP sent to {phone}</p>
                 <Button className="w-full" onClick={handleVerify} isLoading={loading} disabled={otp.length < 4}>
                    Verify & Login
                </Button>
            </div>
        )}

        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-gray-400">
            <ShieldCheck size={14} />
            Your data is 100% secure
        </div>
      </div>
    </div>
  );
};

export default GuestLogin;