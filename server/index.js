//main modules
const express = require('express');
const app = express();
const cors = require('cors');
const cookieParser = require("cookie-parser");

app.use(express.json());
app.use(cookieParser());
require('dotenv').config();
app.use(cors({
origin: [
        "http://localhost:5173",
        "https://dev-board-wine-psi.vercel.app"
    ],
credentials: true
}))


//local modules
const connect  = require('../server/database/mongoose');
const {login,register,islogged,logout,sendotp,resetpass,verifyotp, getUser} = require('../server/controllers/userlog');
const { addProject, getProject, getProjectById, deleteProject, addToResume, deleteResume, getResume,checkProfileCompletion, updateProfile } = require('./controllers/useraddons');
const authenticateUser = require('./middleware/auth');
const {gettitle ,createData,getquestions,getInfo,postdata,getData} =require('./dsa_tracker/controller');
const {totalCount} = require('./dsa_tracker/data');
const {getactivity}=require('./useractivity/activitiycontroller');


//connect to DB
async function startServer() {
    try {
        await connect();
        await createData();

        app.listen(process.env.PORT, () => {
            console.log(`Server running on port ${process.env.PORT}`);
        });
    } catch (error) {
        console.error("Startup failed:", error);
        process.exit(1);
    }
}
startServer();

// total count of pooled questions
app.get('/api/getcount',(req,res)=>{
    
    if(totalCount.length==0){
        res.json({success:false,message:"Empty data"});
    }
    
 res.json({success:true,totalCount});
});


//  Login/Register API's
app.post('/api/login',login);
app.post('/api/register',register);
app.post('/api/logout',logout);
app.get('/api/checklog',islogged);

// Change password Api's
app.post('/api/sendotp',sendotp);
app.post('/api/resetpass',resetpass);
app.post('/api/verifyotp',verifyotp);

//User Data related Api's
app.get('/api/getuser', authenticateUser, getUser);
app.get('/api/getInfo',authenticateUser,getInfo);
app.get('/api/completedinfo',authenticateUser,getData);
app.get('/api/checkprofile', authenticateUser, checkProfileCompletion);
app.put('/api/updateprofile', authenticateUser, updateProfile);
app.get('/api/actdata',authenticateUser,getactivity);

//user Project and Resume related
app.get('/api/projects', authenticateUser, getProject);
app.get('/api/projects/:id', authenticateUser, getProjectById);
app.get('/api/getresume',authenticateUser,getResume);
app.put('/api/postcheck', authenticateUser, postdata);
app.put('/api/addprojects', authenticateUser, addProject);
app.post('/api/addresume', authenticateUser, addToResume);
app.delete('/api/projects/:id', authenticateUser, deleteProject);
app.delete('/api/deleteresume/:id', authenticateUser, deleteResume);

//pooled questions
app.get('/api/getquestions/:id',getquestions);
app.get('/api/gettitle',authenticateUser,gettitle);


