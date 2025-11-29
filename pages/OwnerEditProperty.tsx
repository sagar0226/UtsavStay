
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Sparkles, Tractor, Home, ArrowLeft, Utensils, Bus, FileText, Zap, Clock } from 'lucide-react';
import { MockStore } from '../services/mockStore';
import { generatePropertyDescription } from '../services/geminiService';
import { Property, PropertyType, PropertySetting, SubscriptionTier } from '../types';
import { Button, Input, SelectCard } from '../components/Components';

interface Props {
  lang: 'en' | 'hi';
}

const OwnerEditProperty: React.FC<Props> = ({ lang }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  // Form State
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [price, setPrice] = useState('');
  const [type, setType] = useState<PropertyType>(PropertyType.FARMHOUSE);
  const [setting, setSetting] = useState<PropertySetting>('RURAL');
  const [description, setDescription] = useState('');
  const [amenitiesInput, setAmenitiesInput] = useState('');
  
  // New Fields
  const [maxGuests, setMaxGuests] = useState('10');
  const [bedCount, setBedCount] = useState('4');
  const [bathroomCount, setBathroomCount] = useState('2');
  const [foodAvailable, setFoodAvailable] = useState<string[]>([]);
  const [transportAvailable, setTransportAvailable] = useState(false);
  const [offersInput, setOffersInput] = useState('');
  const [rules, setRules] = useState('');
  const [autoAccept, setAutoAccept] = useState(true);

  const [generatingDesc, setGeneratingDesc] = useState(false);
  const [saving, setSaving] = useState(false);
  const [checkingAccess, setCheckingAccess] = useState(true);

  useEffect(() => {
    const checkAccess = async () => {
        const [sub, props] = await Promise.all([
            MockStore.getSubscription(),
            MockStore.getProperties()
        ]);

        if(!id) {
            // Check limits for new property
            if(sub.tier === SubscriptionTier.BASIC && props.length >= 2) {
                alert("You have reached the listing limit for your plan. Please upgrade.");
                navigate('/owner/plans');
                return;
            }
        }
        setCheckingAccess(false);
    };

    if (id) {
      setCheckingAccess(true);
      MockStore.getPropertyById(id).then(p => {
        if (p) {
          setTitle(p.title);
          setLocation(p.location);
          setPrice(p.pricePerNight.toString());
          setType(p.type);
          setSetting(p.setting || 'RURAL');
          setDescription(p.description);
          setAmenitiesInput(p.amenities.join(', '));
          setMaxGuests(p.maxGuests?.toString() || '10');
          setBedCount(p.bedCount?.toString() || '4');
          setBathroomCount(p.bathroomCount?.toString() || '2');
          setFoodAvailable(p.foodAvailable || []);
          setTransportAvailable(p.transportAvailable || false);
          setOffersInput(p.offers?.join(', ') || '');
          setRules(p.rules || '');
          setAutoAccept(p.autoAccept !== undefined ? p.autoAccept : true);
        }
        setCheckingAccess(false);
      });
    } else {
        checkAccess();
    }
  }, [id, navigate]);

  const toggleFood = (meal: string) => {
      setFoodAvailable(prev => prev.includes(meal) ? prev.filter(m => m !== meal) : [...prev, meal]);
  };

  const handleGenerateDescription = async () => {
    if (!title || !location) {
      alert("Please fill in the title and location first!");
      return;
    }
    setGeneratingDesc(true);
    const amList = amenitiesInput.split(',').map(s => s.trim()).filter(Boolean);
    const desc = await generatePropertyDescription(title, location, type, amList);
    setDescription(desc);
    setGeneratingDesc(false);
  };

  const handleSave = async () => {
    setSaving(true);
    const newProperty: Property = {
      id: id || `p${Date.now()}`,
      ownerId: 'current_user',
      title,
      location,
      type,
      setting,
      pricePerNight: Number(price),
      description,
      images: ['https://picsum.photos/800/600?random=' + Date.now()],
      amenities: amenitiesInput.split(',').map(s => s.trim()).filter(Boolean),
      bookedDates: [],
      maxGuests: Number(maxGuests),
      bedCount: Number(bedCount),
      bathroomCount: Number(bathroomCount),
      foodAvailable,
      transportAvailable,
      offers: offersInput.split(',').map(s => s.trim()).filter(Boolean),
      rules,
      verified: false,
      autoAccept
    };
    
    if (id) {
        const existing = await MockStore.getPropertyById(id);
        if(existing) {
            newProperty.bookedDates = existing.bookedDates;
            newProperty.verified = existing.verified;
        }
    }

    await MockStore.saveProperty(newProperty);
    setSaving(false);
    navigate('/owner');
  };

  if(checkingAccess) return <div className="p-10 text-center text-gray-400">Loading editor...</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-24">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => navigate('/owner')} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
          <ArrowLeft />
        </button>
        <h1 className="text-2xl font-black text-gray-800">{id ? 'Edit Property' : 'Add New Property'}</h1>
      </div>

      {/* Type Selection */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <SelectCard 
          title="Farmhouse" 
          icon={<Tractor size={32} />} 
          selected={type === PropertyType.FARMHOUSE}
          onClick={() => setType(PropertyType.FARMHOUSE)}
        />
        <SelectCard 
          title="Home/Flat" 
          icon={<Home size={32} />} 
          selected={type === PropertyType.HOME}
          onClick={() => setType(PropertyType.HOME)}
        />
      </div>

      {/* Setting Selection */}
      <div className="bg-gray-50 p-4 rounded-2xl flex gap-6 items-center">
          <span className="font-bold text-gray-500 uppercase text-sm">Setting:</span>
          <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="radio" 
                name="setting" 
                checked={setting === 'RURAL'} 
                onChange={() => setSetting('RURAL')}
                className="w-5 h-5 accent-emerald-600"
              />
              <span className={`font-bold ${setting === 'RURAL' ? 'text-emerald-700' : 'text-gray-600'}`}>Rural / Village</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="radio" 
                name="setting" 
                checked={setting === 'URBAN'} 
                onChange={() => setSetting('URBAN')}
                className="w-5 h-5 accent-blue-600"
              />
               <span className={`font-bold ${setting === 'URBAN' ? 'text-blue-700' : 'text-gray-600'}`}>Urban / City</span>
          </label>
      </div>

      {/* Booking Settings */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-4">
          <h3 className="font-bold text-gray-800 flex items-center gap-2"><Clock size={18}/> Booking Settings</h3>
          <div className="flex flex-col gap-3">
              <label className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${autoAccept ? 'border-emerald-500 bg-emerald-50' : 'border-gray-100'}`}>
                  <input 
                      type="radio" 
                      name="autoAccept" 
                      checked={autoAccept === true} 
                      onChange={() => setAutoAccept(true)}
                      className="mt-1 w-5 h-5 accent-emerald-600"
                  />
                  <div>
                      <div className="font-bold text-gray-800 flex items-center gap-2"><Zap size={16} className="text-emerald-600"/> Instant Booking (Recommended)</div>
                      <p className="text-sm text-gray-500">Guests bookings are automatically confirmed. Best for higher conversion.</p>
                  </div>
              </label>

              <label className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${!autoAccept ? 'border-blue-500 bg-blue-50' : 'border-gray-100'}`}>
                   <input 
                      type="radio" 
                      name="autoAccept" 
                      checked={autoAccept === false} 
                      onChange={() => setAutoAccept(false)}
                      className="mt-1 w-5 h-5 accent-blue-600"
                  />
                  <div>
                      <div className="font-bold text-gray-800 flex items-center gap-2"><FileText size={16} className="text-blue-600"/> Request to Book</div>
                      <p className="text-sm text-gray-500">You must approve every booking request manually. Good for verifying guests.</p>
                  </div>
              </label>
          </div>
      </div>

      {/* Basic Details */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-4">
        <h3 className="font-bold text-gray-800 flex items-center gap-2"><Home size={18}/> Basic Info</h3>
        <Input label="Property Name" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Green Valley Farm" />
        <Input label="Location" value={location} onChange={e => setLocation(e.target.value)} placeholder="Village or City Name" />
        <Input 
            label={type === PropertyType.FARMHOUSE ? "Price per Person per Night (₹)" : "Price per Night (Entire House) (₹)"}
            type="number" 
            value={price} 
            onChange={e => setPrice(e.target.value)} 
            placeholder="2000" 
        />
        
        <div className="grid grid-cols-3 gap-4">
            <Input label="Max Guests" type="number" value={maxGuests} onChange={e => setMaxGuests(e.target.value)} />
            <Input label="Beds" type="number" value={bedCount} onChange={e => setBedCount(e.target.value)} />
            <Input label="Bathrooms" type="number" value={bathroomCount} onChange={e => setBathroomCount(e.target.value)} />
        </div>
      </div>

      {/* Facilities */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-4">
         <h3 className="font-bold text-gray-800 flex items-center gap-2"><Utensils size={18}/> Services & Food</h3>
         <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {['Breakfast', 'Lunch', 'Dinner'].map(meal => (
                <label key={meal} className="flex items-center gap-2 cursor-pointer bg-gray-50 p-3 rounded-xl border border-gray-200">
                    <input 
                        type="checkbox" 
                        checked={foodAvailable.includes(meal)} 
                        onChange={() => toggleFood(meal)}
                        className="w-5 h-5 accent-emerald-600"
                    />
                    <span className="font-medium text-gray-700">{meal}</span>
                </label>
            ))}
            <label className="flex items-center gap-2 cursor-pointer bg-gray-50 p-3 rounded-xl border border-gray-200">
                <input 
                    type="checkbox" 
                    checked={transportAvailable} 
                    onChange={e => setTransportAvailable(e.target.checked)}
                    className="w-5 h-5 accent-emerald-600"
                />
                <span className="font-medium text-gray-700 flex items-center gap-1"><Bus size={14}/> Transport</span>
            </label>
         </div>
      </div>

      {/* Offers & Rules */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-4">
          <h3 className="font-bold text-gray-800 flex items-center gap-2"><FileText size={18}/> Policies & Offers</h3>
          <Input label="Offers (comma separated)" value={offersInput} onChange={e => setOffersInput(e.target.value)} placeholder="10% off for 3+ nights..." />
          <div>
              <label className="text-gray-700 font-semibold text-sm uppercase tracking-wide ml-1 block mb-2">Terms & Conditions (House Rules)</label>
              <textarea 
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:border-emerald-500 focus:outline-none h-24"
                  value={rules}
                  onChange={e => setRules(e.target.value)}
                  placeholder="- No loud music after 10 PM&#10;- Carry ID proof&#10;- No pets allowed"
              />
          </div>
      </div>

      {/* Description */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-4">
        <Input label="Amenities (comma separated)" value={amenitiesInput} onChange={e => setAmenitiesInput(e.target.value)} placeholder="Wifi, Pool, Kitchen..." />

        <div className="pt-2">
          <div className="flex justify-between items-center mb-2">
            <label className="text-gray-700 font-semibold text-sm uppercase tracking-wide ml-1">Description</label>
            <button 
              onClick={handleGenerateDescription}
              disabled={generatingDesc}
              className="text-xs flex items-center gap-1 bg-purple-100 text-purple-700 px-3 py-1 rounded-full font-bold hover:bg-purple-200 transition-colors"
            >
              <Sparkles size={14} />
              {generatingDesc ? 'Generating...' : 'Auto-Write with AI'}
            </button>
          </div>
          <textarea 
            className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-lg focus:border-emerald-500 focus:outline-none transition-colors min-h-[120px]"
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Tell guests why they should stay here..."
          />
        </div>
      </div>

      <Button 
        size="lg" 
        onClick={handleSave} 
        disabled={saving || !title || !price}
        isLoading={saving}
        className="w-full shadow-emerald-300"
      >
        {id ? 'Update Listing' : 'Publish Listing'}
      </Button>
    </div>
  );
};

export default OwnerEditProperty;
