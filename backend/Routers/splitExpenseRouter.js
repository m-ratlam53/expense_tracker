import express from "express";
import { addSplitExpense, getUserSplitExpenses , settleUpExpense } from "../controllers/splitExpenseController.js";

const router = express.Router();

router.post("/add", addSplitExpense);
router.get("/:userId", getUserSplitExpenses);
router.post("/settle-up", settleUpExpense);

export default router;
