import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Star, Shield, Zap, Award, ArrowLeft } from 'lucide-react';
import { Button } from '../components/Components';
import { MockStore } from '../services/mockStore';
import { SubscriptionTier, Subscription } from '../types';
import confetti from 'canvas-confetti';

interface Props {
  lang: 'en' | 'hi';
}

const OwnerPlans: React.FC<Props> = ({ lang }) => {
  const navigate = useNavigate();
  const [processing, setProcessing] = useState<SubscriptionTier | null>(null);
  const [currentSub, setCurrentSub] = useState<Subscription | null>(null);

  useEffect(() => {
    MockStore.getSubscription().then(setCurrentSub);
  }, []);

  const handlePurchase = async (tier: SubscriptionTier) => {
    setProcessing(tier);
    await MockStore.purchaseSubscription(tier);
    const sub = await MockStore.getSubscription();
    setCurrentSub(sub);
    confetti({
      particleCount: 150,
      spread: 60,
      origin: { y: 0.6 }
    });
    setProcessing(null);
    setTimeout(() => navigate('/owner'), 1500); // Small delay to show success
  };

  const PlanCard = ({ title, price, tier, features, color, recommended }: any) => {
    const isCurrent = currentSub?.active && currentSub?.tier === tier;
    const isDowngrade = currentSub?.active && currentSub?.tier === SubscriptionTier.PREMIUM && tier === SubscriptionTier.BASIC;

    return (
      <div className={`relative bg-white rounded-3xl p-8 border-2 transition-all hover:scale-105 flex flex-col ${recommended ? 'border-orange-500 shadow-xl shadow-orange-100' : 'border-gray-100 shadow-lg'}`}>
        {recommended && (
          <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-orange-500 text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
              Most Popular
          </div>
        )}
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 text-white ${color}`}>
          {tier === SubscriptionTier.PREMIUM ? <Award size={28} /> : <Shield size={28} />}
        </div>
        <h3 className="text-2xl font-black text-gray-800">{title}</h3>
        <div className="mt-4 mb-6">
          <span className="text-4xl font-black text-gray-900">₹{price}</span>
          <span className="text-gray-400 font-medium"> / year</span>
        </div>
        
        <ul className="space-y-4 mb-8 flex-1">
          {features.map((f: string, i: number) => (
              <li key={i} className="flex items-center gap-3 text-gray-600 font-medium">
                  <Check size={18} className="text-green-500 flex-shrink-0" />
                  {f}
              </li>
          ))}
        </ul>

        <Button 
          size="lg" 
          className="w-full" 
          variant={isCurrent ? 'outline' : recommended ? 'secondary' : 'primary'}
          isLoading={processing === tier}
          disabled={!!processing || isCurrent || isDowngrade}
          onClick={() => handlePurchase(tier)}
        >
          {isCurrent ? 'Current Plan' : isDowngrade ? 'Contact Support' : processing === tier ? 'Processing...' : `Select ${title}`}
        </Button>
      </div>
    );
  };

  return (
    <div className="py-10 max-w-5xl mx-auto pb-24">
       <button onClick={() => navigate('/owner')} className="mb-6 flex items-center gap-2 text-gray-500 font-bold hover:text-emerald-600 px-4">
        <ArrowLeft size={20} /> Back to Dashboard
      </button>

      <div className="text-center mb-12 px-4">
        <h1 className="text-4xl font-black text-gray-900 mb-4">Choose Your Business Plan</h1>
        <p className="text-xl text-gray-500 max-w-2xl mx-auto">
            Unlock the potential of your property. Join thousands of successful hosts on UtsavStay.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 px-4">
        <PlanCard 
            title="Kisan Plan" 
            price="10,000" 
            tier={SubscriptionTier.BASIC}
            color="bg-emerald-500"
            features={[
                "List up to 2 Properties",
                "Standard Search Visibility",
                "Basic Booking Management",
                "Email Support",
                "Secure Payments"
            ]}
        />
        <PlanCard 
            title="Zamindar Plan" 
            price="20,000" 
            tier={SubscriptionTier.PREMIUM}
            color="bg-orange-500"
            recommended={true}
            features={[
                "Unlimited Property Listings",
                "Featured 'Top Pick' Badge",
                "Higher Search Rankings (Boost)",
                "Priority 24/7 Phone Support",
                "Advanced Analytics Dashboard",
                "Personal Account Manager"
            ]}
        />
      </div>

      <div className="mt-12 text-center text-gray-400 text-sm">
        <p>Secure payment via UPI, Credit Card, or Net Banking. Cancel anytime.</p>
        <p>Need help deciding? Contact our sales team at +91 98765 43210</p>
      </div>
    </div>
  );
};

export default OwnerPlans;