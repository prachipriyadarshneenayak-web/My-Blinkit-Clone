const ActivityLog = require("../models/ActivityLog");


const getActivities = async (req,res)=>{

  try{

    const activities = await ActivityLog.find()
    .populate("admin","name")
    .sort({
      createdAt:-1
    })
    .limit(50);


    res.json(activities);


  }catch(error){

    res.status(500).json({
      message:error.message
    });

  }

};


module.exports={
  getActivities
};