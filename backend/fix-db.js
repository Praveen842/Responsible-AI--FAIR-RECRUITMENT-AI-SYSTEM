const mongoose = require('mongoose');
const Candidate = require('./models/Candidate');
const User = require('./models/User');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/fair_recruitment').then(async () => {
  const users = await User.find({ role: 'candidate' });
  for (let u of users) {
    await Candidate.updateMany({ name: u.name }, { $set: { email: u.email } });
  }
  console.log('Fixed missing emails in candidates table');
  process.exit();
});
