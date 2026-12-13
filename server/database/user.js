const mongoose = require('mongoose');

const ProjectSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String },
    tech_stack: { type: String ,required :true},
    livedemo: { type: String, default: "" },
    github: { type: String, default: "" },
})


const UserSchema = new mongoose.Schema({
    username: { type: String, required: true },
    password: { type: String, required: [true, "password should be atleast 8 characters long"] },
    email: { type: String, required: [true, "required item"] },
    github: { type: String },
    leetcode: { type: String },
    linkedin: { type: String },
    isotpverified: { type: Boolean, default: false },
    resetOtp: { type: String, default: '' },
    resetOtpExpired: { type: Number, default: 0 },
    otpAttempts: { type: Number, default: 0 },
    projects: [ProjectSchema],
   resume: {
    type: [{
        type: mongoose.Schema.Types.ObjectId
    }],
    default: [],
    validate: {
        
        validator: function (value) {
            return value.length <= 3;
        },

        message: "Maximum 3 projects can be added to resume"
    }
    }
})

module.exports = mongoose.model.User || mongoose.model('users', UserSchema)