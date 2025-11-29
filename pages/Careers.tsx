import React, { useEffect, useState } from 'react';
import { Briefcase, User, MapPin, DollarSign, Search } from 'lucide-react';
import { Button, Card, Badge } from '../components/Components';
import { MockStore } from '../services/mockStore';
import { JobPosting } from '../types';

const Careers: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'CORPORATE' | 'PROPERTY'>('CORPORATE');
  const [jobs, setJobs] = useState<JobPosting[]>([]);

  useEffect(() => {
    MockStore.getJobs().then(setJobs);
  }, []);

  return (
    <div className="pb-20">
      <div className="bg-emerald-800 text-white py-16 px-6 rounded-3xl mb-8 text-center shadow-xl">
        <h1 className="text-4xl font-black mb-4">Build Your Career with UtsavStay</h1>
        <p className="text-emerald-100 text-lg max-w-2xl mx-auto">
          Whether you want to join our corporate team or find opportunities at our beautiful properties, we have a place for you.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex justify-center mb-8">
        <div className="bg-gray-100 p-1 rounded-xl flex gap-1">
          <button 
            onClick={() => setActiveTab('CORPORATE')}
            className={`px-6 py-2 rounded-lg font-bold transition-all ${activeTab === 'CORPORATE' ? 'bg-white shadow text-emerald-800' : 'text-gray-500'}`}
          >
            Join UtsavStay Team
          </button>
          <button 
             onClick={() => setActiveTab('PROPERTY')}
             className={`px-6 py-2 rounded-lg font-bold transition-all ${activeTab === 'PROPERTY' ? 'bg-white shadow text-emerald-800' : 'text-gray-500'}`}
          >
            Find Local Property Work
          </button>
        </div>
      </div>

      {/* Corporate Content */}
      {activeTab === 'CORPORATE' && (
        <div className="grid md:grid-cols-2 gap-6 animate-in slide-in-from-bottom duration-500">
           <Card className="p-6 border-l-4 border-l-emerald-500 hover:shadow-lg transition-shadow">
               <div className="flex justify-between items-start mb-4">
                   <div>
                       <h3 className="text-xl font-black text-gray-800">Sales Representative</h3>
                       <p className="text-gray-500">Remote / Field</p>
                   </div>
                   <Badge color="blue">Full Time</Badge>
               </div>
               <p className="text-gray-600 mb-4">
                   Expand our network by onboarding new farmhouses and homes. High commission structure.
               </p>
               <div className="flex gap-4 text-sm font-medium text-gray-500 mb-6">
                   <span className="flex items-center gap-1"><DollarSign size={14}/> ₹25k - ₹50k + Comm</span>
               </div>
               <Button className="w-full">Apply Now</Button>
           </Card>

           <Card className="p-6 border-l-4 border-l-orange-500 hover:shadow-lg transition-shadow">
               <div className="flex justify-between items-start mb-4">
                   <div>
                       <h3 className="text-xl font-black text-gray-800">Regional Broker</h3>
                       <p className="text-gray-500">Multiple Locations</p>
                   </div>
                   <Badge color="orange">Contract</Badge>
               </div>
               <p className="text-gray-600 mb-4">
                   Connect buyers and renters in rural areas. Use your local network to grow UtsavStay.
               </p>
               <div className="flex gap-4 text-sm font-medium text-gray-500 mb-6">
                   <span className="flex items-center gap-1"><DollarSign size={14}/> Commission Based</span>
               </div>
               <Button className="w-full">Become a Broker</Button>
           </Card>
        </div>
      )}

      {/* Property Jobs Content */}
      {activeTab === 'PROPERTY' && (
        <div className="space-y-6 animate-in slide-in-from-bottom duration-500">
           <div className="flex justify-between items-center">
               <h2 className="text-xl font-bold text-gray-700">Open Positions at Farmhouses & Homes</h2>
           </div>
           
           <div className="grid md:grid-cols-2 gap-4">
               {jobs.map(job => (
                   <Card key={job.id} className="p-6 hover:shadow-md transition-shadow">
                       <div className="flex justify-between items-start mb-2">
                           <h3 className="text-lg font-black text-gray-800 capitalize">{job.role.toLowerCase().replace('_', ' ')}</h3>
                           <span className="text-xs font-bold text-gray-400">{new Date(job.createdAt).toLocaleDateString()}</span>
                       </div>
                       <p className="text-sm text-gray-500 mb-3 flex items-center gap-1">
                           <MapPin size={14} /> {job.location}
                       </p>
                       <p className="text-gray-700 mb-4 line-clamp-2">{job.description}</p>
                       <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                           <span className="font-bold text-emerald-600">{job.salaryRange}</span>
                           <Button size="sm" variant="outline">Contact Owner</Button>
                       </div>
                   </Card>
               ))}
               {jobs.length === 0 && (
                   <div className="col-span-full text-center py-10 text-gray-400">
                       No local jobs posted yet. Check back later!
                   </div>
               )}
           </div>
        </div>
      )}
    </div>
  );
};

export default Careers;