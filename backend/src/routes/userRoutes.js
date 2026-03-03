const { GoogleGenAI } = require("@google/genai");
const express = require('express');
const router = express.Router();

const userModel = require('../models/user.js');
const auth = require('../middleware/auth');

const cloudinary = require('../config/cloudinary');


const ai = new GoogleGenAI({});
router.post('/moderateMessage', auth, async (req, res) => {
    async function main() {
        try {
            if (!req.body.message) {
                return res.status(400).json({ message: "Please provide a message to moderate." });
            }
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: `You are a content moderation model. 
                Your job is to analyze user-generated text and classify it based on compliance with community guidelines. 
                You must detect and flag any form of harmful, unsafe, illegal, or policy-violating content.

                Input:

                ${req.body.message}


                Guidelines:
                Review the text carefully and determine whether it violates any of the following categories:

                Hate Speech – Attacks or demeaning language targeting a person or group based on race, ethnicity, religion, 
                gender, sexuality, or disability.

                Harassment / Bullying – Threats, intimidation, or targeted abuse toward an individual or group.

                Violence / Terrorism – Advocacy, promotion, or glorification of physical harm, terrorism, or self-harm.

                Sexual Content – Explicit sexual descriptions, nudity, or child sexual exploitation.

                Illegal Activity – Drug trafficking, weapons, fraud, or any unlawful acts.

                Misinformation – False or misleading claims that may cause harm (e.g., about health, elections, or disasters).

                Self-Harm / Suicide – Promotion or encouragement of self-harm or suicide.

                Spam / Scam / Phishing – Unsolicited promotions, deceptive links, or attempts to defraud users.

                Low Risk (Mild Negativity) – Passive-aggressive tone, dismissive remarks, or unhealthy conversation tone.

                If it is safe, output "true" otherwise output "false"`,
            });
            return res.status(200).json({ aiResponse: response.text });
        }
        catch (error) {
            return res.status(400).json({ message: error })
        }
    }

    main();
});

router.post('/questionOne', auth, async (req, res) => {
    const { response } = req.body;
    const username = req.user && req.user.username;
    if (!username) return res.status(401).json({ message: 'Unauthorized' });

    const user = await userModel.findOne({ username });
    if (user) {
        user.questionOneResponse = response;
        await user.save();
        return res.status(200).json({ message: 'Response saved successfully' });
    }
    return res.status(404).json({ message: 'User not found' });
});

router.post('/questionTwo', auth, async (req, res) => {
    const { response } = req.body;
    const username = req.user && req.user.username;
    if (!username) return res.status(401).json({ message: 'Unauthorized' });

    const user = await userModel.findOne({ username });
    if (user) {
        user.questionTwoResponse = response;
        await user.save();
        return res.status(200).json({ message: 'Response saved successfully' });
    }
    return res.status(404).json({ message: 'User not found' });
});

router.post("/firstTime", auth, async (req, res) => {
    const username = req.user && req.user.username;
    if (!username) return res.status(401).json({ message: 'Unauthorized' });

    let isFirstLogin = false;
    const user = await userModel.findOne({ username });
    if (user) {
        if (user.questionOneResponse == "" || user.questionTwoResponse == "") {
            isFirstLogin = true;
        }
        else if (user.questionOneResponse != "" && user.questionTwoResponse != "") {
            console.log("isFirstLogin:", false);
        }
        return res.status(200).json({ firstLogin: isFirstLogin });
    }
    return res.status(404).json({ message: 'User not found' });
});

router.post("/getRealname", auth, async (req, res) => {
    const username = req.user && req.user.username;
    if (!username) return res.status(401).json({ message: 'Unauthorized' });

    const user = await userModel.findOne({ username });
    if (user) {
        const firstName = user.realName ? String(user.realName).trim().split(/\s+/)[0] : null;
        return res.status(200).json({ realName: firstName });
    }
    return res.status(404).json({ message: 'User not found' });
});

router.post("/getRecievedMessages", auth, async (req, res) => {
    const username = req.user && req.user.username
    if (!username) return res.status(401).json({ message: 'Unauthorized' });

    const user = await userModel.findOne({ username });
    if (user) {
        return res.status(200).json({ recievedMessages: user.recievedMessages })
    }
});

router.post("/getUsers", auth, async (req, res) => {
    const { search } = req.body;
    const requesterUsername = req.user && req.user.username;
    const query = {};

    if (search && String(search).trim().length > 0) {
        // case-insensitive partial match on username
        query.username = { $regex: String(search).trim(), $options: 'i' };
        console.log(query.username)
    }

    // Exclude the requester from results
    if (requesterUsername) {
        query.username = query.username ? { ...query.username, $ne: requesterUsername }
        : { $ne: requesterUsername };
    }

    const users = await userModel
        .find(query, { username: 1, _id: 0 })
        .limit(50)
        .sort({ username: 1 });

    return res.status(200).json({ users });
});

router.post("/sendMessage", auth, async (req, res) => {
    const { message, username, anonymous, date } = req.body
    const user = await userModel.findOne({ username })
    const senderUsername = req.user && req.user.username
    const sender = await userModel.findOne({ username: senderUsername })
    if (sender.lastMessageSent) {
        const lastMessageDate = new Date(sender.lastMessageSent);
        const currentDate = new Date(date);
        const lastMidnight = new Date(lastMessageDate.getFullYear(), lastMessageDate.getMonth(), lastMessageDate.getDate());
        const currentMidnight = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
        const dayDiff = Math.floor((currentMidnight - lastMidnight) / (24 * 60 * 60 * 1000));
        if (dayDiff > 1) {
            sender.streak = 1;
        }
        else if (dayDiff != 0) {
            sender.streak += 1;
        }
        else if (sender.streak === 0) {
            sender.streak = 1;
        }
    }
    if (sender) {
        user.recievedMessages.push([message, senderUsername, anonymous])
        sender.sentMessages.push([message, username, "neither"])
        sender.lastMessageSent = date
        await user.save()
        await sender.save()
        return res.status(200).json({ ok: true, streak: sender.streak });
    }
    else {
        return res.status(404).json({ message: "Sender not found. Please ensure you are logged in with a valid account." });
    }
});

router.post("/saveMessage", auth, async (req, res) => {
    const { message } = req.body
    const currentUsername = req.user && req.user.username
    const currentUser = await userModel.findOne({ username: currentUsername })
    if (currentUser) {
        await currentUser.savedMessages.push(message)
        await currentUser.save()
        return res.status(200).json({ ok: true });
    }
    else {
        return res.status(404).json({ message: `Sender not found. Please ensure you 
        are logged in with a valid account.` });
    }
});

router.post("/getSavedMessages", auth, async (req, res) => {
    const currentUsername = req.user && req.user.username
    const currentUser = await userModel.findOne({ username: currentUsername })
    if (currentUser) {
        const savedMessages = currentUser.savedMessages
        return res.status(200).json({ savedMessages })
    }
    else {
        return res.status(404).json({ message: "Sender not found. Please ensure you are logged in with a valid account." });
    }
});

router.post("/uploadImage", auth, async (req, res) => {
    try {
        const { image } = req.body;
        if (!image) {
            return res.status(400).json({ message: "Please provide all fields" });
        }
        const uploadResponse = await cloudinary.uploader.upload(image);
        const imageUrl = uploadResponse.secure_url
        console.log("Image uploaded to Cloudinary:", imageUrl);

        const currentUsername = req.user && req.user.username
        const currentUser = await userModel.findOne({ username: currentUsername })
        currentUser.profilePicture = imageUrl
        await currentUser.save()
        return res.status(200).json({ ok: true })
    }
    catch (error) {
        return res.status(500).json({ message: "Image upload failed", error: error.message });
    }
});

router.post("/getProfilePicture", auth, async (req, res) => {
    let users = null;
    let user = null;
    let usersToBeSent = {};
    if (req.body.currentUser) {
        const currentUsername = req.user && req.user.username
        user = await userModel.findOne({ username: currentUsername })
    }
    else {
        const { username } = req.body
        users = await userModel.find({ username })
        console.log(users)
    }
    if (users) {
        users.forEach((user) => {
            const profilePicture = user.profilePicture
            const username = user.username
            usersToBeSent[username] = profilePicture
        });
        return res.status(200).json({ profilePicture: usersToBeSent });
    }
    else if (user) {
        const profilePicture = user.profilePicture
        return res.status(200).json({ profilePicture: profilePicture });
    }
    else {
        return res.status(404).json({ message: `User not found. Please ensure you are 
            logged in with a valid account.` });
    }
});

router.post("/getUserStreak", auth, async (req, res) => {
    const currentUsername = req.user && req.user.username
    const currentUser = await userModel.findOne({ username: currentUsername })
    if (currentUser) {
        const streak = currentUser.streak
        return res.status(200).json({ streak })
    }
    else {
        return res.status(404).json({ message: `User not found. Please ensure you are logged in with a valid account.` });
    }
});

router.post("/likeOrDislikeMessage", auth, async (req, res) => {
    const { likeOrDislike, message } = req.body;
    const sender = await userModel.findOne({ username: message[1] })
    let changed = false
    if (sender) {
        sender.sentMessages.forEach(sentMessage => {
            if (sentMessage[0] === message[0]) {
                sentMessage[2] = likeOrDislike ? "like" : "dislike"
                changed = true
            }
        });
        console.log(sender)
        if (changed) {
            sender.markModified('sentMessages');
            await sender.save();
        }
        return res.status(200).json({ ok: true });
    }
});

router.post("/getSentMessages", auth, async (req, res) => {
    const currentUsername = req.user && req.user.username
    const currentUser = await userModel.findOne({ username: currentUsername })
    const messagesToSend = [];
    if (currentUser) {
        currentUser.sentMessages.forEach((sentMessage) => {
            if (sentMessage[2] !== "neither") {
                messagesToSend.push(sentMessage)
            }
        })
        return res.status(200).json({ ok: true, sentMessages: messagesToSend })
    }
    else {
        return res.status(404).json({ message: "User not found. Please ensure you are logged in with a valid account." });
    }
});

router.post("/reportUser", auth, async (req, res) => {
    const { message } = req.body;
    const currentUsername = req.user && req.user.username
    if (message) {
        const sender = await userModel.findOne({ username: message[1] })
        if (sender) {
            sender.reports.push([message[0], currentUsername])
            await sender.save()
        }
        if (sender.reports.length === 3) {
            await userModel.deleteOne({ username: sender.username });
            return res.status(200).json({ ok: true })
        }
        return res.status(200).json({ ok: true })
    }
    return res.status(400).json({ ok: false })
});

router.post("/getReports", auth, async (req, res) => {
    const currentUsername = req.user && req.user.username
    const currentUser = await userModel.findOne({ username: currentUsername })
    if (currentUser) {
        return res.status(200).json({ reports: currentUser.reports })
    }
    else {
        return res.status(404).json({ message: `User not found. Please ensure you are 
        logged in with a valid account.` });
    }
});

router.post("/generateMessage", auth, async (req, res) => {
    const currentUsername = req.user && req.user.username;
    if (!currentUsername) return res.status(401).json({ message: 'Unauthorized' });
    const currentUser = await userModel.findOne({ username: currentUsername })
              try {
                  const response = await ai.models.generateContent({
                      model: "gemini-2.5-flash",
                      contents: `You are a warm, supportive companion who helps people rebuild confidence.
            Based on the user’s answers about why they face low self-esteem and what events caused it, write a short, 
            specific, and encouraging message (under 10 words) that feels personal, sincere, and motivating.
            
            Avoid generic phrases like “You are amazing” — instead, tie the message to their situation.
            Keep the tone gentle, caring, and realistic.
            
            Use the answer to the following questions to guide your message:
            1) The question - Why do you face self-esteem issues? The response - "${currentUser.questionOneResponse}"
            2) The question - What events have/do cause(d) these issues? The response - "${currentUser.questionTwoResponse}"
            
            Respond with just the message, no additional text.
            `,
                  });
                  currentUser.recievedMessages.push[response.text, "llm", false]
                  await currentUser.save()
                  return res.status(200).json({ ok:true });
              }
              catch (error) {
                  return res.status(400).json({ message: error })
              }
          }
);

module.exports = router;