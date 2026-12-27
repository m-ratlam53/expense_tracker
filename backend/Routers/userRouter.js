import express from 'express';
import { loginControllers, registerControllers, setAvatarController , searchUserByEmail , sendOTP, verifyOTP, resetPassword,} from '../controllers/userController.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = express.Router();

router.post("/register", registerControllers);

router.post("/login", loginControllers);

router.post("/setAvatar/:id", requireAuth, setAvatarController);

router.get("/search-user", requireAuth, searchUserByEmail);

router.post("/send-otp", sendOTP);

router.post("/verify-otp", verifyOTP);

router.post("/reset-password", resetPassword);

export default router;
