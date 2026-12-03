const Razorpay = require('razorpay');

// Initialize Razorpay with your secret keys
const razorpay = new Razorpay({
    key_id : process.env.RAZORPAY_KEY_ID,
    key_secret : process.env.RAZORPAY_KEY_SECRET
});

exports.createOrder = async (req , res) => {
    try {
        const { planTier } = req.body;
        let amount = 0;

        // Match the plan price (Razorpay calculates in paise, so we multiply by 100)
        if(planTier === 'Basic Pass') { amount = 1499 * 100; }
        else if(planTier === 'Pro Fitness') { amount = 2499 * 100; }
        else if(planTier === 'VIP Performance') { amount = 3999 * 100; }

        if(amount === 0) {
            return res.status(400).json({ message : "Invalid Plan Selected "});
        }

        // Create the order options for Razorpay
        const options = {
            amount : amount ,
            currency : "INR" ,
            receipt : `receipt_order_${Math.floor(Math.random() * 1000)}`
        }

        // Securely request the order ID from Razorpay's servers
        const order = await razorpay.orders.create(options);

        // Send the secure Order ID back to the frontend!
        res.status(200).json({
            success : true ,
            order_id : order.id ,
            amount : order.amount
        });

    } catch(error) {
        console.error("Payment Error : " , error);
        res.status(500).json({
            message : "Failed to create Razorpay order."
        });
    }
};