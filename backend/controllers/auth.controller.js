const bcrpt = require('bcrypt');
const User = require('../models/User');
const { SignAccessToken, SignRefreshToken, VerifyRefreshToken } = require('../utils/token');

const SALT_ROUNDS = 10;
exports.register = async (req, res) => {
    try {
        const { name, username, password, mobile, age } = req.body;
        if (!name || !username || !password || !mobile || !age) {
            return res.status(400).json({ message: 'All fields are required' });
        }
        if (password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters long' });
        }
        const existing = await User.findOne({ username });
        if (existing) {
            return res.status(409).json({ message: 'Username already exists' });
        }
        const hashed = await bcrpt.hash(password, SALT_ROUNDS);
        const newuser = new User({ name, username, password: hashed, mobile, age });
        const payload = { userId: newuser._id, username: newuser.username };
        const accessToken = SignAccessToken(payload);
        const refreshToken = SignRefreshToken(payload);
        newuser.refreshToken = refreshToken;
        await newuser.save();
        res.status(201).json({ message: 'User registered successfully', accessToken, refreshToken, user: { name, username, mobile, age } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Internal server error' });
    }
};


exports.login = async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            return res.status(400).json({ message: 'Username and password are required' });
        }
        const user = await User.findOne({ username });
        if (!user) {
            return res.status(401).json({ message: 'Invalid username or password' });
        }
        const isMatch = await bcrpt.compare(password, user.password);

        if (!isMatch) {
            return
            res.status(401).json({ message: 'Invalid username or password' });
        }
        const payload = { userId: user._id, username: user.username };
        const accessToken = SignAccessToken(payload);
        const refreshToken = SignRefreshToken(payload);
        user.refreshToken = refreshToken;
        await user.save();
        res.status(200).json({ message: 'Login successful', accessToken, refreshToken, user: { name: user.name, username: user.username, mobile: user.mobile, age: user.age } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Internal server error' });
    }
};


exports.refreshToken = async (req, res) => {
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) {
            return res.status(400).json({ message: 'Refresh token is required' });
        }
        let decoded;
        try {
            decoded = VerifyRefreshToken(refreshToken);
        } catch (err) {
            return res.status(401).json({ message: 'Invalid refresh token' });
        }
        const user = await User.findById(decoded.userId);
        if (user.refreshToken !== refreshToken) {
            return res.status(403).json({ message: ' refresh token expire' });
        }
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const payload = { userId: user._id, username: user.username };
        const newAccessToken = SignAccessToken(payload);
        const newRefreshToken = SignRefreshToken(payload);
        user.refreshToken = newRefreshToken;
        await user.save();
        res.status(200).json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Internal server error' });
    }
};

