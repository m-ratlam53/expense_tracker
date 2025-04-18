import mongoose from "mongoose";

const SplitExpenseSchema = new mongoose.Schema(
    {
        title: { type: String, required: true },
        amount: { type: Number, required: true },
        isEqualSplit: { type: Boolean, required: true },
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        isSettled: { type: Boolean, default: false }, // ✅ New field to track full settlement
        members: [
            {
                user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
                email: { type: String, required: true },
                amountOwed: { type: Number, required: true },
                settled: { type: Boolean, default: false },
            },
        ],
        settlementHistory: [  // ✅ New field to track settlements
            {
                user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
                email: { type: String },
                amountPaid: { type: Number, required: true },
                settledAt: { type: Date, default: Date.now },
            },
        ],
    },
    { timestamps: true }
);

const SplitExpense = mongoose.model("SplitExpense", SplitExpenseSchema);
export default SplitExpense;
