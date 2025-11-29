
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Home, Calendar, IndianRupee, AlertCircle, Crown, Briefcase, ChevronRight, Lock, Check, X, Clock } from 'lucide-react';
import { MockStore } from '../services/mockStore';
import { Property, Booking, Subscription, SubscriptionTier, BookingStatus } from '../types';
import { Card, Button } from '../components/Components';

interface Props {
  lang: 'en' | 'hi';
}

const OwnerDashboard: React.FC<Props> = ({ lang }) => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [p, b, sub] = await Promise.all([
      MockStore.getProperties(),
      MockStore.getBookings(),
      MockStore.getSubscription()
    ]);
    setProperties(p);
    setBookings(b);
    setSubscription(sub);
    setLoading(false);
  };

  const handleBookingAction = async (id: string, action: 'CONFIRM' | 'REJECT') => {
      await MockStore.updateBookingStatus(id, action === 'CONFIRM' ? BookingStatus.CONFIRMED : BookingStatus.REJECTED);
      loadData(); // Reload to refresh list
  };

  if (loading) return <div className="p-10 text-center text-gray-500">Loading Dashboard...</div>;

  const hasActivePlan = subscription?.active && subscription.tier !== SubscriptionTier.NONE;
  const isBasic = subscription?.tier === SubscriptionTier.BASIC;
  const propertyCount = properties.length;
  // Basic plan limit is 2 properties
  const isLimitReached = isBasic && propertyCount >= 2;

  const pendingBookings = bookings.filter(b => b.status === BookingStatus.PENDING);
  const upcomingBookings = bookings.filter(b => b.status === BookingStatus.CONFIRMED);

  return (
    <div className="space-y-8 pb-24">
      {/* Subscription Banner */}
      {!hasActivePlan ? (
        <div className="bg-red-50 border-2 border-red-100 p-6 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
                <div className="bg-red-100 p-3 rounded-full text-red-600">
                    <AlertCircle size={32} />
                </div>
                <div>
                    <h2 className="text-xl font-black text-gray-800">Membership Inactive</h2>
                    <p className="text-gray-600">You need an active plan to list properties and accept bookings.</p>
                </div>
            </div>
            <Button onClick={() => navigate('/owner/plans')} variant="danger">
                Activate Now
            </Button>
        </div>
      ) : (
          <div className="bg-gradient-to-r from-orange-500 to-amber-500 text-white p-6 rounded-2xl flex flex-col md:flex-row justify-between items-center shadow-lg shadow-orange-200 gap-4">
              <div className="flex items-center gap-3">
                  <div className="bg-white/20 p-2 rounded-xl">
                    <Crown size={32} className="text-yellow-100" />
                  </div>
                  <div>
                      <h2 className="text-xl font-black uppercase tracking-wide">{subscription.tier} MEMBER</h2>
                      <p className="text-orange-100 text-sm font-medium">
                        {isBasic 
                          ? `Limit: ${propertyCount}/2 Properties Listed` 
                          : 'Unlimited Listings • Priority Support'}
                      </p>
                  </div>
              </div>
              {isBasic && (
                <Button variant="secondary" className="bg-white text-orange-600 border-none hover:bg-orange-50 whitespace-nowrap" onClick={() => navigate('/owner/plans')}>
                    Upgrade to Premium
                </Button>
              )}
          </div>
      )}

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-800">Owner Dashboard</h1>
          <p className="text-gray-500">Manage your farmhouses and homes</p>
        </div>
        
        {hasActivePlan && (
          isLimitReached ? (
             <Button 
                className="bg-gray-200 text-gray-500 cursor-not-allowed shadow-none" 
                onClick={() => navigate('/owner/plans')}
                title="Upgrade to add more properties"
             >
               <Lock size={18} /> Limit Reached (2/2)
             </Button>
          ) : (
            <Link to="/owner/add">
              <Button className="shadow-orange-200" variant="secondary">
                <Plus size={20} /> Add Property
              </Button>
            </Link>
          )
        )}
        {!hasActivePlan && (
           <Button onClick={() => navigate('/owner/plans')} variant="secondary">
             View Plans
           </Button>
        )}
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-100 p-5 rounded-2xl shadow-sm">
          <p className="text-gray-400 text-sm font-bold uppercase">Total Listings</p>
          <p className="text-4xl font-black mt-1 text-gray-800">{properties.length}</p>
        </div>
        <div className="bg-white border border-gray-100 p-5 rounded-2xl shadow-sm">
          <p className="text-gray-400 text-sm font-bold uppercase">Total Bookings</p>
          <p className="text-4xl font-black mt-1 text-emerald-600">{bookings.length}</p>
        </div>
         <div className="bg-white border border-gray-100 p-5 rounded-2xl shadow-sm">
          <p className="text-gray-400 text-sm font-bold uppercase">Search Views</p>
          <p className="text-4xl font-black mt-1 text-blue-600">
            {isBasic ? '1.2k' : '15.4k'} 
            {subscription?.tier === SubscriptionTier.PREMIUM && <span className="text-xs text-green-500 ml-2 align-top">▲ Boosted</span>}
          </p>
        </div>
         <div className="bg-white border border-gray-100 p-5 rounded-2xl shadow-sm">
          <p className="text-gray-400 text-sm font-bold uppercase">Revenue</p>
          <p className="text-4xl font-black mt-1 text-gray-800">₹{bookings.reduce((acc, b) => acc + b.totalPrice, 0)}</p>
        </div>
      </div>

      {/* Staff / Jobs Link */}
      {hasActivePlan && (
          <div onClick={() => navigate('/owner/jobs')} className="bg-blue-50 cursor-pointer hover:bg-blue-100 transition-colors border border-blue-100 p-4 rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-4">
                  <div className="bg-blue-200 p-2 rounded-lg text-blue-800">
                      <Briefcase size={24} />
                  </div>
                  <div>
                      <h3 className="font-bold text-gray-800">Staff Requirements</h3>
                      <p className="text-sm text-gray-500">Hire Cooks, Caretakers, Security for your property</p>
                  </div>
              </div>
              <ChevronRight className="text-blue-400" />
          </div>
      )}

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Properties List */}
        <div>
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Home size={20} className="text-gray-400" /> Your Properties
          </h2>
          <div className="space-y-4">
            {properties.map(p => (
              <Card key={p.id} className="flex p-4 gap-4 items-center group hover:border-emerald-200 transition-colors">
                <img src={p.images[0]} alt="" className="w-20 h-20 rounded-lg object-cover bg-gray-200" />
                <div className="flex-1">
                  <h3 className="font-bold text-gray-800 group-hover:text-emerald-700 transition-colors">{p.title}</h3>
                  <p className="text-sm text-gray-500">{p.location} • <span className="text-xs uppercase font-bold bg-gray-100 px-1 rounded">{p.setting}</span></p>
                  <p className="text-xs text-gray-400 mt-1 flex items-center gap-2">
                      <span>{p.verified ? 'Verified' : 'Pending Verification'}</span>
                      <span className="text-gray-300">|</span>
                      <span>{p.autoAccept ? 'Instant Book' : 'Manual Approval'}</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-emerald-600">₹{p.pricePerNight}</p>
                  <Link to={`/owner/edit/${p.id}`} className="text-xs text-blue-500 font-bold hover:underline">Edit</Link>
                </div>
              </Card>
            ))}
            {properties.length === 0 && <div className="text-gray-400 italic">No properties yet. Add one!</div>}
          </div>
        </div>

        {/* Bookings Section */}
        <div>
           {/* Pending Requests */}
           {pendingBookings.length > 0 && (
              <div className="mb-6 animate-in fade-in slide-in-from-right duration-500">
                  <h2 className="text-xl font-bold text-orange-600 mb-4 flex items-center gap-2">
                    <Clock size={20} /> Pending Requests ({pendingBookings.length})
                  </h2>
                  <div className="space-y-4">
                      {pendingBookings.map(b => (
                          <Card key={b.id} className="p-4 border-l-4 border-l-orange-500 shadow-md">
                              <div className="flex justify-between items-start mb-2">
                                <div>
                                    <h3 className="font-bold text-gray-800">{b.guestName}</h3>
                                    <p className="text-xs text-gray-500">Phone: {b.guestPhone}</p>
                                </div>
                                <div className="text-right">
                                    <div className="font-bold text-gray-800">₹{b.totalPrice}</div>
                                    <div className="text-xs text-gray-400">{b.checkInDate} to {b.checkOutDate}</div>
                                </div>
                              </div>
                              {b.specialRequests && (
                                  <div className="bg-orange-50 p-2 rounded text-xs text-orange-800 mb-3 italic">
                                      "{b.specialRequests}"
                                  </div>
                              )}
                              <div className="flex gap-2 mt-2">
                                  <button 
                                    onClick={() => handleBookingAction(b.id, 'CONFIRM')}
                                    className="flex-1 bg-green-600 text-white py-2 rounded-lg font-bold text-sm hover:bg-green-700 flex items-center justify-center gap-1"
                                  >
                                      <Check size={16} /> Accept
                                  </button>
                                  <button 
                                    onClick={() => handleBookingAction(b.id, 'REJECT')}
                                    className="flex-1 bg-red-100 text-red-600 py-2 rounded-lg font-bold text-sm hover:bg-red-200 flex items-center justify-center gap-1"
                                  >
                                      <X size={16} /> Reject
                                  </button>
                              </div>
                          </Card>
                      ))}
                  </div>
              </div>
           )}

          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Calendar size={20} className="text-gray-400" /> Recent Bookings
          </h2>
          <div className={`space-y-4 ${!hasActivePlan ? 'opacity-50 pointer-events-none filter blur-sm select-none' : ''}`}>
            {upcomingBookings.slice().reverse().map(b => (
              <Card key={b.id} className="p-4 border-l-4 border-l-green-500">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-bold text-gray-800">{b.guestName}</h3>
                    <p className="text-xs text-gray-500">Phone: {b.guestPhone}</p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-bold uppercase bg-green-100 text-green-700`}>
                    {b.status}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm pt-2 border-t border-gray-100 mt-2">
                  <div className="flex items-center gap-1 text-gray-600">
                     <Calendar size={14} /> {b.checkInDate}
                  </div>
                  <div className="font-bold text-gray-800 flex items-center gap-1">
                    <IndianRupee size={14} /> {b.totalPrice}
                  </div>
                </div>
              </Card>
            ))}
            {upcomingBookings.length === 0 && <div className="text-gray-400 italic">No confirmed bookings yet.</div>}
          </div>
          {!hasActivePlan && (
              <div className="text-center mt-[-100px] relative z-10">
                  <div className="bg-white inline-block px-6 py-2 rounded-full shadow-lg font-bold text-red-500">
                      Activate Plan to view details
                  </div>
              </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OwnerDashboard;