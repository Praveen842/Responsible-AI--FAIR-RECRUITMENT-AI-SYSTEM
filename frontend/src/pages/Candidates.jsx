import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { motion } from 'framer-motion';
import { Search, Filter, Star, ShieldAlert, ChevronDown } from 'lucide-react';
import api from '../api';

const Candidates = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [candidates, setCandidates] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/candidates/${id}/status`, { status });
      setCandidates(candidates.map(c => c._id === id ? { ...c, status } : c));
    } catch (err) {
      console.error('Error updating status:', err);
      alert('Failed to update status. Please ensure the backend is running.');
    }
  };

  useEffect(() => {
    // Fetch all available jobs for filter dropdown
    api.get('/jobs').then(res => setJobs(res.data)).catch(console.error);
  }, []);

  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        const url = selectedJobId ? `/candidates?jobId=${selectedJobId}` : '/candidates';
        const response = await api.get(url);
        setCandidates(response.data);
      } catch (error) {
        console.error('Error fetching candidates:', error);
      }
    };
    fetchCandidates();
  }, [selectedJobId]);

  const filtered = candidates.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Layout>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <h2 className="text-2xl font-bold text-gray-800">Candidates</h2>

          <div className="flex w-full md:w-auto gap-3 flex-wrap">
            {/* Job Role Filter */}
            <div className="relative">
              <ChevronDown className="absolute right-3 top-2.5 text-gray-400 pointer-events-none" size={16} />
              <select
                className="appearance-none pl-4 pr-10 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 shadow-sm focus:ring-2 focus:ring-blue-500 outline-none"
                value={selectedJobId}
                onChange={e => setSelectedJobId(e.target.value)}
              >
                <option value="">All Job Roles</option>
                {jobs.map(j => (
                  <option key={j._id} value={j._id}>{j.title}</option>
                ))}
              </select>
            </div>

            {/* Search */}
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search candidates..."
                className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none shadow-sm text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Filter Info Banner */}
        {selectedJobId && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm text-blue-700 flex justify-between items-center">
            <span>
              Showing candidates for: <strong>{jobs.find(j => j._id === selectedJobId)?.title}</strong>
            </span>
            <button onClick={() => setSelectedJobId('')} className="text-blue-500 hover:underline text-xs">
              Clear Filter
            </button>
          </div>
        )}

        <div className="glass-card overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Candidate</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Job Role</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">AI Match Score</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Skills</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-500">
                    {selectedJobId ? 'No candidates have applied to this job yet.' : 'No candidates found.'}
                  </td>
                </tr>
              ) : (
                filtered.map((candidate) => (
                  <tr key={candidate._id} className="hover:bg-blue-50/30 transition">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center text-blue-700 font-bold text-sm">
                          {candidate.name ? candidate.name.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                            {candidate.name}
                            {candidate.biasFlag && (
                              <span title="Potential demographic bias detected in ranking." className="text-amber-500">
                                <ShieldAlert size={14} />
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-gray-500">{candidate.experienceYears} yrs exp</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {candidate.jobId?.title || candidate.roleApplied}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Star size={16} className={(candidate.aiScore) > 80 ? 'text-yellow-400 fill-current' : 'text-gray-300'} />
                        <span className="text-sm font-bold text-gray-800">{candidate.aiScore}/100</span>
                        {/* Score bar */}
                        <div className="w-20 h-1.5 bg-gray-200 rounded-full ml-1">
                          <div
                            className={`h-1.5 rounded-full ${candidate.aiScore >= 70 ? 'bg-green-500' : candidate.aiScore >= 40 ? 'bg-amber-400' : 'bg-red-400'}`}
                            style={{ width: `${candidate.aiScore}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                        candidate.status === 'Shortlisted' ? 'bg-green-50 text-green-700 border-green-200' :
                        candidate.status === 'Rejected' ? 'bg-red-50 text-red-700 border-red-200' :
                        'bg-gray-50 text-gray-700 border-gray-200'
                      }`}>
                        {candidate.status || 'Under Review'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {(candidate.skills || []).slice(0, 3).map(skill => (
                          <span key={skill} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs font-medium border border-gray-200">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex gap-2">
                        <button
                          onClick={() => updateStatus(candidate._id, 'Shortlisted')}
                          disabled={candidate.status === 'Shortlisted'}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                            candidate.status === 'Shortlisted'
                              ? 'bg-green-100 text-green-400 cursor-not-allowed'
                              : 'bg-green-500 hover:bg-green-600 text-white shadow-sm'
                          }`}
                        >
                          ✓ Approve
                        </button>
                        <button
                          onClick={() => updateStatus(candidate._id, 'Rejected')}
                          disabled={candidate.status === 'Rejected'}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                            candidate.status === 'Rejected'
                              ? 'bg-red-100 text-red-400 cursor-not-allowed'
                              : 'bg-red-500 hover:bg-red-600 text-white shadow-sm'
                          }`}
                        >
                          ✗ Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </Layout>
  );
};

export default Candidates;
