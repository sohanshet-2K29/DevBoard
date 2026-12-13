const mongoose = require('mongoose');
const questionSchema = new mongoose.Schema({
    question_name: {
        type: String
    },

    yt: {
        type: String, default: ""

    },

    leetcode: {
        type: String, default: ""

    },

    difficulty: {
        type: String, enum: ["easy", "medium", "hard"],
        required : true
    }
})

const dsaSchema = new mongoose.Schema({
    title: {
        type: String,
    },
     questions: {
          type : [questionSchema],
          default : [],
        }
});
module.exports = mongoose.models.dsaSchema || mongoose.model('dsaschema', dsaSchema);