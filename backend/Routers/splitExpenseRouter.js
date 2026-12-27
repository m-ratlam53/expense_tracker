import express from "express";
import { addSplitExpense, getUserSplitExpenses , settleUpExpense } from "../controllers/splitExpenseController.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = express.Router();

router.use(requireAuth);

router.post("/add", addSplitExpense);
router.get("/:userId", getUserSplitExpenses);
router.post("/settle-up", settleUpExpense);

export default router;
