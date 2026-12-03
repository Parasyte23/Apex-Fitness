const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema({
    // Basic Profile Info
    memberId: { type: String, unique: true },
    name : { type : String , required : true },
    email : { type : String , required : true , unique : true , lowercase : true },
    phone : { type : String , required : true },

    // Security
    password : { type : String , required : true }, // We will hash this later!

    // Gym Membership Details
    planTier : {
        type : String ,
        enum : ['Basic Pass' , 'Pro Fitness' , 'VIP Performance'],
        default : 'Basic Pass'
    } ,

    paymentId : { type : String , default : null },

    // Core Logic: Expiry Date instead of "Days Remaining"
    subscriptionExpiryDate : { type : Date , required : true } ,

    // Security & Access control
    barcodeActive : { type : Boolean , default : true } , 
    barcodeOverride : { type : Boolean , default : false} , // Admin manual block

    // Workout Log
    todayWorkout : { type : String , default : 'General Fitness & Warmup' },

    manualCashCollected : { type : Number , default : 0 }

}, {
    timestamps : true // Automatically creates 'createdAt' and 'updatedAt'
});

module.exports = mongoose.model('Member' , memberSchema);