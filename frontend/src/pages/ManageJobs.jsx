import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { motion } from 'framer-motion';
import { Plus, Briefcase, Trash2 } from 'lucide-react';
import api from '../api';

const ManageJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [showForm, setShowForm] = useState(false);
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skillsInput, setSkillsInput] = useState('');

  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await api.get(user?.role === 'admin' ? '/jobs' : `/jobs/recruiter/${user.id}`);
      setJobs(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    try {
      const requiredSkills = skillsInput.split(',').map(s => s.trim()).filter(s => s);
      await api.post('/jobs', {
        title,
        description,
        requiredSkills,
        recruiterId: user.id
      });
      setTitle('');
      setDescription('');
      setSkillsInput('');
      setShowForm(false);
      fetchJobs();
    } catch (err) {
      console.error(err);
      alert('Error creating job');
    }
  };

  return (
    <Layout>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-800">Manage Jobs</h2>
          <button 
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-sm"
          >
            <Plus size={18} />
            Create Job
          </button>
        </div>

        {showForm && (
          <div className="glass-card p-6 border-t-4 border-blue-500">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Post a New Job</h3>
            <form onSubmit={handleCreateJob} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Job Title</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  value={title} onChange={e => setTitle(e.target.value)} required 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea 
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  rows="3"
                  value={description} onChange={e => setDescription(e.target.value)} required 
                ></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Required Skills (comma separated)</label>
                <input 
                  type="text" 
                  placeholder="e.g. React, Node.js, Python"
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  value={skillsInput} onChange={e => setSkillsInput(e.target.value)} required 
                />
                <p className="text-xs text-gray-500 mt-1">The AI will strictly score candidates based on these specific skills.</p>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">Publish Job</button>
              </div>
            </form>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobs.map(job => (
            <div key={job._id} className="glass-card p-6 flex flex-col">
              <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                <Briefcase size={20} />
              </div>
              <h3 className="text-lg font-bold text-gray-800">{job.title}</h3>
              <p className="text-sm text-gray-500 mt-2 line-clamp-2">{job.description}</p>
              
              <div className="mt-4 flex flex-wrap gap-2">
                {job.requiredSkills.map(s => (
                  <span key={s} className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs font-medium border border-gray-200">
                    {s}
                  </span>
                ))}
              </div>
              
              <div className="mt-auto pt-6 flex justify-between items-center text-sm">
                <span className="text-gray-500">Active</span>
                <button className="text-red-500 hover:text-red-700 transition">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
          {jobs.length === 0 && !showForm && (
            <div className="col-span-full text-center py-12 text-gray-500">
              No jobs posted yet. Click "Create Job" to get started.
            </div>
          )}
        </div>
      </motion.div>
    </Layout>
  );
};

export default ManageJobs;
