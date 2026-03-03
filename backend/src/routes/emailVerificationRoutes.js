const express = require('express');
const router = express.Router();

const userModel = require('../models/user.js');

router.get('/', async (req, res) => {
    const user = await userModel.findOne({ verificationCode: req.query.code });
    if (user) {
        user.isVerified = true;
        user.verificationCode = null;
        await user.save();
        return res.redirect(302, `designappmyp4://register?verified=true`);
    }
    return res.redirect(302, `designappmyp4://register?verified=false`);
});

module.exports = router;