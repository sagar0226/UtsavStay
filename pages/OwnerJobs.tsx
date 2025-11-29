import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, ArrowLeft, Plus } from 'lucide-react';
import { MockStore } from '../services/mockStore';
import { JobPosting } from '../types';
import { Button, Input, Card, Badge } from '../components/Components';

const OwnerJobs: React.FC = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [role, setRole] = useState('CARETAKER');
  const [desc, setDesc] = useState('');
  const [salary, setSalary] = useState('');
  const [location, setLocation] = useState('');
  const [isPosting, setIsPosting] = useState(false);

  useEffect(() => {
    // In a real app, filter by current owner ID
    MockStore.getJobs().then(setJobs);
  }, []);

  const handlePostJob = async () => {
      if(!desc || !salary || !location) return;
      setIsPosting(true);
      const newJob: JobPosting = {
          id: `j${Date.now()}`,
          ownerId: 'current_user',
          role: role as any,
          description: desc,
          salaryRange: salary,
          location: location,
          createdAt: Date.now(),
          active: true
      };
      await MockStore.saveJob(newJob);
      setJobs([...jobs, newJob]);
      setDesc('');
      setSalary('');
      setLocation('');
      setIsPosting(false);
  };

  return (
    <div className="pb-20 max-w-2xl mx-auto">
       <div className="flex items-center gap-4 mb-6">
        <button onClick={() => navigate('/owner')} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
          <ArrowLeft />
        </button>
        <h1 className="text-2xl font-black text-gray-800">Staff Requirements</h1>
      </div>

      <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100 mb-8">
          <h2 className="text-lg font-bold text-blue-900 mb-4 flex items-center gap-2">
              <Plus size={20} /> Post New Requirement
          </h2>
          <div className="space-y-4">
              <div>
                  <label className="text-gray-700 font-bold text-sm uppercase ml-1 block mb-2">Role Needed</label>
                  <select 
                    className="w-full p-3 rounded-xl border-2 border-blue-200 bg-white font-bold text-gray-700 focus:outline-none"
                    value={role}
                    onChange={e => setRole(e.target.value)}
                  >
                      <option value="CARETAKER">Caretaker</option>
                      <option value="COOK">Cook / Chef</option>
                      <option value="SECURITY">Security Guard</option>
                      <option value="MANAGER">Property Manager</option>
                      <option value="DRIVER">Driver</option>
                  </select>
              </div>
              <Input label="Location" value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g. Nashik Farm" />
              <Input label="Salary Range" value={salary} onChange={e => setSalary(e.target.value)} placeholder="e.g. 15k - 20k per month" />
              <div>
                  <label className="text-gray-700 font-bold text-sm uppercase ml-1 block mb-2">Job Description</label>
                  <textarea 
                      className="w-full p-3 rounded-xl border-2 border-gray-200 h-24 focus:outline-none focus:border-emerald-500"
                      value={desc}
                      onChange={e => setDesc(e.target.value)}
                      placeholder="Describe the responsibilities..."
                  />
              </div>
              <Button onClick={handlePostJob} isLoading={isPosting} className="w-full">
                  Post Requirement
              </Button>
          </div>
      </div>

      <h2 className="text-xl font-bold text-gray-800 mb-4">Your Active Postings</h2>
      <div className="space-y-4">
          {jobs.map(job => (
              <Card key={job.id} className="p-4 flex justify-between items-center">
                  <div>
                      <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-gray-800 capitalize">{job.role.toLowerCase()}</h3>
                          <Badge color="green">Active</Badge>
                      </div>
                      <p className="text-sm text-gray-500">{job.location} • {job.salaryRange}</p>
                  </div>
                  <Button variant="outline" size="sm">Edit</Button>
              </Card>
          ))}
          {jobs.length === 0 && <p className="text-gray-400 italic text-center">No active jobs.</p>}
      </div>
    </div>
  );
};

export default OwnerJobs;