const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    }
    ,
    mobile: {
        type: String,
        required: true
    }
    ,
    age: {
        type: Number,
        required: true
    },
    refreshToken: {
        type: String
    },
}, { timestamps: true });
module.exports = mongoose.model('User', userSchema);
