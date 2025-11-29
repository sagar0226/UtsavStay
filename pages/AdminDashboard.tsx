
import React, { useEffect, useState } from 'react';
import { BarChart3, Users, Home, TrendingUp, AlertOctagon, Check, X, Trash2, BadgeCheck } from 'lucide-react';
import { MockStore } from '../services/mockStore';
import { Property, Booking } from '../types';
import { Card, Button, Badge } from '../components/Components';

const AdminDashboard: React.FC = () => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [p, b] = await Promise.all([
      MockStore.getProperties(),
      MockStore.getBookings()
    ]);
    setProperties(p);
    setBookings(b);
    setLoading(false);
  };

  const handleVerify = async (id: string, status: boolean) => {
      await MockStore.verifyProperty(id, status);
      loadData();
  };

  const handleDelete = async (id: string) => {
      if(window.confirm("Are you sure you want to delete this property?")) {
          await MockStore.deleteProperty(id);
          loadData();
      }
  };

  if (loading) return <div className="p-10 text-center">Loading Admin Data...</div>;

  const totalRevenue = bookings.reduce((sum, b) => sum + b.totalPrice, 0);

  return (
    <div className="space-y-8 pb-20">
      <div className="bg-slate-800 text-white p-8 rounded-3xl shadow-xl">
        <h1 className="text-3xl font-black mb-2">Stakeholder Overview</h1>
        <p className="text-slate-300">Platform metrics and health check</p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex items-center gap-2 text-gray-400 mb-2 font-bold uppercase text-xs">
                <Users size={16} /> Total Users
            </div>
            <p className="text-3xl font-black text-slate-800">1,240</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex items-center gap-2 text-gray-400 mb-2 font-bold uppercase text-xs">
                <Home size={16} /> Active Listings
            </div>
            <p className="text-3xl font-black text-emerald-600">{properties.length}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex items-center gap-2 text-gray-400 mb-2 font-bold uppercase text-xs">
                <BarChart3 size={16} /> Total Bookings
            </div>
            <p className="text-3xl font-black text-blue-600">{bookings.length}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex items-center gap-2 text-gray-400 mb-2 font-bold uppercase text-xs">
                <TrendingUp size={16} /> Total Revenue
            </div>
            <p className="text-3xl font-black text-orange-500">₹{(totalRevenue / 1000).toFixed(1)}k</p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
          {/* Properties Management */}
          <div className="md:col-span-2">
            <Card className="p-6">
                <h2 className="text-xl font-bold mb-4">Property Management</h2>
                <div className="space-y-4">
                    {properties.map(p => (
                        <div key={p.id} className="flex flex-col md:flex-row justify-between md:items-center p-4 border rounded-xl border-gray-100 hover:shadow-md transition-all gap-4">
                            <div className="flex items-center gap-4">
                                <img src={p.images[0]} alt="" className="w-16 h-16 rounded-lg object-cover bg-gray-200" />
                                <div>
                                    <p className="font-bold text-gray-800 flex items-center gap-2">
                                        {p.title}
                                        {p.verified && <BadgeCheck size={16} className="text-blue-500"/>}
                                    </p>
                                    <p className="text-xs text-gray-500">{p.location} • {p.ownerId}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                {p.verified ? (
                                    <button 
                                        onClick={() => handleVerify(p.id, false)}
                                        className="text-xs font-bold text-orange-600 bg-orange-50 px-3 py-2 rounded-lg hover:bg-orange-100"
                                    >
                                        Unverify
                                    </button>
                                ) : (
                                    <button 
                                        onClick={() => handleVerify(p.id, true)}
                                        className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-2 rounded-lg hover:bg-blue-100"
                                    >
                                        Verify Listing
                                    </button>
                                )}
                                <button 
                                    onClick={() => handleDelete(p.id)}
                                    className="text-gray-400 hover:text-red-500 p-2"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </Card>
          </div>

           {/* System Health */}
           <div>
            <Card className="p-6">
                <h2 className="text-xl font-bold mb-4">System Alerts</h2>
                <div className="bg-green-50 text-green-800 p-4 rounded-xl flex items-center gap-3 mb-2">
                    <AlertOctagon size={20} />
                    <span className="font-bold">All Systems Operational</span>
                </div>
                <div className="bg-yellow-50 text-yellow-800 p-4 rounded-xl flex items-center gap-3">
                    <Users size={20} />
                    <span className="font-bold">25 New Stakeholder Applications</span>
                </div>
            </Card>
           </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
