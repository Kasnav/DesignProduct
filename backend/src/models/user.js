const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  realName: { type: String, required: true },
  password: { type: String, required: true },
  isVerified: { type: Boolean, default: false },
  verificationCode: { type: Number },
  questionOneResponse: { type: String },
  questionTwoResponse: { type: String },
  recievedMessages: { type: Array },
  savedMessages: { type: Array },
  sentMessages: { type: Array },
  profilePicture: { type: String },
  lastMessageSent: { type: Date },
  streak: { type: Number, default: 0 },
  reports: { type: Array }
});

const User = mongoose.model('User', userSchema);

module.exports = User;
