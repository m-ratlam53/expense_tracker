import express from 'express';
import { loginControllers, registerControllers, setAvatarController , searchUserByEmail , forgotPasswordController , resetPasswordController , sendOTP, verifyOTP, resetPassword,} from '../controllers/userController.js';

const router = express.Router();

router.post("/register", registerControllers);

router.post("/login", loginControllers);

router.post("/setAvatar/:id", setAvatarController);

router.get("/search-user", searchUserByEmail);

router.post("/forgot-password", forgotPasswordController);

router.post("/reset-password/:token", resetPasswordController);

router.post("/send-otp", sendOTP);

router.post("/verify-otp", verifyOTP);

router.post("/reset-password", resetPassword);

export default router;
