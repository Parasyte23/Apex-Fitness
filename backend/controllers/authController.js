const Member = require('../models/member');
const Counter = require('../models/counter');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken')

exports.registerMember = async (req , res) => {
    try {
        // 1. Extract data from the incoming request body
        const { name , email , phone , password , planTier , paymentId } = req.body;

        // 2. Check if a member with this email already exists
        const existingMember = await Member.findOne({ email });
        if(existingMember) {
            return res.status(400).json({ message : "A Member With This Email Already Exists." });
        }

        // 3. Hash the password securely
        // const salt = bcrypt.genSalt(10);
        // console.log(salt);
        const hashedPassword = await bcrypt.hash(password , 10);

        if(existingMember) {
            return res.status(400).json({ message : "A Member With This Email Already Exists." });
        }

        // --- NEW BARCODE LOGIC ---
        // Find the counter, increment by 1. If it doesn't exist, create it (upsert)
        const counter = await Counter.findOneAndUpdate(
            { id: 'autoval' },
            { $inc: { seq: 1 } },
            { returnDocument: 'after', upsert: true }
        );
        
        const paddedSeq = String(counter.seq).padStart(2, '0');
        const customMemberId = `APEX-${paddedSeq}`;
        // -------------------------

        // 4. Calculate the Expiry Date
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + 30);

        // 5. Create the new member object using our Mongoose Schema
        const newMember = new Member({
            memberId: customMemberId, // Add the generated ID here
            name ,
            email ,
            phone ,
            password : hashedPassword ,
            planTier : planTier || "Basic Pass" ,
            paymentId : paymentId,
            subscriptionExpiryDate : expiryDate
        });

        // 6. Save it to MongoDB!
        await newMember.save();

        // 7. Send a success response back to the client
        res.status(201).json({
            message : "Member Registered Succesfully !!" , 
            memberId : newMember._id
        });

    } catch (error) {
        console.error("Registration Error : " , error);
        res.status(500).json({ message : "Internal Server Error" });
    }
};

exports.loginMember = async (req , res) => {
    try {
        const { email , password } = req.body;

        // 1. Check if the user exists in the database
        const member = await Member.findOne({email: email.toLowerCase() });
        if(!member) {
            return res.status(404).json({ message : "Member not found. Please Register." });
        }

        // 2. Compare the plain-text password with the hashed password in MongoDB
        const isMatch   = await bcrypt.compare(password , member.password);
        if(!isMatch) {
            return res.status(401).json({ message : "Invalid Credentials." })
        }

        // 3. Calculate accurate days remaining based on expiry date
        const today = new Date();
        const expiry = new Date(member.subscriptionExpiryDate);
        const diffTime = expiry - today;
        const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        // Update :- Creating JWT Payload 
        const payload = {
            id : member._id ,
            role : 'member'
        };

        // 2. Sign the Token
        const token = jwt.sign(payload , process.env.JWT_SECRET , { expiresIn : '7d' });

        // 4. Send back the user data (Do NOT send the password back!)
        res.status(200).json({
            token : token ,
            message : "Login Successful !",
            member : {
                id : member._id ,
                memberId : member.memberId , // <-- Make sure this line is here
                name : member.name ,
                email : member.email ,
                planTier : member.planTier ,
                daysRemaining : daysRemaining > 0 ? daysRemaining : 0,
                barcodeActive : member.barcodeActive 
            }
        });

    } catch (error) {
        console.error("Login Error : " , error);
        res.status(500).json({ message : "Internal Server Error"})
    }
}

exports.getCurrentMember = async (req, res) => {
    try {
        // 1. THE FIX: Intercept the Admin token before querying MongoDB!
        if (req.user.role === 'admin' || req.user.id === 'system_admin') {
            return res.status(200).json({
                _id: 'system_admin',
                name: 'Gym Manager',
                email: process.env.ADMIN_EMAIL, // Or just hardcode the email here
                role: 'admin'
            });
        }

        // 2. If it's a normal member, proceed with the database search
        const member = await Member.findById(req.user.id).select('-password'); 
        
        if (!member) {
            return res.status(404).json({ message: 'Member not found' });
        }
        
        res.status(200).json(member);
    } catch (error) {
        console.error("Fetch Member Error:", error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Admin Login
exports.adminLogin = async (req , res) => {
    try {
        const { email , password } = req.body;

        // Compare with the secure .env variables
        if(email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
            // 1. Create a special Admin payload
            const payload = {
                id : 'system_admin' ,
                role : 'admin'
            };

            // 2. Sign the token
            const token = jwt.sign(payload , process.env.JWT_SECRET , { expiresIn : '1d' });

            // 3. Send it back
            res.status(200).json({
                token : token,
                admin : { name : 'Gym Manager' , email : email , role : 'admin' }
            });

        } else {
            res.status(401).json({ message : 'Invalid Admin Credentials' });
        }

    } catch(error) {
        console.error("Admin Login Error:", error);
        res.status(500).json({ message: 'Server error' });
    }   
} 

exports.getAllMembers = async (req , res) => {
    try {
        // Find all members in the database. 
        // The .select('-password') MongoDB to send all data EXCEPT the hashed passwords!
        const member = await Member.find().select('-password');

        // Send the array of members back to the frontend
        res.status(200).json(member);   

    } catch(error) {
        console.error("Fetch Members Error : " , error);
        res.status(500).json({ message : "failed To fetch Members from The database"});
    }
};

exports.deleteMember = async (req , res) => {
    try {
        // req.params.id grabs the ID from the URL (e.g., /api/auth/members/12345)
        const deletedMember = await Member.findByIdAndDelete(req.params.id);

        if(!deletedMember) {
            return res.status(404).json({ message : "Member Not Found" });
        } 

        res.status(200).json({ message : "Member Permanently Deleted." });

    } catch(error) {
        console.error("Delete Member Error : " , error);
        res.status(500).json({ message : "Failed To Delete Member. "});
    }
};

exports.rechargeMember = async (req , res) => {
    try {
        const { days } = req.body;
        const member = await Member.findById(req.params.id);

        if(!member) {
            return res.status(404).json({ message : "Member Not Found." });
        }

        console.log("Database sees planTier as:", member.planTier);

        // Figure out how much cash the Admin just collected
        let cashReceived = 0;
        if (member.planTier === 'Basic Pass') {
            cashReceived = 1499;
        } else if(member.planTier === 'Pro Fitness') {
            cashReceived = 2499;
        } else if(member.planTier === 'VIP Performance') {
            cashReceived = 3999;
        }

        console.log("Cash Calculated:", cashReceived);

        // Add that cash to the member's lifetime offline payments!
        member.manualCashCollected = (member.manualCashCollected || 0) + cashReceived;

        console.log("New Drawer Total:" , member.manualCashCollected);

        const today = new Date();
        const currentExpiry = new Date(member.subscriptionExpiryDate);

        // If expired, start the new time from today.
        // If still active, add the new time to their existing expiry date.
        if(currentExpiry < today) {
            member.subscriptionExpiryDate = new Date(today.setDate(today.getDate() + days));
        } else {
            member.subscriptionExpiryDate = new Date(currentExpiry.setDate(currentExpiry.getDate() + days));

            // Ensure the turnstile gate barcode is unblocked
            member.barcodeActive = true;

            // Save the updated user to MongoDB
            await member.save();

            res.status(200).json({ message : `Successfully recharged for ${days} days.` });

        }
        
    } catch(error) {
        console.error("Recharge Error : " , error);
        res.status(500).json({ message : "Failed To Process Manuel Recharge." });
    }
}

exports.getRevenueAnalytics = async (req , res) => {
    try {
        const members = await Member.find();

        let mrr = 0; // Monthly Recurring Revenue
        let totalSetupFees = 0;
        let pendingDues = 0;
        let extraCashCollected = 0;

        const today = new Date();

        members.forEach(m => {
            let planPrice = 0;
            let setupFee = 999;

            // Match the exact plan strings from frontend HTML
            if(m.planTier === 'Basic Pass') { planPrice = 1499; }
            else if(m.planTier === 'Pro Fitness') { planPrice = 2499; }
            else if(m.planTier === 'VIP Performance') { planPrice = 3999; setupFee = 0; }

            const expiry = new Date(m.subscriptionExpiryDate);
            const isPaid = expiry > today;

            if(isPaid) {
                mrr += planPrice;
                totalSetupFees += setupFee;
            } else {
                pendingDues += planPrice;
            }

            // Empty their digital cash drawer into our bucket
            extraCashCollected += (m.manualCashCollected || 0);

        });

        res.status(200).json({
            activeMRR : mrr ,
            setupFeesCollected : totalSetupFees ,
            totalRevenue : mrr + totalSetupFees + extraCashCollected,
            pendingDues : pendingDues
        });

    } catch(error) {
        console.error('Revenue Error : ' , error);
        res.status(500).json({ message : "Failed To Calculate Revenue. "});
    }
};