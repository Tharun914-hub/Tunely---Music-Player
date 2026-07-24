const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (userId) =>{
    return jwt.sign({id:userId},process.env.JWT_SECRET, {
    expiresIn: '1d',});
};

router.post('/register', async (req,res) =>{
    try{
        const {username,email,password} = req.body;
        //Check if user already exists
        let user = await User.findOne({username});
        if(user) return res.status(400).json({message:"User already exists"});

        user = new User({username,email,password});
        await user.save();

        const token = generateToken(user._id);
        res.status(201).json({
            token,
            user: {id:user._id, username: user.username, email: user.email}
        });
    }
    catch(err){
        res.status(500).json({message: 'Server error', error: err.message});
    }
});

router.post('/login', async (req,res)=>{
    try{
        const {email,password} = req.body;

        let user = await User.findOne({email});
        if(!user) return res.status(400).json({message: 'Invalid Credentials'});

        //Check password
        const isMatch = await user.comparePassword(password);
        if(!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

        const token = generateToken(user._id)
        res.json({
            token,
            user:{id: user._id, username: user.username, email: user.email}
        });
    }
    catch(err){
        res.status(500).json({message: 'Server error', error: err.message});
    }
});

module.exports = router;