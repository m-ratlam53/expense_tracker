import SplitExpense from "../models/SplitExpenseModel.js";
import User from "../models/UserSchema.js";  // Import the User model
import mongoose from "mongoose";
import validator from "validator";
import sendEmail from "../utils/sendEmail.js";
import { checkCustomShares, splitEqually, toPaise } from "../utils/splitAmounts.js";

const sendInviteEmail = async (email, expenseTitle, inviterName) => {
    try {
        await sendEmail({
            to: email,
            subject: `You've been added to a Split Expense - ${expenseTitle}`,
            html: `<p>Hello,</p>
                <p><strong>${inviterName}</strong> has added you to the split expense "<strong>${expenseTitle}</strong>" on SpendWise.</p>
                <p>To track and manage your expenses, sign up on SpendWise:</p>
                <a href="https://spend-wise-r929.onrender.com" style="background:#4CAF50; padding:10px 15px; color:white; text-decoration:none; border-radius:5px;">Register Now</a>
                <p>Best Regards,</p>
                <p>SpendWise Team</p>`,
        });
        console.log(`📧 Invitation email sent to ${email}`);
    } catch (error) {
        console.error("❌ Error sending email:", error.message);
    }
};

// Create a new split expense
export const addSplitExpense = async (req, res) => {
    try {
        const { title, isEqualSplit, members, customSplit } = req.body;
        const amount = Number(req.body.amount);
        const createdBy = req.userId;

        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({ error: "Title is required" });
        }
        if (!Number.isFinite(amount) || toPaise(amount) <= 0) {
            return res.status(400).json({ error: "Amount must be more than zero" });
        }
        const memberEmails = Array.isArray(members) ? members.map((member) => member?.email) : [];
        if (!memberEmails.length || !memberEmails.every((email) => typeof email === "string" && validator.isEmail(email))) {
            return res.status(400).json({ error: "Add at least one member with a valid email" });
        }

        const objectIdCreatedBy = new mongoose.Types.ObjectId(createdBy);
        const creatorUser = await User.findById(objectIdCreatedBy);
        if (!creatorUser) {
            return res.status(404).json({ error: "🚨 Creator user not found!" });
        }

        // The creator is always included, and nobody is included twice
        const emails = [...new Set([...memberEmails, creatorUser.email])];
        if (emails.length < 2) {
            return res.status(400).json({ error: "Add at least one member other than yourself" });
        }

        let shares;
        if (isEqualSplit) {
            shares = splitEqually(amount, emails.length);
        } else {
            shares = emails.map((email) => Number(customSplit?.[email] ?? 0));
            const problem = checkCustomShares(amount, shares);
            if (problem) return res.status(400).json({ error: problem });
        }

        const users = await User.find({ email: { $in: emails } }, "email");
        const userIds = new Map(users.map((user) => [user.email, user._id]));

        const processedMembers = emails.map((email, i) => ({
            user: userIds.get(email),
            email,
            amountOwed: shares[i],
            settled: shares[i] === 0,
        }));

        // ✅ Save new split expense
        const newExpense = new SplitExpense({
            title,
            amount,
            isEqualSplit: Boolean(isEqualSplit),
            members: processedMembers,
            createdBy: objectIdCreatedBy,
        });

        await newExpense.save();

        // Invite people without an account, only once the expense is saved.
        // Not awaited: sendInviteEmail logs its own errors.
        emails
            .filter((email) => !userIds.has(email))
            .forEach((email) => sendInviteEmail(email, title, creatorUser.name));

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
        const { expenseId } = req.body;
        const amountPaid = Number(req.body.amountPaid);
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

        const member = expense.members.find((m) => m.user?.toString() === userId);
        if (!member) {
            return res.status(403).json({ error: "You are not a member of this expense" });
        }

        if (!Number.isFinite(amountPaid) || toPaise(amountPaid) <= 0) {
            return res.status(400).json({ error: "Amount must be more than zero" });
        }

        const remaining = toPaise(member.amountOwed) - toPaise(amountPaid);
        if (remaining < 0) {
            return res.status(400).json({ error: `You only owe ₹${member.amountOwed.toFixed(2)}` });
        }

        member.amountOwed = remaining / 100;
        member.settled = remaining === 0;

        // Record every payment, including partial ones
        expense.settlementHistory.push({
            user: userId,
            email: member.email,
            amountPaid: toPaise(amountPaid) / 100,
            settledAt: new Date(),
        });

        expense.isSettled = expense.members.every((m) => toPaise(m.amountOwed) <= 0);

        await expense.save();
        console.log("✅ Expense Settled Successfully:", expense);

        res.status(200).json({ message: "Expense settled successfully", expense });
    } catch (error) {
        console.error("❌ Error in settleUpExpense:", error);
        res.status(500).json({ error: error.message });
    }
};