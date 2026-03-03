const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');

const userModel = require('../models/user.js');

const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET

const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.NODEMAILER_EMAIL,
    pass: process.env.NODEMAILER_APP_PASSWORD
  }
});

function randomVerificationCode() {
  const len = 8
  let randstr = ''
  for (let i = 0; i < len; i++) {
    const ch = Math.floor((Math.random() * 10) + 1)
    randstr += ch
  }
  return randstr
}

router.post('/register',
  body('email').isEmail().withMessage('Invalid email format'),
  body('username').isLength({ min: 1, max: 15 }).withMessage('Username must be 1-15 characters long'),
  body('realName').notEmpty().withMessage('Real name is required'),
  body('password').isLength({ min: 15 }).withMessage('Password must be at least 15 characters long'),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { email, username, realName, password } = req.body;
    if (!email || !username || !realName || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const existingUser = await userModel.findOne({ $or: [{ email }, { username }] });
    if (existingUser) return res.status(400).json({ message: "User already exists" })

    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationCode = randomVerificationCode();
    const questionOneResponse = "";
    const questionTwoResponse = "";
    const recievedMessages = []
    const savedMessages = []
    const sentMessages = []
    const profilePicture = ""
    const lastMessageSent = new Date()
    const streak = 0
    const reports = []
    try {
      const user = await userModel.create({
        email,
        username,
        realName,
        password: hashedPassword,
        verificationCode,
        questionOneResponse,
        questionTwoResponse,
        recievedMessages,
        savedMessages,
        profilePicture,
        lastMessageSent,
        sentMessages,
        streak,
        reports
      });
    } catch (err) {
      console.error('create user error:', err);
      return res.status(500).json({ message: `Server error : ${err}` });
    }
    
    let mailOptions = {
      from: process.env.NODEMAILER_EMAIL,
      to: email,
      subject: 'Verification Email',
      html: `Please click on the following link to verify your email: <br>http://localhost:3000/api/verify?code=${verificationCode}`
    };

    transporter.sendMail(mailOptions, function (error, info) {
      if (error) {
        console.log(error);
      } else {
        console.log('Email sent: ' + info.response);
      }
    });

    return res.status(201).json({ message: 'User registered successfully' });
  });

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = await userModel.findOne({ username });
    if (!user) {
      return res.status(401).json({ message: "Invalid username or password" });
    }
    const passwordComparison = await bcrypt.compare(password, user.password);
    if (!passwordComparison) {
      return res.status(401).json({ message: "Invalid username or password" });
    }
    if(!user.isVerified){
      return res.status(401).json({ message: "Email not verified" });
    }
    jwt.sign({ username: user.username, id: user._id }, JWT_SECRET, {}, (err, token) => {
      if (err) throw err;
      console.log(token);
      return res.cookie('token', token).status(200).json({ 
        message: "Logged in successfully", token });
    });
  }
  catch (err) {
    return res.status(500).json({ message: `Server error : ${err}` });
  }
});

module.exports = router;