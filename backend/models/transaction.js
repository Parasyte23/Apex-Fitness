const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    // Linking the payment to a specific Member
    memberId : {
        type : mongoose.Schema.Types.ObjectId ,
        ref : 'Member',
        required : true
    } ,

    // Payment specific details
    amount : { type : Number , required : true } ,
    currency : { type : String , default : "INR" },
    planPurchased : { type : String , required : true } ,

    // Keeping track of the Gateway (Stripe/Razorpay)
    gatewayOrderId : { type : String },
    gatewayPaymentId : { type : String },

    // Status
    paymentStatus : {
        type : String ,
        enum : ['Pending' , 'Success' , 'Failed'] , 
        default : 'Pending'
    } 
} , {
    timestamps : true
});

module.exports = mongoose.model('Transaction' , transactionSchema);