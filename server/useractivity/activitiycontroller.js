const { default: mongoose } = require('mongoose');
const useractdb  =require('./db');
const getactivity = async(req,res)=>{
const userId = req.userId;
if(!userId){
    return res.json({success:false , message:"user not found"});
}
try {
    const response_data = await useractdb.aggregate([
        {
            $match:{
                userId : new mongoose.Types.ObjectId(userId)
                
            },
           
        },
        { 
            $unwind:"$activity" 
        },
        {
            $group:{
                _id:{
                    $dateToString:{
                        format:"%Y-%m-%d",
                        date:"$activity.date"
                    }
                },
                count_added:{
                    $sum:{
                        $cond:[  {$eq: ["$activity.type" ,"PROJECT_ADDED"]},
                           1,
                           0]
                    }
                },
                count_updated:{
                    $sum:{
                        $cond:[  {$eq: ["$activity.type" ,"PROJECT_UPDATED"]},
                           1,
                           0]
                    }
                },
                count_solved:{
                    $sum:{
                        $cond:[  {$eq: ["$activity.type" ,"DSA_SOLVED"]},
                           1,
                           0]
                    }
                },
                
            }
        },
        {
            $project:{
                _id:0,
               count_added:1,
               count_updated:1,
               count_solved:1,
                date:"$_id"
            }
        }
    ])
    if(!response_data){
       return res.json({success:false , message:"something went wrong with server"});
    }
    return res.json({success:true , data:response_data});
} catch (error) {
    return res.json({success:false , message:error.message});
}
}
module.exports ={getactivity}