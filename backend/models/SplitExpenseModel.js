import mongoose from "mongoose";

const splitExpenseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  amount: { type: Number, required: true },
  isEqualSplit: { type: Boolean, default: true },
  members: [{ email: { type: String, required: true } }],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  description: { type: String, default: "" },
  date: { type: String, default: "" },
  customSplit: { type: Object, default: {} },
}, { timestamps: true });

export default mongoose.model("SplitExpense", splitExpenseSchema);
