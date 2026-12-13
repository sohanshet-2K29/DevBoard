const mongoose = require('mongoose');
const useractivity = new mongoose.Schema({
    userId :{
        type:mongoose.Schema.Types.ObjectId,
        ref:"users"
    },
    activity:[{
        date:
        {
            type: Date,
            default:Date.now
        },
        type:{
            type:String,
            enum:["DSA_SOLVED","PROJECT_ADDED","PROJECT_UPDATED"],
            required:true
        }
    }]
    
});
useractivity.index({userId:1 , date:-1}, {unique:1});
module.exports = mongoose.model.useractivity || mongoose.model('useractivity' , useractivity);