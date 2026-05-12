import React from 'react';
import Layout from '../components/Layout';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

const demographicData = [
  { name: 'Group A', selected: 45, rejected: 55 },
  { name: 'Group B', selected: 42, rejected: 58 },
  { name: 'Group C', selected: 48, rejected: 52 },
  { name: 'Group D', selected: 41, rejected: 59 },
];

const fairnessMetrics = [
  { subject: 'Demographic Parity', A: 95, fullMark: 100 },
  { subject: 'Equal Opportunity', A: 92, fullMark: 100 },
  { subject: 'Predictive Parity', A: 88, fullMark: 100 },
  { subject: 'Disparate Impact', A: 96, fullMark: 100 },
  { subject: 'Treatment Equality', A: 90, fullMark: 100 },
];

const FairnessReport = () => {
  return (
    <Layout>
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Responsible AI & Fairness Report</h2>
          <p className="text-gray-500 text-sm mt-1">Audit metrics powered by Fairlearn</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card p-6 flex flex-col justify-center items-center text-center">
            <div className="w-24 h-24 rounded-full border-4 border-green-400 flex items-center justify-center mb-4 relative">
              <span className="text-2xl font-bold text-gray-800">92%</span>
            </div>
            <h3 className="font-bold text-gray-800">Overall Fairness Score</h3>
            <p className="text-xs text-gray-500 mt-2">The system shows high demographic parity across all measured groups.</p>
          </div>
          
          <div className="md:col-span-2 glass-card p-6">
            <h3 className="text-sm font-bold text-gray-800 mb-4">Selection Rate by Demographic Group</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={demographicData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="selected" stackId="a" fill="#3b82f6" radius={[0, 0, 4, 4]} />
                  <Bar dataKey="rejected" stackId="a" fill="#e5e7eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass-card p-6">
            <h3 className="text-sm font-bold text-gray-800 mb-4">Fairness Metrics Audit</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={fairnessMetrics}>
                  <PolarGrid stroke="#e5e7eb" />
                  <PolarAngleAxis dataKey="subject" tick={{fill: '#4b5563', fontSize: 12}} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{fill: '#9ca3af'}} />
                  <Radar name="System Score" dataKey="A" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.5} />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div className="glass-card p-6 flex flex-col">
            <h3 className="text-sm font-bold text-gray-800 mb-4">Explainable AI (SHAP Summary)</h3>
            <div className="flex-1 space-y-4">
              <p className="text-xs text-gray-500 mb-4">Top features influencing the AI candidate ranking model:</p>
              
              {[
                { name: 'Technical Skills Match', importance: 95 },
                { name: 'Years of Experience', importance: 82 },
                { name: 'Education Level', importance: 60 },
                { name: 'Project Portfolio', importance: 55 },
                { name: 'Location (Flagged)', importance: 15, flagged: true },
              ].map((feature, i) => (
                <div key={i}>
                  <div className="flex justify-between text-xs font-medium mb-1">
                    <span className="flex items-center gap-1">
                      {feature.name}
                      {feature.flagged && <span className="text-[10px] text-amber-500 bg-amber-50 px-1 rounded border border-amber-200">Bias Risk</span>}
                    </span>
                    <span className="text-gray-500">{feature.importance}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div className={`${feature.flagged ? 'bg-amber-400' : 'bg-blue-500'} h-2 rounded-full`} style={{ width: `${feature.importance}%` }}></div>
                  </div>
                </div>
              ))}
              
              <div className="mt-auto pt-4 text-xs text-gray-500 border-t border-gray-100">
                Our models are continuously audited to ensure features like Location, Gender, and Age have minimal to zero impact on the final ranking.
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </Layout>
  );
};

export default FairnessReport;
