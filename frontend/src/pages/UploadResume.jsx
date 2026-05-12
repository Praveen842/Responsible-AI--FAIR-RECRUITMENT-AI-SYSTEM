import React, { useState } from 'react';
import Layout from '../components/Layout';
import { motion } from 'framer-motion';
import { UploadCloud, File, CheckCircle, XCircle } from 'lucide-react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../api';

const UploadResume = () => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const jobId = searchParams.get('jobId');

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setProgress(30);

    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('name', user ? user.name : file.name.split('.')[0]);
    if (user && user.email) formData.append('email', user.email);
    if (user && user.id) formData.append('userId', user.id);
    if (jobId) formData.append('jobId', jobId);

    try {
      const response = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          // Scale it to 50% for actual upload, rest is for ML processing
          setProgress(percentCompleted / 2);
        }
      });
      
      setProgress(100);
      setTimeout(() => {
        setUploading(false);
        setFile(null);
        setProgress(0);
        navigate('/dashboard'); // Go to dashboard to see the app
      }, 1000);

    } catch (error) {
      console.error(error);
      alert('Error uploading resume');
      setUploading(false);
      setProgress(0);
    }
  };

  return (
    <Layout>
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto space-y-6"
      >
        <div className="glass-card p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            {jobId ? 'Submit Application' : 'Upload Resume'}
          </h2>
          <p className="text-gray-500 mb-8">
            {jobId 
              ? "Upload your resume to apply for this position (PDF, DOCX Max 5MB)." 
              : "Supported formats: PDF, DOCX (Max 5MB)"}
          </p>
          
          <div 
            className="border-2 border-dashed border-blue-300 rounded-2xl p-12 bg-blue-50/50 hover:bg-blue-50 transition cursor-pointer relative group"
            onClick={() => document.getElementById('file-upload').click()}
          >
            <input 
              type="file" 
              id="file-upload" 
              className="hidden" 
              accept=".pdf,.docx"
              onChange={handleFileChange}
            />
            
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4 group-hover:scale-110 transition">
                <UploadCloud size={32} className="text-blue-500" />
              </div>
              <p className="text-gray-700 font-medium">Click to browse or drag and drop</p>
            </div>
          </div>

          {file && !uploading && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 flex items-center justify-between p-4 bg-white border border-gray-100 rounded-xl shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                  <File size={20} />
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-gray-800">{file.name}</p>
                  <p className="text-xs text-gray-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              </div>
              <button 
                onClick={(e) => { e.stopPropagation(); setFile(null); }}
                className="p-1 hover:bg-red-50 rounded text-red-400 hover:text-red-600 transition"
              >
                <XCircle size={20} />
              </button>
            </motion.div>
          )}

          {uploading && (
            <div className="mt-6 space-y-2 text-left">
              <div className="flex justify-between text-sm font-medium">
                <span className="text-gray-700">Uploading & Parsing...</span>
                <span className="text-blue-600">{progress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div className="bg-blue-600 h-2.5 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
              </div>
            </div>
          )}

          <button 
            onClick={handleUpload}
            disabled={!file || uploading}
            className={`mt-8 w-full py-3 rounded-lg font-medium transition ${
              !file || uploading 
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                : 'bg-blue-600 text-white shadow-md hover:bg-blue-700 shadow-blue-500/30'
            }`}
          >
            {uploading ? 'Processing via AI...' : 'Upload & Analyze'}
          </button>
        </div>
      </motion.div>
    </Layout>
  );
};

export default UploadResume;
