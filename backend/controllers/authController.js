const Member = require('../models/member');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.registerMember = async (req, res) => {
    try {
        // 1. Extract data from the incoming request body
        const { name, email, phone, password, planTier, paymentId } = req.body;
        const normalizedEmail = email.toLowerCase();

        // 2. Check if a member with this email already exists
        const existingMember = await Member.findOne({ email: normalizedEmail });
        if (existingMember) {
            return res.status(400).json({ message: "A Member With This Email Already Exists." });
        }

        // 3. Hash the password securely
        const hashedPassword = await bcrypt.hash(password, 10);

        // 4. Generate a unique random 4-digit APEX ID
        let customMemberId;
        let isUnique = false;

        while (!isUnique) {
            const randomFourDigits = Math.floor(1000 + Math.random() * 9000);
            customMemberId = `APEX-${randomFourDigits}`;

            const idExists = await Member.findOne({ memberId: customMemberId });
            if (!idExists) {
                isUnique = true;
            }
        }

        // 5. Calculate the Expiry Date (30 days from today)
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + 30);

        // 6. Create and save the new member
        const newMember = new Member({
            memberId: customMemberId,
            name,
            email: normalizedEmail,
            phone,
            password: hashedPassword,
            planTier: planTier || "Basic Pass",
            paymentId,
            subscriptionExpiryDate: expiryDate
        });

        await newMember.save();

        // 7. Send success response
        res.status(201).json({
            message: "Member Registered Successfully!!",
            memberId: newMember.memberId
        });

    } catch (error) {
        console.error("Registration Error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

exports.loginMember = async (req, res) => {
    try {
        const { email, password } = req.body;

        const member = await Member.findOne({ email: email.toLowerCase() });
        if (!member) {
            return res.status(404).json({ message: "Member not found. Please Register." });
        }

        const isMatch = await bcrypt.compare(password, member.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid Credentials." });
        }

        const today = new Date();
        const expiry = new Date(member.subscriptionExpiryDate);
        const diffTime = expiry - today;
        const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        const payload = {
            id: member._id,
            role: 'member'
        };

        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.status(200).json({
            token,
            message: "Login Successful!",
            member: {
                id: member._id,
                memberId: member.memberId,
                name: member.name,
                email: member.email,
                planTier: member.planTier,
                daysRemaining: daysRemaining > 0 ? daysRemaining : 0,
                barcodeActive: member.barcodeActive
            }
        });

    } catch (error) {
        console.error("Login Error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

exports.getCurrentMember = async (req, res) => {
    try {
        if (req.user.role === 'admin' || req.user.id === 'system_admin') {
            return res.status(200).json({
                _id: 'system_admin',
                name: 'Gym Manager',
                email: process.env.ADMIN_EMAIL,
                role: 'admin'
            });
        }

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

exports.adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
            const payload = {
                id: 'system_admin',
                role: 'admin'
            };

            const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1d' });

            res.status(200).json({
                token,
                admin: { name: 'Gym Manager', email, role: 'admin' }
            });
        } else {
            res.status(401).json({ message: 'Invalid Admin Credentials' });
        }

    } catch (error) {
        console.error("Admin Login Error:", error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getAllMembers = async (req, res) => {
    try {
        const members = await Member.find().select('-password');
        res.status(200).json(members);
    } catch (error) {
        console.error("Fetch Members Error:", error);
        res.status(500).json({ message: "Failed to fetch members from the database" });
    }
};

exports.deleteMember = async (req, res) => {
    try {
        const deletedMember = await Member.findByIdAndDelete(req.params.id);
        if (!deletedMember) {
            return res.status(404).json({ message: "Member Not Found" });
        }

        res.status(200).json({ message: "Member Permanently Deleted." });
    } catch (error) {
        console.error("Delete Member Error:", error);
        res.status(500).json({ message: "Failed To Delete Member." });
    }
};

exports.rechargeMember = async (req, res) => {
    try {
        const { days } = req.body;
        const member = await Member.findById(req.params.id);

        if (!member) {
            return res.status(404).json({ message: "Member Not Found." });
        }

        let cashReceived = 0;
        if (member.planTier === 'Basic Pass') {
            cashReceived = 1499;
        } else if (member.planTier === 'Pro Fitness') {
            cashReceived = 2499;
        } else if (member.planTier === 'VIP Performance') {
            cashReceived = 3999;
        }

        member.manualCashCollected = (member.manualCashCollected || 0) + cashReceived;

        const today = new Date();
        const currentExpiry = new Date(member.subscriptionExpiryDate);

        if (currentExpiry < today) {
            member.subscriptionExpiryDate = new Date(today.setDate(today.getDate() + days));
        } else {
            member.subscriptionExpiryDate = new Date(currentExpiry.setDate(currentExpiry.getDate() + days));
        }

        // Fixed: Runs for BOTH expired and active members
        member.barcodeActive = true;
        await member.save();

        res.status(200).json({ message: `Successfully recharged for ${days} days.` });

    } catch (error) {
        console.error("Recharge Error:", error);
        res.status(500).json({ message: "Failed To Process Manual Recharge." });
    }
};

exports.getRevenueAnalytics = async (req, res) => {
    try {
        const members = await Member.find();

        let mrr = 0;
        let totalSetupFees = 0;
        let pendingDues = 0;
        let extraCashCollected = 0;

        const today = new Date();

        members.forEach(m => {
            let planPrice = 0;
            let setupFee = 999;

            if (m.planTier === 'Basic Pass') { planPrice = 1499; }
            else if (m.planTier === 'Pro Fitness') { planPrice = 2499; }
            else if (m.planTier === 'VIP Performance') { planPrice = 3999; setupFee = 0; }

            const expiry = new Date(m.subscriptionExpiryDate);
            const isPaid = expiry > today;

            if (isPaid) {
                mrr += planPrice;
                totalSetupFees += setupFee;
            } else {
                pendingDues += planPrice;
            }

            extraCashCollected += (m.manualCashCollected || 0);
        });

        res.status(200).json({
            activeMRR: mrr,
            setupFeesCollected: totalSetupFees,
            totalRevenue: mrr + totalSetupFees + extraCashCollected,
            pendingDues
        });

    } catch (error) {
        console.error('Revenue Error:', error);
        res.status(500).json({ message: "Failed To Calculate Revenue." });
    }
};

exports.rechargeSelf = async (req, res) => {
    try {
        const { days, paymentId } = req.body;
        const member = await Member.findById(req.user.id);
        if (!member) return res.status(404).json({ message: "Member not found." });

        const today = new Date();
        const currentExpiry = new Date(member.subscriptionExpiryDate);
        const baseDate = currentExpiry < today ? today : currentExpiry;
        member.subscriptionExpiryDate = new Date(baseDate.setDate(baseDate.getDate() + Number(days)));
        member.barcodeActive = true;
        member.paymentId = paymentId;

        await member.save();
        res.status(200).json({ message: `Recharged for ${days} days.` });
    } catch (error) {
        console.error("Self Recharge Error:", error);
        res.status(500).json({ message: "Failed to process recharge." });
    }
};