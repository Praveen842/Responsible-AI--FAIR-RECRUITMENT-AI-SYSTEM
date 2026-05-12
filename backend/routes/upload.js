const express = require('express');
const multer = require('multer');
const path = require('path');
const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');
const Candidate = require('../models/Candidate');
const Job = require('../models/Job');

const router = express.Router();

// Setup Multer storage
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    const dir = './uploads';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    cb(null, dir);
  },
  filename: function(req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

router.post('/', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ msg: 'No file uploaded' });

    // Send file to ML service for parsing
    const filePath = path.resolve(req.file.path);
    const form = new FormData();
    form.append('file', fs.createReadStream(filePath));

    // Call Python ML Service
    const mlResponse = await axios.post(`${process.env.ML_SERVICE_URL}/parse-resume`, form, {
      headers: { ...form.getHeaders() }
    });

    const parsedData = mlResponse.data.data;

    // Fetch specific job requirements if jobId is provided
    let jobRequiredSkills = [];
    let jobTitle = parsedData.predicted_role;
    if (req.body.jobId) {
      const job = await Job.findById(req.body.jobId);
      if (job) {
        jobRequiredSkills = job.requiredSkills || [];
        jobTitle = job.title;
      }
    }

    // Call ML Ranking endpoint
    const rankingResponse = await axios.post(`${process.env.ML_SERVICE_URL}/rank-candidate`, {
      skills: parsedData.skills,
      experience_years: parsedData.experience_years,
      education: parsedData.education,
      role: jobTitle,
      job_required_skills: jobRequiredSkills,
      region: req.body.region || 'Unknown',
      gender: req.body.gender || 'Unknown',
      age: req.body.age || 25
    });

    const rankData = rankingResponse.data;

    // Save to Database
    const newCandidate = new Candidate({
      name: req.body.name || req.file.originalname.split('.')[0],
      email: req.body.email || 'candidate@example.com',
      userId: req.body.userId || null,
      jobId: req.body.jobId || null,
      roleApplied: jobTitle,
      skills: parsedData.skills,
      experienceYears: parsedData.experience_years,
      education: parsedData.education,
      region: req.body.region || 'Unknown',
      gender: req.body.gender || 'Unknown',
      age: req.body.age || 25,
      resumeUrl: req.file.path,
      aiScore: rankData.ai_score,
      biasFlag: rankData.bias_flag,
      shapExplanation: rankData.explanation
    });

    const candidate = await newCandidate.save();
    res.json({ candidate, msg: 'Resume parsed and ranked successfully' });

  } catch (err) {
    console.error('Error during parsing:', err.message);
    res.status(500).json({ msg: 'Server Error', error: err.message });
  }
});

module.exports = router;
