const mongoose = require('mongoose');
const Candidate = require('./models/Candidate');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/fair_recruitment').then(async () => {
  const candidates = await Candidate.find();
  console.log(JSON.stringify(candidates, null, 2));
  process.exit();
});
