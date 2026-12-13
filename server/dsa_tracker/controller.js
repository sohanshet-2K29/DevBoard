const dsaproblem = require('./dsaproblems');
const { dsaData } = require('./data');
const userprogress = require('./userprogress');
const mongoose = require('mongoose');
const useractivity = require('../useractivity/db');
const createData = async () => {

    try {
        const operations = dsaData.map(item => ({
            updateOne: {
                filter: {
                    title: item.title
                },
                update: {
                    $set: item
                },
                upsert: true
            }
        }
        ))
        await dsaproblem.bulkWrite(operations);
    }
    catch (err) {
        console.log(err);
    }
}
const gettitle = async (req, res) => {
    try {
        const data = await dsaproblem.find({}, { title: 1, _id: 1 });
        if (!data) {
            return res.json({ success: false, message: "empty dsa fields" });
        }
        const title = data.map((item) => (
            {
                topic: item.title,
                topic_id: item._id.toString()
            }
        ));
        return res.json({ success: true, title });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }

}
const getquestions = async (req, res) => {
    const id = req.params.id;
    try {
        const data = await dsaproblem.findById(id);
        if (!data) {
            return res.json({ success: false, message: "empty dsa fields" });
        }
        const topic = data.title
        return res.json({ success: true, questions: data.questions, topic });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }

}
const getInfo = async (req, res) => {
    try {
        const userId = req.userId;
        const topicId = req.query.id;
        if (!userId || !topicId) {
            return res.json({ success: false, message: "invalid fields  / try login again" })
        }

        const completed_data = await userprogress.aggregate(
            [
                {
                    $match: {
                        userId: new mongoose.Types.ObjectId(userId),
                        topicId: new mongoose.Types.ObjectId(topicId),
                    }

                },
                {
                    $project: {
                        problemId: 1,
                        completed: 1
                    }
                }
            ]
        );
        return res.json({ success: true, completed_data });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }

}
const postdata = async (req, res) => {
    const { problemId, completed, topicId ,topicName} = req.body;
    const userId = req.userId;
    const existinguser = await useractivity.findOne({ userId });
    if (!problemId || !topicId || typeof completed !== "boolean") {
        return res.json({ success: false, message: " blank fields" });
    }
    try {
        await userprogress.findOneAndUpdate(
            {
                userId, problemId, topicId,topicName
            },
            {
                $set: {
                    completed,
                    topicName
                },
                $setOnInsert: {
                    userId,
                }
            },
            {
                upsert: true,
                runValidators: true
            }
        );

        if (completed) {
            if (existinguser) {

                existinguser.activity.push({
                    type: "DSA_SOLVED"
                })
                await existinguser.save();
            }
            else {

                const newuser = new useractivity({ userId, activity: [{ type: "DSA_SOLVED" }] });
                await newuser.save();
            }

        }

        else {

            if (existinguser) {
                let latest = null;
                existinguser.activity.forEach(obj => {
                    if (obj.type == "DSA_SOLVED" && (!latest || obj.date > latest.date)) {
                        latest = obj;
                    }
                });
                if (latest) {
                    existinguser.activity = existinguser.activity.filter((obj) =>obj._id.toString()!==latest._id.toString());
                }
                await existinguser.save();
            }
        }
        return res.json({ success: true });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }

}
const getData = async (req, res) => {
    const userId = req.userId;
    if (!userId) {
        return res.json({ success: false, message: "User not found login Again" });
    }
    try {
        const docs = await userprogress.aggregate([

            {
                $match: {
                    userId: new mongoose.Types.ObjectId(userId),
                    completed: true
                }
            },
            {
                $group: {
                    _id: 
                    {
                    topicId:"$topicId",
                     topicName:"$topicName"
                    },
                    count: {
                        $sum: 1
                    }
                }
            },
            {
                $project: {
                    _id: 0,
                    topicName:"$_id.topicName",
                    topic_id:"$_id.topicId",
                    count: 1
                }
            }


        ])
        return res.json({ success: true, docs });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }

}


module.exports = { gettitle, createData, getquestions, getInfo, postdata, getData };