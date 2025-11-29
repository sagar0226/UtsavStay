

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Filter, Home, Tractor, Building2, Trees, Users, BadgeCheck, Calendar, Bed, AlertCircle } from 'lucide-react';
import { MockStore } from '../services/mockStore';
import { Property, PropertyType, PropertySetting } from '../types';
import { Card, Button } from '../components/Components';

interface Props {
  lang: 'en' | 'hi';
}

const TEXTS = {
  find: { en: "Celebrate Travel with UtsavStay", hi: "उत्सव-स्टे के साथ यात्रा का जश्न मनाएं" },
  mission: { 
    en: "We believe enjoying various places should be stress-free. Finding accommodation is often the hardest step. UtsavStay solves this by connecting farm owners with guests and enabling homeowners to rent out their vacant houses. Your perfect stay is just a click away.", 
    hi: "हमारा मानना है कि विभिन्न स्थानों का आनंद लेना तनाव मुक्त होना चाहिए। आवास ढूंढना अक्सर सबसे कठिन कदम होता है। उत्सव-स्टे इसका समाधान है - हम खेत मालिकों को मेहमानों से जोड़ते हैं और घर मालिकों को अपने खाली घरों को किराए पर देने में सक्षम बनाते हैं।" 
  },
  farmhouse: { en: "Farmhouse", hi: "फार्महाउस" },
  home: { en: "City Home", hi: "शहर का घर" },
  all: { en: "All", hi: "सभी" },
  perNight: { en: "/ night", hi: "/ रात" },
  perPerson: { en: "/ person", hi: "/ व्यक्ति" },
  search: { en: "Search", hi: "खोजें" },
};

const GuestHome: React.FC<Props> = ({ lang }) => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [filterType, setFilterType] = useState<PropertyType | 'ALL'>('ALL');
  const [filterSetting, setFilterSetting] = useState<PropertySetting | 'ALL'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Date Filters for Availability Check
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');

  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadProperties();
  }, []);

  const loadProperties = async () => {
    setLoading(true);
    const data = await MockStore.getProperties();
    setProperties(data);
    setLoading(false);
  };

  const getAvailability = (p: Property) => {
    if (!checkIn || !checkOut) return { available: p.maxGuests, label: `Capacity: ${p.maxGuests} Persons`, status: 'INFO' };

    const start = new Date(checkIn);
    const end = new Date(checkOut);
    if (start >= end) return { available: 0, label: 'Invalid Dates', status: 'ERROR' };

    let maxOccupancyInRange = 0;
    let current = new Date(start);
    
    // Check occupancy for each night in range
    while (current < end) {
      const dateStr = current.toISOString().split('T')[0];
      const occ = p.occupancy?.[dateStr] || 0;
      if (occ > maxOccupancyInRange) maxOccupancyInRange = occ;
      
      // If full house (Home type) is booked any day, it's unavailable
      if (p.type === PropertyType.HOME && p.bookedDates.includes(dateStr)) {
          return { available: 0, label: 'Sold Out', status: 'FULL' };
      }
      
      current.setDate(current.getDate() + 1);
    }

    const available = (p.maxGuests || 0) - maxOccupancyInRange;
    
    if (available <= 0) return { available: 0, label: 'Sold Out', status: 'FULL' };
    
    return { 
        available, 
        label: p.type === PropertyType.FARMHOUSE ? `${available} Beds Available` : 'Available',
        status: 'AVAILABLE'
    };
  };

  const filtered = properties.filter(p => {
    const matchesType = filterType === 'ALL' || p.type === filterType;
    const matchesSetting = filterSetting === 'ALL' || p.setting === filterSetting;
    const matchesSearch = p.location.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.title.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesSearch && matchesSetting;
  });

  const t = (key: keyof typeof TEXTS) => TEXTS[key][lang];
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-8">
      {/* Hero / Search Section */}
      <div className="bg-emerald-600 rounded-3xl p-6 md:p-10 text-white shadow-xl shadow-emerald-200">
        <h1 className="text-3xl md:text-5xl font-black mb-4 leading-tight">{t('find')}</h1>
        <p className="text-emerald-100 mb-8 text-lg md:text-xl leading-relaxed max-w-3xl border-l-4 border-emerald-400 pl-4">
          {t('mission')}
        </p>
        
        {/* Search Bar & Date Picker */}
        <div className="bg-white p-3 rounded-2xl shadow-lg max-w-4xl flex flex-col md:flex-row gap-3">
          <div className="flex items-center bg-gray-50 rounded-xl px-3 py-2 flex-1">
            <MapPin className="text-gray-400 mr-2" size={20} />
            <input 
                type="text"
                placeholder={lang === 'en' ? "Where do you want to go?" : "कहाँ जाना है?"}
                className="bg-transparent border-none w-full text-gray-800 placeholder-gray-400 focus:outline-none font-medium"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex gap-2 flex-1 md:flex-none">
              <div className="flex items-center bg-gray-50 rounded-xl px-3 py-2 flex-1 md:w-40">
                <Calendar className="text-gray-400 mr-2" size={18} />
                <input 
                    type="date"
                    min={today}
                    className="bg-transparent border-none w-full text-gray-800 focus:outline-none text-sm font-medium"
                    value={checkIn}
                    onChange={e => {
                        setCheckIn(e.target.value);
                        if(checkOut && e.target.value >= checkOut) setCheckOut('');
                    }}
                />
              </div>
              <div className="flex items-center bg-gray-50 rounded-xl px-3 py-2 flex-1 md:w-40">
                <Calendar className="text-gray-400 mr-2" size={18} />
                <input 
                    type="date"
                    min={checkIn || today}
                    className="bg-transparent border-none w-full text-gray-800 focus:outline-none text-sm font-medium"
                    value={checkOut}
                    onChange={e => setCheckOut(e.target.value)}
                    disabled={!checkIn}
                />
              </div>
          </div>

          <button className="bg-emerald-600 px-6 py-3 rounded-xl text-white hover:bg-emerald-700 transition-colors font-bold shadow-md shadow-emerald-200">
            {t('search')}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4">
        {/* Type Filter */}
        <div className="flex gap-3 overflow-x-auto no-scrollbar">
            <button 
                onClick={() => setFilterType('ALL')}
                className={`whitespace-nowrap flex items-center gap-2 px-6 py-3 rounded-xl font-bold border-2 transition-all ${filterType === 'ALL' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white border-gray-200 text-gray-600'}`}
            >
                <Filter size={18} /> {t('all')}
            </button>
            <button 
                onClick={() => setFilterType(PropertyType.FARMHOUSE)}
                className={`whitespace-nowrap flex items-center gap-2 px-6 py-3 rounded-xl font-bold border-2 transition-all ${filterType === PropertyType.FARMHOUSE ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white border-gray-200 text-gray-600'}`}
            >
                <Tractor size={18} /> {t('farmhouse')}
            </button>
            <button 
                onClick={() => setFilterType(PropertyType.HOME)}
                className={`whitespace-nowrap flex items-center gap-2 px-6 py-3 rounded-xl font-bold border-2 transition-all ${filterType === PropertyType.HOME ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white border-gray-200 text-gray-600'}`}
            >
                <Home size={18} /> {t('home')}
            </button>
        </div>
        
        {/* Setting Filter (Urban/Rural) */}
        <div className="flex gap-2 text-sm font-medium items-center">
            <span className="text-gray-400 uppercase text-xs font-bold mr-2">Setting:</span>
            <button 
                onClick={() => setFilterSetting('ALL')}
                className={`px-4 py-1.5 rounded-full transition-colors ${filterSetting === 'ALL' ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
            >
                Any
            </button>
            <button 
                onClick={() => setFilterSetting('URBAN')}
                className={`flex items-center gap-1 px-4 py-1.5 rounded-full transition-colors ${filterSetting === 'URBAN' ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-600 hover:bg-blue-100'}`}
            >
                <Building2 size={14} /> Urban
            </button>
            <button 
                onClick={() => setFilterSetting('RURAL')}
                className={`flex items-center gap-1 px-4 py-1.5 rounded-full transition-colors ${filterSetting === 'RURAL' ? 'bg-green-600 text-white' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}
            >
                <Trees size={14} /> Rural
            </button>
        </div>
      </div>

      {/* Listing Grid */}
      {loading ? (
        <div className="text-center py-20 text-gray-400">Loading homes...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map(property => {
            const availability = getAvailability(property);
            const isSoldOut = availability.status === 'FULL';
            
            return (
                <Card key={property.id} className="hover:shadow-md transition-shadow cursor-pointer group">
                <div className="relative h-64 overflow-hidden" onClick={() => navigate(`/property/${property.id}`)}>
                    <img 
                    src={property.images[0]} 
                    alt={property.title} 
                    className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 ${isSoldOut ? 'grayscale' : ''}`}
                    />
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide text-emerald-800 shadow-sm flex gap-2">
                        <span>{property.type}</span>
                        <span className="text-gray-400">|</span>
                        <span>{property.setting}</span>
                    </div>
                    {property.verified && (
                        <div className="absolute bottom-4 left-4 bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide shadow-sm flex items-center gap-1">
                            <BadgeCheck size={14} /> Verified
                        </div>
                    )}
                    {isSoldOut && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                            <span className="bg-red-600 text-white px-6 py-2 rounded-full font-black text-xl transform -rotate-12 border-4 border-white">SOLD OUT</span>
                        </div>
                    )}
                </div>
                <div className="p-5">
                    <div className="flex justify-between items-start mb-2">
                         <div className="flex-1">
                            <h3 className="text-xl font-bold text-gray-800 leading-tight mb-1">{property.title}</h3>
                            {/* Availability Display Below Name */}
                            <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-bold border ${
                                availability.status === 'FULL' ? 'bg-red-50 text-red-600 border-red-100' :
                                availability.status === 'AVAILABLE' ? 'bg-green-50 text-green-700 border-green-100' :
                                'bg-gray-50 text-gray-600 border-gray-100'
                            }`}>
                                {availability.status === 'FULL' ? <AlertCircle size={14}/> : <Bed size={14}/>}
                                {availability.label}
                            </div>
                         </div>
                        <div className="text-right">
                            <p className="text-emerald-600 font-black text-xl">₹{property.pricePerNight}</p>
                            <p className="text-gray-400 text-xs font-medium">
                                {property.type === PropertyType.FARMHOUSE ? t('perPerson') : t('perNight')}
                            </p>
                        </div>
                    </div>
                    <p className="text-gray-500 flex items-center gap-1 mb-4 text-sm mt-2">
                        <MapPin size={16} /> {property.location}
                    </p>
                    <div className="flex justify-between items-center mb-4">
                        <div className="flex gap-2 flex-wrap">
                            {property.amenities.slice(0, 3).map(am => (
                                <span key={am} className="bg-gray-100 text-gray-600 px-2 py-1 rounded-md text-xs font-semibold">{am}</span>
                            ))}
                        </div>
                    </div>
                    <Button variant="primary" size="lg" onClick={() => navigate(`/property/${property.id}`)} disabled={isSoldOut}>
                        {isSoldOut ? 'Unavailable' : (lang === 'en' ? 'View Details' : 'विवरण देखें')}
                    </Button>
                </div>
                </Card>
            );
          })}
          {filtered.length === 0 && (
            <div className="col-span-full text-center py-10 bg-white rounded-2xl border-2 border-dashed border-gray-200">
              <p className="text-gray-400 font-medium">No properties found matching your search.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default GuestHome;