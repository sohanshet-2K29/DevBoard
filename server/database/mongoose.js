const mongoose = require('mongoose');
const connect = async () => {
    try {
         await mongoose.connect(process.env.DATABASE_URL , {
       dbName : "database",
       serverSelectionTimeoutMS:10000 //10s
    }) 
     console.log("Connected DB:", mongoose.connection.name);
    
    } catch (error) {
        console.error("database connection failed" , error);
        throw error;    
    }
   

}
module.exports = connect;