
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { MapPin, Wifi, Car, Coffee, ArrowLeft, CheckCircle, Calendar, CreditCard, ShieldCheck, Star, User, Users, Bed, Bath, Bus, Utensils, BadgeCheck, FileText, Gift, Clock, Zap, Minus, Plus, Sparkles, Map, AlertCircle } from 'lucide-react';
import { MockStore } from '../services/mockStore';
import { generateTripItinerary } from '../services/geminiService';
import { Property, Booking, BookingStatus, Review, PropertyType } from '../types';
import { Button, Card, Input, Badge } from '../components/Components';
import { AIChat } from '../components/AIChat';
import confetti from 'canvas-confetti';

interface Props {
  lang: 'en' | 'hi';
  isGuestLoggedIn: boolean;
}

const GuestPropertyDetails: React.FC<Props> = ({ lang, isGuestLoggedIn }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [property, setProperty] = useState<Property | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Booking State
  const [step, setStep] = useState(1); // 1: Date, 2: Details, 3: Confirm
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  
  // Guest Details
  const [guestCount, setGuestCount] = useState(1);
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestNamesList, setGuestNamesList] = useState<string[]>(['']);

  const [specialRequests, setSpecialRequests] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [confirmedBookingId, setConfirmedBookingId] = useState('');
  const [bookingStatus, setBookingStatus] = useState<BookingStatus>(BookingStatus.PENDING);
  const [assignedUnits, setAssignedUnits] = useState<string[]>([]);

  // Review State
  const [newReview, setNewReview] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);

  // AI Itinerary State
  const [itinerary, setItinerary] = useState('');
  const [loadingItinerary, setLoadingItinerary] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      const [p, r] = await Promise.all([
        MockStore.getPropertyById(id),
        MockStore.getReviews(id)
      ]);
      setProperty(p || null);
      setReviews(r);
      setLoading(false);
    };
    load();
  }, [id]);

  useEffect(() => {
      // Sync first guest name with main booker name
      const names = [...guestNamesList];
      if (names.length > 0) {
          names[0] = guestName;
          setGuestNamesList(names);
      }
  }, [guestName]);

  const getRangeOccupancy = () => {
      if(!property || !checkIn || !checkOut) return 0;
      const start = new Date(checkIn);
      const end = new Date(checkOut);
      if(start >= end) return 0;
      
      let maxOcc = 0;
      let current = new Date(start);
      while(current < end) {
          const d = current.toISOString().split('T')[0];
          const occ = property.occupancy?.[d] || 0;
          if(occ > maxOcc) maxOcc = occ;
          current.setDate(current.getDate() + 1);
      }
      return maxOcc;
  };

  const updateGuestCount = (delta: number) => {
      if(!property) return;
      const rangeOccupancy = getRangeOccupancy();
      const available = (property.maxGuests || 0) - rangeOccupancy;

      const newCount = guestCount + delta;
      
      if (checkIn && checkOut && newCount > available) {
          return; // Can't exceed available slots for range
      }

      if (newCount >= 1 && newCount <= (property.maxGuests || 10)) {
          setGuestCount(newCount);
          // Adjust names list size
          setGuestNamesList(prev => {
              if (newCount > prev.length) return [...prev, ''];
              if (newCount < prev.length) return prev.slice(0, newCount);
              return prev;
          });
      }
  };

  const updateGuestName = (index: number, val: string) => {
      const names = [...guestNamesList];
      names[index] = val;
      setGuestNamesList(names);
      if(index === 0) setGuestName(val);
  };

  const calculateNights = () => {
    if (!checkIn || !checkOut) return 0;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diff = end.getTime() - start.getTime();
    const days = Math.ceil(diff / (1000 * 3600 * 24));
    return days > 0 ? days : 0;
  };

  const calculateTotal = () => {
      if(!property) return 0;
      const nights = calculateNights();
      if (nights === 0) return 0;

      // Price logic based on Property Type
      if (property.type === PropertyType.FARMHOUSE) {
          // Farmhouse: Per Person Per Night
          return property.pricePerNight * nights * guestCount;
      } else {
          // Home: Flat Rate Per Night
          return property.pricePerNight * nights;
      }
  };

  const isRangeAvailable = () => {
      if(!property || !checkIn || !checkOut) return false;
      const start = new Date(checkIn);
      const end = new Date(checkOut);
      if(start >= end) return false;

      let current = new Date(start);
      // Check every night
      while(current < end) {
          const dateStr = current.toISOString().split('T')[0];
          // For Farmhouse: Check if capacity reached
          if (property.type === PropertyType.FARMHOUSE) {
               const occ = property.occupancy?.[dateStr] || 0;
               if (occ >= (property.maxGuests || 0)) return false;
          } else {
               // For Home: Check if booked
               if(property.bookedDates.includes(dateStr)) return false;
          }
          current.setDate(current.getDate() + 1);
      }
      return true;
  };

  const handleBook = async () => {
    if (!property || !checkIn || !checkOut || !guestName || !guestPhone) return;
    
    setIsProcessing(true);
    setBookingError('');

    const total = calculateTotal();

    const newBooking: Booking = {
      id: `b${Date.now()}`,
      propertyId: property.id,
      guestName,
      guestPhone,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      totalPrice: total,
      status: BookingStatus.PENDING, // Will be updated by store
      createdAt: Date.now(),
      specialRequests,
      guestCount,
      guestNames: guestNamesList.filter(n => n.trim() !== '')
    };

    const result = await MockStore.createBooking(newBooking);

    if (result) {
      setConfirmedBookingId(result.id);
      setBookingStatus(result.status);
      setAssignedUnits(result.assignedUnits || []);
      setStep(3);
      if (result.status === BookingStatus.CONFIRMED) {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
          });
      }
    } else {
      setBookingError('Sorry, insufficient availability for these dates.');
    }
    setIsProcessing(false);
  };

  const handleSubmitReview = async () => {
      if(!id || !newReview) return;
      setSubmittingReview(true);
      const r: Review = {
          id: `r${Date.now()}`,
          propertyId: id,
          guestName: "Guest User", // Mock name from logged in state
          rating: newRating,
          comment: newReview,
          date: new Date().toISOString().split('T')[0]
      };
      await MockStore.addReview(r);
      setReviews([...reviews, r]);
      setNewReview('');
      setSubmittingReview(false);
  };

  const handleGenerateItinerary = async () => {
      if(!property) return;
      setLoadingItinerary(true);
      const days = calculateNights();
      const text = await generateTripItinerary(property.location, days, property.title);
      setItinerary(text);
      setLoadingItinerary(false);
  };

  if (loading) return <div className="p-10 text-center">Loading...</div>;
  if (!property) return <div className="p-10 text-center">Property not found.</div>;

  const today = new Date().toISOString().split('T')[0];
  const minCheckout = checkIn ? new Date(new Date(checkIn).getTime() + 86400000).toISOString().split('T')[0] : today;
  const isPerPerson = property.type === PropertyType.FARMHOUSE;

  // Calculate available stats for default view (no dates) or specific dates
  const currentMaxOccupancy = getRangeOccupancy();
  const seatsAvailable = (property.maxGuests || 0) - currentMaxOccupancy;
  const percentFull = ((property.maxGuests || 0) - seatsAvailable) / (property.maxGuests || 1) * 100;

  return (
    <div className="space-y-6 animate-in fade-in zoom-in duration-300 pb-20">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 font-bold hover:text-emerald-600">
        <ArrowLeft size={20} /> Back
      </button>

      {/* AI Assistant */}
      <AIChat property={property} />

      {step === 3 ? (
        // Confirmation View
        <div className="max-w-xl mx-auto space-y-6">
            <div className="bg-white p-8 rounded-3xl shadow-xl text-center space-y-6 border border-emerald-100">
                <div className={`${bookingStatus === BookingStatus.CONFIRMED ? 'bg-emerald-100 text-emerald-600' : 'bg-orange-100 text-orange-600'} w-24 h-24 rounded-full flex items-center justify-center mx-auto shadow-inner`}>
                    {bookingStatus === BookingStatus.CONFIRMED ? <CheckCircle size={48} /> : <Clock size={48} />}
                </div>
                <div>
                    <h2 className={`text-3xl font-black ${bookingStatus === BookingStatus.CONFIRMED ? 'text-emerald-800' : 'text-orange-600'}`}>
                        {bookingStatus === BookingStatus.CONFIRMED ? 'Booking Confirmed!' : 'Request Pending'}
                    </h2>
                    <p className="text-gray-500 mt-2 max-w-sm mx-auto">
                        {bookingStatus === BookingStatus.CONFIRMED 
                            ? "This property has Instant Booking enabled. Your stay is fully secured."
                            : "The owner manually reviews bookings. You will receive a confirmation within 24 hours."
                        }
                    </p>
                </div>
                
                <div className="bg-gray-50 p-6 rounded-2xl text-left text-sm space-y-3 border border-gray-100">
                    <div className="flex justify-between border-b border-gray-200 pb-3">
                        <span className="text-gray-500 font-medium">Booking ID</span>
                        <span className="font-bold font-mono text-gray-800 tracking-wider">{confirmedBookingId}</span>
                    </div>
                    
                    {/* Assigned Units (Beds/Rooms) */}
                    {assignedUnits.length > 0 && (
                        <div className="flex justify-between border-b border-gray-200 pb-3">
                            <span className="text-gray-500 font-medium">Allocated Units</span>
                            <div className="flex flex-wrap gap-1 justify-end max-w-[50%]">
                                {assignedUnits.map(u => (
                                    <span key={u} className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded text-xs font-bold">
                                        {u}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="flex justify-between">
                        <span className="text-gray-500 font-medium">Guests</span>
                        <span className="font-bold text-gray-800">{guestCount} People</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-500 font-medium">Check-In</span>
                        <span className="font-bold text-gray-800">{checkIn}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-500 font-medium">Check-Out</span>
                        <span className="font-bold text-gray-800">{checkOut}</span>
                    </div>
                    <div className="flex justify-between border-t border-gray-200 pt-3">
                    <div className="flex flex-col">
                        <span className="text-gray-500 font-medium">Total Amount</span>
                        <span className="text-xs text-gray-400">
                            {isPerPerson 
                                ? `${calculateNights()} Nights x ${guestCount} Guests` 
                                : `${calculateNights()} Nights`
                            }
                        </span>
                    </div>
                    <span className="font-bold text-emerald-600 text-lg">₹{calculateTotal()}</span>
                    </div>
                    {specialRequests && (
                        <div className="pt-3 mt-3 border-t border-gray-200">
                            <span className="text-gray-400 block text-xs font-bold uppercase mb-1">Special Requests:</span>
                            <span className="text-gray-700 italic bg-white p-2 block rounded border border-gray-100">{specialRequests}</span>
                        </div>
                    )}
                </div>
                <Button onClick={() => navigate('/')} className="w-full shadow-emerald-200">Return Home</Button>
            </div>

            {/* AI Trip Planner Section */}
            <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
                <div className="relative z-10">
                    <h3 className="text-2xl font-black mb-2 flex items-center gap-2">
                        <Sparkles className="text-yellow-300" /> Plan Your Trip with AI
                    </h3>
                    <p className="text-indigo-100 mb-6">
                        Excited about your trip to {property.location}? Let our AI generate a personalized itinerary for your {calculateNights()}-day stay.
                    </p>
                    
                    {!itinerary ? (
                        <Button 
                            onClick={handleGenerateItinerary} 
                            isLoading={loadingItinerary}
                            className="bg-white text-indigo-700 hover:bg-indigo-50 border-none w-full md:w-auto"
                        >
                            <Map size={18} /> Generate My Itinerary
                        </Button>
                    ) : (
                        <div className="bg-white/95 backdrop-blur text-gray-800 p-6 rounded-2xl animate-in fade-in slide-in-from-bottom duration-500">
                             <div className="flex justify-between items-center mb-4 border-b pb-2">
                                <h4 className="font-bold text-lg text-indigo-900">Your {property.location} Plan</h4>
                                <button onClick={() => setItinerary('')} className="text-xs text-gray-400 hover:text-indigo-600">Clear</button>
                             </div>
                             <div className="whitespace-pre-line text-sm leading-relaxed text-gray-700 max-h-[400px] overflow-y-auto pr-2">
                                 {itinerary}
                             </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
      ) : (
        // Details View
        <div className="grid md:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="md:col-span-2 space-y-6">
            <div className="relative">
                <img src={property.images[0]} alt={property.title} className="w-full h-80 object-cover rounded-3xl shadow-lg" />
                {property.verified && (
                    <div className="absolute top-4 left-4 bg-blue-600 text-white px-3 py-1.5 rounded-full flex items-center gap-1 font-bold text-xs shadow-lg">
                        <BadgeCheck size={16} /> Verified by UtsavStay
                    </div>
                )}
                {property.autoAccept && (
                     <div className="absolute top-4 right-4 bg-yellow-400 text-yellow-900 px-3 py-1.5 rounded-full flex items-center gap-1 font-bold text-xs shadow-lg">
                        <Zap size={16} className="fill-yellow-900" /> Instant Booking
                    </div>
                )}
            </div>
            
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                      <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-bold tracking-wide uppercase">{property.type}</span>
                      {property.setting && <span className="inline-block px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-bold tracking-wide uppercase">{property.setting}</span>}
                  </div>
                  <h1 className="text-3xl font-black text-gray-800 mb-1">{property.title}</h1>
                  
                  {/* Availability Badge Below Title */}
                  <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-bold border mt-2 ${
                      seatsAvailable > 0 ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-600 border-red-200'
                  }`}>
                      {seatsAvailable > 0 ? <Bed size={16} /> : <AlertCircle size={16} />}
                      {checkIn && checkOut 
                        ? (seatsAvailable > 0 ? `${seatsAvailable} Beds Available for selected dates` : `Fully Booked for selected dates`)
                        : `Total Capacity: ${property.maxGuests} Persons`
                      }
                  </div>

                  <p className="text-gray-500 flex items-center gap-1 font-medium mt-3"><MapPin size={18} /> {property.location}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                    <div className="flex items-center gap-1 bg-yellow-50 px-3 py-1.5 rounded-lg border border-yellow-100">
                        <Star className="fill-yellow-400 text-yellow-400" size={18} />
                        <span className="font-bold text-gray-700">{property.rating || 'New'}</span>
                    </div>
                </div>
              </div>

              {/* Capacity Grid */}
              <div className="grid grid-cols-3 gap-3 mb-8 bg-blue-50 p-4 rounded-2xl border border-blue-100">
                  <div className="text-center">
                      <div className="flex justify-center text-blue-500 mb-1"><Users size={24}/></div>
                      <p className="font-bold text-gray-800 text-lg">{property.maxGuests || 0}</p>
                      <p className="text-xs uppercase font-bold text-gray-400">Max Guests</p>
                  </div>
                  <div className="text-center border-l border-blue-100">
                      <div className="flex justify-center text-blue-500 mb-1"><Bed size={24}/></div>
                      <p className="font-bold text-gray-800 text-lg">{property.bedCount || 0}</p>
                      <p className="text-xs uppercase font-bold text-gray-400">Beds</p>
                  </div>
                  <div className="text-center border-l border-blue-100">
                      <div className="flex justify-center text-blue-500 mb-1"><Bath size={24}/></div>
                      <p className="font-bold text-gray-800 text-lg">{property.bathroomCount || 0}</p>
                      <p className="text-xs uppercase font-bold text-gray-400">Baths</p>
                  </div>
              </div>

              {/* Description */}
              <div className="mb-8">
                <h3 className="text-lg font-bold text-gray-800 mb-3 border-b pb-2">About this place</h3>
                <p className="text-gray-600 leading-relaxed text-lg">{property.description}</p>
              </div>

              {/* Offers */}
              {property.offers && property.offers.length > 0 && (
                  <div className="mb-8 bg-orange-50 p-4 rounded-xl border border-orange-100 border-dashed">
                      <h3 className="text-lg font-bold text-orange-800 mb-2 flex items-center gap-2"><Gift size={20}/> Offers & Discounts</h3>
                      <ul className="space-y-1">
                          {property.offers.map((offer, idx) => (
                              <li key={idx} className="flex items-center gap-2 text-orange-700 text-sm font-medium">
                                  <div className="w-1.5 h-1.5 bg-orange-500 rounded-full" /> {offer}
                              </li>
                          ))}
                      </ul>
                  </div>
              )}

              {/* Facilities */}
              <div className="mb-8">
                <h3 className="text-lg font-bold text-gray-800 mb-3 border-b pb-2">Facilities & Services</h3>
                <div className="grid grid-cols-2 gap-4">
                   {property.foodAvailable && property.foodAvailable.length > 0 && (
                       <div className="col-span-2 flex items-center gap-3 bg-green-50 p-3 rounded-xl">
                           <Utensils className="text-green-600" size={20} />
                           <div>
                               <p className="font-bold text-gray-800 text-sm">Food Available</p>
                               <p className="text-xs text-gray-500">{property.foodAvailable.join(', ')}</p>
                           </div>
                       </div>
                   )}
                   {property.transportAvailable && (
                       <div className="col-span-2 flex items-center gap-3 bg-blue-50 p-3 rounded-xl">
                           <Bus className="text-blue-600" size={20} />
                           <div>
                               <p className="font-bold text-gray-800 text-sm">Transport Facility</p>
                               <p className="text-xs text-gray-500">Available on request</p>
                           </div>
                       </div>
                   )}
                  {property.amenities.map(am => (
                    <div key={am} className="flex items-center gap-3 text-gray-600 bg-gray-50 p-3 rounded-xl">
                      {am.toLowerCase().includes('wifi') ? <Wifi size={20} /> : 
                       am.toLowerCase().includes('park') ? <Car size={20} /> :
                       <Coffee size={20} />}
                      <span className="font-medium">{am}</span>
                    </div>
                  ))}
                </div>
              </div>

               {/* Rules */}
               {property.rules && (
                  <div className="mb-8">
                      <h3 className="text-lg font-bold text-gray-800 mb-3 border-b pb-2 flex items-center gap-2"><FileText size={18} /> Terms & Conditions</h3>
                      <div className="bg-gray-50 p-4 rounded-xl text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
                          {property.rules}
                      </div>
                  </div>
              )}

              {/* Reviews Section */}
              <div className="mt-8">
                  <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">Guest Reviews</h3>
                  <div className="space-y-4 mb-6">
                      {reviews.map(r => (
                          <div key={r.id} className="bg-gray-50 p-4 rounded-xl">
                              <div className="flex justify-between items-center mb-2">
                                  <div className="flex items-center gap-2 font-bold text-gray-800">
                                      <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-gray-500">
                                        <User size={14} />
                                      </div>
                                      {r.guestName}
                                  </div>
                                  <div className="flex gap-0.5">
                                      {[...Array(5)].map((_, i) => (
                                          <Star key={i} size={14} className={i < r.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"} />
                                      ))}
                                  </div>
                              </div>
                              <p className="text-gray-600 text-sm">{r.comment}</p>
                          </div>
                      ))}
                      {reviews.length === 0 && <p className="text-gray-400 italic">No reviews yet.</p>}
                  </div>

                  {isGuestLoggedIn ? (
                      <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                          <h4 className="font-bold text-blue-900 mb-2">Write a Review</h4>
                          <div className="flex gap-2 mb-3">
                              {[1,2,3,4,5].map(star => (
                                  <button key={star} onClick={() => setNewRating(star)} type="button">
                                      <Star size={24} className={star <= newRating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"} />
                                  </button>
                              ))}
                          </div>
                          <textarea 
                              className="w-full p-3 rounded-lg border border-blue-200 mb-2 focus:outline-none"
                              placeholder="Share your experience..."
                              value={newReview}
                              onChange={e => setNewReview(e.target.value)}
                          />
                          <Button size="sm" onClick={handleSubmitReview} isLoading={submittingReview} disabled={!newReview}>
                              Post Review
                          </Button>
                      </div>
                  ) : (
                      <div className="bg-gray-100 p-4 rounded-xl text-center">
                          <p className="text-gray-600 mb-2">Please login to write a review</p>
                          <Link to="/login" className="text-emerald-600 font-bold hover:underline">Go to Login</Link>
                      </div>
                  )}
              </div>
            </div>
          </div>

          {/* Booking Sidebar */}
          <div className="md:col-span-1">
            <div className="sticky top-24 bg-white p-6 rounded-3xl shadow-xl border border-gray-100">
              <div className="flex justify-between items-end mb-6">
                <span className="text-3xl font-black text-emerald-600">₹{property.pricePerNight}</span>
                <span className="text-gray-400 font-medium mb-1">
                    {isPerPerson ? '/ person' : '/ night'}
                </span>
              </div>

              {step === 1 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Check-In</label>
                        <input 
                          type="date" 
                          min={today}
                          value={checkIn}
                          onChange={(e) => {
                              setCheckIn(e.target.value);
                              if(checkOut && e.target.value >= checkOut) setCheckOut('');
                          }}
                          className="w-full p-2 border-2 border-gray-200 rounded-xl font-bold text-sm focus:border-emerald-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Check-Out</label>
                        <input 
                          type="date" 
                          min={minCheckout}
                          value={checkOut}
                          onChange={(e) => setCheckOut(e.target.value)}
                          disabled={!checkIn}
                          className="w-full p-2 border-2 border-gray-200 rounded-xl font-bold text-sm focus:border-emerald-500 outline-none disabled:bg-gray-100"
                        />
                      </div>
                  </div>

                  {/* Guest Count Selection */}
                  <div className="border-2 border-gray-100 rounded-xl p-3">
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Guests</label>
                      <div className="flex items-center justify-between">
                          <button 
                            onClick={() => updateGuestCount(-1)}
                            disabled={guestCount <= 1}
                            className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 disabled:opacity-50"
                          >
                              <Minus size={16} />
                          </button>
                          <span className="font-bold text-lg w-8 text-center">{guestCount}</span>
                          <button 
                             onClick={() => updateGuestCount(1)}
                             disabled={guestCount >= (property.maxGuests || 10) || (checkIn && checkOut && guestCount >= seatsAvailable)}
                             className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 disabled:opacity-50"
                          >
                              <Plus size={16} />
                          </button>
                      </div>
                  </div>
                  
                  {/* Visual Capacity Status */}
                  {checkIn && checkOut && (
                     <div className={`p-3 rounded-xl text-sm font-bold text-center ${isRangeAvailable() && seatsAvailable >= guestCount ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                        {isRangeAvailable() && seatsAvailable >= guestCount ? (
                            <div className="flex flex-col">
                                <span className="flex items-center justify-center gap-1"><Bed size={16}/> {seatsAvailable} Beds Left</span>
                                {isPerPerson && <span className="text-xs text-green-800">({guestCount} Guests)</span>}
                                <span className="text-xs text-green-800 mt-1 font-black">Total: ₹{calculateTotal()}</span>
                            </div>
                        ) : 'Dates Not Available / Full'}
                     </div>
                  )}

                  <Button 
                    size="lg" 
                    disabled={!checkIn || !checkOut || !isRangeAvailable() || guestCount > seatsAvailable} 
                    onClick={() => {
                      if (!isRangeAvailable()) {
                        setBookingError('Selected dates unavailable');
                      } else {
                        setBookingError('');
                        setStep(2);
                      }
                    }}
                  >
                    Continue
                  </Button>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4 animate-in slide-in-from-right duration-300">
                  <div className="bg-gray-50 p-3 rounded-xl text-sm mb-2 border border-gray-200">
                      <div className="flex justify-between mb-1">
                          <span className="text-gray-500">Dates</span>
                          <span className="font-bold">{checkIn} to {checkOut}</span>
                      </div>
                      <div className="flex justify-between">
                          <span className="text-gray-500">Guests</span>
                          <span className="font-bold">{guestCount} People</span>
                      </div>
                      {/* Price Breakdown */}
                      <div className="flex justify-between items-start text-xs text-gray-500 mt-2 pt-2 border-t border-gray-200">
                          <span>Calculation</span>
                          <span className="text-right">
                              {isPerPerson 
                                ? `₹${property.pricePerNight} x ${guestCount}p x ${calculateNights()}n`
                                : `₹${property.pricePerNight} x ${calculateNights()}n`
                              }
                          </span>
                      </div>
                      <div className="flex justify-between mt-2 pt-2 border-t border-gray-200">
                          <span className="text-gray-500 font-medium">Total Price</span>
                          <span className="font-bold text-emerald-600 text-lg">₹{calculateTotal()}</span>
                      </div>
                  </div>

                  <Input 
                    label="Primary Guest Name" 
                    value={guestName} 
                    onChange={e => setGuestName(e.target.value)} 
                    placeholder="Enter your name"
                  />
                  <Input 
                    label="Phone Number" 
                    value={guestPhone} 
                    onChange={e => setGuestPhone(e.target.value)} 
                    placeholder="10 digit mobile"
                    type="tel"
                  />

                  {guestCount > 1 && (
                      <div className="space-y-2 mt-4">
                          <label className="block text-xs font-bold text-gray-500 uppercase">Additional Guest Names (Optional)</label>
                          {Array.from({length: guestCount - 1}).map((_, idx) => (
                              <input 
                                key={idx}
                                className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                                placeholder={`Guest ${idx + 2} Name`}
                                value={guestNamesList[idx + 1] || ''}
                                onChange={e => updateGuestName(idx + 1, e.target.value)}
                              />
                          ))}
                      </div>
                  )}
                  
                  <div>
                      <label className="text-gray-700 font-semibold text-sm uppercase tracking-wide ml-1 block mb-2 mt-4">Special Requests</label>
                      <textarea 
                          className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-emerald-500 focus:outline-none h-24 text-sm"
                          placeholder="Lunch/Dinner orders, Extra mattress, Station pickup needed..."
                          value={specialRequests}
                          onChange={e => setSpecialRequests(e.target.value)}
                      />
                  </div>

                  <div className="border-t border-gray-100 py-4 my-2">
                    <div className="flex items-center gap-3 p-3 bg-blue-50 text-blue-800 rounded-xl text-sm font-medium">
                       <CreditCard size={20} />
                       Pay securely via UPI / Card
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setStep(1)} className="flex-1">Back</Button>
                    <Button 
                      className="flex-[2]" 
                      onClick={handleBook} 
                      isLoading={isProcessing}
                      disabled={!guestName || !guestPhone}
                    >
                      {property.autoAccept ? `Pay ₹${calculateTotal()}` : `Request to Book`}
                    </Button>
                  </div>
                </div>
              )}

              {bookingError && (
                <div className="mt-4 p-3 bg-red-50 text-red-600 rounded-xl text-center text-sm font-bold">
                  {bookingError}
                </div>
              )}
              
              <div className="mt-6 flex items-center justify-center gap-2 text-gray-400 text-xs">
                <ShieldCheck size={14} />
                <span>Secure Booking Guarantee</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GuestPropertyDetails;
