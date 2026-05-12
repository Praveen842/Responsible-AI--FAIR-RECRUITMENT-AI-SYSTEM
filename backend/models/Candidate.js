const mongoose = require('mongoose');

const CandidateSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
  roleApplied: { type: String, required: true },
  skills: [{ type: String }],
  experienceYears: { type: Number, default: 0 },
  education: { type: String },
  region: { type: String },
  gender: { type: String },
  age: { type: Number },
  resumeUrl: { type: String },
  aiScore: { type: Number },
  biasFlag: { type: Boolean, default: false },
  shapExplanation: { type: mongoose.Schema.Types.Mixed },
  status: { type: String, enum: ['Under Review', 'Shortlisted', 'Rejected'], default: 'Under Review' }
}, { timestamps: true });

module.exports = mongoose.model('Candidate', CandidateSchema);
