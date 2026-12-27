import SplitExpense from "../models/SplitExpenseModel.js";
import User from "../models/UserSchema.js";  // Import the User model
import mongoose from "mongoose";
import nodemailer from "nodemailer";

const sendInviteEmail = async (email, expenseTitle, inviterName) => {
    try {
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.EMAIL_USER, // Your email
                pass: process.env.EMAIL_PASS, // App password (not your main password)
            },
        });

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: `You've been added to a Split Expense - ${expenseTitle}`,
            html: `<p>Hello,</p>
                <p><strong>${inviterName}</strong> has added you to the split expense "<strong>${expenseTitle}</strong>" on SpendWise.</p>
                <p>To track and manage your expenses, sign up on SpendWise:</p>
                <a href="https://spend-wise-r929.onrender.com" style="background:#4CAF50; padding:10px 15px; color:white; text-decoration:none; border-radius:5px;">Register Now</a>
                <p>Best Regards,</p>
                <p>SpendWise Team</p>`,
                headers: {
                    'X-Priority': '1', // High priority
                    'X-MSMail-Priority': 'High',
                    'Importance': 'High'
                  }
        };

        await transporter.sendMail(mailOptions);
        console.log(`📧 Invitation email sent to ${email}`);
    } catch (error) {
        console.error("❌ Error sending email:", error);
    }
};

// Create a new split expense
export const addSplitExpense = async (req, res) => {
    try {
        const { title, amount, isEqualSplit, members, customSplit } = req.body;
        const createdBy = req.userId;

        console.log("📌 Received customSplit:", customSplit || "❌ Not Provided"); // Debugging Log ✅

        if (!createdBy || !mongoose.Types.ObjectId.isValid(createdBy)) {
            return res.status(400).json({ error: "🚨 Invalid CreatedBy User ID!" });
        }

        const objectIdCreatedBy = new mongoose.Types.ObjectId(createdBy);
        const creatorUser = await User.findById(objectIdCreatedBy);
        if (!creatorUser) {
            return res.status(404).json({ error: "🚨 Creator user not found!" });
        }

        let updatedMembers = [...members];

        // Ensure creator is always included
        if (!updatedMembers.some(member => member.email === creatorUser.email)) {
            updatedMembers.push({ email: creatorUser.email });
        }

        let emailsToSend = [];
        let processedMembers = [];

        for (const member of updatedMembers) {
            const user = await User.findOne({ email: member.email });

            if (!user) {
                emailsToSend.push(sendInviteEmail(member.email, title, creatorUser.name)); // Collect email promises
            }

            processedMembers.push({
                user: user ? new mongoose.Types.ObjectId(user._id) : undefined,
                email: member.email,
                amountOwed: 0, // Default value (updated below)
                settled: false
            });
        }

        // ✅ Apply Split Logic (Equal or Custom)
        if (isEqualSplit) {
            const splitAmount = parseFloat((amount / processedMembers.length).toFixed(2));
            processedMembers = processedMembers.map(member => ({
                ...member,
                amountOwed: splitAmount, // ✅ Assign split amount
                settled: splitAmount === 0 
            }));
        } else {
            // ✅ Handle Missing or Invalid `customSplit`
            if (!customSplit || typeof customSplit !== "object") {
                console.error("❌ customSplit is missing or invalid:", customSplit);
                return res.status(400).json({ error: "🚨 Custom split data is required for custom split!" });
            }

            let totalCustomAmount = 0;
            
            processedMembers = processedMembers.map(member => {
                const customAmount = Number(customSplit[member.email]) || 0; // ✅ Convert to number safely
                totalCustomAmount += customAmount;

                return {
                    ...member,
                    amountOwed: customAmount,  // ✅ Correctly assign custom amount
                    settled: customAmount === 0 
                };
            });

            if (totalCustomAmount !== amount) {
                return res.status(400).json({ error: "🚨 Custom split amounts do not match the total expense!" });
            }
        }

        console.log("📌 Final Processed Members:", processedMembers); // Debugging Log ✅

        // ✅ Save new split expense
        const newExpense = new SplitExpense({
            title,
            amount,
            isEqualSplit,
            members: processedMembers,
            createdBy: objectIdCreatedBy,
        });

        await newExpense.save();

        // 📧 Send all emails **after** saving the expense (non-blocking)
        Promise.all(emailsToSend)
            .then(() => console.log("📧 All invitation emails sent successfully!"))
            .catch(error => console.error("❌ Error sending some emails:", error));

        res.status(201).json({ success: true, newExpense });
    } catch (error) {
        console.error("❌ Error in addSplitExpense:", error);
        res.status(500).json({ error: error.message });
    }
};








// Get all split expenses for a user
export const getUserSplitExpenses = async (req, res) => {
    try {
        const userId = req.params.userId.trim();
        // console.log("🟢 Received userId:", userId);

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            console.error("🚨 Invalid User ID format:", userId);
            return res.status(400).json({ error: "Invalid User ID" });
        }

        if (userId !== req.userId) {
            return res.status(403).json({ error: "Not allowed" });
        }

        const objectIdUserId = new mongoose.Types.ObjectId(userId);

        // Link expenses this user was invited to by email before they registered
        const currentUser = await User.findById(objectIdUserId, "email");
        if (currentUser) {
            await SplitExpense.updateMany(
                { members: { $elemMatch: { email: currentUser.email, user: null } } },
                { $set: { "members.$[invited].user": currentUser._id } },
                { arrayFilters: [{ "invited.email": currentUser.email, "invited.user": null }] }
            );
        }

        const expenses = await SplitExpense.find({
            $or: [
                { "members.user": objectIdUserId }, 
                { createdBy: objectIdUserId }
            ]
        })
        .populate({
            path: "members.user",
            select: "name email",
            match: { _id: { $exists: true, $ne: null } } 
        })
        .populate({
            path: "createdBy",  // ✅ Populate createdBy field to get user name
            select: "name email",
        });

        // console.log("🟢 Found expenses:", expenses);
        res.status(200).json(expenses);
    } catch (error) {
        console.error("❌ Error fetching split expenses:", error);
        res.status(500).json({ error: error.message });
    }
};

// Settle a split expense
export const settleUpExpense = async (req, res) => {
    try {
        const { expenseId, amountPaid } = req.body;
        const userId = req.userId;

        console.log("🔍 Received Expense ID:", expenseId);
        console.log("👤 Received User ID:", userId);
        console.log("💰 Amount Paid:", amountPaid);

        if (!mongoose.Types.ObjectId.isValid(expenseId)) {
            console.log("❌ Invalid Expense ID format:", expenseId);
            return res.status(400).json({ error: "Invalid Expense ID" });
        }

        // Find the expense
        const expense = await SplitExpense.findById(expenseId);

        if (!expense) {
            console.log("❌ Expense Not Found in Database:", expenseId);
            return res.status(404).json({ error: "Expense not found" });
        }

        console.log("✅ Found Expense:", expense);

        // Track if all users settled
        let allSettled = true;
        let isMember = false;

        expense.members = expense.members.map((member) => {
            if (member.user?.toString() === userId) {
                isMember = true;
                const remainingAmount = member.amountOwed - amountPaid;
                member.amountOwed = remainingAmount > 0 ? remainingAmount : 0;

                if (member.amountOwed === 0) {
                    member.settled = true;
                }
            }
            if (member.amountOwed > 0) {
                allSettled = false;
            }
            return member;
        });

        if (!isMember) {
            return res.status(403).json({ error: "You are not a member of this expense" });
        }

        // Record every payment, including partial ones
        expense.settlementHistory.push({
            user: userId,
            email: expense.members.find(m => m.user?.toString() === userId)?.email,
            amountPaid,
            settledAt: new Date(),
        });

        // If all members settled, mark as fully settled
        if (allSettled) {
            expense.isSettled = true;
        }

        await expense.save();
        console.log("✅ Expense Settled Successfully:", expense);

        res.status(200).json({ message: "Expense settled successfully", expense });
    } catch (error) {
        console.error("❌ Error in settleUpExpense:", error);
        res.status(500).json({ error: error.message });
    }
};