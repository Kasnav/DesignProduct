require('dotenv').config();
require('./config/db');  
const express = require('express');
const app = express();

const cookieParser = require('cookie-parser');
app.use(cookieParser());

app.use(express.json({limit: "50mb"}));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

const authRoutes = require('./routes/authRoutes.js');
const emailVerificationRoutes = require('./routes/emailVerificationRoutes.js');
const userRoutes = require('./routes/userRoutes.js');
app.use('/api/verify', emailVerificationRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);

const User = require('./models/user');

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

function runDailyReset() {
  console.log('Running daily reset: clearing recievedMessages for all users');
  User.updateMany({}, { $set: { recievedMessages: [] } })
    .then(result => {
      console.log('Daily reset completed:', result.modifiedCount, 'documents modified');
    })
    .catch(err => {
      console.error('Daily reset failed:', err);
    });
}

function scheduleDailyReset() {
  const now = new Date();
  const next = new Date(now);
  next.setDate(now.getDate() + 1);
  next.setHours(0, 0, 0, 0);
  const msUntilNext = next.getTime() - now.getTime();
  console.log(msUntilNext)

  setTimeout(() => {
    runDailyReset();
    setInterval(runDailyReset, 24 * 60 * 60 * 1000);
  }, msUntilNext);
}

scheduleDailyReset();
