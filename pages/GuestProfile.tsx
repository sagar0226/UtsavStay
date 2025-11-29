import React, { useState, useEffect } from 'react';
import { User, Settings, Heart, MessageSquare, Save } from 'lucide-react';
import { MockStore } from '../services/mockStore';
import { GuestPreferences, PropertyType } from '../types';
import { Button, SelectCard } from '../components/Components';

const GuestProfile: React.FC = () => {
  const [prefs, setPrefs] = useState<GuestPreferences | null>(null);
  const [feedback, setFeedback] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedbackSent, setFeedbackSent] = useState(false);

  useEffect(() => {
    MockStore.getGuestPreferences().then(setPrefs);
  }, []);

  const handleSavePrefs = async () => {
    if (!prefs) return;
    setSaving(true);
    await MockStore.saveGuestPreferences(prefs);
    setSaving(false);
  };

  const handleSendFeedback = () => {
      setFeedbackSent(true);
      setFeedback('');
      setTimeout(() => setFeedbackSent(false), 3000);
  };

  if (!prefs) return <div className="p-10 text-center">Loading Profile...</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-20">
      {/* Header */}
      <div className="flex items-center gap-4 bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
        <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center text-gray-400">
            <User size={40} />
        </div>
        <div>
            <h1 className="text-2xl font-black text-gray-800">Guest User</h1>
            <p className="text-gray-500">+91 98765 43210</p>
        </div>
      </div>

      {/* Preferences Section */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Settings size={20} className="text-emerald-600" /> Future Preferences
        </h2>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-6">
            <div>
                <label className="block text-sm font-bold text-gray-700 mb-3">Preferred Stay Type</label>
                <div className="grid grid-cols-3 gap-3">
                    <button 
                        onClick={() => setPrefs({...prefs, preferredType: PropertyType.FARMHOUSE})}
                        className={`p-3 rounded-xl border-2 text-sm font-bold ${prefs.preferredType === PropertyType.FARMHOUSE ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-gray-200'}`}
                    >
                        Farmhouse
                    </button>
                    <button 
                        onClick={() => setPrefs({...prefs, preferredType: PropertyType.HOME})}
                        className={`p-3 rounded-xl border-2 text-sm font-bold ${prefs.preferredType === PropertyType.HOME ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-gray-200'}`}
                    >
                        City Home
                    </button>
                    <button 
                        onClick={() => setPrefs({...prefs, preferredType: 'BOTH'})}
                        className={`p-3 rounded-xl border-2 text-sm font-bold ${prefs.preferredType === 'BOTH' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-gray-200'}`}
                    >
                        Both
                    </button>
                </div>
            </div>

            <div>
                 <label className="block text-sm font-bold text-gray-700 mb-3">Budget Range</label>
                 <input 
                    type="range" min="1" max="3" step="1" 
                    value={prefs.budgetRange === 'LOW' ? 1 : prefs.budgetRange === 'MEDIUM' ? 2 : 3}
                    onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setPrefs({...prefs, budgetRange: val === 1 ? 'LOW' : val === 2 ? 'MEDIUM' : 'HIGH'});
                    }}
                    className="w-full accent-emerald-600 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                 />
                 <div className="flex justify-between text-xs font-bold text-gray-500 mt-2">
                     <span>Budget</span>
                     <span>Standard</span>
                     <span>Luxury</span>
                 </div>
            </div>

            <div className="flex flex-col gap-3">
                <label className="flex items-center gap-3 cursor-pointer">
                    <input 
                        type="checkbox" 
                        checked={prefs.needsFood}
                        onChange={e => setPrefs({...prefs, needsFood: e.target.checked})}
                        className="w-5 h-5 accent-emerald-600"
                    />
                    <span className="font-medium text-gray-700">Prefer places with food included</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                    <input 
                        type="checkbox" 
                        checked={prefs.needsPickup}
                        onChange={e => setPrefs({...prefs, needsPickup: e.target.checked})}
                        className="w-5 h-5 accent-emerald-600"
                    />
                    <span className="font-medium text-gray-700">Usually need station pickup</span>
                </label>
            </div>

            <Button onClick={handleSavePrefs} isLoading={saving} className="w-full">
                <Save size={18} /> Save Preferences
            </Button>
        </div>
      </div>

      {/* Feedback Section */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <MessageSquare size={20} className="text-blue-500" /> App Feedback
        </h2>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <textarea 
                className="w-full p-4 border-2 border-gray-200 rounded-xl mb-4 focus:outline-none focus:border-blue-500 h-32"
                placeholder="Tell us how we can improve UtsavStay..."
                value={feedback}
                onChange={e => setFeedback(e.target.value)}
            />
            <Button variant="secondary" onClick={handleSendFeedback} disabled={!feedback} className="w-full">
                {feedbackSent ? 'Thank you!' : 'Submit Feedback'}
            </Button>
        </div>
      </div>
    </div>
  );
};

export default GuestProfile;