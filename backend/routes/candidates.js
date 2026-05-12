const express = require('express');
const Candidate = require('../models/Candidate');
const router = express.Router();

// Get all candidates (optionally filter by jobId)
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.jobId) {
      filter.jobId = req.query.jobId;
    }
    const candidates = await Candidate.find(filter).sort({ aiScore: -1 }).populate('jobId', 'title');
    res.json(candidates);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Create a mock candidate directly (for testing/bypassing upload)
router.post('/', async (req, res) => {
  try {
    const newCandidate = new Candidate(req.body);
    const candidate = await newCandidate.save();
    res.json(candidate);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Update candidate status
router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const candidate = await Candidate.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!candidate) return res.status(404).json({ msg: 'Candidate not found' });
    res.json(candidate);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Get candidate profile by email
router.get('/me/:email', async (req, res) => {
  try {
    // Return all applications for the candidate
    const candidates = await Candidate.find({ email: req.params.email })
                                      .sort({ createdAt: -1 })
                                      .populate('jobId', 'title');
    res.json(candidates);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
