const mongoose = require('mongoose');

const userProgress = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: true
    },
    topicName:{
        type:String,
        ref:"dsaschema",
    },
    topicId : {
        type: mongoose.Schema.Types.ObjectId,
        ref: "dsaschema",
        required:true
    },
    problemId: {
        type: mongoose.Schema.Types.ObjectId,
        required:true
    },
    completed: {
        type: Boolean, 
        default: false
    },
});
userProgress.index(
    { userId: 1, problemId: 1 },
    { unique: true }
);

module.exports = mongoose.models.userProgress || mongoose.model('userprogress', userProgress);