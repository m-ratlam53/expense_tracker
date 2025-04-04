import express from "express";
import { addSplitExpense, getSplitExpenses, updateSplitExpense, deleteSplitExpense } from "../controllers/splitExpenseController.js";

const router = express.Router();

router.post("/add", addSplitExpense);
router.get("/:userId", getSplitExpenses);
router.put("/:id", updateSplitExpense);
router.delete("/:id", deleteSplitExpense);

export default router;
