import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { motion, AnimatePresence } from 'framer-motion';
import { AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Users, CheckCircle, AlertTriangle, FileText, XCircle, BarChart2, X, TrendingUp, TrendingDown } from 'lucide-react';
import api from '../api';

const chartData = [
  { name: 'Jan', candidates: 400 },
  { name: 'Feb', candidates: 300 },
  { name: 'Mar', candidates: 200 },
  { name: 'Apr', candidates: 278 },
  { name: 'May', candidates: 189 },
  { name: 'Jun', candidates: 239 },
  { name: 'Jul', candidates: 349 },
];

const StatCard = ({ title, value, icon: Icon, trend, colorClass }) => (
  <div className="glass-card p-6 flex items-start justify-between">
    <div>
      <p className="text-gray-500 text-sm font-medium mb-1">{title}</p>
      <h3 className="text-3xl font-bold text-gray-800">{value}</h3>
      <p className={`text-sm mt-2 ${trend.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>
        {trend} from last month
      </p>
    </div>
    <div className={`p-3 rounded-lg ${colorClass}`}>
      <Icon size={24} />
    </div>
  </div>
);

// SHAP Report Modal
const ReportModal = ({ profile, onClose }) => {
  if (!profile) return null;
  const features = profile.shapExplanation?.top_features || [];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 20 }}
          className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-8 relative"
          onClick={e => e.stopPropagation()}
        >
          <button onClick={onClose} className="absolute top-5 right-5 text-gray-400 hover:text-gray-700 transition">
            <X size={22} />
          </button>

          <h3 className="text-2xl font-bold text-gray-800 mb-1">AI Analysis Report</h3>
          <p className="text-sm text-blue-600 font-semibold mb-6">{profile.roleApplied}</p>

          {/* Score circle */}
          <div className="flex items-center gap-6 mb-8">
            <div className={`w-24 h-24 rounded-full flex flex-col items-center justify-center border-4 ${
              profile.aiScore >= 70 ? 'border-green-400 bg-green-50' :
              profile.aiScore >= 40 ? 'border-amber-400 bg-amber-50' :
              'border-red-400 bg-red-50'
            }`}>
              <span className={`text-3xl font-black ${
                profile.aiScore >= 70 ? 'text-green-600' :
                profile.aiScore >= 40 ? 'text-amber-600' : 'text-red-600'
              }`}>{profile.aiScore}</span>
              <span className="text-xs text-gray-500 font-medium">/100</span>
            </div>
            <div>
              <p className="text-base font-bold text-gray-800">
                {profile.aiScore >= 70 ? '🎉 Strong Match!' : profile.aiScore >= 40 ? '⚠️ Moderate Match' : '❌ Weak Match'}
              </p>
              <p className="text-sm text-gray-500 mt-1 max-w-xs">
                This score reflects how well your skills and experience matched the job requirements for <strong>{profile.roleApplied}</strong>.
              </p>
            </div>
          </div>

          {/* Skills */}
          <div className="mb-6">
            <p className="text-xs font-bold uppercase text-gray-500 mb-3 tracking-wider">Your Extracted Skills</p>
            <div className="flex flex-wrap gap-2">
              {(profile.skills || []).map(s => (
                <span key={s} className="px-3 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-xs font-medium">
                  {s}
                </span>
              ))}
            </div>
          </div>

          {/* SHAP Feature Impact */}
          {features.length > 0 && (
            <div>
              <p className="text-xs font-bold uppercase text-gray-500 mb-3 tracking-wider">AI Feature Impact (SHAP Explainability)</p>
              <div className="space-y-3">
                {features.map((feat, i) => {
                  const isPositive = feat.impact.startsWith('+');
                  const value = parseFloat(feat.impact);
                  return (
                    <div key={i} className="flex items-center gap-4">
                      <div className={`flex items-center gap-1 w-5 ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
                        {isPositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                      </div>
                      <p className="text-sm font-medium text-gray-700 w-40">{feat.feature}</p>
                      <div className="flex-1 bg-gray-100 rounded-full h-2.5 overflow-hidden">
                        <div
                          className={`h-2.5 rounded-full ${isPositive ? 'bg-green-400' : 'bg-red-400'}`}
                          style={{ width: `${Math.min(Math.abs(value), 30) * 3}%` }}
                        />
                      </div>
                      <span className={`text-xs font-bold w-14 text-right ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                        {feat.impact}
                      </span>
                    </div>
                  );
                })}
              </div>
              <p className="text-xs text-gray-400 mt-4">
                Positive values indicate factors that boosted your ranking. Negative values are areas to improve.
              </p>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

const Dashboard = () => {
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : { role: 'recruiter', name: 'Admin User' };

  const [candidateProfiles, setCandidateProfiles] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => {
    if (user.role === 'candidate' && user.email) {
      api.get(`/candidates/me/${user.email}`).then(res => {
        setCandidateProfiles(Array.isArray(res.data) ? res.data : [res.data].filter(Boolean));
      }).catch(err => console.error(err));
    }
  }, [user.role, user.email]);

  if (user.role === 'candidate') {
    return (
      <Layout>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6 max-w-5xl mx-auto"
        >
          <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-1">Welcome, {user.name}!</h2>
            <p className="text-gray-500">Here are all your job applications and AI analysis reports.</p>
          </div>

          {candidateProfiles.length === 0 ? (
            <div className="glass-card p-16 text-center">
              <FileText size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500 font-medium mb-2">No applications yet</p>
              <p className="text-gray-400 text-sm">Go to <strong>Available Jobs</strong> and apply with your resume to get started.</p>
            </div>
          ) : (
            <div className="grid gap-5">
              {candidateProfiles.map((profile) => {
                const isShortlisted = profile.status === 'Shortlisted';
                const isRejected = profile.status === 'Rejected';

                return (
                  <motion.div
                    key={profile._id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`glass-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-5 border-l-4 ${
                      isShortlisted ? 'border-green-500' :
                      isRejected ? 'border-red-400' : 'border-blue-400'
                    }`}
                  >
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-800">{profile.roleApplied}</h3>
                      <p className="text-sm text-gray-500 mt-1">
                        Applied on {new Date(profile.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>

                      <div className="flex flex-wrap gap-2 mt-3">
                        {/* Status badge */}
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                          isShortlisted ? 'bg-green-50 text-green-700 border-green-200' :
                          isRejected ? 'bg-red-50 text-red-700 border-red-200' :
                          'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                          {isShortlisted ? '✓ Shortlisted' : isRejected ? '✗ Rejected' : '⏳ Under Review'}
                        </span>

                        {/* AI Score badge */}
                        {profile.aiScore != null && (
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                            profile.aiScore >= 70 ? 'bg-green-50 text-green-700 border-green-200' :
                            profile.aiScore >= 40 ? 'bg-amber-50 text-amber-700 border-amber-200' :
                            'bg-red-50 text-red-700 border-red-200'
                          }`}>
                            AI Match: {profile.aiScore}/100
                          </span>
                        )}
                      </div>

                      {/* Skills extracted */}
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {(profile.skills || []).slice(0, 4).map(s => (
                          <span key={s} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded border border-gray-200">{s}</span>
                        ))}
                      </div>
                    </div>

                    {/* Score ring & View Report button */}
                    <div className="flex items-center gap-6 shrink-0">
                      <div className={`w-16 h-16 rounded-full border-4 flex flex-col items-center justify-center ${
                        profile.aiScore >= 70 ? 'border-green-400 bg-green-50' :
                        profile.aiScore >= 40 ? 'border-amber-400 bg-amber-50' :
                        'border-red-400 bg-red-50'
                      }`}>
                        <span className={`text-xl font-black ${
                          profile.aiScore >= 70 ? 'text-green-600' :
                          profile.aiScore >= 40 ? 'text-amber-600' : 'text-red-600'
                        }`}>{profile.aiScore}</span>
                      </div>

                      <button
                        onClick={() => setSelectedReport(profile)}
                        className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition shadow-sm"
                      >
                        <BarChart2 size={16} />
                        View Report
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* Report Modal */}
        {selectedReport && (
          <ReportModal profile={selectedReport} onClose={() => setSelectedReport(null)} />
        )}
      </Layout>
    );
  }

  // ── Recruiter / Admin Dashboard ──────────────────────────────────────────
  return (
    <Layout>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard title="Total Candidates" value="1,284" icon={Users} trend="+12.5%" colorClass="bg-blue-50 text-blue-600" />
          <StatCard title="Resumes Parsed" value="1,240" icon={FileText} trend="+10.2%" colorClass="bg-purple-50 text-purple-600" />
          <StatCard title="Shortlisted" value="342" icon={CheckCircle} trend="+5.4%" colorClass="bg-green-50 text-green-600" />
          <StatCard title="Bias Alerts" value="12" icon={AlertTriangle} trend="-2.1%" colorClass="bg-amber-50 text-amber-600" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 glass-card p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-6">Recruitment Trends</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorCandidates" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b7280' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280' }} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Area type="monotone" dataKey="candidates" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorCandidates)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-6">Recent Activities</h3>
            <div className="space-y-6">
              {[
                { name: 'Sarah Connor', action: 'Resume parsed & ranked', time: '2 mins ago', score: 92 },
                { name: 'John Smith', action: 'Shortlisted for UI/UX role', time: '1 hr ago', score: 88 },
                { name: 'Michael Chang', action: 'Flagged for regional bias', time: '3 hrs ago', score: null },
                { name: 'Emily Davis', action: 'Resume uploaded', time: '5 hrs ago', score: null }
              ].map((activity, i) => (
                <div key={i} className="flex gap-4">
                  <div className="w-2 h-2 mt-2 rounded-full bg-blue-500 shrink-0"></div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{activity.name}</p>
                    <p className="text-xs text-gray-500 mt-1">{activity.action}</p>
                    <p className="text-xs text-gray-400 mt-1">{activity.time}</p>
                  </div>
                  {activity.score && (
                    <div className="ml-auto flex items-center justify-center w-10 h-10 rounded-full bg-green-50 text-green-600 font-bold text-xs border border-green-100">
                      {activity.score}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </Layout>
  );
};

export default Dashboard;
