const jwt = require('jsonwebtoken');
const Access_Expiry = process.env.ACCESS_TOKEN_EXPIRES || '60s';
const Refresh_Expiry = process.env.REFRESH_TOKEN_EXPIRES || '7d';
function SignAccessToken(payload) {
    return jwt.sign(payload, process.env.ACCESS_TOKEN_SECRET, { expiresIn: Access_Expiry });
}
function SignRefreshToken(payload) {
    return jwt.sign(payload, process.env.REFRESH_TOKEN_SECRET, { expiresIn: Refresh_Expiry });
}
function VerifyAccessToken(token) {
    try {
        return jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    } catch (err) {
        throw err;
    }
}
function VerifyRefreshToken(token) {
    try {
        return jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
    } catch (err) {
        throw err;
    }
}
module.exports = {
    SignAccessToken,
    SignRefreshToken,
    VerifyAccessToken,
    VerifyRefreshToken
};