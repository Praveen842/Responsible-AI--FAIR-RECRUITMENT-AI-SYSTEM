import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { motion } from 'framer-motion';
import { Briefcase, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

const AvailableJobs = () => {
  const [jobs, setJobs] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await api.get('/jobs');
        setJobs(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchJobs();
  }, []);

  return (
    <Layout>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-800">Available Jobs</h2>
        <p className="text-gray-500">Apply to open roles and get instantly ranked by our AI.</p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
          {jobs.map(job => (
            <div key={job._id} className="glass-card p-6 flex flex-col hover:shadow-lg transition">
              <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                <Briefcase size={24} />
              </div>
              <h3 className="text-lg font-bold text-gray-800">{job.title}</h3>
              <p className="text-sm text-gray-500 mt-2 flex-grow">{job.description}</p>
              
              <div className="mt-4 mb-6">
                <p className="text-xs font-bold text-gray-600 uppercase mb-2">Key Skills Evaluated:</p>
                <div className="flex flex-wrap gap-2">
                  {job.requiredSkills.map(s => (
                    <span key={s} className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs font-medium border border-gray-200">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              
              <button 
                onClick={() => navigate(`/upload?jobId=${job._id}`)}
                className="w-full mt-auto flex items-center justify-center gap-2 py-2.5 bg-blue-50 hover:bg-blue-600 text-blue-600 hover:text-white rounded-lg font-medium transition"
              >
                Apply with Resume <ArrowRight size={16} />
              </button>
            </div>
          ))}

          {jobs.length === 0 && (
            <div className="col-span-full text-center py-12 text-gray-500 glass-card">
              No jobs are currently available. Check back later!
            </div>
          )}
        </div>
      </motion.div>
    </Layout>
  );
};

export default AvailableJobs;
